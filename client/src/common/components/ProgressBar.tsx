import styled, { css, keyframes } from 'styled-components'

type ProgressBarProps = {
  value: number
  // A max of 0 means the total is not known yet: the bar is displayed full.
  max: number
  label?: string
  // Displays a moving pattern to show that work is still running, even when the bar is full.
  animated?: boolean
}

const STRIPES_SIZE = 16

function ProgressBar({
  value,
  max,
  label,
  animated = false,
}: ProgressBarProps) {
  const isIndeterminate = max <= 0
  const percentage = isIndeterminate ? 100 : Math.min(100, (value / max) * 100)

  return (
    <Wrapper>
      <Track
        role="progressbar"
        aria-valuemin={isIndeterminate ? undefined : 0}
        aria-valuemax={isIndeterminate ? undefined : max}
        aria-valuenow={isIndeterminate ? undefined : value}
        aria-label={label}
      >
        <Fill
          data-testid="progress-bar-fill"
          $animated={animated}
          style={{ width: `${percentage}%` }}
        />
      </Track>
      {label && <Label>{label}</Label>}
    </Wrapper>
  )
}

export default ProgressBar

const moveStripes = keyframes`
  from {
    background-position: 0 0;
  }
  to {
    background-position: ${STRIPES_SIZE}px 0;
  }
`

const Wrapper = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
  width: 100%;
  max-width: 400px;
`
const Track = styled.div`
  width: 100%;
  height: 8px;
  border-radius: 4px;
  overflow: hidden;
  background-color: ${(props) => props.theme.colors.separator};
`
const Fill = styled.div<{ $animated: boolean }>`
  height: 100%;
  border-radius: 4px;
  background-color: ${(props) => props.theme.colors.buttonBackground};
  transition: width 0.3s ease-out;

  ${(props) =>
    props.$animated &&
    css`
      background-image: linear-gradient(
        45deg,
        rgba(255, 255, 255, 0.25) 25%,
        transparent 25%,
        transparent 50%,
        rgba(255, 255, 255, 0.25) 50%,
        rgba(255, 255, 255, 0.25) 75%,
        transparent 75%,
        transparent
      );
      background-size: ${STRIPES_SIZE}px ${STRIPES_SIZE}px;
      animation: ${moveStripes} 0.8s linear infinite;

      @media (prefers-reduced-motion: reduce) {
        animation: none;
      }
    `}
`
const Label = styled.span`
  font-size: 0.85em;
  color: ${(props) => props.theme.colors.textSecondary};
`
