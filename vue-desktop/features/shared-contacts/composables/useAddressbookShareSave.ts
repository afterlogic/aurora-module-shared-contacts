import { computed, ref } from 'vue'

import { useModal } from '@/commons/composables/useModal'
import { useModalInstance } from '@/commons/composables/useModalInstance'
import { showReport } from '@/commons/composables/useReportPanel'
import { t } from '@/commons/i18n/i18n'
import { ModalDismissedError } from '@/commons/store/modal.types'

import { useUpdateAddressbookShareMutation } from '../queries/updateAddressbookShare.mutation'
import type { AddressbookShareApiEntry, ShareableAddressbook } from '../types/addressbookShare'
import { areSharesEqual, sortSharesByPublicId } from '../utils/parseAddressbookShares'

type SaveFlowState = 'idle' | 'checking' | 'saving'

export function useAddressbookShareSave(options: {
  addressbook: ShareableAddressbook
  savedShares: { value: AddressbookShareApiEntry[] }
  getCurrentShares: () => AddressbookShareApiEntry[]
  fillUpShares: (shares: AddressbookShareApiEntry[]) => void
  loadSharesFromServer: () => Promise<AddressbookShareApiEntry[]>
  hasShareListChanges: () => boolean
  hasPendingTeammateInput: () => boolean
  getPendingTeammateEmail: () => string
  onPendingTeammateConfirmDismissed: () => void
}) {
  const modal = useModal()
  const { resolve, reject } = useModalInstance()
  const updateAddressbookShareMutation = useUpdateAddressbookShareMutation()

  const saveFlowState = ref<SaveFlowState>('idle')
  const isSaving = computed(() => saveFlowState.value !== 'idle')

  function hasChanges(): boolean {
    return options.hasShareListChanges() || options.hasPendingTeammateInput()
  }

  async function cancelPopup(): Promise<void> {
    if (isSaving.value) {
      return
    }

    if (hasChanges()) {
      try {
        await modal.confirm({
          message: t('COREWEBCLIENT/CONFIRM_DISCARD_CHANGES'),
        })
      } catch {
        return
      }
    }

    reject(new ModalDismissedError())
  }

  async function confirmedSaveShares(): Promise<void> {
    saveFlowState.value = 'saving'

    try {
      await updateAddressbookShareMutation.mutateAsync({
        Id: options.addressbook.Id,
        Shares: options.getCurrentShares(),
      })

      showReport(t('SHAREDCONTACTS/INFO_SHARING_STATUS_UPDATED'))
      resolve()
    } catch {
      // Error already shown by API wrapper.
    } finally {
      saveFlowState.value = 'idle'
    }
  }

  async function saveShares(): Promise<void> {
    if (options.hasPendingTeammateInput()) {
      try {
        await modal.confirm({
          message: t('SHAREDCONTACTS/CONFIRM_SAVE_SHARES_WITHOUT_LAST_EMAIL', {
            EMAIL: options.getPendingTeammateEmail(),
          }),
        })
      } catch {
        options.onPendingTeammateConfirmDismissed()
        return
      }
    }

    await confirmedSaveShares()
  }

  async function checkAndSaveShares(): Promise<void> {
    if (isSaving.value) {
      return
    }

    saveFlowState.value = 'checking'

    try {
      const sharesFromServer = sortSharesByPublicId(await options.loadSharesFromServer())
      const originalShares = sortSharesByPublicId(options.savedShares.value)

      if (!areSharesEqual(sharesFromServer, originalShares)) {
        try {
          await modal.alert({
            message: t('SHAREDCONTACTS/WARNING_SHARES_CHANGED_BY_OTHER_USER'),
          })
        } catch {
          // Alert dismissed.
        }

        options.savedShares.value = sharesFromServer
        options.fillUpShares(sharesFromServer)
        return
      }

      await saveShares()
    } catch {
      // Error already shown by API wrapper.
    } finally {
      if (saveFlowState.value === 'checking') {
        saveFlowState.value = 'idle'
      }
    }
  }

  return {
    isSaving,
    cancelPopup,
    checkAndSaveShares,
  }
}
