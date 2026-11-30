import styled, { css } from 'styled-components'
import coverPlaceholder from 'common/assets/images/cover_placeholder.png'
import { formatDuration } from 'common/utils/utils'
import ActionButtonCircle from 'common/components/buttons/ActionButtonCircle'
import APIConstants from 'api/constants'
import SearchLink from 'modules/browser/components/SearchLink'
import { useAppSelector } from 'store/hooks'
import type { TFunction } from 'i18next'
import { useTranslation } from 'react-i18next'
import { devices } from 'themes/breakpoints'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'

const SEARCH_ENGINE_URL = 'https://www.google.fr/search?q='

// From 0 (full header) to 1 (pinned header), set by the scene on scroll.
export const HEADER_COLLAPSE_VAR = '--header-collapse'
// Height lost by the header between its full (290px) and pinned (110px) states.
export const HEADER_COLLAPSE_RANGE = 180
// Collapse value from which the actions move to the right side of the song info.
export const HEADER_ACTIONS_MOVED_THRESHOLD = 0.2
// Collapse value from which the song info switches to the single row layout.
export const HEADER_PINNED_THRESHOLD = 0.65
// Duration of the song info layout animations (each of the fade out and fade in, the title and
// artist move), in ms.
const LAYOUT_ANIMATION_DURATION = 150

const collapse = `var(${HEADER_COLLAPSE_VAR}, 0)`

type TrackInfo = {
  title: string
  artist: string
  album: string
  number: string
  disc: string
  duration: string
  cover: string
}

enum WebSearchType {
  tab = 'tab',
  lyrics = 'lyrics',
}

function getTrackInfoForDisplay(
  track: Track,
  t: TFunction<'translation', undefined>
): TrackInfo | null {
  return track
    ? {
        title: track?.title ?? t('library.unknownTitle'),
        artist: track?.artist?.name ?? t('library.unknownArtist'),
        album: track?.album?.title ?? t('library.unknownAlbum'),
        number: track?.number ? track.number.toString() : '',
        disc: track?.disc ?? '',
        duration: track?.duration ? formatDuration(track.duration) : '',
        cover: track?.cover ? APIConstants.BACKEND_BASE_URL + track.cover : '',
      }
    : null
}

/**
 * Returns the value with a delay, so that elements can fade out before their layout changes, then
 * fade back in.
 */
function useDelayedValue<T>(value: T, delay: number): T {
  const [delayedValue, setDelayedValue] = useState(value)

  useEffect(() => {
    const timeout = setTimeout(() => setDelayedValue(value), delay)

    return () => clearTimeout(timeout)
  }, [value, delay])

  return delayedValue
}

type Props = {
  pinned?: boolean
  actionsMoved?: boolean
}

