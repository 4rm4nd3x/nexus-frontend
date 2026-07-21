'use client'

import {
  Control,
  Controller,
  FieldPath,
  FieldValues,
  PathValue,
} from 'react-hook-form'
import { RegisterOptions } from 'react-hook-form/dist/types/validator'
import React from 'react'
import clsx from 'clsx'

export interface optionType {
  id: string
  value: string
  label: string
}

type FormInputDropdownProps<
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
  onChange?: (value: string | null) => void
  clearable?: boolean
  placeholder?: string
  error?: string
  fullWidth?: boolean
  options: optionType[]
}

export function FormInputDropdown<
  TFieldValues extends FieldValues,
  TName extends FieldPath<TFieldValues>,
>({
  id,
  name,
  control,
  label,
  error,
  size = 'small',
  rules,
  disabled,
  onChange,
  fullWidth = true,
  options,
  placeholder,
}: FormInputDropdownProps<TFieldValues, TName>) {
  return (
    <div className={clsx(fullWidth && 'w-full', error && 'has-error')}>
      <label htmlFor={id} className="form-label">
        {label}
      </label>
      <Controller
        name={name}
        control={control}
        render={({ field, fieldState: { error: fieldError } }) => (
          <div className="relative">
            <select
              id={id}
              disabled={disabled}
              className={`form-select w-full ${fieldError ? '!border-danger text-danger' : ''} ${
                size === 'small' ? 'form-select-sm' : ''
              }`}
              {...field}
              onChange={(e) => {
                const val = e.target.value
                field.onChange(val)
                if (onChange) {
                  onChange(val)
                }
              }}
            >
              <option value="">{placeholder || 'Seleccione una opción'}</option>
              {options.map((opt) => (
                <option key={opt.id} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>

            {!!fieldError && (
              <span className="text-xs text-danger mt-1 block">
                {fieldError?.message}
              </span>
            )}
          </div>
        )}
        defaultValue={'' as PathValue<TFieldValues, TName>}
        rules={rules}
      />
    </div>
  )
}
