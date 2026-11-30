import Select from 'react-select'
import styled, { useTheme } from 'styled-components'
import Label from 'common/components/forms/Label'
import { getSelectedOption } from 'common/components/forms/SelectField'

export type Option = {
  value: string
  label: string
}

type Props = {
  label?: string
  value: string
  onChangeHandler: (value: string) => void
  options: Array<Option>
  id?: string
  tabIndex?: number
}

/**
 * Compact borderless select, for list headers. Its menu looks like the context menus, without the
 * highlight colors of the form selects.
 */
function SelectContainer({
  value,
  onChangeHandler,
  options,
  tabIndex,
  label,
  id = 'select-field',
}: Props) {
  const theme = useTheme()

  return (
    <SelectWrapper>
      {label && <Label htmlFor={id}>{label}</Label>}
      <Select<Option>
        inputId={id}
        tabIndex={tabIndex}
        options={options}
        value={getSelectedOption(options, value)}
        onChange={(option) => {
          if (option) {
            onChangeHandler(option.value)
          }
        }}
        isSearchable={false}
        styles={{
          control: (baseStyles) => ({
            ...baseStyles,
            minHeight: 0,
            border: 0,
            boxShadow: 'none',
            backgroundColor: 'transparent',
            cursor: 'pointer',
          }),
          valueContainer: (baseStyles) => ({
            ...baseStyles,
            padding: 0,
          }),
          singleValue: (baseStyles) => ({
            ...baseStyles,
            margin: 0,
            color: theme.colors.textPrimary,
            fontWeight: 'bold',
          }),
          indicatorSeparator: () => ({
            display: 'none',
          }),
          dropdownIndicator: (baseStyles) => ({
            ...baseStyles,
            padding: '0 0 0 4px',
            color: theme.colors.textPrimary,
            ':hover': {
              color: theme.colors.textPrimary,
            },
            svg: {
              width: '16px',
              height: '16px',
            },
          }),
          menu: (baseStyles) => ({
            ...baseStyles,
            // The selects are on the right side of the headers.
            right: 0,
            width: 'max-content',
            minWidth: '100%',
            overflow: 'hidden',
            borderRadius: '3px',
            border: `1px solid ${theme.colors.contextMenuSeparator}`,
            backgroundColor: theme.colors.contextMenuBackground,
          }),
          menuList: (baseStyles) => ({
            ...baseStyles,
            paddingTop: 0,
            paddingBottom: 0,
          }),
          option: (baseStyles, state) => ({
            ...baseStyles,
            cursor: 'pointer',
            fontWeight: state.isSelected ? 'bold' : 'normal',
            // Focused covers both the mouse hover and the keyboard navigation.
            color: state.isFocused
              ? theme.colors.contextMenuItemHoverText
              : theme.colors.textPrimary,
            backgroundColor: state.isFocused
              ? theme.colors.contextMenuItemHoverBackground
              : 'transparent',
            ':active': {
              backgroundColor: theme.colors.contextMenuItemHoverBackground,
            },
          }),
        }}
      />
    </SelectWrapper>
  )
}

export default SelectContainer

const SelectWrapper = styled.div`
  text-align: right;
`
