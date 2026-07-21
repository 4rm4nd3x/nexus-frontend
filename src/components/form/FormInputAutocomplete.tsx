'use client'

import React from 'react'
import {
  Control,
  Controller,
  FieldPath,
  FieldValues,
  PathValue,
} from 'react-hook-form'
import { Autocomplete, TextField, CircularProgress, Chip } from '@mui/material'
import { RegisterOptions } from 'react-hook-form/dist/types/validator'
import { Icono } from '@/components/Icono'

export interface BaseOptionType {
  id: string
  value: string
  label: string
}

type FormInputAutocompleteProps<
  K extends BaseOptionType,
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
> = {
  id: string
  name: TName
  control: Control<TFieldValues>
  label: string
  multiple?: boolean
  freeSolo?: boolean
  searchIcon?: boolean
  size?: 'small' | 'medium'
  rules?: Omit<
    RegisterOptions<TFieldValues, TName>,
    'valueAsNumber' | 'valueAsDate' | 'setValueAs' | 'disabled'
  >
  disabled?: boolean
  onChange?: (value: any) => void
  options: K[]
  loading?: boolean
  placeholder?: string
}

export const FormInputAutocomplete = <
  K extends BaseOptionType,
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
>({
  id,
  name,
  control,
  label,
  multiple,
  freeSolo,
  searchIcon,
  size = 'small',
  rules,
  disabled,
  onChange,
  options,
  loading,
  placeholder,
}: FormInputAutocompleteProps<K, TFieldValues, TName>) => {
  return (
    <Controller
      name={name}
      control={control}
      defaultValue={(multiple ? [] : null) as PathValue<TFieldValues, TName>}
      rules={rules}
      render={({ field, fieldState: { error } }) => {
        const getSelectedValue = () => {
          if (multiple) {
            return options.filter((opt) =>
              (field.value as any[])?.includes(opt.value)
            )
          }
          return options.find((opt) => opt.value === field.value) || null
        }

        return (
          <Autocomplete
            id={id}
            multiple={multiple}
            freeSolo={freeSolo}
            options={options}
            getOptionLabel={(option) =>
              typeof option === 'string' ? option : option.label
            }
            isOptionEqualToValue={(option, value) =>
              option.value === value.value
            }
            value={getSelectedValue()}
            disabled={disabled}
            loading={loading}
            onChange={(_, newValue) => {
              let val: any
              if (multiple) {
                val = (newValue as any[]).map((v) =>
                  typeof v === 'string' ? v : v.value
                )
              } else {
                val = newValue
                  ? typeof newValue === 'string'
                    ? newValue
                    : (newValue as any).value
                  : null
              }
              field.onChange(val)
              if (onChange) onChange(val)
            }}
            renderInput={(params) => (
              <TextField
                {...params}
                label={label}
                placeholder={placeholder}
                size={size}
                error={!!error}
                helperText={error?.message}
                variant="outlined"
                InputProps={{
                  ...params.InputProps,
                  startAdornment: (
                    <>
                      {searchIcon && <Icono size="sm">search</Icono>}
                      {params.InputProps.startAdornment}
                    </>
                  ),
                  endAdornment: (
                    <>
                      {loading ? (
                        <CircularProgress color="inherit" size={20} />
                      ) : null}
                      {params.InputProps.endAdornment}
                    </>
                  ),
                }}
              />
            )}
            noOptionsText="No se encontraron resultados"
          />
        )
      }}
    />
  )
}
