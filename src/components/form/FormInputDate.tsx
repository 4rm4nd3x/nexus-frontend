import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs'
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider'
import {
  Control,
  Controller,
  FieldPath,
  FieldValues,
  PathValue,
} from 'react-hook-form'
import { DatePicker } from '@mui/x-date-pickers/DatePicker'
import { RegisterOptions } from 'react-hook-form/dist/types/validator'
import 'dayjs/locale/es-mx'
import { validarFechaFormato } from '@/utils/fechas'
import { Variant } from '@mui/material/styles/createTypography'
import dayjs, { Dayjs } from 'dayjs'

type FormDatePickerProps<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
> = {
  id: string
  name: TName
  control: Control<TFieldValues>
  label: string
  size?: 'small' | 'medium'
  format?: string
  disabled?: boolean
  rules?: Omit<
    RegisterOptions<TFieldValues, TName>,
    'valueAsNumber' | 'valueAsDate' | 'setValueAs' | 'disabled'
  >
  bgcolor?: string
  minDate?: Dayjs
  maxDate?: Dayjs
  labelVariant?: Variant
  desktopModeMediaQuery?: string
  clearable?: boolean
}

export function FormInputDate<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
>({
  id,
  name,
  control,
  label,
  size = 'small',
  format = 'DD/MM/YYYY',
  disabled,
  rules,
  bgcolor,
  minDate,
  maxDate,
  desktopModeMediaQuery = '',
  clearable,
}: FormDatePickerProps<TFieldValues, TName>) {
  return (
    <div className="custom-file-container">
      <label htmlFor={id} className="form-label">
        {label}
      </label>
      <Controller
        name={name}
        control={control}
        render={({ field, fieldState: { error } }) => (
          <div className="relative">
            <LocalizationProvider
              dateAdapter={AdapterDayjs}
              adapterLocale={'es-mx'}
            >
              <DatePicker
                onChange={(value) => {
                  field.onChange(value ? dayjs(value).format(format) : null)
                }}
                value={field.value ? dayjs(field.value) : null}
                ref={field.ref}
                minDate={minDate}
                maxDate={maxDate}
                disabled={disabled}
                desktopModeMediaQuery={desktopModeMediaQuery}
                sx={{ width: '100%' }}
                slotProps={{
                  textField: {
                    id,
                    size,
                    name,
                    error: !!error,
                    InputProps: {
                      className: `form-input ${size === 'small' ? 'form-input-sm' : ''} ${error ? 'border-danger bg-danger/[0.08]' : ''}`,
                      sx: {
                        height: size === 'small' ? '32px' : '38px',
                        backgroundColor: 'transparent !important',
                        color: 'inherit',
                        '& .MuiOutlinedInput-notchedOutline': {
                          border: 'none !important',
                        },
                        '& .MuiInputBase-input': {
                          padding: '0 !important',
                          height: '100%',
                          display: 'flex',
                          alignItems: 'center',
                          color: 'inherit',
                          fontSize: '14px',
                          fontWeight: 600,
                          fontFamily: 'Nunito, sans-serif',
                        },
                      },
                    },
                    sx: {
                      width: '100%',
                      '& .MuiOutlinedInput-root': {
                        paddingRight: '0 !important',
                      },
                      marginTop: 0,
                    },
                  },
                  field: {
                    clearable: clearable,
                    onClear: () => field.onChange(null),
                    sx: { width: '100%', bgcolor: bgcolor },
                  },
                }}
              />
            </LocalizationProvider>
            {!!error && (
              <span className="text-xs text-danger mt-1 block">
                {error?.message}
              </span>
            )}
          </div>
        )}
        rules={{
          ...{
            validate: (val?: string) => {
              if (val && !validarFechaFormato(val, format)) {
                return 'La fecha no es válida'
              }
            },
          },
          ...rules,
        }}
        defaultValue={'' as PathValue<TFieldValues, TName>}
      />
    </div>
  )
}
