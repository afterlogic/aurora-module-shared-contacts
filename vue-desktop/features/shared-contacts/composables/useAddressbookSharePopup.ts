import { SharedAddressbookAccess } from '@/commons/config/contacts'
import { computed, nextTick, onMounted } from 'vue'
import { t } from '@/commons/i18n/i18n'

import { useAddressbookShareSave } from './useAddressbookShareSave'
import { useAddressbookSharesState } from './useAddressbookSharesState'
import { useAddressbookShareTeammatePicker } from './useAddressbookShareTeammatePicker'
import type { ShareableAddressbook } from '../types/addressbookShare'

export function useAddressbookSharePopup(addressbook: ShareableAddressbook) {
  const sharesState = useAddressbookSharesState(addressbook)

  const teammatePicker = useAddressbookShareTeammatePicker({
    shares: sharesState.shares,
  })

  const saveFlow = useAddressbookShareSave({
    addressbook,
    savedShares: sharesState.savedShares,
    getCurrentShares: sharesState.getCurrentShares,
    fillUpShares: sharesState.fillUpShares,
    loadSharesFromServer: sharesState.loadSharesFromServer,
    hasShareListChanges: sharesState.hasShareListChanges,
    hasPendingTeammateInput: teammatePicker.hasPendingTeammateInput,
    getPendingTeammateEmail: () => teammatePicker.selectedTeammateEmail.value.trim(),
    onPendingTeammateConfirmDismissed: () => {
      void teammatePicker.selectAccess()
    },
  })

  const accessList = computed(() => [
    { value: SharedAddressbookAccess.Read, label: t('SHAREDCONTACTS/LABEL_READ_ACCESS') },
    { value: SharedAddressbookAccess.Write, label: t('SHAREDCONTACTS/LABEL_WRITE_ACCESS') },
    { value: SharedAddressbookAccess.NoAccess, label: t('SHAREDCONTACTS/LABEL_NOSHARE_ACCESS') },
  ])

  function getAccessLabel(access: number): string {
    switch (access) {
      case SharedAddressbookAccess.Write:
        return t('SHAREDCONTACTS/LABEL_WRITE_ACCESS')
      case SharedAddressbookAccess.Read:
        return t('SHAREDCONTACTS/LABEL_READ_ACCESS')
      case SharedAddressbookAccess.NoAccess:
        return t('SHAREDCONTACTS/LABEL_NOSHARE_ACCESS')
      default:
        return ''
    }
  }

  async function addNewShare(access: number): Promise<void> {
    await teammatePicker.addNewShare(access)

    await nextTick(() => {
      const scrollArea = sharesState.sharesScrollAreaRef.value

      if (!scrollArea) {
        return
      }

      const listArea = scrollArea.querySelector('.shares_list')

      if (listArea instanceof HTMLElement) {
        scrollArea.scrollTop = listArea.offsetHeight - scrollArea.offsetHeight
      }
    })
  }

  onMounted(async () => {
    teammatePicker.resetTeammateInput()
    sharesState.fillUpShares(addressbook.Shares ?? [])

    const sharesFromServer = await sharesState.loadSharesFromServer()
    sharesState.savedShares.value = sharesFromServer
    sharesState.fillUpShares(sharesFromServer)
  })

  return {
    accessList,
    shares: sharesState.shares,
    selectedTeammateEmail: teammatePicker.selectedTeammateEmail,
    isSaving: saveFlow.isSaving,
    loadingAddressbookShares: sharesState.loadingAddressbookShares,
    isNewShareAccessExpanded: teammatePicker.isNewShareAccessExpanded,
    expandedShareKey: sharesState.expandedShareKey,
    sharesScrollAreaRef: sharesState.sharesScrollAreaRef,
    teammateInputRef: teammatePicker.teammateInputRef,
    suggestions: teammatePicker.suggestions,
    isSuggestionsOpen: teammatePicker.isSuggestionsOpen,
    getAccessLabel,
    getShareKey: sharesState.getShareKey,
    cancelPopup: saveFlow.cancelPopup,
    onTeammateInput: teammatePicker.onTeammateInput,
    onTeammateFocus: teammatePicker.onTeammateFocus,
    onTeammateBlur: teammatePicker.onTeammateBlur,
    onSuggestionMouseDown: teammatePicker.onSuggestionMouseDown,
    onSuggestionMouseUp: teammatePicker.onSuggestionMouseUp,
    selectTeammateSuggestion: teammatePicker.selectTeammateSuggestion,
    selectAccess: teammatePicker.selectAccess,
    addNewShare,
    deleteShare: sharesState.deleteShare,
    setShareAccess: sharesState.setShareAccess,
    toggleShareAccessDropdown: sharesState.toggleShareAccessDropdown,
    checkAndSaveShares: saveFlow.checkAndSaveShares,
  }
}
