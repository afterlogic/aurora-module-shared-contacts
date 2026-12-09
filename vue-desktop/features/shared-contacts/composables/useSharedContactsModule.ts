import { computed } from 'vue'

import { useSettingsStore } from '@/commons/store'

import { SHARED_CONTACTS_MODULE } from '../config/moduleName'

export function useSharedContactsModule() {
  const settingsStore = useSettingsStore()

  const isAvailable = computed(() => settingsStore.isClientModuleAvailable(SHARED_CONTACTS_MODULE))

  return {
    isAvailable,
  }
}
