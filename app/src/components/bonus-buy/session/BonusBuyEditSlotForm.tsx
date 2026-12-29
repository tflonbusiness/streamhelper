import { Box, Stack, TextField } from '@mui/material'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { styled } from '@mui/material/styles'
import { yupResolver } from '@hookform/resolvers/yup'
import { useEffect } from 'react'
import { Controller, useForm } from 'react-hook-form'
import type { BonusBuySlot } from '@/api/bonus-buy'
import {
  type EditBonusBuySlotFormValues,
  createEditBonusBuySlotFormSchema,
} from '@/lib/bonus-buy-validation'
import { buildBonusBuyMoneyInputSlotProps } from '@/components/bonus-buy/bonus-buy-money-input'
import { BonusBuySlotNameField } from '@/components/bonus-buy/BonusBuySlotNameField'
import { sanitizeDecimalInput } from '@/lib/bonus-buy-format'

export type BonusBuyEditSlotFormProps = {
  formId: string
  slot: BonusBuySlot | null
  currencyCode: string
  onSubmit: (values: EditBonusBuySlotFormValues) => void
  onValidChange?: (isValid: boolean) => void
}

const emptyValues: EditBonusBuySlotFormValues = {
  name: '',
  providerName: '',
  purchaseAmount: '',
  winAmount: '',
}

const StyledFormStack = styled(Stack)(({ theme }) => ({
  gap: theme.spacing(2),
  marginTop: theme.spacing(1),
}))

const StyledTextField = styled(TextField)(({ theme }) => ({
  '& .MuiOutlinedInput-root': {
    backgroundColor: theme.palette.background.default,
  },
}))

export const BonusBuyEditSlotForm = (props: BonusBuyEditSlotFormProps) => {
  const { t } = useTranslation()
  const validationSchema = useMemo(
    () => createEditBonusBuySlotFormSchema(t),
    [t],
  )
  const {
    control,
    handleSubmit,
    reset,
    formState: { isValid },
  } = useForm({
    defaultValues: emptyValues,
    resolver: yupResolver(validationSchema),
    mode: 'onChange',
  })

  useEffect(() => {
    if (props.slot) {
      reset({
        name: props.slot.name,
        providerName: props.slot.providerName ?? '',
        purchaseAmount: props.slot.purchaseAmount,
        winAmount: props.slot.winAmount ?? '',
      })
    }
  }, [props.slot, reset])

  const { onValidChange } = props
  useEffect(() => {
    onValidChange?.(isValid)
  }, [isValid, onValidChange])

  return (
    <Box
      component="form"
      id={props.formId}
      onSubmit={handleSubmit(props.onSubmit)}
      noValidate
    >
      <StyledFormStack>
        <Controller
          name="name"
          control={control}
          render={({ field, fieldState }) => (
            <BonusBuySlotNameField
              value={field.value}
              onChange={field.onChange}
              error={Boolean(fieldState.error)}
              helperText={fieldState.error?.message}
              autoFocus
            />
          )}
        />
        <Controller
          name="providerName"
          control={control}
          render={({ field, fieldState }) => (
            <StyledTextField
              {...field}
              label={t('common.usernameNote')}
              error={Boolean(fieldState.error)}
              helperText={fieldState.error?.message}
              fullWidth
            />
          )}
        />
        <Controller
          name="purchaseAmount"
          control={control}
          render={({ field, fieldState }) => (
            <StyledTextField
              {...field}
              label={t('common.purchase')}
              type="text"
              onChange={(event) =>
                field.onChange(sanitizeDecimalInput(event.target.value))
              }
              slotProps={buildBonusBuyMoneyInputSlotProps(props.currencyCode)}
              error={Boolean(fieldState.error)}
              helperText={fieldState.error?.message}
              fullWidth
            />
          )}
        />
        <Controller
          name="winAmount"
          control={control}
          render={({ field, fieldState }) => (
            <StyledTextField
              {...field}
              label={t('common.win')}
              type="text"
              placeholder={t('bonusBuy.winEmptyIfPending')}
              onChange={(event) =>
                field.onChange(sanitizeDecimalInput(event.target.value))
              }
              slotProps={buildBonusBuyMoneyInputSlotProps(props.currencyCode)}
              error={Boolean(fieldState.error)}
              helperText={fieldState.error?.message}
              fullWidth
            />
          )}
        />
      </StyledFormStack>
    </Box>
  )
}
