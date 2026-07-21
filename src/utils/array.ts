export function extraerFilas(res: unknown, paths: string[]): any[] {
  if (Array.isArray(res)) {
    return res
  }

  for (const path of paths) {
    const value = path.split('.').reduce<any>((acc, key) => acc?.[key], res)

    if (Array.isArray(value)) {
      return value
    }
  }

  return []
}
