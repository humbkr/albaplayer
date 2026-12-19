import styled from 'styled-components'
import { useTranslation } from 'react-i18next'
import type { LogEntry, LogLevel } from 'modules/logs/logger'

type Props = {
  entry: LogEntry
  expanded: boolean
  onToggle: (id: string) => void
}

function LogEntryItem({ entry, expanded, onToggle }: Props) {
  const { t } = useTranslation()
  const hasDetails = entry.details !== undefined

  return (
    <Item data-testid="log-entry">
      <Summary
        type="button"
        onClick={() => onToggle(entry.id)}
        disabled={!hasDetails}
        aria-expanded={hasDetails ? expanded : undefined}
      >
        <Time>{new Date(entry.timestamp).toLocaleString()}</Time>
        <Level $level={entry.level}>
          {t(`settings.logs.levels.${entry.level}`)}
        </Level>
        <Category>{t(`settings.logs.categories.${entry.category}`)}</Category>
        <Message>{entry.message}</Message>
      </Summary>
      {expanded && hasDetails && (
        <Details data-testid="log-entry-details">
          {JSON.stringify(entry.details, null, 2)}
        </Details>
      )}
    </Item>
  )
}

export default LogEntryItem

const Item = styled.div`
  border-bottom: 1px solid ${(props) => props.theme.colors.separator};
`

const Summary = styled.button`
  display: flex;
  gap: 10px;
  align-items: baseline;
  width: 100%;
  padding: 6px 4px;
  border: none;
  background: transparent;
  color: ${(props) => props.theme.colors.textPrimary};
  font-size: 0.85em;
  text-align: left;
  cursor: pointer;

  &:disabled {
    cursor: default;
  }

  &:hover:not(:disabled) {
    background-color: ${(props) => props.theme.colors.elementHighlight};
  }
`

const Time = styled.span`
  flex-shrink: 0;
  color: ${(props) => props.theme.colors.textSecondary};
  font-variant-numeric: tabular-nums;
`

const Level = styled.span<{ $level: LogLevel }>`
  flex-shrink: 0;
  width: 70px;
  font-weight: bold;
  color: ${(props) =>
    ({
      info: props.theme.colors.textSecondary,
      warn: props.theme.colors.warning,
      error: props.theme.colors.error,
    })[props.$level]};
`

const Category = styled.span`
  flex-shrink: 0;
  width: 130px;
  color: ${(props) => props.theme.colors.textSecondary};
`

const Message = styled.span`
  overflow-wrap: anywhere;
`

const Details = styled.pre`
  margin: 0 4px 8px;
  padding: 8px;
  overflow-x: auto;
  font-size: 0.8em;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
  user-select: text;
  background-color: ${(props) => props.theme.colors.elementHighlight};
  color: ${(props) => props.theme.colors.textPrimary};
`
