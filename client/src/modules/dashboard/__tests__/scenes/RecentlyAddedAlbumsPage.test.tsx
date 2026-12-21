import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router'
import RecentlyAddedAlbumsPage from 'modules/dashboard/scenes/RecentlyAddedAlbumsPage'
import { renderWithProviders } from 'common/utils/testing/test-utils'
import ROUTES from 'routing'

vi.mock('modules/dashboard/components/AlbumTeaserHorizontal', () => ({
  default: () => <div data-testid="AlbumTeaserHorizontal" />,
}))

vi.mock('modules/browser/components/AlbumContextMenu', () => ({
  default: () => <div data-testid="AlbumContextMenu" />,
}))

const albums = Object.fromEntries(
  Array.from({ length: 120 }, (_, index) => [
    `${index}`,
    {
      id: `${index}`,
      title: `Album ${index}`,
      artistId: '1',
      dateAdded: index,
    },
  ])
)

const mockState = {
  library: {
    artists: { 1: { id: '1', name: 'Artist 1' } },
    albums,
  },
}

const renderPage = () =>
  renderWithProviders(
    <MemoryRouter initialEntries={[ROUTES.dashboardRecentlyAdded]}>
      <Routes>
        <Route
          path={ROUTES.dashboardRecentlyAdded}
          element={<RecentlyAddedAlbumsPage />}
        />
        <Route
          path={ROUTES.dashboard}
          element={<div data-testid="Dashboard" />}
        />
      </Routes>
    </MemoryRouter>,
    { preloadedState: mockState }
  )

describe('dashboard - RecentlyAddedAlbumsPage', () => {
  it('should display the title and the first 100 recently added albums', () => {
    renderPage()

    expect(screen.getByText('dashboard.recentlyAdded')).toBeInTheDocument()
    expect(screen.getAllByTestId('AlbumTeaserHorizontal').length).toBe(100)
  })

  it('should go back to the dashboard on back button click', async () => {
    renderPage()

    await userEvent.click(screen.getByLabelText('common.back'))

    expect(screen.getByTestId('Dashboard')).toBeInTheDocument()
  })
})
