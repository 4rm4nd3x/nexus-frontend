import { downloadExcel } from 'react-export-table-to-excel'

type ColumnAccessor<T> =
  | keyof T
  | ((row: T) => string | number | boolean | undefined | null)

/* CSV */
export function exportToCSV<T>(
  rows: T[],
  headers: string[],
  columns: ColumnAccessor<T>[],
  fileName: string
) {
  let csv = headers.join(';') + '\n'

  rows.forEach((row) => {
    csv +=
      columns
        .map((c) => {
          if (typeof c === 'function') return String(c(row) ?? '')
          return String(row[c] ?? '')
        })
        .join(';') + '\n'
  })

  const blob = new Blob([csv], {
    type: 'text/csv;charset=utf-8;',
  })

  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = `${fileName}.csv`
  link.click()
}

/* EXCEL */
type ExcelCell = string | number | boolean

export function exportToExcel<T extends Record<string, any>>(
  rows: T[],
  headers: readonly string[],
  columns: readonly ColumnAccessor<T>[],
  fileName: string
) {
  const body = rows.map((row) => {
    const obj: Record<string, ExcelCell> = {}

    columns.forEach((c, idx) => {
      if (typeof c === 'function') {
        obj[`col_${idx}`] = (c(row) ?? '') as ExcelCell
      } else {
        obj[c as string] = row[c]
      }
    })

    return obj
  })

  downloadExcel({
    fileName,
    sheet: fileName,
    tablePayload: {
      header: [...headers],
      body,
    },
  })
}

/* PRINT */

export function exportToPrint<T extends Record<string, any>>(
  rows: T[],
  headers: readonly string[],
  columns: readonly ColumnAccessor<T>[],
  title: string
) {
  let html = `<h2>${title}</h2>`
  html += `<table border="1" style="border-collapse:collapse;width:100%">`

  html += `<thead><tr>`
  headers.forEach((h) => (html += `<th>${h}</th>`))
  html += `</tr></thead><tbody>`

  rows.forEach((row) => {
    html += `<tr>`
    columns.forEach((c) => {
      let val: string | number | boolean | undefined | null
      if (typeof c === 'function') {
        val = c(row)
      } else {
        val = row[c]
      }
      html += `<td>${val ?? ''}</td>`
    })
    html += `</tr>`
  })

  html += `</tbody></table>`

  const win = window.open('', '', 'width=900,height=700')
  win?.document.write(html)
  win?.document.close()
  win?.print()
}
