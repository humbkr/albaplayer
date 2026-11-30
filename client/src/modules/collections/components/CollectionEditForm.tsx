import { useTranslation } from 'react-i18next'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import i18n from 'i18n/i18n'
import { useMemo } from 'react'
import TextField from 'common/components/forms/TextField'

export type CollectionEditFormData = {
  title: string
}

type Props = {
  id?: string
  collection?: { title: string }
  onSubmit: (data: CollectionEditFormData) => void
}

function CollectionEditForm({ id, collection, onSubmit }: Props) {
  const { t } = useTranslation()

  const schema = useMemo(
    () =>
      z.object({
        title: z.string().min(1, i18n.t('common.forms.requiredField')),
      }),
    []
  )

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CollectionEditFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: collection?.title,
    },
  })

  return (
    <form id={id} onSubmit={handleSubmit(onSubmit)}>
      <TextField
        name="title"
        label={t('common.title')}
        required
        register={register}
        error={errors.title?.message}
        autoFocus
        autoComplete="0"
      />
    </form>
  )
}

export default CollectionEditForm
