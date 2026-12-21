import { immutableNestedSort } from 'common/utils/utils'
import type { LibraryStateType } from 'modules/library/store'

export const getRecentlyAddedAlbums = (
  library: LibraryStateType,
  number: number
) => {
  const recent = immutableNestedSort(
    Object.values(library.albums),
    'dateAdded',
    'DESC'
  ).slice(0, number)

  return recent.map((item) => ({
    ...item,
    artist: library.artists[item.artistId],
  }))
}
