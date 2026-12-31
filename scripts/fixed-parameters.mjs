/** Resolve local tuple aliases in the scope that declares them, including forward references. */
function aliasOf(reference, source) {
  if (reference.typeName.type !== 'Identifier') return
  const name = reference.typeName.name
  for (let scope = source.getScope(reference); scope; scope = scope.upper) {
    const variable = scope.set.get(name)
    if (!variable) continue
    return variable.defs.find((def) => def.node.type === 'TSTypeAliasDeclaration')?.node
      .typeAnnotation
  }
}

function tupleSize(annotation, source, seen = new Set()) {
  if (!annotation || seen.has(annotation)) return 1
  seen.add(annotation)
  switch (annotation.type) {
    case 'TSTupleType':
      return annotation.elementTypes.length
    case 'TSTypeOperator':
      return tupleSize(annotation.typeAnnotation, source, seen)
    case 'TSTypeReference':
      return tupleSize(aliasOf(annotation, source), source, seen)
    case 'TSUnionType':
      return Math.max(...annotation.types.map((type) => tupleSize(type, source, seen)))
    default:
      return 1
  }
}

function slots(parameter, source) {
  const pattern = parameter.argument
  const declared = tupleSize(parameter.typeAnnotation?.typeAnnotation, source)
  return pattern.type === 'ArrayPattern' ? Math.max(pattern.elements.length, declared) : declared
}

export const fixedParameters = {
  meta: {
    type: 'problem',
    schema: [],
    messages: {
      arity: 'This signature accepts {{count}} positional parameters. Group related values.',
    },
  },
  create(context) {
    function inspect(node) {
      // The core max-params rule already checks signatures without a tuple.
      const last = node.params.at(-1)
      if (last?.type !== 'RestElement') return
      const count = node.params.length - 1 + slots(last, context.sourceCode)
      if (count > 3) context.report({ node, messageId: 'arity', data: { count } })
    }

    return {
      FunctionDeclaration: inspect,
      FunctionExpression: inspect,
      ArrowFunctionExpression: inspect,
    }
  },
}
