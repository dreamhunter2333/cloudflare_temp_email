<script setup lang="ts">
import { computed } from 'vue'

import { useScopedI18n } from '@/i18n/app'

import AddressCredentialContent from './AddressCredentialContent.vue'
import UiDialog from './ui/UiDialog.vue'

const props = defineProps({
  show: {
    type: Boolean,
    default: false,
  },
  address: {
    type: String,
    default: '',
  },
  jwt: {
    type: String,
    default: '',
  },
  addressPassword: {
    type: String,
    default: '',
  },
})

const emit = defineEmits(['update:show'])
const { t } = useScopedI18n('components.AddressCredentialModal')

const modalShow = computed({
  get: () => props.show,
  set: (value) => emit('update:show', value),
})
</script>

<template>
  <UiDialog v-model:show="modalShow" :title="t('title')" class="tw:max-w-[760px]">
    <AddressCredentialContent :address="address" :jwt="jwt" :address-password="addressPassword" />
  </UiDialog>
</template>
