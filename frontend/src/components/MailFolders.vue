<script setup>
import { computed, ref } from 'vue'
import { useScopedI18n } from '@/i18n/app'
import { api } from '../api'
import { useGlobalState } from '../store'
import MailBox from './MailBox.vue'

const props = defineProps({
  endpoint: { type: String, required: true },
  address: String,
  queryKey: [String, Number],
  enableUserDeleteEmail: Boolean,
  deleteMail: { type: Function, required: true },
  showFilterInput: Boolean,
})
const { t } = useScopedI18n('views.Index')
const { inboxShowTotal } = useGlobalState()
const folder = ref('inbox')
// A global exact count reads every matching index entry, even for the first page.
const paginationMode = computed(() =>
  !props.address && props.endpoint.startsWith('/admin/') && !inboxShowTotal.value ? 'simple' : 'exact'
)

const fetchMailData = (limit, offset) => {
  const params = new URLSearchParams({ limit, offset })
  if (props.address) params.set('address', props.address)
  if (paginationMode.value === 'simple') params.set('pagination', 'simple')
  if (folder.value === 'junk') params.set('folder', 'junk')
  return api.fetch(`${props.endpoint}?${params}`)
}
</script>

<template>
  <n-radio-group v-model:value="folder" name="mail-folder" :aria-label="t('folder')" style="margin-bottom: 10px;">
    <n-radio-button value="inbox" :label="t('inbox')" />
    <n-radio-button value="junk" :label="t('junk')" />
  </n-radio-group>
  <MailBox :key="`${folder}:${queryKey}:${paginationMode}`" :junk="folder === 'junk'" :fetchMailData="fetchMailData"
    :enableUserDeleteEmail="enableUserDeleteEmail" :deleteMail="deleteMail" :showFilterInput="showFilterInput" />
</template>
