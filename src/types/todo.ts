export interface Todo {
  id: string
  ownerId: string
  title: string
  done: boolean
}

export interface TodoState {
  tasks: Todo[]
}

export interface TodoEvents {
  toggle: [id: string, done: boolean]
  edit: [task: Todo, opener: HTMLElement]
  remove: [id: string]
}
