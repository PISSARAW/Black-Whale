import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { dirname, join, normalize } from 'node:path'
import {
  createSourceFile,
  isExportDeclaration,
  isImportDeclaration,
  isNamedExports,
  isNamedImports,
  isStringLiteral,
  preProcessFile,
  ScriptKind,
  ScriptTarget,
  type ExportDeclaration,
  type ImportClause,
  type ImportDeclaration,
} from 'typescript'

const code = /\.(?:[cm]?[jt]sx?|svelte|css|html|glsl)$/
const site =
  /^(?:packages|tests|scripts)\/|^apps\/[^/]+\/(?:[^/]+$|(?:src|static|ui-tests|scripts|bench|build-tools)\/)/
const filmFixtures =
  /^apps\/web\/demos\/(?:fighting-showcase|fighting-camera-showcase|fighting-combo-edit)\//

function isSource(path: string) {
  return code.test(path) && (site.test(path) || filmFixtures.test(path))
}

function trackedFiles() {
  const listing = execFileSync(
    'git',
    ['ls-files', '-co', '--exclude-standard', '-z', '--', 'apps', 'packages', 'tests', 'scripts'],
    { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 },
  )
  return listing.split('\0').filter((file) => file && existsSync(file))
}

const files = trackedFiles()
export const sources = files.filter(isSource)
export const scripts = sources.filter((path) => !/\.(css|glsl|html)$/.test(path))
const owner = (path: string) => path.split('/').slice(0, 2).join('/')
const text = (path: string) => readFileSync(path, 'utf8')

const workspaces = new Map<string, string>()
const declared = new Map<string, Set<string>>()
for (const file of files.filter((p) => /^(apps|packages)\/[^/]+\/package.json$/.test(p))) {
  const { name, dependencies, devDependencies } = JSON.parse(text(file))
  workspaces.set(name, owner(file))
  declared.set(owner(file), new Set(Object.keys({ ...dependencies, ...devDependencies })))
}

function workspaceOf(file: string, specifier: string) {
  if (specifier.startsWith('.'))
    return owner(normalize(join(dirname(file), specifier)).replaceAll('\\', '/'))
  if (specifier.startsWith('$lib/'))
    return owner(file).startsWith('apps/') ? owner(file) : 'apps/$lib'
  return workspaces.get(owner(specifier))
}

function scriptText(file: string) {
  const source = text(file)
  return file.endsWith('.svelte')
    ? [...source.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)]
        .map((match) => match[1])
        .join('\n')
    : source
}

function imports(file: string) {
  return preProcessFile(scriptText(file), true, true).importedFiles.map((dep) => dep.fileName)
}

function importsRenderer(file: string, specifier: string) {
  if (!file.includes('/src/') || /\.(?:test|spec)\./.test(file)) return false
  return specifier.split('/').includes('demos')
}

// Shipped code and its tests use the same public package entry points.
// An import from a sibling's src/ bypasses both its exports and its dependency declaration.
export function crossesBoundary(file: string, specifier: string) {
  const from = owner(file)
  const to = workspaceOf(file, specifier)
  if (!to || from === to) return false
  if (to.startsWith('apps/')) return true
  if (!file.includes('/src/') || !to.startsWith('packages/')) return false
  return specifier.startsWith('.') || !declared.get(from)?.has(owner(specifier))
}

export function workspaceDependencies() {
  const graph = new Map<string, Set<string>>()
  const violations: string[] = []
  for (const file of scripts.filter((p) => /^(apps|packages)\//.test(p))) {
    const from = owner(file)
    const edges = graph.get(from) ?? new Set<string>()
    graph.set(from, edges)
    for (const specifier of imports(file)) {
      if (importsRenderer(file, specifier) || crossesBoundary(file, specifier))
        violations.push(file + ' → ' + specifier)
      const to = workspaceOf(file, specifier)
      if (!to || to === from) continue
      if (to.startsWith('packages/')) edges.add(to)
    }
  }
  return { graph, violations }
}

export function cycles(graph: Map<string, Set<string>>) {
  const done = new Set<string>()
  const stack: string[] = []
  const paths: string[] = []
  function visit(key: string) {
    if (stack.includes(key)) {
      paths.push([...stack.slice(stack.indexOf(key)), key].join(' → '))
      return
    }
    if (done.has(key)) return
    stack.push(key)
    for (const dependency of graph.get(key) ?? []) visit(dependency)
    stack.pop()
    done.add(key)
  }
  for (const key of graph.keys()) visit(key)
  return paths
}

// Deferred imports and type references do not run during module initialization.
function typeBindings(statement: ImportDeclaration | ExportDeclaration) {
  if (isExportDeclaration(statement)) {
    const bindings = statement.exportClause
    return statement.isTypeOnly || (bindings && isNamedExports(bindings) && onlyTypes(bindings))
  }
  return importTypeOnly(statement.importClause)
}

function importTypeOnly(clause: ImportClause | undefined) {
  if (!clause || clause.name) return clause?.isTypeOnly
  const bindings = clause.namedBindings
  return clause.isTypeOnly || (bindings && isNamedImports(bindings) && onlyTypes(bindings))
}

function onlyTypes(bindings: { elements: readonly { isTypeOnly: boolean }[] }) {
  return bindings.elements.length > 0 && bindings.elements.every((item) => item.isTypeOnly)
}

export function runtimeImports(source: string) {
  const file = createSourceFile('module.ts', source, ScriptTarget.Latest, false, ScriptKind.TS)
  const specifiers: string[] = []
  for (const statement of file.statements) {
    if (!isImportDeclaration(statement) && !isExportDeclaration(statement)) continue
    const name = statement.moduleSpecifier
    if (name && isStringLiteral(name) && !typeBindings(statement)) specifiers.push(name.text)
  }
  return specifiers
}

function internalPath(file: string, name: string) {
  if (name.startsWith('.')) return join(dirname(file), name).replaceAll('\\', '/')
  if (name.startsWith('$lib/')) return owner(file) + '/src/lib/' + name.slice(5)
}

function moduleAt(path: string, modules: Set<string>) {
  const stem = path.replace(/\.js$/, '')
  for (const suffix of ['', '.ts', '.js', '.svelte', '/index.ts', '/index.js']) {
    if (modules.has(stem + suffix)) return stem + suffix
  }
}

export function runtimeGraph() {
  const modules = new Set(
    scripts.filter(
      (file) =>
        /^(apps|packages)\/[^/]+\/src\//.test(file) && !/\.(test|spec|d)\.[cm]?[jt]sx?$/.test(file),
    ),
  )
  const graph = new Map<string, Set<string>>()
  for (const file of modules) {
    const edges = new Set<string>()
    for (const name of runtimeImports(scriptText(file))) {
      const path = internalPath(file, name)
      const dependency = path && moduleAt(path, modules)
      if (dependency) edges.add(dependency)
    }
    graph.set(file, edges)
  }
  return graph
}
