import { ref } from 'vue'

import { fetchSharesForAddressbook } from '../queries/getSharesForAddressbook.query'
import type { AddressbookShareApiEntry, AddressbookShareItem, ShareableAddressbook } from '../types/addressbookShare'
import {
  areSharesEqual,
  sortSharesByPublicId,
  toAddressbookShareApiEntry,
  toAddressbookShareItem,
} from '../utils/parseAddressbookShares'

export function useAddressbookSharesState(addressbook: ShareableAddressbook) {
  const savedShares = ref<AddressbookShareApiEntry[]>([])
  const shares = ref<AddressbookShareItem[]>([])
  const loadingAddressbookShares = ref(false)
  const expandedShareKey = ref<string | null>(null)
  const sharesScrollAreaRef = ref<HTMLElement | null>(null)

  function getShareKey(share: AddressbookShareItem): string {
    return share.groupId > 0 ? `group-${share.groupId}` : share.publicId
  }

  function fillUpShares(sourceShares: AddressbookShareApiEntry[]): void {
    shares.value = sourceShares.map(toAddressbookShareItem)
  }

  function getCurrentShares(): AddressbookShareApiEntry[] {
    return shares.value.map(toAddressbookShareApiEntry)
  }

  function hasShareListChanges(): boolean {
    return !areSharesEqual(
      sortSharesByPublicId(getCurrentShares()),
      sortSharesByPublicId(savedShares.value),
    )
  }

  async function loadSharesFromServer(): Promise<AddressbookShareApiEntry[]> {
    loadingAddressbookShares.value = true

    try {
      return await fetchSharesForAddressbook(addressbook.Id)
    } finally {
      loadingAddressbookShares.value = false
    }
  }

  function deleteShare(publicId: string, groupId: number): void {
    if (groupId > 0) {
      shares.value = shares.value.filter((share) => share.groupId !== groupId)
      return
    }

    shares.value = shares.value.filter((share) => share.publicId !== publicId)
  }

  function setShareAccess(share: AddressbookShareItem, access: number): void {
    const shareKey = getShareKey(share)

    shares.value = shares.value.map((item) =>
      getShareKey(item) === shareKey ? { ...item, access } : item,
    )
    expandedShareKey.value = null
  }

  function toggleShareAccessDropdown(share: AddressbookShareItem): void {
    const key = getShareKey(share)
    expandedShareKey.value = expandedShareKey.value === key ? null : key
  }

  return {
    savedShares,
    shares,
    loadingAddressbookShares,
    expandedShareKey,
    sharesScrollAreaRef,
    getShareKey,
    fillUpShares,
    getCurrentShares,
    hasShareListChanges,
    loadSharesFromServer,
    deleteShare,
    setShareAccess,
    toggleShareAccessDropdown,
  }
}
