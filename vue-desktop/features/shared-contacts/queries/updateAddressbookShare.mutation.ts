import { useMutation } from '@tanstack/vue-query'

import type { AddressbookShareApiEntry } from '../types/addressbookShare'
import { postSharedContactsMethod } from '../utils/sharedContactsApi'

export interface UpdateAddressbookShareParams extends Record<string, unknown> {
  Id: string
  Shares: AddressbookShareApiEntry[]
}

export function useUpdateAddressbookShareMutation() {
  return useMutation({
    mutationFn: (params: UpdateAddressbookShareParams) =>
      postSharedContactsMethod('UpdateAddressbookShare', params),
  })
}
