import {
  createTestAlbumCollectionConfig,
  testAlbumCollection,
} from 'modules/collections/__tests__/collectionTestUtils'
import { renderWithProviders } from 'common/utils/testing/test-utils'
import CreateCollectionModalProvider from 'modules/collections/components/CreateCollectionModalProvider'
import { screen } from '@testing-library/react'
import type { Mock } from 'vitest'
import { MemoryRouter } from 'react-router'
import { VirtuosoMockContext } from 'react-virtuoso'
import CollectionSection from 'modules/collections/scenes/CollectionSection'
import { useAreCollectionsLoaded } from 'modules/collections/services/collections'

vi.mock('modules/collections/services/collections', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useAreCollectionsLoaded: vi.fn(),
}))

const renderSection = (collections: AlbumCollection[]) => {
  const { config } = createTestAlbumCollectionConfig(collections)

  return renderWithProviders(
    <CreateCollectionModalProvider>
      <MemoryRouter>
        <VirtuosoMockContext.Provider
          value={{ viewportHeight: 500, itemHeight: 50 }}
        >
          <CollectionSection config={config} />
        </VirtuosoMockContext.Provider>
      </MemoryRouter>
    </CreateCollectionModalProvider>
  )
}

describe('CollectionSection', () => {
  beforeEach(() => {
    ;(useAreCollectionsLoaded as Mock).mockReturnValue(true)
  })

  it('invites to create a collection when there is none', async () => {
    const { user } = renderSection([])

    expect(screen.getByText('collections.albums.empty')).toBeInTheDocument()
    expect(
      screen.queryByTestId('albums-collection-list')
    ).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'common.add' }))

    expect(
      await screen.findByText('collections.albums.actions.createANewCollection')
    ).toBeInTheDocument()
  })

  it('does not display the invitation while the collections are loading', () => {
    ;(useAreCollectionsLoaded as Mock).mockReturnValue(false)
    renderSection([])

    expect(
      screen.queryByText('collections.albums.empty')
    ).not.toBeInTheDocument()
  })

  it('displays the collections when there are some', () => {
    renderSection([testAlbumCollection])

    expect(screen.getByTestId('albums-collection-list')).toBeInTheDocument()
    expect(
      screen.queryByText('collections.albums.empty')
    ).not.toBeInTheDocument()
  })
})
