<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { useScopedI18n } from '@/i18n/app'
import { Plus, Sparkles } from '@lucide/vue'

import { useGlobalState } from '../../store'
import { api } from '../../api'
import { getErrorMessage, resolveExpiryPayload } from '../../utils'
import {
    DEFAULT_ADDRESS_REGEX, DEFAULT_RANDOM_NAME_LENGTH, MAX_ADMIN_NAME_LENGTH,
    generateRandomAddressName, isValidAdminAddressName,
} from '../../utils/admin-address-name'
import AddressCredentialModal from '../../components/AddressCredentialModal.vue'
import BatchCreate from './BatchCreate.vue'
import UiButton from '@/components/ui/UiButton.vue'
import UiInput from '@/components/ui/UiInput.vue'
import UiNumberInput from '@/components/ui/UiNumberInput.vue'
import UiRadio from '@/components/ui/UiRadio.vue'
import UiSelect from '@/components/ui/UiSelect.vue'
import UiSwitch from '@/components/ui/UiSwitch.vue'

interface CreateAddressResponse {
    jwt: string
    password?: string
    address?: string
}

const {
    loading, openSettings,
} = useGlobalState()
const message = useMessage()

const { t } = useScopedI18n('views.admin.CreateAccount')

const enablePrefix = ref(true)
const customPrefix = ref('')
const nameMode = ref('manual')
const randomNameLength = ref<number | null>(DEFAULT_RANDOM_NAME_LENGTH)
const generatedName = ref('')
const subdomainMode = ref("normal")
const customSubdomain = ref("")
const emailName = ref("")
const emailDomain = ref("")
const expiryMode = ref("never")
const expiresAt = ref<number | null>(null)
const expiryOptions = computed(() => [
    { label: t('neverExpires'), value: 'never' },
    { label: t('expiry1h'), value: '1h' },
    { label: t('expiry24h'), value: '24h' },
    { label: t('expiry3d'), value: '3d' },
    { label: t('expiry7d'), value: '7d' },
    { label: t('expiry30d'), value: '30d' },
    { label: t('expiryCustom'), value: 'custom' },
])
const customExpiryInput = computed({
    get: () => {
        if (typeof expiresAt.value !== 'number' || !Number.isFinite(expiresAt.value)) return ''
        const d = new Date(expiresAt.value)
        if (Number.isNaN(d.getTime())) return ''
        const pad = (n: number) => String(n).padStart(2, '0')
        return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
    },
    set: (val: string) => {
        if (!val) {
            expiresAt.value = null
            return
        }
        const parsed = Date.parse(val)
        expiresAt.value = Number.isNaN(parsed) ? null : parsed
    },
})
const showReultModal = ref(false)
const result = ref("")
const addressPassword = ref("")
const createdAddress = ref("")

const busy = ref(false)
const creationMode = ref('single')
const isSingleRandom = computed(() => creationMode.value === 'single' && nameMode.value === 'random')
const usesRandomName = computed(() => creationMode.value === 'batch' || isSingleRandom.value)
const selectedName = computed(() => isSingleRandom.value ? generatedName.value : emailName.value)
const batchNamePreview = computed(() => {
    const length = randomNameLength.value
    return typeof length === 'number' && Number.isInteger(length) && length >= 1 && length <= MAX_ADMIN_NAME_LENGTH ? 'X'.repeat(length) : ''
})
const activeCustomPrefix = computed(() => enablePrefix.value ? customPrefix.value.trim().toLowerCase() : '')
const displayedPrefix = computed(() => enablePrefix.value
    ? activeCustomPrefix.value || openSettings.value.prefix?.trim().toLowerCase() || ''
    : '')
const combinedLengthTooLong = computed(() => usesRandomName.value
    && typeof randomNameLength.value === 'number'
    && activeCustomPrefix.value.length + randomNameLength.value > MAX_ADMIN_NAME_LENGTH)
const invalidRandomLength = computed(() => usesRandomName.value && (
    typeof randomNameLength.value !== 'number' || !Number.isInteger(randomNameLength.value) || randomNameLength.value < 1 || combinedLengthTooLong.value
))

