import { useMutation } from '@tanstack/vue-query'

import { postSharedContactsMethod } from '../utils/sharedContactsApi'

export interface LeaveShareParams extends Record<string, unknown> {
  Id: string
}

export function useLeaveShareMutation() {
  return useMutation({
    mutationFn: (params: LeaveShareParams) => postSharedContactsMethod('LeaveShare', params),
  })
}
