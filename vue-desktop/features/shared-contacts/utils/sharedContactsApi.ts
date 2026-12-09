import { getAjax } from '@/api/ajax'
import { isFailedApiResult, shouldDisplayApiError } from '@/api/processApiResponse'
import { showErrorByCode } from '@/commons/utils/apiErrors'

import { SHARED_CONTACTS_MODULE } from '../config/moduleName'

export async function postSharedContactsMethod<Params extends Record<string, unknown>>(
  method: string,
  parameters: Params,
): Promise<unknown> {
  const response = await getAjax().post({
    module: SHARED_CONTACTS_MODULE,
    method,
    parameters,
  })

  if (isFailedApiResult(response.Result)) {
    if (shouldDisplayApiError(response.ErrorCode)) {
      showErrorByCode(response)
    }

    throw new Error('SharedContacts API request failed')
  }

  return response.Result
}
