<script setup>
import { computed, onMounted, ref, watch } from 'vue';
import { useScopedI18n } from '@/i18n/app'

import { useGlobalState } from '../../store'
import { api } from '../../api'
import { resolveExpiryPayload } from '../../utils'
import AddressCredentialModal from '../../components/AddressCredentialModal.vue'
import BatchCreate from './BatchCreate.vue'

const {
    loading, openSettings,
} = useGlobalState()
const message = useMessage()

const { t } = useScopedI18n('views.admin.CreateAccount')

const enablePrefix = ref(true)
const customPrefix = ref('')
const nameMode = ref('manual')
const randomNameLength = ref(30)
const generatedName = ref('')
const subdomainMode = ref("normal")
const customSubdomain = ref("")
const emailName = ref("")
const emailDomain = ref("")
const expiryMode = ref("never")
const expiresAt = ref(null)
const expiryOptions = computed(() => [
    { label: t('neverExpires'), value: 'never' },
    { label: t('expiry1h'), value: '1h' },
    { label: t('expiry24h'), value: '24h' },
    { label: t('expiry3d'), value: '3d' },
    { label: t('expiry7d'), value: '7d' },
    { label: t('expiry30d'), value: '30d' },
    { label: t('expiryCustom'), value: 'custom' },
])
const showReultModal = ref(false)
const result = ref("")
const addressPassword = ref("")
const createdAddress = ref("")

const busy = ref(false)
const creationMode = ref('single')
const isSingleRandom = computed(() => creationMode.value === 'single' && nameMode.value === 'random')
const usesRandomName = computed(() => creationMode.value === 'batch' || isSingleRandom.value)
const selectedName = computed(() => isSingleRandom.value ? generatedName.value : emailName.value)
watch(randomNameLength, () => { generatedName.value = '' })
const invalidRandomLength = computed(() => usesRandomName.value && (
    !Number.isInteger(randomNameLength.value) || randomNameLength.value < 1 || randomNameLength.value > 30
))
const normalizedCustomPrefix = computed(() => customPrefix.value.trim().toLowerCase())
const invalidPrefix = computed(() => enablePrefix.value && !!normalizedCustomPrefix.value
    && !/^[a-z0-9_-]{1,34}$/.test(normalizedCustomPrefix.value))
const displayedPrefix = computed(() => enablePrefix.value
    ? normalizedCustomPrefix.value || openSettings.value.prefix?.trim().toLowerCase()
    : '')

const invalidDomain = computed(() => !emailDomain.value
    || (subdomainMode.value === "custom" && !customSubdomain.value.trim()))
