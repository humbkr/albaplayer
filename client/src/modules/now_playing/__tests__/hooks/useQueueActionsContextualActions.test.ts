import { renderHook } from '@testing-library/react'
import { contextMenu } from 'react-contexify'
import type { Mock } from 'vitest'
import { notify } from 'common/utils/notifications'
import useQueueActionsContextualActions from 'modules/now_playing/hooks/useQueueActionsContextualActions'
import type { CreateCollectionRequest } from 'modules/collections/CreateCollectionModalContext'
import { useGetCollectionsQuery } from 'modules/collections/services/api'
import { queueClear } from 'modules/player/store/store'

vi.mock('common/utils/notifications', () => ({ notify: vi.fn() }))
vi.mock('modules/collections/services/api', () => ({
  useGetCollectionsQuery: vi.fn(),
}))

const mockQueue = { items: [{ track: { id: 'track01' } }] }
const mockDispatch = vi.fn()
vi.mock('store/hooks', () => ({
  useAppSelector: (selector: (state: unknown) => unknown) =>
    selector({ queue: mockQueue }),
  useAppDispatch: () => mockDispatch,
}))

const mockAddCurrentQueueToPlaylist = vi.fn()
vi.mock('modules/collections/services/playlists', () => ({
  useAddCurrentQueueToPlaylist: () => mockAddCurrentQueueToPlaylist,
}))

const mockOpenCreateCollectionModal = vi.fn()
vi.mock('modules/collections/hooks/useOpenCreateCollectionModal', () => ({
  default: () => mockOpenCreateCollectionModal,
}))

describe('useQueueActionsContextualActions', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockQueue.items = [{ track: { id: 'track01' } }]
    ;(useGetCollectionsQuery as Mock).mockReturnValue({
      data: { playlists: [{ id: 'playlist01', title: 'Morning' }] },
    })
  })

  it('disables adding to a playlist when the queue is empty', () => {
    mockQueue.items = []
    const { result } = renderHook(() => useQueueActionsContextualActions())

    expect(result.current[2].disabled).toBe(true)
    expect(result.current[0].disabled).toBe(true)
  })

  it('closes the menu and clears the queue', () => {
    const hideAll = vi.spyOn(contextMenu, 'hideAll')
    const { result } = renderHook(() => useQueueActionsContextualActions())

    expect(result.current[0].disabled).toBe(false)
    result.current[0].action?.({} as never)

    expect(hideAll).toHaveBeenCalled()
    expect(mockDispatch).toHaveBeenCalledWith(queueClear())
  })

  it('adds the queue to an existing playlist', () => {
    const { result } = renderHook(() => useQueueActionsContextualActions())

    expect(result.current[2].disabled).toBe(false)
    result.current[2].subActions?.[0].action?.({} as never)

    expect(mockAddCurrentQueueToPlaylist).toHaveBeenCalledWith('playlist01')
  })

  it('asks the name of the new playlist, then adds the queue to it', async () => {
    mockAddCurrentQueueToPlaylist.mockResolvedValue({ id: 'new-id' })
    const { result } = renderHook(() => useQueueActionsContextualActions())

    result.current[2].subActions?.[1].action?.({} as never)

    expect(mockAddCurrentQueueToPlaylist).not.toHaveBeenCalled()
    const request: CreateCollectionRequest =
      mockOpenCreateCollectionModal.mock.lastCall?.[0]
    expect(request.type).toBe('tracks')

    const created = await request.onCreate('Evening')

    expect(created).toStrictEqual({ id: 'new-id' })
    expect(mockAddCurrentQueueToPlaylist).toHaveBeenCalledWith(null, 'Evening')
    expect(notify).toHaveBeenCalledWith(
      'notifications.queueAddedToPlaylist {"playlistName":"Evening"}'
    )
  })
})
