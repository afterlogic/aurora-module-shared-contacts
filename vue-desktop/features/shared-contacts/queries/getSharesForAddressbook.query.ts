import { useQuery } from '@tanstack/vue-query'
import { computed, type Ref } from 'vue'

import { queryClient } from '@/api-client'

import { SHARED_CONTACTS_MODULE } from '../config/moduleName'
import type { AddressbookShareApiEntry } from '../types/addressbookShare'
import { parseAddressbookSharesResponse } from '../utils/parseAddressbookShares'

export interface GetSharesForAddressbookParams {
  Id: string
}

export function getSharesForAddressbookQueryKey(params: GetSharesForAddressbookParams) {
  return [SHARED_CONTACTS_MODULE, 'GetSharesForAddressbook', params] as const
}

export function useGetSharesForAddressbookQuery(
  addressbookId: Ref<string>,
  options?: { enabled?: Ref<boolean> },
) {
  return useQuery({
    queryKey: computed(() => getSharesForAddressbookQueryKey({ Id: addressbookId.value })),
    enabled: options?.enabled ?? computed(() => addressbookId.value !== ''),
    select: parseAddressbookSharesResponse,
  })
}

export async function fetchSharesForAddressbook(
  addressbookId: string,
): Promise<AddressbookShareApiEntry[]> {
  const result = await queryClient.fetchQuery({
    queryKey: getSharesForAddressbookQueryKey({ Id: addressbookId }),
  })

  return parseAddressbookSharesResponse(result)
}