const invalidExpiry = computed(() => {
    if (!openSettings.value.enableAddressExpiry || expiryMode.value !== 'custom') return false
    if (typeof expiresAt.value !== 'number' || !Number.isFinite(expiresAt.value)) return true
    if (Number.isNaN(new Date(expiresAt.value).getTime())) return true
    return Math.floor(expiresAt.value / 1000) <= Math.floor(Date.now() / 1000)
})
const addressOptions = computed(() => ({
    enablePrefix: enablePrefix.value,
    customPrefix: enablePrefix.value && normalizedCustomPrefix.value ? normalizedCustomPrefix.value : undefined,
    enableRandomSubdomain: subdomainMode.value === 'random',
    domain: subdomainMode.value === 'custom'
        ? `${customSubdomain.value.trim()}.${emailDomain.value}`
        : emailDomain.value,
}))
const batchOptions = computed(() => ({
    ...addressOptions.value,
    randomNameLength: randomNameLength.value,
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
    return /[^a-z0-9]/g;
});

const generateName = () => {
    if (busy.value || invalidRandomLength.value) return
    const length = randomNameLength.value
    const regex = addressRegex.value
    const alphabet = Array.from('abcdefghijklmnopqrstuvwxyz')
    const compatibleLetters = alphabet.filter(letter => letter.replace(regex, '') === letter)
    const letters = compatibleLetters.length ? compatibleLetters : alphabet
    for (let attempt = 0; attempt < 10; attempt++) {
        const values = crypto.getRandomValues(new Uint32Array(length))
        const candidate = Array.from(values, value => letters[Math.floor(value / 2 ** 32 * letters.length)]).join('')
        if (candidate.replace(regex, '') === candidate) {
            generatedName.value = candidate
            return
        }
    }
    generatedName.value = ''
    message.error(t('randomNameUnavailable'))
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

const newEmail = async () => {
    if (busy.value) return
    if (invalidPrefix.value || invalidRandomLength.value) return
    if (!selectedName.value || invalidDomain.value) {
        message.error(t('fillInAllFields'))
        return
    }
    let expiryPayload = {}
    if (openSettings.value.enableAddressExpiry) {
        expiryPayload = resolveExpiryPayload(expiryMode.value, expiresAt.value)
        if (!expiryPayload) {
            message.error(t('invalidExpiryDateTime'))
            return
        }
    }
    busy.value = true
    try {
        const res = await api.fetch('/admin/new_address', {
            method: 'POST',
            body: JSON.stringify({ ...addressOptions.value, name: selectedName.value, ...expiryPayload }),
        })
        result.value = res["jwt"];
        addressPassword.value = res["password"] || '';
        createdAddress.value = res["address"] || '';
        message.success(t('successTip'))
        showReultModal.value = true
    } catch (error) {
        message.error(error.message || "error");
    } finally {
        busy.value = false
    }
}

onMounted(async () => {
    emailDomain.value = openSettings.value.domains?.[0]?.value || ""
})
</script>

<template>
    <div class="center">
        <AddressCredentialModal v-model:show="showReultModal" :address="createdAddress" :jwt="result"
            :address-password="addressPassword" />
        <n-card :bordered="false" embedded style="max-width: 600px;">
            <n-form-item-row :label="t('creationMode')">
                <n-radio-group v-model:value="creationMode" name="admin-creation-mode" :disabled="busy">
                    <n-space>
                        <n-radio value="single">{{ t('singleMode') }}</n-radio>
                        <n-radio value="batch">{{ t('batchMode') }}</n-radio>
                    </n-space>
                </n-radio-group>
            </n-form-item-row>
            <n-form-item-row :label="t('enablePrefix')">
                <n-switch :disabled="busy" v-model:value="enablePrefix" :round="false"
                    :aria-label="t('enablePrefix')" />
            </n-form-item-row>
            <n-form-item-row v-if="enablePrefix" :label="t('customPrefix')"
                :validation-status="invalidPrefix ? 'error' : undefined" :feedback="t('customPrefixTip')">
                <n-input v-model:value="customPrefix" :disabled="busy" :placeholder="openSettings.prefix"
                    :input-props="{ 'aria-label': t('customPrefix') }" />
            </n-form-item-row>
            <n-form-item-row v-if="creationMode === 'single'" :label="t('nameMode')">
                <n-radio-group v-model:value="nameMode" name="admin-name-mode" :disabled="busy">
                    <n-space>
                        <n-radio value="manual">{{ t('manualName') }}</n-radio>
                        <n-radio value="random">{{ t('randomName') }}</n-radio>
                    </n-space>
                </n-radio-group>
            </n-form-item-row>
            <n-form-item-row v-if="usesRandomName" :label="t('randomNameLength')"
                :validation-status="invalidRandomLength ? 'error' : undefined">
                <n-input-number v-model:value="randomNameLength" :disabled="busy" :show-button="false"
                    :input-props="{ 'aria-label': t('randomNameLength') }" style="width: 100%;" />
            </n-form-item-row>
            <n-form-item-row v-if="isSingleRandom" :show-label="false">
                <n-button :disabled="busy || invalidRandomLength" @click="generateName">
                    {{ t('generateName') }}
                </n-button>
            </n-form-item-row>
            <n-form-item-row :label="t('domain')" :show-label="creationMode === 'batch'">
                <n-input-group>
                    <n-input-group-label v-if="creationMode === 'single' && !isSingleRandom && displayedPrefix">
                        {{ displayedPrefix }}
                    </n-input-group-label>
                    <n-input v-if="isSingleRandom" :value="generatedName ? displayedPrefix + generatedName : ''"
                        readonly placeholder="" :input-props="{ 'aria-label': t('address') }" />
                    <n-input v-else-if="creationMode === 'single'" v-model:value="emailName" :disabled="busy"
                        :input-props="{ 'aria-label': t('address') }" />
                    <n-input-group-label v-if="creationMode === 'single'">@</n-input-group-label>
                    <n-select :disabled="busy" v-model:value="emailDomain" :consistent-menu-width="false"
                        :options="openSettings.domains" />
                </n-input-group>
            </n-form-item-row>
            <n-form-item-row v-if="canUseRandomSubdomain">
                <div style="width: 100%;">
                    <n-radio-group :disabled="busy" v-model:value="subdomainMode">
                        <n-space vertical>
                            <n-radio value="normal">{{ t('normalSubdomain') }}</n-radio>
                            <n-radio value="random">{{ t('enableRandomSubdomain') }}</n-radio>
                            <n-radio value="custom">{{ t('enableCustomSubdomain') }}</n-radio>
                        </n-space>
                    </n-radio-group>
                    <p v-if="subdomainMode === 'random'" style="margin: 8px 0 0; opacity: 0.75;">
                        {{ t('randomSubdomainTip') }}
                    </p>
                    <n-input-group v-if="subdomainMode === 'custom'" style="margin-top: 8px;">
                        <n-input :disabled="busy" v-model:value="customSubdomain" />
                        <n-input-group-label>.{{ emailDomain }}</n-input-group-label>
                    </n-input-group>
                </div>
            </n-form-item-row>
            <n-form-item-row v-if="openSettings.enableAddressExpiry" :label="t('expiresAt')">
                <div style="width: 100%;">
                    <n-select v-model:value="expiryMode" :disabled="busy" :options="expiryOptions" />
                    <n-date-picker v-if="expiryMode === 'custom'" v-model:value="expiresAt"
                        type="datetime" format="yyyy-MM-dd HH:mm:ss" clearable :disabled="busy"
                        :placeholder="t('selectExpiryDateTime')"
                        :is-date-disabled="(ts) => ts < new Date().setHours(0, 0, 0, 0)"
                        style="width: 100%; margin-top: 8px;" />
                </div>
            </n-form-item-row>
            <n-button v-if="creationMode === 'single'" @click="newEmail" type="primary" block :loading="loading"
                :disabled="busy || invalidDomain || invalidExpiry || invalidPrefix || invalidRandomLength || (isSingleRandom && !generatedName)">
                {{ t('createEmailAddress') }}
            </n-button>
            <BatchCreate v-show="creationMode === 'batch'" :options="batchOptions"
                :disabled="invalidDomain || invalidExpiry || invalidPrefix || invalidRandomLength || creationMode !== 'batch'" @busy="busy = $event" />
        </n-card>
    </div>
</template>

<style scoped>
.center {
    display: flex;
    text-align: start;
    place-items: center;
    justify-content: center;
    margin: 20px;
}
</style>
