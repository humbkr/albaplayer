import type React from 'react'
import styled from 'styled-components'
import ActionButtonIcon from 'common/components/buttons/ActionButtonIcon'
import type { Option } from 'common/components/forms/SelectContainer'
import SelectContainer from 'common/components/forms/SelectContainer'

type Props = {
  onAddClick: () => void
  sortOptions: Option[]
  sortValue: string
  onSortChange: (event: React.MouseEvent<HTMLSelectElement>) => void
  // Distinct ids: the headers of several collection types can be mounted at the same time.
  sortSelectId: string
}

function CollectionListHeader({
  onAddClick,
  sortOptions,
  sortValue,
  onSortChange,
  sortSelectId,
}: Props) {
  return (
    <Wrapper>
      <Actions>
        <ActionButtonIcon icon="add" onClick={onAddClick} />
      </Actions>
      <Sort>
        <SelectContainer
          id={sortSelectId}
          tabIndex={-1}
          options={sortOptions}
          value={sortValue}
          onChangeHandler={onSortChange}
        />
      </Sort>
    </Wrapper>
  )
}

export default CollectionListHeader

const Wrapper = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: ${(props) => props.theme.layout.itemHeight};
  color: ${(props) => props.theme.colors.textSecondary};
  padding-left: 5px;
  border-bottom: 1px solid ${(props) => props.theme.colors.separator};

  > h2 {
    display: table-cell;
    vertical-align: middle;
    font-size: 1.2em;
  }
`
const Sort = styled.div`
  padding-right: 15px;
`
const Actions = styled.div`
  color: ${(props) => props.theme.buttons.backgroundColor};

  &:hover {
    color: ${(props) => props.theme.buttons.backgroundColorHover};
  }
`
