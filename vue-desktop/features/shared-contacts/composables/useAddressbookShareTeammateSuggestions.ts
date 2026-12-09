import { computed, onBeforeUnmount, ref, watch } from 'vue'

import {
  MIN_CONTACT_SUGGEST_LENGTH,
  useGetContactSuggestionsQuery,
} from '@/commons/queries/getContactSuggestions.query'
import type { ContactSuggestionItem } from '@/commons/utils/contactSuggestions'
import { getStringSetting } from '@/commons/utils/settings'

const SUGGEST_DEBOUNCE_MS = 250

export function useAddressbookShareTeammateSuggestions(options: {
  getSearchTerm: () => string
  getExistingPublicIds: () => string[]
}) {
  const debouncedSearchTerm = ref('')
  const isOpen = ref(false)
  const isQueryEnabled = ref(false)
  let debounceTimer: ReturnType<typeof setTimeout> | null = null

  const ownerPublicId = computed(() => getStringSetting('User.PublicId', ''))

  const parameters = computed(() => ({
    storage: 'team',
    addContactGroups: false,
    addUserGroups: true,
    withoutEmptyEmails: false,
    exceptEmails: ownerPublicId.value !== '' ? [ownerPublicId.value] : [],
  }))

  const { query, suggestions: rawSuggestions } = useGetContactSuggestionsQuery(
    debouncedSearchTerm,
    parameters,
    isQueryEnabled,
  )

  const suggestions = computed(() => {
    const existingIds = new Set(
      options.getExistingPublicIds().map((publicId) => publicId.toLowerCase()),
    )
    const ownerLower = ownerPublicId.value.toLowerCase()

    return rawSuggestions.value.filter((item) => {
      const emailLower = item.email.toLowerCase()

      return emailLower !== ownerLower && !existingIds.has(emailLower)
    })
  })

  function close(): void {
    isOpen.value = false
    isQueryEnabled.value = false
    debouncedSearchTerm.value = ''
  }

  function scheduleSearch(): void {
    if (debounceTimer !== null) {
      clearTimeout(debounceTimer)
    }

    const term = options.getSearchTerm().trim()

    if (term.length < MIN_CONTACT_SUGGEST_LENGTH) {
      close()
      return
    }

    debounceTimer = setTimeout(() => {
      debouncedSearchTerm.value = term
      isQueryEnabled.value = true
    }, SUGGEST_DEBOUNCE_MS)
  }

  function openIfNeeded(): void {
    const term = options.getSearchTerm().trim()

    if (term.length >= MIN_CONTACT_SUGGEST_LENGTH) {
      isQueryEnabled.value = true
      debouncedSearchTerm.value = term
    }

    scheduleSearch()
  }

  watch(suggestions, (items) => {
    if (!isQueryEnabled.value) {
      return
    }

    isOpen.value = items.length > 0 || debouncedSearchTerm.value.length >= MIN_CONTACT_SUGGEST_LENGTH
  })

  watch(
    () => query.isError.value,
    (hasError) => {
      if (hasError && isQueryEnabled.value) {
        close()
      }
    },
  )

  onBeforeUnmount(() => {
    if (debounceTimer !== null) {
      clearTimeout(debounceTimer)
    }
  })

  return {
    suggestions,
    isOpen,
    isLoading: computed(() => query.isFetching.value),
    scheduleSearch,
    openIfNeeded,
    close,
  }
}

export type { ContactSuggestionItem }
