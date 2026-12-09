<script setup lang="ts">
import { useShareAddressbookControl } from '../composables/useShareAddressbookControl'
import { useSharedContactsModule } from '../composables/useSharedContactsModule'
import type { ShareableAddressbook } from '../types/addressbookShare'

const props = defineProps<{
  addressbook: ShareableAddressbook
}>()

const { isAvailable } = useSharedContactsModule()
const { openAddressbookSharePopup, leaveAddressbookShare } = useShareAddressbookControl()

function onShareClick(event: MouseEvent): void {
  event.stopPropagation()
  void openAddressbookSharePopup(props.addressbook)
}

function onLeaveShareClick(event: MouseEvent): void {
  event.stopPropagation()
  void leaveAddressbookShare(props.addressbook)
}
</script>

<template>
  <template v-if="isAvailable">
    <span
      v-if="!addressbook.Shared"
      class="share_control"
      data-test-id="contacts-addressbook-share"
      v-tooltip="'SHAREDCONTACTS/ACTION_SHARE_ADDRESSBOOK'"
      @click="onShareClick"
    ></span>
    <span
      v-else
      class="leave_share_control"
      v-tooltip="'SHAREDCONTACTS/ACTION_LEAVE_SHARE_ADDRESSBOOK'"
      @click="onLeaveShareClick"
    ></span>
  </template>
</template>

<script lang="ts">
export default {
  name: 'ShareAddressbookControl',
}
</script>
