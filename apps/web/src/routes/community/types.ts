import type { PageData } from './$types'
export type Write = (op: string, fields: Record<string, string>) => Promise<boolean>
export type Theory = PageData['theories'][number]
export type Creator = PageData['creators'][number]
export type Film = PageData['films'][number]
export type Post = PageData['posts'][number]