function NowPlayingHeader({ pinned = false, actionsMoved = false }: Props) {
  const { t } = useTranslation()

  const track = useAppSelector((state) => state.player.track)

  // The layout follows these values, the elements are faded out while they lag behind the props.
  const pinnedLayout = useDelayedValue(pinned, LAYOUT_ANIMATION_DURATION)
  const actionsMovedLayout = useDelayedValue(
    actionsMoved,
    LAYOUT_ANIMATION_DURATION
  )
  const albumInfoFadedOut = pinned !== pinnedLayout

  // Position of the title and artist in the layout they are about to leave.
  const titleArtistRef = useRef<HTMLDivElement>(null)
  const titleArtistPosition = useRef<{ left: number; top: number } | null>(null)

  useLayoutEffect(() => {
    const element = titleArtistRef.current
    if (element) {
      titleArtistPosition.current = {
        left: element.offsetLeft,
        top: element.offsetTop,
      }
    }
  }, [pinned])

  // Once the layout has switched, moves the title and artist from their previous position to the
  // new one (FLIP technique).
  useLayoutEffect(() => {
    const element = titleArtistRef.current
    const previousPosition = titleArtistPosition.current
    titleArtistPosition.current = null
    if (!element || !previousPosition) {
      return
    }

    const deltaX = previousPosition.left - element.offsetLeft
    const deltaY = previousPosition.top - element.offsetTop
    if (deltaX === 0 && deltaY === 0) {
      return
    }

    element.animate(
      [
        { transform: `translate(${deltaX}px, ${deltaY}px)` },
        { transform: 'none' },
      ],
      { duration: LAYOUT_ANIMATION_DURATION, easing: 'ease' }
    )
  }, [pinnedLayout])

  const handleWebSearch = (what: WebSearchType) => {
    if (track) {
      const songTitle = track?.title ?? ''
      const songArtist = track?.artist?.name ?? ''
      const searchQuery = `${songArtist}+${songTitle}+${what}`.replace(
        / /g,
        '+'
      )

      window.open(`${SEARCH_ENGINE_URL}${searchQuery}`, '_blank')
    }
  }

  const trackInfo = getTrackInfoForDisplay(track, t)

  let trackAlbumInfo = ''
  if (trackInfo) {
    if (trackInfo.number) {
      trackAlbumInfo += `track ${trackInfo.number}`

      if (trackInfo.disc) {
        trackAlbumInfo += ` on disc ${trackInfo.disc}`
      }
    }
    if (trackInfo.duration) {
      if (trackInfo.number) {
        trackAlbumInfo += ' - '
      }
      trackAlbumInfo += trackInfo.duration
    }

    if (trackAlbumInfo !== '') {
      trackAlbumInfo = `(${trackAlbumInfo})`
    }
  }

  return (
    <Container>
      <Background cover={trackInfo?.cover}>
        <NowPlaying>
          <CoverInfo>
            {trackInfo?.cover && <SongCover src={trackInfo.cover} />}
          </CoverInfo>
          {track && (
            <SongInfo pinned={pinnedLayout} actionsMoved={actionsMovedLayout}>
              <div ref={titleArtistRef}>
                <Title pinned={pinnedLayout}>{trackInfo?.title}</Title>
                <Artist pinned={pinnedLayout}>
                  {`${t('common.by')} `}
                  <SearchLink type="artist" searchString={trackInfo?.artist} />
                </Artist>
              </div>
              <SongInfoPart2 pinned={pinnedLayout} fadedOut={albumInfoFadedOut}>
                <Album>
                  <SearchLink type="album" searchString={trackInfo?.album} />
                </Album>
                <Position>{trackAlbumInfo}</Position>
              </SongInfoPart2>
              <SongActions
                pinned={pinnedLayout}
                fadedOut={actionsMoved !== actionsMovedLayout}
              >
                <ActionButtonCircle
                  icon="queue_music"
                  onClick={() => handleWebSearch(WebSearchType.tab)}
                  overlayMode
                />
                <ActionButtonCircle
                  icon="mic"
                  onClick={() => handleWebSearch(WebSearchType.lyrics)}
                  overlayMode
                />
              </SongActions>
            </SongInfo>
          )}
          {!track && (
            <SongInfo>
              <h2>{t('player.noTrackPlaying')}</h2>
            </SongInfo>
          )}
        </NowPlaying>
      </Background>
    </Container>
  )
}

export default NowPlayingHeader

