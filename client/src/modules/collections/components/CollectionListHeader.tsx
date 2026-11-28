import styled from 'styled-components'
import ActionButtonIcon from 'common/components/buttons/ActionButtonIcon'

type Props = {
  title: string
  onAddClick: () => void
}

function CollectionListHeader({ title, onAddClick }: Props) {
  return (
    <Wrapper>
      <h2>{title}</h2>
      <Actions>
        <ActionButtonIcon icon="add" onClick={onAddClick} />
      </Actions>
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
  padding-left: 15px;

  > h2 {
    display: table-cell;
    vertical-align: middle;
    font-size: 1.2em;
  }
`
const Actions = styled.div`
  color: ${(props) => props.theme.buttons.backgroundColor};

  &:hover {
    color: ${(props) => props.theme.buttons.backgroundColorHover};
  }
`
