import { useState } from 'react'
import styled from 'styled-components'
import { useTranslation } from 'react-i18next'
import ActionButton from 'common/components/buttons/ActionButton'
import Message, { MessageType } from 'common/components/Message'
import Modal from 'common/components/layout/Modal'

type Props = {
  errors: string[]
}

function ScanErrors({ errors }: Props) {
  const { t } = useTranslation()
  const [isModalOpen, setIsModalOpen] = useState(false)

  if (errors.length === 0) {
    return null
  }

  return (
    <Wrapper data-testid="settings-library-scan-errors">
      <Message type={MessageType.warning}>
        {t('settings.library.scanErrors.message', { count: errors.length })}
      </Message>
      <ActionButton
        testId="settings-library-scan-errors-details"
        onClick={() => setIsModalOpen(true)}
      >
        {t('settings.library.scanErrors.detailsButton')}
      </ActionButton>
      <Modal
        id="settings-library-scan-errors-modal"
        title={t('settings.library.scanErrors.modalTitle')}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        hideActionsButtons
      >
        <ErrorsList>
          {errors.map((error) => (
            <li key={error}>{error}</li>
          ))}
        </ErrorsList>
      </Modal>
    </Wrapper>
  )
}

export default ScanErrors

const Wrapper = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 10px;
`
const ErrorsList = styled.ul`
  max-width: 80vw;
  max-height: 60vh;
  overflow-y: auto;
  padding-left: 20px;
  word-break: break-all;

  > li {
    margin-bottom: 5px;
  }
`
