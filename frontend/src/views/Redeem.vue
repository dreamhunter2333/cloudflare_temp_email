<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import {
    AlternateEmailOutlined,
    ArrowBackOutlined,
    CheckCircleOutlined,
    RedeemOutlined,
    SendOutlined,
} from '@vicons/material'

import { api } from '../api'
import AddressCredentialContent from '../components/AddressCredentialContent.vue'
import UiCard from '@/components/ui/UiCard.vue'
import { useGlobalState } from '../store'
import { useScopedI18n } from '../i18n/app'
import { getRouterPathWithLang } from '../utils'

const router = useRouter()
const message = useMessage()
const notification = useNotification()
const { locale, t } = useScopedI18n('views.Redeem')
const {
    jwt,
    settings,
    openSettings,
    userSettings,
    addressPassword,
    showAddressCredential,
} = useGlobalState()

type RedeemType = 'role' | 'send_balance' | 'address_prefix_once'
type RedeemStatus = 'unused' | 'redeemed' | 'expired'

interface RedeemCodeInfo {
    redeem_type: RedeemType
    value?: string
    status: RedeemStatus
}

interface RoleRedeemResult {
    type: 'role'
    role: string
    user_email: string
}

interface SendBalanceRedeemResult {
    type: 'send_balance'
    amount: number | string
    address: string
}

interface AddressPrefixRedeemResult {
    type: 'address_prefix_once'
    address: string
    jwt: string
    password?: string
}

type RedeemResult =
    | RoleRedeemResult
    | SendBalanceRedeemResult
    | AddressPrefixRedeemResult

const code = ref('')
const codeInfo = ref<RedeemCodeInfo | null>(null)
const redeemStarted = ref(false)
const completed = ref<RedeemResult | null>(null)
const targetUserEmail = ref('')
const targetAddress = ref(settings.value.address || '')
const emailName = ref('')
const emailDomain = ref('')
const subdomainMode = ref('normal')
const customSubdomain = ref('')
let latestQueryRequest = 0

const activeRedeemType = computed(() => completed.value?.type || codeInfo.value?.redeem_type || '')
const codeStatusType = computed(() => {
    if (codeInfo.value?.status === 'expired') return 'error'
    return codeInfo.value?.status === 'unused' ? 'success' : 'default'
})
const redeemTypes = computed(() => [
    {
        type: 'role',
        icon: RedeemOutlined,
        title: t('roleTitle'),
    },
    {
        type: 'send_balance',
        icon: SendOutlined,
        title: t('balanceTitle'),
    },
    {
        type: 'address_prefix_once',
        icon: AlternateEmailOutlined,
        title: t('prefixTitle'),
    },
])
const redeemCodeUrl = computed(() => {
    try {
        const url = new URL(openSettings.value.redeemCodeUrl)
        return ['http:', 'https:'].includes(url.protocol) ? url.href : ''
    } catch {
        return ''
    }
})

const domainsOptions = computed(() => {
    const allowed = openSettings.value.defaultDomains?.length
        ? openSettings.value.defaultDomains
        : openSettings.value.domains.map((item) => item.value)
    return openSettings.value.domains.filter((item) => allowed.includes(item.value))
})

const canUseRandomSubdomain = computed(() => (
    openSettings.value.randomSubdomainDomains?.includes(emailDomain.value)
))
const addressNameMaxLength = computed(() => Math.max(
    (openSettings.value.maxAddressLen || 30) - (codeInfo.value?.value?.length || 0),
    1,
))
const addressNameMinLength = computed(() => Math.min(
    addressNameMaxLength.value,
    Math.max(
        (openSettings.value.minAddressLen || 1) - (codeInfo.value?.value?.length || 0),
        1,
    ),
))

watch(canUseRandomSubdomain, (enabled) => {
    if (!enabled) subdomainMode.value = 'normal'
})

watch(addressNameMaxLength, (maxLength) => {
    emailName.value = emailName.value.slice(0, maxLength)
})

watch(domainsOptions, (options) => {
    if (!options.some((item) => item.value === emailDomain.value)) {
        emailDomain.value = options[0]?.value || ''
    }
}, { immediate: true })

watch(code, () => {
    latestQueryRequest += 1
    codeInfo.value = null
    redeemStarted.value = false
})

