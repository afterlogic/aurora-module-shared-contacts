<script setup lang="ts">
import { t } from '@/commons/i18n/i18n'

import { useAddressbookSharePopup } from '../../composables/useAddressbookSharePopup'
import type { ShareableAddressbook } from '../../types/addressbookShare'

const props = defineProps<{
  addressbook: ShareableAddressbook
}>()

defineOptions({
  name: 'AddressbookSharePopup',
})

const {
  accessList,
  shares,
  selectedTeammateEmail,
  isSaving,
  loadingAddressbookShares,
  isNewShareAccessExpanded,
  expandedShareKey,
  sharesScrollAreaRef,
  teammateInputRef,
  suggestions,
  isSuggestionsOpen,
  getAccessLabel,
  getShareKey,
  cancelPopup,
  onTeammateInput,
  onTeammateFocus,
  onTeammateBlur,
  onSuggestionMouseDown,
  onSuggestionMouseUp,
  selectTeammateSuggestion,
  selectAccess,
  addNewShare,
  deleteShare,
  setShareAccess,
  toggleShareAccessDropdown,
  checkAndSaveShares,
} = useAddressbookSharePopup(props.addressbook)
</script>

<template>
  <span class="popup_heading">{{ t('SHAREDCONTACTS/TITLE_SHARE_ADDRESSBOOK') }}</span>

  <div class="fields" data-test-id="contacts-share-dialog">
    <div class="fieldset">
      <div class="row row_new_share" :class="{ filled: selectedTeammateEmail !== '' }">
        <input
          ref="teammateInputRef"
          v-model="selectedTeammateEmail"
          class="input"
          data-test-id="contacts-share-recipient"
          spellcheck="false"
          type="text"
          @input="onTeammateInput"
          @focus="onTeammateFocus"
          @blur="onTeammateBlur"
        />
        <span class="placeholder">{{ t('SHAREDCONTACTS/LABEL_EMAIL_ADDRESS_OR_NAME') }}</span>
        <div
          class="new_share_access_select"
          :class="{ expand: isNewShareAccessExpanded }"
          @click.stop="selectAccess"
        >
          <span class="dropdown dropdown_right">
            <span class="dropdown_helper">
              <span class="dropdown_arrow"><span></span></span>
              <span class="dropdown_content">
                <span
                  v-for="accessItem in accessList"
                  :key="accessItem.value"
                  class="item"
                  @click.stop="addNewShare(accessItem.value)"
                >
                  {{ accessItem.label }}
                </span>
              </span>
            </span>
          </span>
          <span class="control"></span>
        </div>

        <div v-if="isSuggestionsOpen" class="addressbook_share_suggestions">
          <span
            v-if="suggestions.length === 0"
            class="item disabled"
          >
            {{ t('SHAREDCONTACTS/INFO_NO_SUGGESTED_CONTACTS') }}
          </span>
          <span
            v-for="suggestion in suggestions"
            :key="suggestion.email"
            class="item"
            @mousedown="onSuggestionMouseDown"
            @mouseup="onSuggestionMouseUp"
            @click.stop="selectTeammateSuggestion(suggestion)"
          >
            {{ suggestion.label }}
          </span>
        </div>
      </div>

      <div class="row row_shares_list">
        <div ref="sharesScrollAreaRef" class="scroll-inner">
          <span v-if="shares.length === 0" class="hint">
            {{ t('SHAREDCONTACTS/INFO_NO_SHARES') }}
          </span>
          <div v-else class="shares_list shares_list_bordered">
            <div
              v-for="share in shares"
              :key="getShareKey(share)"
              class="item item_share"
            >
              <span
                class="title"
                :class="{ title_group: share.groupId > 0 }"
              >
                {{ share.publicId }}
              </span>
              <span
                v-if="share.groupId > 0"
                class="group"
                :class="{ all_users_group: share.isAllUsersGroup }"
              ></span>
              <span
                class="del"
                :class="{ loading_hidden: loadingAddressbookShares }"
                @click="deleteShare(share.publicId, share.groupId)"
              ></span>
              <span
                class="access_select"
                :class="{ expand: expandedShareKey === getShareKey(share) }"
                @click.stop="toggleShareAccessDropdown(share)"
              >
                <span class="dropdown_position_fixed">
                  <span class="dropdown">
                    <span class="dropdown_helper">
                      <span class="dropdown_arrow"><span></span></span>
                      <span class="dropdown_content">
                        <span
                          v-for="accessItem in accessList"
                          :key="accessItem.value"
                          class="item"
                          :class="{ selected: accessItem.value === share.access }"
                          @click.stop="setShareAccess(share, accessItem.value)"
                        >
                          {{ accessItem.label }}
                        </span>
                      </span>
                    </span>
                  </span>
                </span>
                <span class="link control">{{ getAccessLabel(share.access) }}</span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="buttons">
      <span
        class="button"
        data-test-id="contacts-share-save"
        :class="{ disabled: isSaving }"
        @click="checkAndSaveShares"
      >
        {{ t('COREWEBCLIENT/ACTION_SAVE') }}
      </span>
      <span
        class="button secondary_button"
        :class="{ disabled: isSaving }"
        @click="cancelPopup"
      >
        {{ t('COREWEBCLIENT/ACTION_CANCEL') }}
      </span>
    </div>
  </div>
</template>
