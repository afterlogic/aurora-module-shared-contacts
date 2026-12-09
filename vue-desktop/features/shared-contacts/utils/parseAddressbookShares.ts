import type { AddressbookShareApiEntry, AddressbookShareItem } from '../types/addressbookShare'

function readInt(value: unknown, defaultValue = 0): number {
  const parsed = typeof value === 'number' ? value : Number(value)

  if (!Number.isFinite(parsed)) {
    return defaultValue
  }

  return Math.trunc(parsed)
}

function readBool(value: unknown, defaultValue = false): boolean {
  if (value === true || value === 'true' || value === 'True') {
    return true
  }

  if (value === false || value === 'false' || value === 'False') {
    return false
  }

  return defaultValue
}

function parseShareEntry(entry: unknown): AddressbookShareApiEntry | null {
  if (!entry || typeof entry !== 'object') {
    return null
  }

  const record = entry as Record<string, unknown>
  const publicId = typeof record.PublicId === 'string' ? record.PublicId : ''

  if (publicId === '') {
    return null
  }

  const share: AddressbookShareApiEntry = {
    PublicId: publicId,
    Access: readInt(record.Access),
  }

  const groupId = readInt(record.GroupId, 0)

  if (groupId > 0) {
    share.GroupId = groupId
    share.IsGroup = true
  }

  if (readBool(record.IsAll)) {
    share.IsAll = true
  }

  return share
}

export function parseAddressbookSharesResponse(result: unknown): AddressbookShareApiEntry[] {
  if (!Array.isArray(result)) {
    return []
  }

  return result
    .map(parseShareEntry)
    .filter((entry): entry is AddressbookShareApiEntry => entry != null)
}

export function toAddressbookShareItem(entry: AddressbookShareApiEntry): AddressbookShareItem {
  return {
    publicId: entry.PublicId,
    groupId: entry.GroupId ?? 0,
    isAllUsersGroup: entry.IsAll === true,
    access: entry.Access,
  }
}

export function toAddressbookShareApiEntry(item: AddressbookShareItem): AddressbookShareApiEntry {
  if (item.groupId > 0) {
    return {
      PublicId: item.publicId,
      Access: item.access,
      IsAll: item.isAllUsersGroup,
      IsGroup: true,
      GroupId: item.groupId,
    }
  }

  return {
    PublicId: item.publicId,
    Access: item.access,
  }
}

export function sortSharesByPublicId<T extends { PublicId: string }>(shares: T[]): T[] {
  return [...shares].sort((left, right) => left.PublicId.localeCompare(right.PublicId))
}

export function areSharesEqual(
  left: AddressbookShareApiEntry[],
  right: AddressbookShareApiEntry[],
): boolean {
  const sortedLeft = sortSharesByPublicId(left)
  const sortedRight = sortSharesByPublicId(right)

  if (sortedLeft.length !== sortedRight.length) {
    return false
  }

  return sortedLeft.every((entry, index) => {
    const other = sortedRight[index]!

    return (
      entry.PublicId === other.PublicId &&
      entry.Access === other.Access &&
      (entry.GroupId ?? 0) === (other.GroupId ?? 0) &&
      (entry.IsAll ?? false) === (other.IsAll ?? false) &&
      (entry.IsGroup ?? false) === (other.IsGroup ?? false)
    )
  })
}