watch(() => userSettings.value.user_email, (email) => {
    if (!targetUserEmail.value) targetUserEmail.value = email || ''
}, { immediate: true })

watch(() => settings.value.address, (address) => {
    if (!targetAddress.value) targetAddress.value = address || ''
}, { immediate: true })

const loadContext = async () => {
    if (!openSettings.value.fetched) {
        await api.getOpenSettings(message, notification)
    }
    if (!openSettings.value.enableRedeemCode) {
        await router.replace(getRouterPathWithLang('/', locale.value))
        return
    }
    if (jwt.value && !settings.value.address) {
        try {
            await api.getSettings()
        } catch (error) {
            console.error(error)
        }
    }
}

const queryCode = async () => {
    const queriedCode = code.value.trim()
    if (!queriedCode) return
    const requestId = ++latestQueryRequest
    try {
        const result = await api.fetch<RedeemCodeInfo>('/redeem_api/query', {
            method: 'POST',
            body: JSON.stringify({ code: queriedCode }),
        })
        if (requestId !== latestQueryRequest || code.value.trim() !== queriedCode) return
        codeInfo.value = result
        redeemStarted.value = false
        completed.value = null
        await loadContext()
    } catch (error: unknown) {
        if (requestId !== latestQueryRequest) return
        codeInfo.value = null
        message.error(error instanceof Error ? error.message || 'error' : String(error))
    }
}

const resetRedemption = () => {
    code.value = ''
    codeInfo.value = null
    redeemStarted.value = false
    completed.value = null
}

const redeem = async () => {
    if (!codeInfo.value) return
    try {
        let result: RedeemResult | null = null
        if (codeInfo.value.redeem_type === 'role') {
            if (!targetUserEmail.value.trim()) return
            result = await api.fetch<RoleRedeemResult>('/redeem_api/redeem', {
                method: 'POST',
                body: JSON.stringify({
                    code: code.value,
                    user_email: targetUserEmail.value.trim(),
                }),
            })
        } else if (codeInfo.value.redeem_type === 'send_balance') {
            if (!targetAddress.value.trim()) return
            result = await api.fetch<SendBalanceRedeemResult>('/redeem_api/redeem', {
                method: 'POST',
                body: JSON.stringify({
                    code: code.value,
                    address: targetAddress.value.trim(),
                }),
            })
        }
        completed.value = result
        codeInfo.value = null
        if (result?.type === 'role'
            && result.user_email.toLowerCase() === userSettings.value.user_email?.trim().toLowerCase()
        ) {
            await api.getUserSettings(message)
        }
    } catch (error: unknown) {
        message.error(error instanceof Error ? error.message || 'error' : String(error))
    }
}

const generateName = () => {
    const length = Math.min(
        addressNameMaxLength.value,
        Math.max(addressNameMinLength.value, 8),
    )
    const charset = 'abcdefghijklmnopqrstuvwxyz0123456789'
    const bytes = crypto.getRandomValues(new Uint8Array(length))
    emailName.value = Array.from(bytes, (value) => charset[value % charset.length]).join('')
}

const createAddress = async () => {
    if (!codeInfo.value || codeInfo.value.redeem_type !== 'address_prefix_once') return
    try {
        const domain = subdomainMode.value === 'custom'
            ? `${customSubdomain.value.trim()}.${emailDomain.value}`
            : emailDomain.value
        const result = await api.fetch<AddressPrefixRedeemResult>('/redeem_api/redeem', {
            method: 'POST',
            body: JSON.stringify({
                code: code.value,
                name: openSettings.value.disableCustomAddressName ? '' : emailName.value,
                domain,
                enableRandomSubdomain: subdomainMode.value === 'random',
            }),
        })
        completed.value = result
        codeInfo.value = null
    } catch (error: unknown) {
        message.error(error instanceof Error ? error.message || 'error' : String(error))
    }
}

const showRedeemResult = async () => {
    try {
        completed.value = await api.fetch<RedeemResult>('/redeem_api/result', {
            method: 'POST',
            body: JSON.stringify({ code: code.value }),
        })
        codeInfo.value = null
    } catch (error: unknown) {
        message.error(error instanceof Error ? error.message || 'error' : String(error))
    }
}

