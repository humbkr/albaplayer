import { createContext } from 'react'
import type { CollectionType } from 'modules/collections/store'

export type CreateCollectionRequest = {
  type: CollectionType
  // Value of the title field when the popup opens, empty if not provided.
  initialTitle?: string
  // Creates the collection with the title chosen by the user. Returns the created collection so
  // that it is selected in the collections screen.
  onCreate: (title: string) => Promise<ApiCollection | undefined> | undefined
}

// Opens the collection creation popup, provided by CreateCollectionModalProvider.
export const CreateCollectionModalContext = createContext<
  (request: CreateCollectionRequest) => void
>(() => {})
