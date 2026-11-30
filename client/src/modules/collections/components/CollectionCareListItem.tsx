import styled from 'styled-components'
import { useTranslation } from 'react-i18next'
import Icon from 'common/components/Icon'
import type {
  CollectionConfig,
  CollectionItem,
} from 'modules/collections/utils/collectionConfigs'

export type CollectionCareItem<TItem extends CollectionItem> = {
  item: TItem
  similarEntities: Array<Track | Album | Artist>
  processed: boolean
}

type Props<TItem extends CollectionItem> = {
  config: CollectionConfig<TItem>
  careItem: CollectionCareItem<TItem>
}

function CollectionCareListItem<TItem extends CollectionItem>({
  config,
  careItem,
}: Props<TItem>) {
  const { t } = useTranslation()
  const { item, similarEntities, processed } = careItem
  const subtitle = config.getItemSubtitle(item)

  return (
    <Wrapper>
      <Position>{item.position}</Position>
      <div>
        <div>{config.getItemTitle(item)}</div>
        {subtitle && <Subtitle>{subtitle}</Subtitle>}
      </div>
      <Result>
        {processed && similarEntities.length !== 1 && (
          <NotFound>
            {t('collections.care.notFound')}
            <Icon>close</Icon>
          </NotFound>
        )}
        {processed && similarEntities.length === 1 && (
          <Found>
            {t('collections.care.found')}
            <Icon>done</Icon>
          </Found>
        )}
      </Result>
    </Wrapper>
  )
}

export default CollectionCareListItem

const Wrapper = styled.div`
  display: grid;
  grid-template-columns: 60px auto auto 44px;
  height: ${(props) => props.theme.layout.itemHeight};
  border-bottom: 1px solid ${(props) => props.theme.colors.separator};

  > * {
    align-self: center;
  }
`
const Position = styled.div`
  justify-self: center;
  color: ${(props) => props.theme.colors.textSecondary};
`
const Subtitle = styled.div`
  font-size: 0.8em;
  color: ${(props) => props.theme.colors.textSecondary};
`
const Result = styled.div`
  display: flex;
  align-items: center;
  justify-content: flex-end;

  > div {
    display: flex;
    align-items: center;

    ${Icon} {
      margin-left: 10px;
    }
  }
`
const Found = styled.div`
  color: ${(props) => props.theme.colors.elementHighlightFocus};
`
const NotFound = styled.div`
  color: ${(props) => props.theme.colors.error};
`
