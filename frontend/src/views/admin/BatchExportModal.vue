<script setup lang="ts">
import { computed, ref, type PropType } from 'vue'
import { useScopedI18n } from '@/i18n/app'
import { Download } from '@lucide/vue'
import UiButton from '@/components/ui/UiButton.vue'
import UiDialog from '@/components/ui/UiDialog.vue'
import UiRadio from '@/components/ui/UiRadio.vue'

interface BatchExportRow {
    address: string
    jwt: string
}

const props = defineProps({
    show: {
        type: Boolean,
        default: false,
    },
    rows: {
        type: Array as PropType<BatchExportRow[]>,
        default: () => [],
    },
})

const emit = defineEmits(['update:show'])
const { t } = useScopedI18n('views.admin.BatchExportModal')

const modalShow = computed({
    get: () => props.show,
    set: (value: boolean) => emit('update:show', value),
})

const mode = ref('spreadsheet')

const quote = (value: string, spreadsheetSafe: boolean): string => {
    let text = String(value)
    // Leading ' keeps spreadsheets from evaluating a cell (e.g. an =PREFIX address) as a formula.
    if (spreadsheetSafe) text = text.replace(/^[=+\-@\t\r]/, "'$&")
    return `"${text.replace(/"/g, '""')}"`
}

const download = () => {
    if (!props.rows.length) return
    const spreadsheetSafe = mode.value === 'spreadsheet'
    const rows = [['address', 'login_url'], ...props.rows.map(row => [
        row.address, `${window.location.origin}/?jwt=${encodeURIComponent(row.jwt)}`,
    ])]
    const csv = rows.map(row => row.map(value => quote(value, spreadsheetSafe)).join(',')).join('\r\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }))
    const link = document.createElement('a')
    link.href = url
    link.download = spreadsheetSafe ? 'mailbox-login-links.csv' : 'mailbox-login-links-raw.csv'
    document.body.appendChild(link)
    link.click()
    link.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
}
</script>

<template>
    <UiDialog v-model:show="modalShow" :title="t('title')" class="tw:max-w-[560px]">
        <div role="radiogroup" class="tw:space-y-2.5">
            <UiRadio v-model="mode" name="batch-export-format" value="spreadsheet" variant="card">
                <div class="tw:space-y-1">
                    <div class="tw:text-sm tw:font-medium tw:text-foreground">{{ t('spreadsheet') }}</div>
                    <p class="tw:m-0 tw:text-xs tw:leading-relaxed tw:text-muted-foreground">{{ t('spreadsheetTip') }}</p>
                </div>
            </UiRadio>
            <UiRadio v-model="mode" name="batch-export-format" value="raw" variant="card">
                <div class="tw:space-y-1">
                    <div class="tw:text-sm tw:font-medium tw:text-foreground">{{ t('raw') }}</div>
                    <p class="tw:m-0 tw:text-xs tw:leading-relaxed tw:text-muted-foreground">{{ t('rawTip') }}</p>
                </div>
            </UiRadio>
        </div>
        <div class="tw:mt-5 tw:flex tw:flex-wrap tw:justify-end tw:gap-2">
            <UiButton variant="outline" size="sm" class="tw:h-auto tw:min-h-8 tw:max-w-full tw:whitespace-normal tw:py-1.5 tw:text-center" @click="modalShow = false">{{ t('close') }}</UiButton>
            <UiButton variant="brand" size="sm" class="tw:h-auto tw:min-h-8 tw:max-w-full tw:whitespace-normal tw:py-1.5 tw:text-center" :disabled="!rows.length" @click="download">
                <Download class="tw:h-3.5 tw:w-3.5 tw:shrink-0" />
                <span>{{ t('download') }}</span>
            </UiButton>
        </div>
    </UiDialog>
</template>
