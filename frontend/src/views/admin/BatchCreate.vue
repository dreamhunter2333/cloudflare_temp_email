<script setup lang="ts">
import { computed, onBeforeUnmount, ref, type PropType } from 'vue'
import { useScopedI18n } from '@/i18n/app'
import { Download, Layers, Trash2 } from '@lucide/vue'
import { api } from '../../api'
import { getErrorMessage, resolveExpiryPayload } from '../../utils'
import { DEFAULT_RANDOM_NAME_LENGTH, generateRandomAddressName } from '../../utils/admin-address-name'
import BatchExportModal from './BatchExportModal.vue'
import UiAlert from '@/components/ui/UiAlert.vue'
import UiButton from '@/components/ui/UiButton.vue'
import UiNumberInput from '@/components/ui/UiNumberInput.vue'

interface BatchCreateOptions {
    enablePrefix?: boolean
    enableRandomSubdomain?: boolean
    domain?: string
    randomNameLength?: number
    customPrefix?: string
    expiryMode?: string
    customExpiresAt?: number | null
}

interface BatchAddressRow {
    address: string
    jwt: string
}

const props = defineProps({
    options: { type: Object as PropType<BatchCreateOptions>, required: true },
    addressRegex: { type: RegExp, required: true },
    disabled: Boolean,
})
const emit = defineEmits(['busy'])
const { t } = useScopedI18n('views.admin.BatchCreate')
const { t: createAccountT } = useScopedI18n('views.admin.CreateAccount')
const message = useMessage()
const busy = ref(false)
const batchCount = ref<number | null>(5)
const batchRows = ref<BatchAddressRow[]>([])
const batchCompleted = ref(0)
const batchRequested = ref(0)
const batchError = ref('')
const showExportModal = ref(false)
let unmounted = false
onBeforeUnmount(() => { unmounted = true })

const validBatchCount = computed(() => typeof batchCount.value === 'number' && Number.isInteger(batchCount.value)
    && batchCount.value >= 1 && batchCount.value <= 100)

const exceedsNameCapacity = computed(() => props.options.randomNameLength === 1
    && !props.options.enableRandomSubdomain && typeof batchCount.value === 'number' && batchCount.value > 26)

const createBatch = async () => {
    if (busy.value || props.disabled || exceedsNameCapacity.value) return
    if (!validBatchCount.value || batchCount.value === null) {
        message.error(t('batchValidation'))
        return
    }
    const count = batchCount.value
    const { expiryMode = 'never', customExpiresAt = null, randomNameLength = DEFAULT_RANDOM_NAME_LENGTH, customPrefix = '', ...options } = props.options
    const usedNames = options.enableRandomSubdomain ? undefined : new Set<string>()
    if (!resolveExpiryPayload(expiryMode, customExpiresAt)) {
        batchError.value = createAccountT('invalidExpiryDateTime')
        message.error(createAccountT('invalidExpiryDateTime'))
        return
    }
    batchCompleted.value = 0
    batchRequested.value = count
    batchError.value = ''
    busy.value = true
    emit('busy', true)
    try {
        for (let i = 0; i < count && !unmounted; i++) {
            const expiry = resolveExpiryPayload(expiryMode, customExpiresAt)
            if (!expiry) {
                throw new Error(createAccountT('invalidExpiryDateTime'))
            }
            const name = generateRandomAddressName(randomNameLength, props.addressRegex, customPrefix, usedNames)
            if (!name) throw new Error(createAccountT('randomNameUnavailable'))
            const res = await api.fetch<BatchAddressRow>('/admin/new_address', {
                method: 'POST',
                body: JSON.stringify({ ...options, name: customPrefix + name, ...expiry }),
                showLoading: false,
            })
            if (unmounted) break
            usedNames?.add(name)
            batchRows.value.push({ address: res.address, jwt: res.jwt })
            batchCompleted.value++
        }
    } catch (error) {
        if (!unmounted) batchError.value = getErrorMessage(error)
    } finally {
        busy.value = false
        if (!unmounted) emit('busy', false)
    }
}

const clearBatch = () => {
    if (busy.value) return
    batchRows.value = []
    batchCompleted.value = 0
    batchRequested.value = 0
    batchError.value = ''
}
</script>

<template>
    <div class="tw:space-y-3">
        <BatchExportModal v-model:show="showExportModal" :rows="batchRows" />
        <div class="tw:space-y-1.5">
            <label class="tw:block tw:text-xs tw:font-medium tw:text-foreground">{{ t('batchCount') }}</label>
            <UiNumberInput
                v-model="batchCount"
                :disabled="busy || disabled"
                :show-buttons="false"
                :aria-label="t('batchCount')"
            />
            <p class="tw:m-0 tw:text-xs" :class="exceedsNameCapacity ? 'tw:text-destructive' : 'tw:text-muted-foreground'">
                {{ t(exceedsNameCapacity ? 'oneLetterLimit' : 'randomNameTip') }}
            </p>
        </div>
        <UiButton variant="brand" size="md" block :loading="busy"
            :disabled="busy || disabled || !validBatchCount || exceedsNameCapacity"
            @click="createBatch">
            <Layers v-if="!busy" class="tw:h-4 tw:w-4 tw:shrink-0" />
            <span>{{ t('createBatch') }}</span>
        </UiButton>
        <p class="tw:m-0 tw:text-sm tw:text-foreground">{{ t('batchProgress', { completed: batchCompleted, requested: batchRequested }) }}</p>
        <UiAlert v-if="batchError" variant="destructive">
            <span>{{ t('batchStopped') }} {{ batchError }}</span>
        </UiAlert>
        <div class="tw:flex tw:flex-wrap tw:items-center tw:gap-2">
            <UiButton variant="outline" size="sm" :disabled="busy || !batchRows.length" @click="showExportModal = true">
                <Download class="tw:h-3.5 tw:w-3.5 tw:shrink-0" />
                <span>{{ t('exportCsv') }}</span>
            </UiButton>
            <UiButton variant="destructive-outline" size="sm" :disabled="busy || !batchRows.length" @click="clearBatch">
                <Trash2 class="tw:h-3.5 tw:w-3.5 tw:shrink-0" />
                <span>{{ t('clearResults') }}</span>
            </UiButton>
        </div>
        <p class="tw:m-0 tw:text-sm tw:text-foreground">{{ t('batchTotal', { count: batchRows.length }) }}</p>
        <p class="tw:m-0 tw:text-xs tw:text-muted-foreground">{{ t('batchSecurity') }}</p>
    </div>
</template>
