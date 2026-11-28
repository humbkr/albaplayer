import { renderWithProviders } from 'common/utils/testing/test-utils'
import { screen, waitFor } from '@testing-library/react'
import CreateCollectionModalProvider from 'modules/collections/components/CreateCollectionModalProvider'
import useOpenCreateCollectionModal from 'modules/collections/hooks/useOpenCreateCollectionModal'
import type { CreateCollectionRequest } from 'modules/collections/CreateCollectionModalContext'
import { COLLECTION_TYPE } from 'modules/collections/utils/constants'
import { notify } from 'common/utils/notifications'

vi.mock('common/utils/notifications', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  notify: vi.fn(),
}))

function Opener({ request }: { request: CreateCollectionRequest }) {
  const openCreateCollectionModal = useOpenCreateCollectionModal()

  return (
    <button type="button" onClick={() => openCreateCollectionModal(request)}>
      open
    </button>
  )
}

const renderProvider = (request: CreateCollectionRequest) =>
  renderWithProviders(
    <CreateCollectionModalProvider>
      <Opener request={request} />
    </CreateCollectionModalProvider>
  )

describe('CreateCollectionModalProvider', () => {
  it('asks the name of the new collection, creates it and selects it', async () => {
    const onCreate = vi.fn().mockResolvedValue({ id: 'new-id' })
    const { user, store } = renderProvider({
      type: COLLECTION_TYPE.albums,
      onCreate,
    })

    await user.click(screen.getByText('open'))

    expect(
      screen.getByText('collections.albums.actions.createANewCollection')
    ).toBeInTheDocument()
    expect(screen.getByRole('textbox')).toHaveValue('')

    await user.type(screen.getByRole('textbox'), 'My albums')
    await user.click(screen.getByText('common.create'))

    expect(onCreate).toHaveBeenCalledWith('My albums')
    expect(
      store.getState().collections.selection.albums.currentCollection
    ).toBe('new-id')
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
  })

  it('does not create anything when the name is empty', async () => {
    const onCreate = vi.fn()
    const { user } = renderProvider({ type: COLLECTION_TYPE.tracks, onCreate })

    await user.click(screen.getByText('open'))
    await user.click(screen.getByText('common.create'))

    expect(onCreate).not.toHaveBeenCalled()
    expect(screen.getByRole('textbox')).toBeInTheDocument()
  })

  it('does not create anything when cancelled', async () => {
    const onCreate = vi.fn()
    const { user } = renderProvider({ type: COLLECTION_TYPE.tracks, onCreate })

    await user.click(screen.getByText('open'))
    await user.click(screen.getByText('common.cancel'))

    expect(onCreate).not.toHaveBeenCalled()
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
  })

  it('pre-fills the name when an initial title is given', async () => {
    const { user } = renderProvider({
      type: COLLECTION_TYPE.tracks,
      initialTitle: 'Copy of Morning',
      onCreate: vi.fn(),
    })

    await user.click(screen.getByText('open'))

    expect(screen.getByRole('textbox')).toHaveValue('Copy of Morning')
  })

  it('does not create the collection twice while the creation is in progress', async () => {
    let resolveCreate: (value: ApiCollection) => void = () => {}
    const onCreate = vi.fn(
      () =>
        new Promise<ApiCollection>((resolve) => {
          resolveCreate = resolve
        })
    )
    const { user } = renderProvider({ type: COLLECTION_TYPE.tracks, onCreate })

    await user.click(screen.getByText('open'))
    await user.type(screen.getByRole('textbox'), 'My playlist')
    await user.click(screen.getByTestId('modal-validate'))

    expect(screen.getByTestId('modal-validate')).toBeDisabled()
    await user.type(screen.getByRole('textbox'), '{Enter}')
    expect(onCreate).toHaveBeenCalledTimes(1)

    resolveCreate({ id: 'new-id' } as ApiCollection)

    await waitFor(() =>
      expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
    )
  })

  it('displays an error and stays open when the creation fails', async () => {
    const onCreate = vi.fn().mockRejectedValue(new Error('server error'))
    const { user } = renderProvider({ type: COLLECTION_TYPE.tracks, onCreate })

    await user.click(screen.getByText('open'))
    await user.type(screen.getByRole('textbox'), 'My playlist')
    await user.click(screen.getByText('common.create'))

    expect(onCreate).toHaveBeenCalled()
    expect(notify).toHaveBeenCalledWith(
      'collections.createError {"title":"My playlist"}',
      'error'
    )
    expect(screen.getByRole('textbox')).toHaveValue('My playlist')
  })
})
