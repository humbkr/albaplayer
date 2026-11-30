import { createContext } from 'react'

// Opens the edit modal of the current collection.
export const EditCollectionContext = createContext<() => void>(() => {})
