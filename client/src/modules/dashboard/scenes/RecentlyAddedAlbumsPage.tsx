import { useMemo } from 'react'
import styled from 'styled-components'
import { useNavigate } from 'react-router'
import { useTranslation } from 'react-i18next'
import { useAppSelector } from 'store/hooks'
import Scroller from 'common/components/Scroller'
import ActionButtonIcon from 'common/components/buttons/ActionButtonIcon'
import routing from 'routing'
import { getRecentlyAddedAlbums } from 'modules/dashboard/utils'
import RecentlyAddedAlbumsGrid from 'modules/dashboard/components/RecentlyAddedAlbumsGrid'

const RECENTLY_ADDED_ALBUMS_COUNT = 100

function RecentlyAddedAlbumsPage() {
  const { t } = useTranslation()
  const navigate = useNavigate()

  const library = useAppSelector((state) => state.library)
  const albums = useMemo(
    () => getRecentlyAddedAlbums(library, RECENTLY_ADDED_ALBUMS_COUNT),
    [library]
  )

  return (
    <Wrapper>
      <Header>
        <ActionButtonIcon
          icon="navigate_before"
          aria-label={t('common.back')}
          onClick={() => navigate(routing.dashboard)}
          size={30}
        />
        <Title>{t('dashboard.recentlyAdded')}</Title>
      </Header>
      <Main>
        <Scroller>
          <AlbumsWrapper>
            <RecentlyAddedAlbumsGrid albums={albums} />
          </AlbumsWrapper>
        </Scroller>
      </Main>
    </Wrapper>
  )
}

export default RecentlyAddedAlbumsPage

const Wrapper = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  overflow: hidden;
  color: ${(props) => props.theme.colors.textPrimary};
`
const Header = styled.div`
  flex-shrink: 0;
  display: flex;
  align-items: center;
  gap: 5px;
  padding-left: 5px;
  height: ${(props) => props.theme.layout.itemHeight};
  border-bottom: 1px solid ${(props) => props.theme.colors.separator};
`
const Title = styled.h1`
  font-size: 1.3em;
`
const Main = styled.main`
  flex-grow: 1;
  min-height: 0;
`
const AlbumsWrapper = styled.div`
  max-width: ${(props) => props.theme.layout.contentMaxWidth};
  margin: 0 auto;
  padding: 20px 0 10px;
`
