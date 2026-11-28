import { useMemo, useState } from 'react'
import styled from 'styled-components'
import { useTranslation } from 'react-i18next'
import dayjs from 'dayjs'
import { useAppDispatch, useAppSelector } from 'store/hooks'
import VirtualList from 'common/components/virtualLists/VirtualList'
import Icon from 'common/components/Icon'
import ActionButton from 'common/components/buttons/ActionButton'
import LoaderPulse from 'common/components/LoaderPulse'
import {
  COLLECTION_PANE,
  libraryCollectionChangePane,
} from 'modules/collections/store'
import type {
  LibraryCollectionConfig,
  LibraryCollectionItem,
} from 'modules/collections/utils/libraryCollectionConfigs'
import type { LibraryCollectionCareItem } from './LibraryCollectionCareListItem'
import LibraryCollectionCareListItem from './LibraryCollectionCareListItem'

type Props<TItem extends LibraryCollectionItem> = {
  config: LibraryCollectionConfig<TItem>
}

/**
 * Tries to find the items of a collection again in the library, for collections that have become
 * de-synchronised from it (e.g. after a library reset). Items with a single match are replaced.
 */
function LibraryCollectionCarePane<TItem extends LibraryCollectionItem>({
  config,
}: Props<TItem>) {
  const { t } = useTranslation()
  const dispatch = useAppDispatch()

  const library = useAppSelector((state) => state.library)
  const collection = config.useGetCurrentCollection()
  const updateCollectionItems = config.useUpdateCollectionItems()

  const [processing, setProcessing] = useState(false)
  const [processed, setProcessed] = useState(false)
  const [careItems, setCareItems] = useState<
    LibraryCollectionCareItem<TItem>[]
  >(
    collection?.items.map((item) => ({
      item,
      similarEntities: [],
      processed: false,
    })) ?? []
  )

  // VirtualList only passes the item display props, bind the configuration here.
  const CareListItem = useMemo(
    () =>
      function ({ item }: { item: LibraryCollectionCareItem<TItem> }) {
        return <LibraryCollectionCareListItem config={config} careItem={item} />
      },
    [config]
  )

  if (!collection) {
    return null
  }

  const processItems = () => {
    setProcessing(true)

    const processedItems = careItems.map((careItem) => ({
      ...careItem,
      similarEntities: config.findSimilarEntities(careItem.item, library),
      processed: true,
    }))

    // Only replace items with a single match. In a future version we will have to let the user
    // select the replacement in case of multiple hits.
    const fixedItems = processedItems.map(({ item, similarEntities }) =>
      similarEntities.length === 1
        ? config.createItemFromEntity(
            similarEntities[0],
            item.position,
            library
          )
        : item
    )

    updateCollectionItems(fixedItems, collection.id)

    setCareItems(processedItems)
    setProcessing(false)
    setProcessed(true)
  }

  const processedCount = careItems.filter((item) => item.processed).length
  const collectionDate = dayjs.unix(collection.dateCreated).format('YYYY-MM-DD')

  return (
    <Wrapper>
      <Header>
        <BackButton
          aria-label={t('common.back')}
          onClick={() =>
            dispatch(
              libraryCollectionChangePane({
                type: config.type,
                pane: COLLECTION_PANE.detail,
              })
            )
          }
        >
          <BackButtonIcon size={40}>navigate_before</BackButtonIcon>
        </BackButton>
        <Info>
          <Title>{collection.title}</Title>
          <Subtitle>
            {collectionDate} -{' '}
            {t(`${config.i18nPrefix}.itemsCount`, {
              count: collection.items.length,
            })}
          </Subtitle>
        </Info>
      </Header>
      <Main>
        <Description>
          <Strong>{t('collections.care.experimental')}:</Strong>{' '}
          {t(`${config.i18nPrefix}.care.description`)}
        </Description>
        <Actions>
          <ActionButton raised onClick={processItems} disabled={processing}>
            {t('collections.care.start')}
          </ActionButton>
          {processing && <LoaderPulse />}
          {(processing || processed) && (
            <Counter>
              {processedCount} / {careItems.length}
            </Counter>
          )}
        </Actions>
        <ListWrapper>
          <VirtualList
            ref={null}
            items={careItems}
            itemDisplay={CareListItem}
            currentPosition={0}
            onItemClick={() => null}
            onKeyDown={() => null}
          />
        </ListWrapper>
      </Main>
    </Wrapper>
  )
}

export default LibraryCollectionCarePane

const Wrapper = styled.div`
  display: flex;
  flex-direction: column;
  vertical-align: top;
  overflow: hidden;
  height: 100%;
`
const Header = styled.div`
  display: flex;
  align-items: center;
  height: ${(props) => props.theme.layout.itemHeight};
  border-bottom: 1px solid ${(props) => props.theme.colors.separator};
`
const BackButton = styled.button`
  border: 0;
  background-color: transparent;
`
const BackButtonIcon = styled(Icon)`
  height: ${(props) => props.theme.layout.itemHeight};
  width: ${(props) => props.theme.layout.itemHeight};
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${(props) => props.theme.colors.textPrimary};

  &:hover {
    cursor: pointer;
    color: ${(props) => props.theme.colors.elementHighlightFocus};
  }
`
const Info = styled.div`
  display: inline-block;
`
const Title = styled.h1`
  font-size: 1.3em;
`
const Subtitle = styled.p`
  font-size: 0.8em;
  margin-top: 2px;
  font-weight: normal;
  color: ${(props) => props.theme.colors.textSecondary};
`
const Main = styled.main`
  flex-grow: 1;
  display: flex;
  flex-direction: column;
`
const Description = styled.p`
  padding: 15px;
  color: ${(props) => props.theme.colors.textSecondary};
`
const Strong = styled.span`
  font-weight: bold;
  color: ${(props) => props.theme.colors.textPrimary};
`
const Actions = styled.div`
  display: flex;
  align-items: center;
  padding: 5px 15px 30px;

  > * {
    margin-right: 10px;
  }
`
const Counter = styled.div`
  color: ${(props) => props.theme.colors.textSecondary};
`
const ListWrapper = styled.div`
  flex-grow: 1;
`
