import { useContext } from 'react'
import { CreateCollectionModalContext } from 'modules/collections/CreateCollectionModalContext'

/**
 * Returns a function opening the popup asking the name of a new collection.
 */
export default function useOpenCreateCollectionModal() {
  return useContext(CreateCollectionModalContext)
}
