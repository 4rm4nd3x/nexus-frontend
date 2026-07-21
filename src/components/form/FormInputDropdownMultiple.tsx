import {
  Control,
  Controller,
  FieldPath,
  FieldValues,
  PathValue,
} from 'react-hook-form'
import {
  Box,
  Checkbox,
  Chip,
  FormHelperText,
  InputLabel,
  MenuItem,
  Select,
  SelectChangeEvent,
  Typography,
} from '@mui/material'
import { optionType } from './FormInputDropdown'
import { RegisterOptions } from 'react-hook-form/dist/types/validator'
import React from 'react'
import { Variant } from '@mui/material/styles/createTypography'

type FormInputDropdownMultipleProps<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
> = {
  id: string
  name: TName
  control: Control<TFieldValues>
  label: string
  size?: 'small' | 'medium'
  rules?: Omit<
    RegisterOptions<TFieldValues, TName>,
    'valueAsNumber' | 'valueAsDate' | 'setValueAs' | 'disabled'
  >
  disabled?: boolean
  onChange?: (event: SelectChangeEvent<string[]>) => void
  variant?: 'standard' | 'outlined' | 'filled'
  bgcolor?: string
  options: optionType[]
  labelVariant?: Variant
}

export function FormInputDropdownMultiple<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
>({
  id,
  name,
  control,
  label,
  size = 'small',
  rules,
  disabled,
  onChange,
  variant,
  bgcolor,
  options,
}: FormInputDropdownMultipleProps<TFieldValues, TName>) {
  const generateSelectOptions = (value: string[]) =>
    options.map((option) => (
      <MenuItem key={option.id} value={option.value}>
        <Checkbox checked={value.indexOf(option.value) >= 0} />
        {option.label}
      </MenuItem>
    ))

  return (
    <div className="custom-file-container">
      <label
        htmlFor={id}
        className="text-sm font-medium text-gray-700 dark:text-gray-400 mb-1 block"
      >
        {label}
      </label>
      <Controller
        name={name}
        control={control}
        render={({ field, fieldState: { error } }) => (
          <div className="relative">
            <Select
              id={id}
              name={name}
              className={`form-multiselect ${size === 'small' ? 'form-multiselect-sm' : ''} ${error ? 'border-danger bg-danger/[0.08]' : ''}`}
              sx={{
                width: '100%',
                backgroundColor: 'transparent !important',
                minHeight: size === 'small' ? '32px' : '38px',
                height: 'auto',
                color: 'inherit',
                fontSize: '14px',
                fontWeight: 600,
                fontFamily: 'Nunito, sans-serif',
                '& .MuiOutlinedInput-notchedOutline': {
                  border: 'none !important',
                },
                '& .MuiSelect-select': {
                  padding: '0 12px !important',
                  display: 'flex',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '4px',
                  minHeight: size === 'small' ? '30px' : '36px',
                  color: 'inherit',
                  fontSize: '14px',
                  fontWeight: 600,
                  fontFamily: 'Nunito, sans-serif',
                  '&:focus': {
                    backgroundColor: 'transparent !important',
                  },
                },
              }}
              size={size}
              error={!!error}
              variant={variant}
              renderValue={(selecteds: string[]) => (
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                  {selecteds.map((selected) => (
                    <Chip
                      key={selected}
                      label={
                        options.find((option) => option.value == selected)
                          ?.label
                      }
                      size="small"
                      sx={{
                        height: '20px',
                        backgroundColor: '#eaf1ff',
                        color: '#4361ee',
                        fontWeight: 'bold',
                        fontSize: '11px',
                        '.dark &': {
                          backgroundColor: '#1b2e4b',
                          color: '#888ea8',
                        },
                      }}
                    />
                  ))}
                </Box>
              )}
              onChange={(event) => {
                if (onChange) {
                  onChange(event)
                }
                field.onChange(event)
              }}
              inputRef={field.ref}
              value={field.value}
              disabled={disabled}
              multiple
            >
              {generateSelectOptions(field.value)}
            </Select>

            {!!error && (
              <span className="text-xs text-danger mt-1 block">
                {error?.message}
              </span>
            )}
          </div>
        )}
        defaultValue={[] as PathValue<TFieldValues, TName>}
        rules={rules}
      />
    </div>
  )
}
