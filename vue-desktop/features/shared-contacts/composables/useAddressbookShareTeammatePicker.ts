import { nextTick, ref } from 'vue'

import { useModal } from '@/commons/composables/useModal'
import { t } from '@/commons/i18n/i18n'
import type { ContactSuggestionItem } from '@/commons/utils/contactSuggestions'

import { useAddressbookShareTeammateSuggestions } from './useAddressbookShareTeammateSuggestions'
import type { AddressbookShareItem } from '../types/addressbookShare'

export function useAddressbookShareTeammatePicker(options: {
  shares: { value: AddressbookShareItem[] }
}) {
  const modal = useModal()

  const selectedTeammateEmail = ref('')
  const selectedTeammateData = ref<ContactSuggestionItem | null>(null)
  const lastReceivedSuggestList = ref<ContactSuggestionItem[]>([])
  const isNewShareAccessExpanded = ref(false)
  const teammateInputRef = ref<HTMLInputElement | null>(null)
  const pickingSuggestion = ref(false)

  const {
    suggestions,
    isOpen: isSuggestionsOpen,
    scheduleSearch,
    openIfNeeded,
    close: closeSuggestions,
  } = useAddressbookShareTeammateSuggestions({
    getSearchTerm: () => selectedTeammateEmail.value,
    getExistingPublicIds: () => options.shares.value.map((share) => share.publicId),
  })

  function hasPendingTeammateInput(): boolean {
    return selectedTeammateEmail.value.trim() !== ''
  }

  function onTeammateInput(): void {
    selectedTeammateData.value = null
    scheduleSearch()
  }

  function onTeammateFocus(): void {
    openIfNeeded()
  }

  function onTeammateBlur(): void {
    if (pickingSuggestion.value) {
      return
    }

    window.setTimeout(() => {
      closeSuggestions()
    }, 200)
  }

  function onSuggestionMouseDown(): void {
    pickingSuggestion.value = true
  }

  function onSuggestionMouseUp(): void {
    window.setTimeout(() => {
      pickingSuggestion.value = false
    }, 0)
  }

  function selectTeammateSuggestion(item: ContactSuggestionItem): void {
    selectedTeammateData.value = item
    selectedTeammateEmail.value = item.email
    closeSuggestions()
    void nextTick(() => {
      teammateInputRef.value?.focus()
    })
  }

  async function selectAccess(): Promise<void> {
    if (isNewShareAccessExpanded.value) {
      isNewShareAccessExpanded.value = false
      return
    }

    if (selectedTeammateData.value === null) {
      const enteredTeammate = selectedTeammateEmail.value.trim()
      const enteredTeammateLower = enteredTeammate.toLowerCase()

      if (enteredTeammate === '') {
        try {
          await modal.alert({
            message: t('SHAREDCONTACTS/WARNING_SELECT_TEAMMATE'),
          })
        } catch {
          // Alert dismissed.
        }

        void nextTick(() => {
          teammateInputRef.value?.focus()
          openIfNeeded()
        })
        return
      }

      lastReceivedSuggestList.value = suggestions.value

      const exactMatch = lastReceivedSuggestList.value.find(
        (item) =>
          item.value.toLowerCase() === enteredTeammateLower ||
          item.email.toLowerCase() === enteredTeammateLower ||
          item.name.toLowerCase() === enteredTeammateLower,
      )

      if (exactMatch) {
        selectedTeammateData.value = exactMatch
        selectedTeammateEmail.value = exactMatch.email
        isNewShareAccessExpanded.value = true
        return
      }

      const partialMatch = lastReceivedSuggestList.value.find((item) =>
        item.value.toLowerCase().includes(enteredTeammateLower),
      )

      if (partialMatch) {
        try {
          await modal.confirm({
            message: t('SHAREDCONTACTS/CONFIRM_ADD_TEAMMATE', { EMAIL: partialMatch.email }),
            okText: t('SHAREDCONTACTS/ACTION_YES'),
            cancelText: t('SHAREDCONTACTS/ACTION_NO'),
          })
        } catch {
          void nextTick(() => {
            teammateInputRef.value?.focus()
            openIfNeeded()
          })
          return
        }

        selectedTeammateEmail.value = partialMatch.email
        selectedTeammateData.value = partialMatch
        isNewShareAccessExpanded.value = true
        return
      }

      try {
        await modal.alert({
          message: t('SHAREDCONTACTS/WARNING_NO_TEAMMATE_SELECTED', { EMAIL: enteredTeammate }),
        })
      } catch {
        // Alert dismissed.
      }

      void nextTick(() => {
        teammateInputRef.value?.focus()
        openIfNeeded()
      })
      return
    }

    isNewShareAccessExpanded.value = true
  }

  async function addNewShare(access: number): Promise<void> {
    if (!selectedTeammateData.value) {
      teammateInputRef.value?.focus()
      openIfNeeded()
      return
    }

    options.shares.value = [
      ...options.shares.value,
      {
        publicId: selectedTeammateData.value.email,
        groupId: Number(selectedTeammateData.value.groupId ?? 0),
        isAllUsersGroup: selectedTeammateData.value.isAllUsersGroup === true,
        access,
      },
    ]

    selectedTeammateData.value = null
    selectedTeammateEmail.value = ''
    isNewShareAccessExpanded.value = false
  }

  function resetTeammateInput(): void {
    selectedTeammateEmail.value = ''
    selectedTeammateData.value = null
    isNewShareAccessExpanded.value = false
  }

  return {
    selectedTeammateEmail,
    isNewShareAccessExpanded,
    teammateInputRef,
    suggestions,
    isSuggestionsOpen,
    hasPendingTeammateInput,
    onTeammateInput,
    onTeammateFocus,
    onTeammateBlur,
    onSuggestionMouseDown,
    onSuggestionMouseUp,
    selectTeammateSuggestion,
    selectAccess,
    addNewShare,
    resetTeammateInput,
  }
}