// The margin keeps the header in-flow height constant, so that the queue scrolls up at the same
// pace as the header shrinks.
const Container = styled.div`
  width: 100%;

  @media only screen and ${devices.md} {
    position: sticky;
    z-index: 666;
    top: 0;
    padding-top: calc(10px * ${collapse});
    margin-bottom: calc(${HEADER_COLLAPSE_RANGE}px * ${collapse});
    background-color: ${(props) => props.theme.colors.background};
  }
`
const NowPlaying = styled.div`
  width: 100%;
  margin: 0 auto;
  padding: 10px;
  background-color: ${(props) => props.theme.nowPlaying.backgroundColor};
  display: flex;
  flex-direction: column;

  @media only screen and ${devices.md} {
    height: calc(290px - 190px * ${collapse});
    padding: calc(20px * (1 - ${collapse})) calc(40px * (1 - ${collapse}));
    flex-direction: row;
  }
`
const Background = styled.div<{ cover?: string }>`
  position: relative;
  display: block;
  overflow: hidden;
  z-index: 0;
  border-radius: 3px;

  &:before {
    width: 100%;
    height: 100%;
    z-index: -10;
    content: '';
    position: absolute;
    left: 0;
    top: 0;
    ${(props) => (props.cover ? `background-image: url(${props.cover})` : '')};
    background-size: cover;
    background-position: center;
    filter: blur(5px);
    transform: scale(1.1);
  }
`
const CoverInfo = styled.div`
  display: inline-block;
  width: 100%;
  aspect-ratio: 1;
  background: url(${coverPlaceholder}) no-repeat;
  background-size: 100% 100%;
  background-origin: content-box;
  flex-shrink: 0;

  @media only screen and ${devices.md} {
    width: calc(250px - 150px * ${collapse});
    height: calc(250px - 150px * ${collapse});
    padding: calc(5px * ${collapse});
  }
`
const SongCover = styled.img`
  width: 100%;
  height: 100%;
`
// When the actions are moved but the header is not pinned yet: title and album info on the left,
// actions on the right at the same place as when pinned.
const SongInfo = styled.div<{ pinned?: boolean; actionsMoved?: boolean }>`
  position: relative;
  vertical-align: top;
  color: ${(props) => props.theme.nowPlaying.textPrimaryColor};
  overflow: hidden;
  display: flex;
  flex-direction: column;
  padding: 10px;

  ${({ pinned }) =>
    pinned &&
    `
    width: 100%;
    flex-direction: row;
    justify-content: space-between;
    align-items: center;
    padding: 20px 0 20px 20px;

    > * {
      flex-grow: 1;
    }
  `}

  @media only screen and ${devices.md} {
    height: calc(250px - 150px * ${collapse});
    padding: 20px;

    ${({ pinned }) =>
      pinned &&
      `
      width: 100%;
      flex-direction: row;
      justify-content: space-between;
      align-items: center;
      padding: 20px 0 20px 20px;

      > * {
        flex-grow: 1;
      }
    `}

    ${({ pinned, actionsMoved }) =>
      !pinned &&
      actionsMoved &&
      css`
        display: grid;
        grid-template-columns: 1fr auto;
        grid-template-rows: auto minmax(0, 1fr);
        width: 100%;
        padding-right: 0;

        > ${SongInfoPart2} {
          grid-column: 1;
          grid-row: 2;
        }

        > ${SongActions} {
          grid-column: 2;
          grid-row: 1 / span 2;
          align-self: center;
        }
      `}
  }
`
const fadeTransition = `opacity ${LAYOUT_ANIMATION_DURATION}ms ease`
const SongInfoPart2 = styled.div<{ pinned: boolean; fadedOut: boolean }>`
  padding: 15px 0 5px;
  opacity: ${(props) => (props.fadedOut ? 0 : 1)};
  transition: ${fadeTransition};

  ${({ pinned }) =>
    pinned &&
    `
    padding: 0;

    > :first-child {
      margin-bottom: 5px;
    }
  `}
`
const Title = styled.h2<{ pinned: boolean }>`
  margin-bottom: 5px;
  transition: font-size ${LAYOUT_ANIMATION_DURATION}ms ease;

  ${({ pinned }) =>
    pinned &&
    `
    font-size: 1.1em;
  `}
`
const Artist = styled.h3<{ pinned: boolean }>`
  font-weight: normal;
  font-size: 1.2em;
  transition: font-size ${LAYOUT_ANIMATION_DURATION}ms ease;

  ${({ pinned }) =>
    pinned &&
    `
     font-size: 1em;
  `}
`
const Album = styled.h4`
  font-weight: normal;
  font-style: italic;
  font-size: 1.1em;
  margin-bottom: 3px;
`
const Position = styled.h4`
  font-weight: normal;
  font-style: italic;
  font-size: 0.9em;
  opacity: 0.7;
`
const SongActions = styled.div<{ pinned: boolean; fadedOut: boolean }>`
  flex-grow: 1;
  opacity: ${(props) => (props.fadedOut ? 0 : 1)};
  transition: ${fadeTransition};
  display: flex;
  align-items: flex-end;
  padding-top: 20px;

  > * {
    margin-right: 20px;
  }

  ${({ pinned }) =>
    pinned &&
    `
    flex-grow: 0;
    flex-shrink: 0;
    padding-left: 20px;
  `}

  @media only screen and ${devices.md} {
    padding-top: 0;

    ${({ pinned }) =>
      pinned &&
      `
      flex-grow: 0;
      flex-shrink: 0;
      padding-left: 20px;
    `}
  }
`
