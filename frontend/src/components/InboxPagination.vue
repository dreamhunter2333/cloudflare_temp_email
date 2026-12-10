<script setup>
import { ArrowBackIosNewFilled, ArrowForwardIosFilled } from '@vicons/material'
import { useScopedI18n } from '@/i18n/app'
import { useGlobalState } from '../store'

defineProps({
  count: Number,
  hasMore: Boolean,
  disabled: Boolean,
  compact: Boolean,
})
const page = defineModel('page', { type: Number, required: true })
const pageSize = defineModel('pageSize', { type: Number, required: true })
const { inboxShowTotal } = useGlobalState()
const { t } = useScopedI18n('components.MailBox')
const { t: tPage } = useScopedI18n('views.index.SimpleIndex')

const changePageSize = size => {
  page.value = 1
  pageSize.value = size
}
</script>

<template>
  <n-pagination v-if="inboxShowTotal" v-model:page="page" v-model:page-size="pageSize" :item-count="count"
    :page-sizes="[20, 50, 100]" :show-size-picker="!compact" :simple="compact" :size="compact ? 'small' : 'medium'"
    :disabled="disabled">
    <template #suffix>{{ t('totalEmails', { count }) }}</template>
  </n-pagination>
  <n-flex v-else :wrap="false" align="center" size="small">
    <n-button-group :size="compact ? 'small' : 'medium'">
      <n-button :aria-label="tPage('prevPage')" :disabled="disabled || page <= 1" @click="page--">
        <template #icon><n-icon class="page-arrow" :component="ArrowBackIosNewFilled" /></template>
        <template v-if="!compact">{{ tPage('prevPage') }}</template>
      </n-button>
      <n-button :aria-label="tPage('nextPage')" :disabled="disabled || !hasMore" @click="page++" icon-placement="right">
        <template #icon><n-icon class="page-arrow" :component="ArrowForwardIosFilled" /></template>
        <template v-if="!compact">{{ tPage('nextPage') }}</template>
      </n-button>
    </n-button-group>
    <n-pagination v-if="!compact" :page-size="pageSize" :page-sizes="[20, 50, 100]" :display-order="['size-picker']"
      :disabled="disabled" show-size-picker @update:page-size="changePageSize" />
  </n-flex>
</template>

<style scoped>
.page-arrow:dir(rtl) {
  transform: scaleX(-1);
}
</style>
