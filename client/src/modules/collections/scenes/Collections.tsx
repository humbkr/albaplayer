import { useEffect } from 'react'
import { generatePath, Navigate, useNavigate, useParams } from 'react-router'
import { useTranslation } from 'react-i18next'
import { useAppDispatch, useAppSelector } from 'store/hooks'
import HorizontalAccordion from 'common/components/HorizontalAccordion'
import {
  COLLECTION_SECTION,
  collectionsSelectSection,
} from 'modules/collections/store'
import LibraryCollections from 'modules/collections/scenes/LibraryCollections'
import {
  albumCollectionConfig,
  artistCollectionConfig,
  playlistCollectionConfig,
} from 'modules/collections/utils/libraryCollectionConfigs'
import ROUTES from 'routing'

const isCollectionSection = (section?: string): section is COLLECTION_SECTION =>
  Object.values<string>(COLLECTION_SECTION).includes(section ?? '')

const getSectionPath = (section: COLLECTION_SECTION) =>
  generatePath(ROUTES.collectionsSection, { section })

/**
 * The open section is driven by the URL. Without a valid section in the URL, redirects to the last
 * section opened.
 */
export default function Collections() {
  const { t } = useTranslation()
  const { section } = useParams()
  const navigate = useNavigate()
  const dispatch = useAppDispatch()
  const lastSection = useAppSelector((state) => state.playlist.currentSection)

  const isValidSection = isCollectionSection(section)

  useEffect(() => {
    if (isValidSection) {
      dispatch(collectionsSelectSection(section))
    }
  }, [dispatch, isValidSection, section])

  if (!isValidSection) {
    return <Navigate to={getSectionPath(lastSection)} replace />
  }

  const handleOpen = (sectionId: string) => {
    if (sectionId !== section) {
      navigate(getSectionPath(sectionId as COLLECTION_SECTION))
    }
  }

  const sections = [
    {
      id: COLLECTION_SECTION.artists,
      title: t('collections.artists.title'),
      icon: 'person',
      content: <LibraryCollections config={artistCollectionConfig} />,
    },
    {
      id: COLLECTION_SECTION.albums,
      title: t('collections.albums.title'),
      icon: 'album',
      content: <LibraryCollections config={albumCollectionConfig} />,
    },
    {
      id: COLLECTION_SECTION.playlists,
      title: t('collections.playlists.title'),
      icon: 'queue_music',
      content: <LibraryCollections config={playlistCollectionConfig} />,
    },
  ]

  return (
    <HorizontalAccordion
      sections={sections}
      openSection={section}
      onOpen={handleOpen}
    />
  )
}
