import type React from 'react'
import styled from 'styled-components'

type Props = {
  checked: boolean
  onChange: (checked: boolean) => void
  label?: React.ReactNode
  disabled?: boolean
  name?: string
  testId?: string
}

/**
 * On / off switch. A native checkbox with the switch role, visually hidden
 * behind the track: keyboard (Space), focus and screen readers work as for
 * any form control.
 */
function Toggle({
  checked,
  onChange,
  label,
  disabled = false,
  name,
  testId,
}: Props) {
  return (
    <Container $disabled={disabled}>
      <Input
        type="checkbox"
        role="switch"
        name={name}
        checked={checked}
        disabled={disabled}
        onChange={(event) => onChange(event.target.checked)}
        data-testid={testId}
      />
      <Track aria-hidden="true">
        <Knob />
      </Track>
      {label && <span>{label}</span>}
    </Container>
  )
}

export default Toggle

const TRACK_WIDTH = 34
const TRACK_HEIGHT = 20
const KNOB_MARGIN = 2
const KNOB_SIZE = TRACK_HEIGHT - 2 * KNOB_MARGIN

const Container = styled.label<{ $disabled: boolean }>`
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 10px;
  cursor: ${(props) => (props.$disabled ? 'default' : 'pointer')};
  opacity: ${(props) => (props.$disabled ? 0.5 : 1)};
`

// Hidden but still focusable and clickable through the label.
const Input = styled.input`
  position: absolute;
  width: 1px;
  height: 1px;
  margin: 0;
  opacity: 0;
`

const Knob = styled.span`
  position: absolute;
  top: ${KNOB_MARGIN}px;
  left: ${KNOB_MARGIN}px;
  width: ${KNOB_SIZE}px;
  height: ${KNOB_SIZE}px;
  border-radius: 50%;
  background-color: #fff;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.3);
  transition: transform 0.2s ease;
`

const Track = styled.span`
  position: relative;
  flex-shrink: 0;
  width: ${TRACK_WIDTH}px;
  height: ${TRACK_HEIGHT}px;
  border-radius: ${TRACK_HEIGHT / 2}px;
  background-color: ${(props) => props.theme.colors.textSecondary};
  transition: background-color 0.2s ease;

  input:checked + & {
    background-color: ${(props) => props.theme.colors.buttonBackground};
  }

  input:checked + & ${Knob} {
    transform: translateX(${TRACK_WIDTH - KNOB_SIZE - 2 * KNOB_MARGIN}px);
  }

  input:focus-visible + & {
    outline: 2px solid ${(props) => props.theme.colors.buttonBackgroundHover};
    outline-offset: 2px;
  }

  @media (prefers-reduced-motion: reduce) {
    &,
    ${Knob} {
      transition: none;
    }
  }
`
