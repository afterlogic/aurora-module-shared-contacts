import { useSettingsStore } from '@/commons/store'

import { SHARED_CONTACTS_MODULE } from './config/moduleName'

export function registerSharedContacts(): void {
  const settingsStore = useSettingsStore()

  if (settingsStore.isClientModuleAvailable(SHARED_CONTACTS_MODULE)) {
    document.documentElement.classList.add('shared-addressbooks')
  }
}