const useRedeemedAddress = async () => {
    if (completed.value?.type !== 'address_prefix_once') return
    jwt.value = completed.value.jwt
    addressPassword.value = completed.value.password || ''
    await api.getSettings()
    showAddressCredential.value = true
    await router.push(getRouterPathWithLang('/', locale.value))
}

const goBack = async () => {
    await router.push(getRouterPathWithLang('/', locale.value))
}

onMounted(loadContext)
</script>

<template>
    <main v-if="openSettings.enableRedeemCode"
        class="tw:box-border tw:min-h-[70vh] tw:px-3 tw:pt-4 tw:pb-12 tw:sm:px-5 tw:sm:pt-6 tw:sm:pb-14">
        <section class="tw:mx-auto tw:w-full tw:max-w-[720px] tw:text-start">
            <UiCard class="tw:shadow-xs">
                <n-button text class="tw:mb-3" @click="goBack">
                    <template #icon>
                        <n-icon :component="ArrowBackOutlined" />
                    </template>
                    {{ t('back') }}
                </n-button>

                <div class="tw:flex tw:items-center tw:gap-3">
                    <div
                        class="tw:grid tw:h-10 tw:w-10 tw:shrink-0 tw:place-items-center tw:rounded-lg tw:bg-brand-soft tw:text-brand tw:text-2xl">
                        <n-icon :component="RedeemOutlined" />
                    </div>
                    <div class="tw:min-w-0">
                        <h1 class="tw:m-0 tw:text-xl tw:sm:text-2xl tw:font-semibold tw:leading-snug tw:text-foreground tw:wrap-anywhere">
                            {{ t('title') }}
                        </h1>
                    </div>
                </div>

                <div class="tw:mt-5">
                    <div class="tw:mb-2.5 tw:text-xs tw:font-semibold tw:uppercase tw:tracking-wide tw:text-muted-foreground">
                        {{ t('categoryTitle') }}
                    </div>
                    <div class="tw:grid tw:grid-cols-3 tw:gap-2.5">
                        <div v-for="item in redeemTypes" :key="item.type"
                            class="tw:box-border tw:flex tw:min-w-0 tw:flex-col tw:items-center tw:justify-center tw:gap-1.5 tw:rounded-lg tw:border tw:px-2 tw:py-2.5 tw:text-center tw:text-xs tw:font-medium tw:transition-colors tw:sm:flex-row tw:sm:justify-start tw:sm:gap-2 tw:sm:px-3 tw:sm:py-3 tw:sm:text-start tw:sm:text-sm"
                            :class="activeRedeemType === item.type
                                ? 'tw:border-brand tw:bg-brand-soft tw:text-brand'
                                : 'tw:border-border tw:bg-muted/35 tw:text-foreground'">
                            <n-icon :component="item.icon" class="tw:shrink-0 tw:text-brand tw:text-xl" />
                            <span class="tw:min-w-0 tw:w-full tw:sm:w-auto tw:wrap-anywhere">{{ item.title }}</span>
                        </div>
                    </div>
                </div>

                <n-divider class="tw:my-5" />

                <div v-if="completed" class="tw:px-2 tw:py-6 tw:text-center tw:wrap-anywhere">
                    <n-icon :component="CheckCircleOutlined" class="tw:text-brand tw:text-[50px]" />
                    <h2 class="tw:mt-2 tw:mb-1.5 tw:text-xl tw:font-semibold tw:text-foreground">
                        {{ t('success') }}
                    </h2>
                    <p v-if="completed.type === 'role'" class="tw:m-0 tw:text-sm tw:text-muted-foreground tw:wrap-anywhere">
                        {{ t('roleSuccess', { role: completed.role, email: completed.user_email }) }}
                    </p>
                    <p v-else-if="completed.type === 'send_balance'" class="tw:m-0 tw:text-sm tw:text-muted-foreground tw:wrap-anywhere">
                        {{ t('balanceSuccess', { amount: completed.amount, address: completed.address }) }}
                    </p>
                    <template v-else>
                        <p class="tw:m-0 tw:text-sm tw:text-muted-foreground tw:wrap-anywhere">{{ t('addressSuccess') }}</p>
                        <AddressCredentialContent class="tw:mt-4" :address="completed.address"
                            :jwt="completed.jwt" :address-password="completed.password" />
                        <n-button class="tw:mt-3.5" type="primary" block @click="useRedeemedAddress">
                            {{ t('openAddress') }}
                        </n-button>
                    </template>
                    <n-button class="tw:mt-3.5" type="primary" secondary @click="resetRedemption">
                        {{ t('redeemAnother') }}
                    </n-button>
                </div>

                <div v-else class="redeem-form">
                    <n-form-item :label="t('codeLabel')" :show-feedback="false">
                        <n-input data-testid="redeem-code-input" v-model:value="code" size="large"
                            :placeholder="t('codePlaceholder')" @keyup.enter="queryCode" />
                    </n-form-item>
                    <n-button v-if="!codeInfo" type="primary" size="large" block :disabled="!code.trim()"
                        @click="queryCode">
                        {{ t('checkCode') }}
                    </n-button>
                    <div v-if="redeemCodeUrl" class="tw:mt-3 tw:flex tw:justify-center">
                        <n-button data-testid="redeem-code-link"
                            text tag="a" target="_blank" rel="noopener noreferrer" :href="redeemCodeUrl">
                            {{ t('getCode') }}
                        </n-button>
                    </div>

                    <div v-if="codeInfo" class="redemption-detail">
                        <n-divider />

                        <template v-if="codeInfo.redeem_type === 'role'">
                            <div class="tw:mb-4 tw:flex tw:items-start tw:gap-3.5">
                                <n-icon :component="RedeemOutlined" class="tw:shrink-0 tw:text-brand tw:text-[28px]" />
                                <div class="tw:min-w-0 tw:flex-1 tw:wrap-anywhere">
                                    <h2 class="tw:m-0 tw:mb-1 tw:text-lg tw:font-semibold tw:text-foreground">
                                        {{ t('roleTitle') }}
                                    </h2>
                                    <p class="tw:m-0 tw:text-sm tw:text-muted-foreground">
                                        {{ t('roleDescription', { role: codeInfo.value }) }}
                                    </p>
                                </div>
                                <n-tag class="tw:ms-auto tw:shrink-0" :type="codeStatusType" :bordered="false">
                                    {{ t(codeInfo.status) }}
                                </n-tag>
                            </div>
                            <n-button v-if="codeInfo.status === 'unused' && !redeemStarted" data-testid="redeem-now"
                                type="primary" block @click="redeemStarted = true">
                                {{ t('redeemNow') }}
                            </n-button>
                            <template v-else-if="codeInfo.status === 'unused'">
                                <n-form-item :label="t('userEmail')">
                                    <n-input data-testid="redeem-user-email" v-model:value="targetUserEmail"
                                        :placeholder="t('userEmailPlaceholder')" />
                                </n-form-item>
                                <n-button type="primary" block :disabled="!targetUserEmail.trim()" @click="redeem">
                                    {{ t('confirmRole') }}
                                </n-button>
                            </template>
                            <n-button v-else-if="codeInfo.status === 'redeemed'" data-testid="redeem-result"
                                type="primary" block @click="showRedeemResult">
                                {{ t('viewResult') }}
                            </n-button>
                        </template>

                        <template v-else-if="codeInfo.redeem_type === 'send_balance'">
                            <div class="tw:mb-4 tw:flex tw:items-start tw:gap-3.5">
                                <n-icon :component="SendOutlined" class="tw:shrink-0 tw:text-brand tw:text-[28px]" />
                                <div class="tw:min-w-0 tw:flex-1 tw:wrap-anywhere">
                                    <h2 class="tw:m-0 tw:mb-1 tw:text-lg tw:font-semibold tw:text-foreground">
                                        {{ t('balanceTitle') }}
                                    </h2>
                                    <p class="tw:m-0 tw:text-sm tw:text-muted-foreground">
                                        {{ t('balanceDescription', { amount: codeInfo.value }) }}
                                    </p>
                                </div>
                                <n-tag class="tw:ms-auto tw:shrink-0" :type="codeStatusType" :bordered="false">
                                    {{ t(codeInfo.status) }}
                                </n-tag>
                            </div>
                            <n-button v-if="codeInfo.status === 'unused' && !redeemStarted" data-testid="redeem-now"
                                type="primary" block @click="redeemStarted = true">
                                {{ t('redeemNow') }}
                            </n-button>
                            <template v-else-if="codeInfo.status === 'unused'">
                                <n-form-item :label="t('targetAddress')">
                                    <n-input data-testid="redeem-target-address" v-model:value="targetAddress"
                                        :placeholder="t('targetAddress')" />
                                </n-form-item>
                                <n-button type="primary" block :disabled="!targetAddress.trim()" @click="redeem">
                                    {{ t('confirmBalance') }}
                                </n-button>
                            </template>
                            <n-button v-else-if="codeInfo.status === 'redeemed'" data-testid="redeem-result"
                                type="primary" block @click="showRedeemResult">
                                {{ t('viewResult') }}
                            </n-button>
                        </template>

                        <template v-else>
                            <div class="tw:mb-4 tw:flex tw:items-start tw:gap-3.5">
                                <n-icon :component="AlternateEmailOutlined"
                                    class="tw:shrink-0 tw:text-brand tw:text-[28px]" />
                                <div class="tw:min-w-0 tw:flex-1 tw:wrap-anywhere">
                                    <h2 class="tw:m-0 tw:mb-1 tw:text-lg tw:font-semibold tw:text-foreground">
                                        {{ t('prefixTitle') }}
                                    </h2>
                                    <p class="tw:m-0 tw:text-sm tw:text-muted-foreground">
                                        {{ codeInfo.value
                                            ? t('prefixDescription', { prefix: codeInfo.value })
                                            : t('noPrefixDescription') }}
                                    </p>
                                </div>
                                <n-tag class="tw:ms-auto tw:shrink-0" :type="codeStatusType" :bordered="false">
                                    {{ t(codeInfo.status) }}
                                </n-tag>
                            </div>
                            <n-button v-if="codeInfo.status === 'redeemed'" data-testid="redeem-result" type="primary"
                                block @click="showRedeemResult">
                                {{ t('viewResult') }}
                            </n-button>
                            <n-form v-else-if="codeInfo.status === 'unused'">
                                <n-form-item :label="t('address')" :show-feedback="false">
                                    <n-input-group>
                                        <n-input-group-label v-if="codeInfo.value">{{ codeInfo.value }}</n-input-group-label>
                                        <n-input v-if="!openSettings.disableCustomAddressName"
                                            data-testid="redeem-address-name" v-model:value="emailName"
                                            :minlength="addressNameMinLength" :maxlength="addressNameMaxLength" />
                                        <n-input v-else :value="t('autoName')" disabled />
                                        <n-input-group-label>@</n-input-group-label>
                                        <n-select v-model:value="emailDomain" :options="domainsOptions"
                                            :consistent-menu-width="false" />
                                    </n-input-group>
                                </n-form-item>
                                <n-button v-if="!openSettings.disableCustomAddressName" size="small" secondary
                                    @click="generateName">
                                    {{ t('randomName') }}
                                </n-button>
                                <div v-if="canUseRandomSubdomain" class="tw:mt-4">
                                    <n-form-item class="subdomain-options" :show-feedback="false">
                                        <n-radio-group v-model:value="subdomainMode">
                                            <n-space vertical>
                                                <n-radio value="normal">{{ t('normalDomain') }}</n-radio>
                                                <n-radio value="random">{{ t('randomSubdomain') }}</n-radio>
                                                <n-radio value="custom">{{ t('customSubdomain') }}</n-radio>
                                            </n-space>
                                        </n-radio-group>
                                        <n-input-group v-if="subdomainMode === 'custom'">
                                            <n-input v-model:value="customSubdomain" />
                                            <n-input-group-label>.{{ emailDomain }}</n-input-group-label>
                                        </n-input-group>
                                    </n-form-item>
                                </div>
                                <n-button type="primary" block
                                    :disabled="!emailDomain || (subdomainMode === 'custom' && !customSubdomain.trim())"
                                    @click="createAddress">
                                    {{ t('createAddress') }}
                                </n-button>
                            </n-form>
                        </template>
                    </div>
                </div>
            </UiCard>
        </section>
    </main>
</template>

<style scoped>
.redeem-form > :deep(.n-form-item) {
    margin-bottom: 14px;
}

.redemption-detail :deep(.n-button) {
    margin-top: 14px;
}

.subdomain-options :deep(.n-form-item-blank) {
    display: grid;
    gap: 12px;
}
</style>