const invalidDomain = computed(() => !emailDomain.value
    || (subdomainMode.value === "custom" && !customSubdomain.value.trim()))
const invalidExpiry = computed(() => {
    if (!openSettings.value.enableAddressExpiry || expiryMode.value !== 'custom') return false
    if (typeof expiresAt.value !== 'number' || !Number.isFinite(expiresAt.value)) return true
    if (Number.isNaN(new Date(expiresAt.value).getTime())) return true
    return Math.floor(expiresAt.value / 1000) <= Math.floor(Date.now() / 1000)
})
const addressOptions = computed(() => ({
    enablePrefix: enablePrefix.value && !activeCustomPrefix.value,
    enableRandomSubdomain: subdomainMode.value === 'random',
    domain: subdomainMode.value === 'custom'
        ? `${customSubdomain.value.trim()}.${emailDomain.value}`
        : emailDomain.value,
}))
const batchOptions = computed(() => ({
    ...addressOptions.value,
    randomNameLength: randomNameLength.value ?? DEFAULT_RANDOM_NAME_LENGTH,
    customPrefix: activeCustomPrefix.value,
    expiryMode: openSettings.value.enableAddressExpiry ? expiryMode.value : 'never',
    customExpiresAt: expiresAt.value,
}))

const addressRegex = computed(() => {
    try {
        if (openSettings.value.addressRegex) {
            return new RegExp(openSettings.value.addressRegex, 'g');
        }
    } catch (error) {
        console.error(error);
        message.error(`Invalid addressRegex: ${openSettings.value.addressRegex}`);
    }
    return DEFAULT_ADDRESS_REGEX;
});

const invalidPrefix = computed(() => activeCustomPrefix.value.length >= MAX_ADMIN_NAME_LENGTH
    || (addressRegex.value === DEFAULT_ADDRESS_REGEX
        && activeCustomPrefix.value.replace(addressRegex.value, '') !== activeCustomPrefix.value))
const nameForRequest = computed(() => {
    if (!activeCustomPrefix.value) return selectedName.value
    const name = selectedName.value.trim()
    return activeCustomPrefix.value + (addressRegex.value === DEFAULT_ADDRESS_REGEX ? name.toLowerCase() : name)
})
const invalidCombinedName = computed(() => creationMode.value === 'single' && !!activeCustomPrefix.value
    && !!selectedName.value.trim() && !isValidAdminAddressName(nameForRequest.value, addressRegex.value))

watch([randomNameLength, activeCustomPrefix, addressRegex], () => { generatedName.value = '' })

const generateName = () => {
    if (busy.value || invalidRandomLength.value || invalidPrefix.value || typeof randomNameLength.value !== 'number') return
    generatedName.value = generateRandomAddressName(randomNameLength.value, addressRegex.value, activeCustomPrefix.value)
    if (!generatedName.value) message.error(t('randomNameUnavailable'))
}

const canUseRandomSubdomain = computed(() => {
    if (!emailDomain.value) {
        return false
    }
    return (openSettings.value.randomSubdomainDomains || []).includes(emailDomain.value)
})

watch(canUseRandomSubdomain, (enabled) => {
    if (!enabled) {
        subdomainMode.value = "normal"
    }
})

const domainOptions = computed(() => (openSettings.value.domains || []).map(d => ({
    label: d.label,
    value: d.value,
})))

const newEmail = async () => {
    if (busy.value) return
    if (invalidPrefix.value || invalidRandomLength.value || invalidCombinedName.value) return
    if (!selectedName.value.trim() || invalidDomain.value) {
        message.error(t('fillInAllFields'))
        return
    }
    let expiryPayload: Record<string, unknown> = {}
    if (openSettings.value.enableAddressExpiry) {
        const resolved = resolveExpiryPayload(expiryMode.value, expiresAt.value)
        if (!resolved) {
            message.error(t('invalidExpiryDateTime'))
            return
        }
        expiryPayload = resolved
    }
    busy.value = true
    try {
        const res = await api.fetch<CreateAddressResponse>('/admin/new_address', {
            method: 'POST',
            body: JSON.stringify({ ...addressOptions.value, name: nameForRequest.value, ...expiryPayload }),
        })
        result.value = res["jwt"];
        addressPassword.value = res["password"] || '';
        createdAddress.value = res["address"] || '';
        message.success(t('successTip'))
        showReultModal.value = true
    } catch (error) {
        message.error(getErrorMessage(error));
    } finally {
        busy.value = false
    }
}

