import { useAppSelector } from 'store/hooks'

/**
 * Whether the given track is the one currently playing. A paused track is not
 * considered as playing.
 */
export default function useIsTrackPlaying(trackId?: string) {
  return useAppSelector(
    (state) =>
      trackId !== undefined &&
      state.player.playing &&
      state.player.track?.id === trackId
  )
}
