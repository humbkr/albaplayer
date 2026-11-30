import type React from 'react'
import { useState } from 'react'
import styled from 'styled-components'
import NowPlayingQueue from 'modules/now_playing/components/NowPlayingQueue'
import NowPlayingHeader, {
  HEADER_ACTIONS_MOVED_THRESHOLD,
  HEADER_COLLAPSE_RANGE,
  HEADER_COLLAPSE_VAR,
  HEADER_PINNED_THRESHOLD,
} from 'modules/now_playing/components/NowPlayingHeader'
import Scroller from 'common/components/Scroller'
import { devices } from 'themes/breakpoints'
import useBreakpoints from 'common/utils/useLayoutBreakpoints'

function NowPlaying() {
  const [headerIsPinned, setHeaderIsPinned] = useState(false)
  const [headerActionsMoved, setHeaderActionsMoved] = useState(false)
  const [contentRef, setContentRef] = useState<HTMLDivElement>()
  const { isMD } = useBreakpoints()

  const onScroll = (e: React.UIEvent<HTMLDivElement, UIEvent>) => {
    if (!isMD || !contentRef) {
      return
    }

    // The header shrinks by the distance scrolled once it reaches the top of the scroller.
    const paddingTop = parseFloat(getComputedStyle(contentRef).paddingTop)
    const scrolledPastTop = e.currentTarget.scrollTop - paddingTop
    const collapse = Math.min(
      Math.max(scrolledPastTop / HEADER_COLLAPSE_RANGE, 0),
      1
    )

    // Set on the DOM directly: re-rendering at each scroll event would re-render the queue too.
    contentRef.style.setProperty(HEADER_COLLAPSE_VAR, collapse.toString())
    setHeaderIsPinned(collapse >= HEADER_PINNED_THRESHOLD)
    setHeaderActionsMoved(collapse >= HEADER_ACTIONS_MOVED_THRESHOLD)
  }

  return (
    <Scroller onScroll={onScroll}>
      <Container
        // @ts-ignore
        ref={setContentRef}
      >
        <NowPlayingHeader
          pinned={isMD && headerIsPinned}
          actionsMoved={isMD && headerActionsMoved}
        />
        <NowPlayingQueueWrapper>
          <NowPlayingQueue contentElement={contentRef} />
        </NowPlayingQueueWrapper>
      </Container>
    </Scroller>
  )
}

export default NowPlaying

const Container = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 10px 10px;
  max-width: ${(props) => props.theme.layout.contentMaxWidth};
  position: relative;
  margin: 0 auto;

  @media only screen and ${devices.sm} {
    padding: 20px 20px;
  }

  @media only screen and ${devices.lg} {
    padding: 30px 50px;
  }
`
const NowPlayingQueueWrapper = styled.div`
  width: 100%;
  padding: 30px 0;

  > h2 {
    margin-bottom: 20px;
  }
`
