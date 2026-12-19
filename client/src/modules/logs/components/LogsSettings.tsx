import type React from 'react'
import { useCallback, useMemo, useState } from 'react'
import styled from 'styled-components'
import { useTranslation } from 'react-i18next'
import { Virtuoso } from 'react-virtuoso'
import { contextMenu } from 'react-contexify'
import SettingsTabContent from 'modules/settings/components/SettingsTabContent'
import ActionButtonIcon from 'common/components/buttons/ActionButtonIcon'
import ContextMenu from 'common/components/ContextMenu'
import SelectField, {
  getSelectedOption,
} from 'common/components/forms/SelectField'
import Toggle from 'common/components/forms/Toggle'
import { notify } from 'common/utils/notifications'
import type { LogCategory, LogEntry, LogLevel } from 'modules/logs/logger'
import { MAX_LOG_ENTRIES } from 'modules/logs/logger'
import useLogs from 'modules/logs/hooks/useLogs'
import LogEntryItem from 'modules/logs/components/LogEntryItem'

const ALL = 'all'
const LOGS_ACTIONS_MENU_ID = 'logs-actions-menu'
const LEVELS: LogLevel[] = ['info', 'warn', 'error']
const CATEGORIES: LogCategory[] = [
  'player',
  'lifecycle',
  'network',
  'auth',
  'error',
]

const isUnexpectedStop = (entry: LogEntry) =>
  entry.details?.unexpectedStop === true

function downloadJson(entries: LogEntry[]) {
  const blob = new Blob([JSON.stringify(entries, null, 2)], {
    type: 'application/json',
  })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `alba-logs-${new Date().toISOString().slice(0, 10)}.json`
  link.click()
  URL.revokeObjectURL(url)
}

function LogsSettings() {
  const { t } = useTranslation()
  const { entries, loaded, enabled, setEnabled, clear } = useLogs()

  const [level, setLevel] = useState<string>(ALL)
  const [category, setCategory] = useState<string>(ALL)
  const [unexpectedStopsOnly, setUnexpectedStopsOnly] = useState(false)
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set())

  const levelOptions = [
    { value: ALL, label: t('settings.logs.filters.all') },
    ...LEVELS.map((value) => ({
      value,
      label: t(`settings.logs.levels.${value}`),
    })),
  ]
  const categoryOptions = [
    { value: ALL, label: t('settings.logs.filters.all') },
    ...CATEGORIES.map((value) => ({
      value,
      label: t(`settings.logs.categories.${value}`),
    })),
  ]

  const displayedEntries = useMemo(
    () =>
      entries.filter(
        (entry) =>
          (level === ALL || entry.level === level) &&
          (category === ALL || entry.category === category) &&
          (!unexpectedStopsOnly || isUnexpectedStop(entry))
      ),
    [entries, level, category, unexpectedStopsOnly]
  )

  const toggleExpanded = useCallback((id: string) => {
    setExpandedIds((current) => {
      const next = new Set(current)
      if (next.has(id)) {
        next.delete(id)
      } else {
        next.add(id)
      }

      return next
    })
  }, [])

  const copyEntries = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(entries, null, 2))
      notify(t('settings.logs.copied'), 'success')
    } catch {
      notify(t('settings.logs.copyError'), 'error')
    }
  }

  const clearEntries = () => {
    if (window.confirm(t('settings.logs.clearConfirm'))) {
      clear()
      setExpandedIds(new Set())
    }
  }

  // The menu always opens and greys out what is unavailable: a disabled icon
  // button looks the same as an enabled one, so it seemed broken.
  const actionItems: ContextualActionsItem[] = [
    {
      type: 'item',
      id: 'copy',
      label: t('settings.logs.copy'),
      disabled: entries.length === 0,
      action: copyEntries,
    },
    {
      type: 'item',
      id: 'download',
      label: t('settings.logs.download'),
      disabled: entries.length === 0,
      action: () => downloadJson(entries),
    },
    // Destructive: kept apart from the export actions.
    { type: 'separator', id: 'clear-separator' },
    {
      type: 'item',
      id: 'clear',
      label: t('settings.logs.clear'),
      disabled: entries.length === 0,
      action: clearEntries,
    },
  ]

  const openActionsMenu = (event: React.MouseEvent) => {
    event.preventDefault()
    contextMenu.show({ id: LOGS_ACTIONS_MENU_ID, event })
  }

  return (
    <SettingsTabContent data-testid="settings-logs">
      <Header>
        <h2>{t('settings.logs.title')}</h2>
        <ActionButtonIcon
          icon="more_horiz"
          onClick={openActionsMenu}
          testId="logs-actions-button"
          aria-label={t('settings.logs.moreActions')}
        />
      </Header>
      <ContextMenu id={LOGS_ACTIONS_MENU_ID} menuItems={actionItems} />

      <EnableToggle>
        <Toggle
          checked={enabled}
          onChange={setEnabled}
          label={t('settings.logs.enable')}
          testId="logs-enabled-toggle"
        />
      </EnableToggle>

      <Toolbar>
        <SelectField
          name="logs-level"
          label={t('settings.logs.filters.level')}
          options={levelOptions}
          value={getSelectedOption(levelOptions, level)}
          onChange={(selected) => setLevel(selected?.value ?? ALL)}
        />
        <SelectField
          name="logs-category"
          label={t('settings.logs.filters.category')}
          options={categoryOptions}
          value={getSelectedOption(categoryOptions, category)}
          onChange={(selected) => setCategory(selected?.value ?? ALL)}
        />
        <FilterToggle>
          <Toggle
            checked={unexpectedStopsOnly}
            onChange={setUnexpectedStopsOnly}
            label={t('settings.logs.filters.unexpectedStopsOnly')}
            testId="logs-unexpected-stops-filter"
          />
        </FilterToggle>
      </Toolbar>

      <Count>
        {t('settings.logs.count', {
          count: entries.length,
          max: MAX_LOG_ENTRIES,
        })}
      </Count>

      {loaded && entries.length === 0 && <p>{t('settings.logs.empty')}</p>}
      {loaded && entries.length > 0 && displayedEntries.length === 0 && (
        <p>{t('settings.logs.noMatch')}</p>
      )}
      {displayedEntries.length > 0 && (
        <Virtuoso
          style={{ height: '60vh' }}
          data={displayedEntries}
          computeItemKey={(_, entry) => entry.id}
          itemContent={(_, entry) => (
            <LogEntryItem
              entry={entry}
              expanded={expandedIds.has(entry.id)}
              onToggle={toggleExpanded}
            />
          )}
        />
      )}
    </SettingsTabContent>
  )
}

export default LogsSettings

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
`

const EnableToggle = styled.div`
  margin-bottom: 15px;
`

const Toolbar = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: 15px;
  margin-bottom: 30px;

  > * {
    min-width: 160px;
  }
`

// As tall as the select controls (SelectField), so that the toggle is
// centered on them rather than on their labels.
const FilterToggle = styled.div`
  display: flex;
  align-items: center;
  height: 30px;
`

const Count = styled.p`
  color: ${(props) => props.theme.colors.textSecondary};
  font-size: 0.85em;
`
