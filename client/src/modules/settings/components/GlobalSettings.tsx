import styled from 'styled-components'
import type { ThemeMode } from 'themes'
import type { HighlightColorId } from 'themes/highlightColors'
import { highlightColors } from 'themes/highlightColors'
import { setTheme } from 'modules/settings/store'
import { useAppDispatch, useAppSelector } from 'store/hooks'
import { useTranslation } from 'react-i18next'
import Icon from 'common/components/Icon'
import SelectField, {
  getSelectedOption,
} from 'common/components/forms/SelectField'

const themeModes: ThemeMode[] = ['system', 'light', 'dark']

function GlobalSettings() {
  const { t } = useTranslation()
  const theme = useAppSelector((state) => state.settings.theme)
  const dispatch = useAppDispatch()

  const modeOptions = themeModes.map((mode) => ({
    value: mode,
    label: t(`settings.global.themeModes.${mode}`),
  }))

  return (
    <Block data-testid="settings-theme">
      <h2>{t('settings.global.theme')}</h2>
      <Field>
        <SelectField
          data-testid="settings-theme-mode-select"
          aria-label={t('settings.global.themeMode')}
          options={modeOptions}
          value={getSelectedOption(modeOptions, theme.mode)}
          onChange={(selected) => {
            if (selected) {
              dispatch(setTheme({ ...theme, mode: selected.value }))
            }
          }}
        />
      </Field>
      <h3>{t('settings.global.highlightColor')}</h3>
      <Swatches
        role="radiogroup"
        aria-label={t('settings.global.highlightColor')}
      >
        {Object.entries(highlightColors).map(([id, color]) => {
          const isSelected = theme.highlight === id

          return (
            <Swatch
              key={id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              aria-label={t(`settings.global.highlightColors.${id}`)}
              title={t(`settings.global.highlightColors.${id}`)}
              swatchColor={color.main}
              onClick={() =>
                dispatch(
                  setTheme({ ...theme, highlight: id as HighlightColorId })
                )
              }
            >
              {isSelected && <Icon size={20}>check</Icon>}
            </Swatch>
          )
        })}
      </Swatches>
      <h3>{t('settings.global.accessibility')}</h3>
      <CheckboxField>
        <input
          type="checkbox"
          id="settings-theme-high-contrast"
          checked={theme.highContrast}
          onChange={(event) =>
            dispatch(setTheme({ ...theme, highContrast: event.target.checked }))
          }
        />
        <label htmlFor="settings-theme-high-contrast">
          {t('settings.global.highContrast')}
        </label>
      </CheckboxField>
    </Block>
  )
}

export default GlobalSettings

const Block = styled.div`
  margin-top: 30px;

  > h2 {
    margin-bottom: 15px;
  }

  > h3 {
    margin: 25px 0 15px;
    font-size: 1em;
  }

  > p {
    margin-bottom: 10px;
  }
`
const Field = styled.div`
  max-width: 300px;
`
const CheckboxField = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  color: ${(props) => props.theme.colors.textPrimary};

  > input {
    width: 16px;
    height: 16px;
    accent-color: ${(props) => props.theme.colors.buttonBackground};
    cursor: pointer;
  }

  > label {
    cursor: pointer;
  }
`
const Swatches = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
`
const Swatch = styled.button<{ swatchColor: string }>`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border: none;
  border-radius: 50%;
  background-color: ${(props) => props.swatchColor};
  color: ${(props) => props.theme.colors.buttonText};
  cursor: pointer;

  &[aria-checked='true'] {
    box-shadow:
      0 0 0 2px ${(props) => props.theme.colors.background},
      0 0 0 4px ${(props) => props.swatchColor};
  }
`
