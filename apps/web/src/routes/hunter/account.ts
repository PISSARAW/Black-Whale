export type Profile = {
  id: string
  alias: string
  diploma?: boolean
  revision: number
  favorites: string[]
  chapter: number | null
}

export type Action = 'read' | 'login' | 'create' | 'save' | 'delete' | 'logout'
export type Run = (action: Action, credential?: string) => Promise<void>
