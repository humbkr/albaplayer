import { useEffect, useState } from 'react'
import styled from 'styled-components'
import { Link, useNavigate } from 'react-router'
import { useAppSelector } from 'store/hooks'
import { useTranslation } from 'react-i18next'
import routing from 'routing'
import { useGetUserQuery } from 'modules/user/api'
import { userHasRole } from 'modules/user/utils'
import { USER_ROLE_ADMIN } from 'modules/user/constants'
import { devices } from 'themes/breakpoints'
import ActionButton from 'common/components/buttons/ActionButton'
import RecentlyAddedAlbumsGrid from 'modules/dashboard/components/RecentlyAddedAlbumsGrid'
import { getRecentlyAddedAlbums } from 'modules/dashboard/utils'

function RecentlyAddedAlbums() {
  const { t } = useTranslation()
  const navigate = useNavigate()

  const library = useAppSelector((state) => state.library)

  const [albums, setAlbums] = useState<Album[]>([])

  const { data: user } = useGetUserQuery()
  const canScanLibrary = userHasRole(user, USER_ROLE_ADMIN)

  useEffect(() => {
    setAlbums(getRecentlyAddedAlbums(library, 6))
  }, [library])

  return (
    <Wrapper>
      <Header>
        <h2>{t('dashboard.recentlyAdded')}</h2>
        {albums.length > 0 && (
          <SeeMore>
            <ActionButton
              onClick={() => navigate(routing.dashboardRecentlyAdded)}
            >
              {t('dashboard.seeMore')}
            </ActionButton>
          </SeeMore>
        )}
      </Header>
      {albums.length === 0 && (
        <EmptyState>
          <p>
            {t('dashboard.noAlbumsFound')}{' '}
            {canScanLibrary && (
              <TextLink to={routing.administration}>
                {t('dashboard.scanLibrary')}
              </TextLink>
            )}
          </p>
        </EmptyState>
      )}
      <RecentlyAddedAlbumsGrid albums={albums} />
    </Wrapper>
  )
}

export default RecentlyAddedAlbums

const Wrapper = styled.div`
  background-color: ${(props) => props.theme.colors.cardLightBackground};
  max-width: ${(props) => props.theme.layout.contentMaxWidth};
  margin: 0 auto;
  padding-bottom: 10px;
  color: ${(props) => props.theme.colors.textPrimary};

  @media only screen and ${devices.xl} {
    border-radius: 3px;
  }
`
const Header = styled.div`
  padding: 0 5px 0 20px;
  height: ${(props) => props.theme.layout.itemHeight};
  display: flex;
  align-items: center;
  margin-bottom: 5px;
`
const SeeMore = styled.div`
  margin-left: auto;

  > button {
    color: ${(props) => props.theme.colors.textSecondary};

    &:hover {
      color: ${(props) => props.theme.colors.textPrimary};
    }
  }
`
const EmptyState = styled.div`
  padding: 5px 20px 10px;
  color: ${(props) => props.theme.colors.textSecondary};
`
const TextLink = styled(Link)`
  color: ${(props) => props.theme.colors.highlightText};
  text-decoration: none;

  &:hover {
    text-decoration: underline;
  }
`
