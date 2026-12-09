import { queryClient } from '@/api-client'
import { useModal } from '@/commons/composables/useModal'
import { t } from '@/commons/i18n/i18n'
import { CONTACTS_STORAGES_QUERY_KEY } from '@/features/contacts/queries/getStorages.query'

import AddressbookSharePopup from '../components/modals/AddressbookSharePopup.vue'
import { useLeaveShareMutation } from '../queries/leaveShare.mutation'
import type { ShareableAddressbook } from '../types/addressbookShare'

export function useShareAddressbookControl() {
  const modal = useModal()
  const leaveShareMutation = useLeaveShareMutation()

  async function refreshStorages(): Promise<void> {
    await queryClient.invalidateQueries({ queryKey: CONTACTS_STORAGES_QUERY_KEY })
  }

  async function openAddressbookSharePopup(addressbook: ShareableAddressbook): Promise<void> {
    try {
      await modal.openModal(
        AddressbookSharePopup,
        { addressbook },
        {
          rootClass: 'popup',
          panelClass: 'popup_panel_shares',
          closeOnBackdropClick: true,
          closeOnEscape: true,
        },
      )

      await refreshStorages()
    } catch {
      // Modal dismissed.
    }
  }

  async function leaveAddressbookShare(addressbook: ShareableAddressbook): Promise<void> {
    const addressbookName = addressbook.DisplayName ?? ''

    try {
      await modal.confirm({
        message: t('SHAREDCONTACTS/CONFIRM_LEAVE_SHARE', { NAME: addressbookName }),
        okText: t('SHAREDCONTACTS/ACTION_LEAVE_SHARE'),
      })
    } catch {
      return
    }

    try {
      await leaveShareMutation.mutateAsync({ Id: addressbook.Id })
      await refreshStorages()
    } catch {
      // Error already shown by API wrapper.
    }
  }

  return {
    openAddressbookSharePopup,
    leaveAddressbookShare,
  }
}