onMounted(async () => {
    emailDomain.value = openSettings.value.domains?.[0]?.value || ""
})
</script>

<template>
    <div class="tw:mx-auto tw:w-full tw:max-w-[680px] tw:text-start">
        <AddressCredentialModal v-model:show="showReultModal" :address="createdAddress" :jwt="result"
            :address-password="addressPassword" />
        <div
            data-testid="admin-create-account-card"
            class="tw:box-border tw:rounded-xl tw:border tw:border-border tw:bg-card tw:shadow-xs"
        >
            <div class="tw:border-b tw:border-border tw:px-5 tw:py-4">
                <h2 class="tw:m-0 tw:text-base tw:font-semibold tw:tracking-tight tw:text-foreground">
                    {{ t('createEmailAddress') }}
                </h2>
            </div>

            <div class="tw:space-y-5 tw:p-5">
                <!-- Creation mode -->
                <div class="tw:flex tw:flex-wrap tw:items-center tw:justify-between tw:gap-3">
                    <div class="tw:text-xs tw:font-medium tw:text-foreground">{{ t('creationMode') }}</div>
                    <div role="radiogroup" class="tw:inline-flex tw:items-center tw:rounded-lg tw:border tw:border-border tw:bg-muted/40 tw:p-0.5">
                        <UiRadio v-model="creationMode" name="admin-creation-mode" value="single" variant="segmented" :disabled="busy">
                            {{ t('singleMode') }}
                        </UiRadio>
                        <UiRadio v-model="creationMode" name="admin-creation-mode" value="batch" variant="segmented" :disabled="busy">
                            {{ t('batchMode') }}
                        </UiRadio>
                    </div>
                </div>

                <!-- Prefix toggle + custom prefix -->
                <div class="tw:space-y-3 tw:border-t tw:border-border/70 tw:pt-4">
                    <div class="tw:flex tw:items-center tw:justify-between tw:gap-3">
                        <span class="tw:text-sm tw:font-medium tw:text-foreground">{{ t('enablePrefix') }}</span>
                        <UiSwitch v-model="enablePrefix" :disabled="busy" :aria-label="t('enablePrefix')" />
                    </div>
                    <div v-if="enablePrefix" class="tw:space-y-1.5">
                        <label class="tw:block tw:text-xs tw:font-medium tw:text-muted-foreground">{{ t('customPrefix') }}</label>
                        <UiInput
                            v-model="customPrefix"
                            :disabled="busy"
                            :placeholder="openSettings.prefix"
                            :aria-label="t('customPrefix')"
                        />
                        <p class="tw:m-0 tw:text-xs" :class="invalidPrefix ? 'tw:text-destructive' : 'tw:text-muted-foreground'">
                            {{ t('customPrefixTip') }}
                        </p>
                    </div>
                </div>

                <!-- Name mode (single only) -->
                <div v-if="creationMode === 'single'" class="tw:flex tw:flex-wrap tw:items-center tw:justify-between tw:gap-3 tw:border-t tw:border-border/70 tw:pt-4">
                    <div class="tw:text-xs tw:font-medium tw:text-foreground">{{ t('nameMode') }}</div>
                    <div role="radiogroup" class="tw:inline-flex tw:items-center tw:rounded-lg tw:border tw:border-border tw:bg-muted/40 tw:p-0.5">
                        <UiRadio v-model="nameMode" name="admin-name-mode" value="manual" variant="segmented" :disabled="busy">
                            {{ t('manualName') }}
                        </UiRadio>
                        <UiRadio v-model="nameMode" name="admin-name-mode" value="random" variant="segmented" :disabled="busy">
                            {{ t('randomName') }}
                        </UiRadio>
                    </div>
                </div>

                <!-- Random name length -->
                <div v-if="usesRandomName" class="tw:space-y-1.5">
                    <label class="tw:block tw:text-xs tw:font-medium tw:text-foreground">{{ t('randomNameLength') }}</label>
                    <UiNumberInput
                        v-model="randomNameLength"
                        :disabled="busy"
                        :show-buttons="false"
                        :aria-label="t('randomNameLength')"
                    />
                    <p v-if="combinedLengthTooLong" class="tw:m-0 tw:text-xs tw:text-destructive">
                        {{ t('invalidCombinedName') }}
                    </p>
                </div>

                <!-- Generate random button -->
                <div v-if="isSingleRandom">
                    <UiButton variant="outline" size="sm" :disabled="busy || invalidRandomLength || invalidPrefix" @click="generateName">
                        <Sparkles class="tw:h-3.5 tw:w-3.5 tw:shrink-0" />
                        <span>{{ t('generateName') }}</span>
                    </UiButton>
                </div>

                <!-- Email address composer -->
                <div class="tw:space-y-1.5">
                    <label v-if="creationMode === 'batch'" class="tw:block tw:text-xs tw:font-medium tw:text-foreground">
                        {{ t('address') }}
                    </label>
                    <div
                        data-testid="address-input-group"
                        class="tw:flex tw:w-full tw:min-w-0 tw:items-stretch tw:rounded-lg tw:border tw:border-border tw:bg-background"
                        :class="{ 'batch-address-group': creationMode === 'batch' }"
                    >
                        <span
                            v-if="displayedPrefix"
                            data-testid="address-group-label"
                            class="address-prefix tw:inline-flex tw:h-9 tw:items-center tw:border-e tw:border-border tw:bg-muted/50 tw:px-2.5 tw:font-mono tw:text-xs tw:text-muted-foreground"
                            :title="displayedPrefix"
                        >
                            {{ displayedPrefix }}
                        </span>
                        <span
                            v-if="creationMode === 'batch'"
                            data-testid="address-group-label"
                            class="batch-name-preview tw:inline-flex tw:h-9 tw:items-center tw:border-e tw:border-border tw:bg-muted/30 tw:px-2.5 tw:font-mono tw:text-xs tw:text-foreground"
                            :title="batchNamePreview"
                        >
                            {{ batchNamePreview }}
                        </span>
                        <input
                            v-else-if="!isSingleRandom"
                            v-model="emailName"
                            type="text"
                            :disabled="busy"
                            :aria-label="t('address')"
                            class="tw:h-9 tw:min-w-0 tw:flex-1 tw:border-0 tw:bg-transparent tw:px-3 tw:text-sm tw:text-foreground tw:outline-none tw:disabled:cursor-not-allowed tw:disabled:opacity-60"
                        />
                        <input
                            v-else
                            :value="generatedName"
                            type="text"
                            :disabled="busy"
                            readonly
                            :aria-label="t('address')"
                            class="tw:h-9 tw:min-w-0 tw:flex-1 tw:border-0 tw:bg-transparent tw:px-3 tw:font-mono tw:text-sm tw:text-foreground tw:outline-none tw:disabled:cursor-not-allowed tw:disabled:opacity-60"
                        />
                        <span
                            data-testid="address-group-label"
                            class="tw:inline-flex tw:h-9 tw:shrink-0 tw:items-center tw:border-x tw:border-border tw:bg-muted/50 tw:px-2.5 tw:text-sm tw:text-muted-foreground"
                        >
                            @
                        </span>
                        <UiSelect
                            v-model="emailDomain"
                            :disabled="busy"
                            :options="domainOptions"
                            class="address-domain tw:min-w-0 tw:flex-1 tw:border-0 tw:rounded-none tw:rounded-e-lg"
                        />
                    </div>
                    <p v-if="invalidCombinedName" class="tw:m-0 tw:text-xs tw:text-destructive">
                        {{ t('invalidCombinedName') }}
                    </p>
                </div>

                <!-- Subdomain mode -->
                <div v-if="canUseRandomSubdomain" class="tw:space-y-2.5 tw:border-t tw:border-border/70 tw:pt-4">
                    <div role="radiogroup" class="tw:flex tw:flex-wrap tw:items-center tw:gap-x-5 tw:gap-y-2">
                        <UiRadio v-model="subdomainMode" name="admin-subdomain-mode" value="normal" :disabled="busy">
                            {{ t('normalSubdomain') }}
                        </UiRadio>
                        <UiRadio v-model="subdomainMode" name="admin-subdomain-mode" value="random" :disabled="busy">
                            {{ t('enableRandomSubdomain') }}
                        </UiRadio>
                        <UiRadio v-model="subdomainMode" name="admin-subdomain-mode" value="custom" :disabled="busy">
                            {{ t('enableCustomSubdomain') }}
                        </UiRadio>
                    </div>
                    <p v-if="subdomainMode === 'random'" class="tw:m-0 tw:text-xs tw:text-muted-foreground">
                        {{ t('randomSubdomainTip') }}
                    </p>
                    <div
                        v-if="subdomainMode === 'custom'"
                        data-testid="custom-subdomain-group"
                        class="tw:flex tw:w-full tw:items-stretch tw:overflow-hidden tw:rounded-lg tw:border tw:border-border tw:bg-background"
                    >
                        <input
                            v-model="customSubdomain"
                            type="text"
                            :disabled="busy"
                            :aria-label="t('enableCustomSubdomain')"
                            class="tw:h-9 tw:min-w-0 tw:flex-1 tw:border-0 tw:bg-transparent tw:px-3 tw:text-sm tw:text-foreground tw:outline-none tw:disabled:cursor-not-allowed tw:disabled:opacity-60"
                        />
                        <span class="tw:inline-flex tw:h-9 tw:shrink-0 tw:items-center tw:border-s tw:border-border tw:bg-muted/50 tw:px-2.5 tw:font-mono tw:text-xs tw:text-muted-foreground">
                            .{{ emailDomain }}
                        </span>
                    </div>
                </div>

                <!-- Expiration -->
                <div v-if="openSettings.enableAddressExpiry" data-testid="expiry-section" class="tw:space-y-2">
                    <label class="tw:block tw:text-xs tw:font-medium tw:text-foreground">{{ t('expiresAt') }}</label>
                    <UiSelect v-model="expiryMode" :disabled="busy" :options="expiryOptions" />
                    <input
                        v-if="expiryMode === 'custom'"
                        v-model="customExpiryInput"
                        type="datetime-local"
                        step="1"
                        :disabled="busy"
                        :aria-label="t('selectExpiryDateTime')"
                        class="tw:box-border tw:h-9 tw:w-full tw:rounded-lg tw:border tw:border-border tw:bg-background tw:px-3 tw:text-sm tw:text-foreground tw:outline-none tw:focus:border-ring tw:disabled:cursor-not-allowed tw:disabled:opacity-60"
                    />
                </div>

                <!-- Single submit / Batch controls -->
                <UiButton v-if="creationMode === 'single'" variant="brand" size="md" block :loading="loading"
                    :disabled="busy || invalidDomain || invalidExpiry || invalidPrefix || invalidRandomLength || invalidCombinedName || (isSingleRandom && !generatedName)"
                    @click="newEmail">
                    <Plus v-if="!loading" class="tw:h-4 tw:w-4 tw:shrink-0" />
                    <span>{{ t('createEmailAddress') }}</span>
                </UiButton>
                <BatchCreate v-show="creationMode === 'batch'" :options="batchOptions" :address-regex="addressRegex"
                    :disabled="invalidDomain || invalidExpiry || invalidPrefix || invalidRandomLength || creationMode !== 'batch'" @busy="busy = $event" />
            </div>
        </div>
    </div>
</template>

<style scoped>
.batch-address-group .address-domain {
    flex: 1;
}

.batch-address-group .address-prefix,
.batch-name-preview {
    flex-shrink: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}
</style>
