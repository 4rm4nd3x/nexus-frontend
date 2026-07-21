export interface CasbinTypes {
  read: boolean
  create: boolean
  update: boolean
  delete: boolean
  [key: string]: boolean
}
