export interface AddressbookShareApiEntry {
  PublicId: string
  Access: number
  GroupId?: number
  IsAll?: boolean
  IsGroup?: boolean
}

export interface AddressbookShareItem {
  publicId: string
  groupId: number
  isAllUsersGroup: boolean
  access: number
}

export interface ShareableAddressbook {
  Id: string
  DisplayName?: string
  Shared?: boolean
  Shares?: AddressbookShareApiEntry[]
}
