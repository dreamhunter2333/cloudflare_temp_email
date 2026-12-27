<script setup lang="ts">
import { computed, onMounted, ref, useId, watch } from 'vue'
import { useRouter } from 'vue-router'
import {
    ArrowLeft,
    AtSign,
    CheckCircle2,
    Gift,
    Send,
    Sparkles,
} from '@lucide/vue'

import { api } from '../api'
import AddressCredentialContent from '../components/AddressCredentialContent.vue'
import UiBadge from '@/components/ui/UiBadge.vue'
import UiButton from '@/components/ui/UiButton.vue'
import UiCard from '@/components/ui/UiCard.vue'
import UiInput from '@/components/ui/UiInput.vue'
import UiSeparator from '@/components/ui/UiSeparator.vue'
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
const fieldIdPrefix = useId()
const redeemCodeId = `${fieldIdPrefix}-redeem-code`
const redeemUserEmailId = `${fieldIdPrefix}-redeem-user-email`
const redeemTargetAddressId = `${fieldIdPrefix}-redeem-target-address`
const redeemAddressNameId = `${fieldIdPrefix}-redeem-address-name`
const redeemSubdomainName = `${fieldIdPrefix}-redeem-subdomain-mode`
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
const codeStatusVariant = computed<'success' | 'destructive' | 'default'>(() => {
    if (codeInfo.value?.status === 'expired') return 'destructive'
    return codeInfo.value?.status === 'unused' ? 'success' : 'default'
})
const redeemTypes = computed(() => [
    {
        type: 'role',
        icon: Gift,
        title: t('roleTitle'),
    },
    {
        type: 'send_balance',
        icon: Send,
        title: t('balanceTitle'),
    },
    {
        type: 'address_prefix_once',
        icon: AtSign,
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
        <section class="tw:mx-auto tw:w-full tw:max-w-[680px] tw:text-start">
            <UiCard class="tw:shadow-xs">
                <UiButton variant="ghost" size="sm" class="tw:-ms-2 tw:mb-3" @click="goBack">
                    <ArrowLeft class="tw:h-4 tw:w-4 tw:shrink-0" />
                    <span>{{ t('back') }}</span>
                </UiButton>

                <div class="tw:flex tw:items-center tw:gap-3">
                    <div
                        class="tw:grid tw:h-10 tw:w-10 tw:shrink-0 tw:place-items-center tw:rounded-lg tw:bg-brand-soft tw:text-brand">
                        <Gift class="tw:h-5 tw:w-5" />
                    </div>
                    <div class="tw:min-w-0">
                        <h1
                            class="tw:m-0 tw:text-xl tw:sm:text-2xl tw:font-semibold tw:leading-snug tw:text-foreground tw:wrap-anywhere">
                            {{ t('title') }}
                        </h1>
                    </div>
                </div>

                <div class="tw:mt-5">
                    <div
                        class="tw:mb-2.5 tw:text-xs tw:font-semibold tw:uppercase tw:tracking-wide tw:text-muted-foreground">
                        {{ t('categoryTitle') }}
                    </div>
                    <div class="tw:grid tw:grid-cols-3 tw:gap-2.5">
                        <div v-for="item in redeemTypes" :key="item.type"
                            class="tw:box-border tw:flex tw:min-w-0 tw:flex-col tw:items-center tw:justify-center tw:gap-1.5 tw:rounded-lg tw:border tw:px-2 tw:py-2.5 tw:text-center tw:text-xs tw:font-medium tw:transition-colors tw:sm:flex-row tw:sm:justify-start tw:sm:gap-2 tw:sm:px-3 tw:sm:py-3 tw:sm:text-start tw:sm:text-sm"
                            :class="activeRedeemType === item.type
                                ? 'tw:border-brand tw:bg-brand-soft tw:text-brand'
                                : 'tw:border-border tw:bg-muted/35 tw:text-foreground'">
                            <component :is="item.icon" class="tw:h-4 tw:w-4 tw:shrink-0 tw:text-brand" />
                            <span class="tw:min-w-0 tw:w-full tw:sm:w-auto tw:wrap-anywhere">{{ item.title }}</span>
                        </div>
                    </div>
                </div>

                <UiSeparator class="tw:my-5" />

                <div v-if="completed" class="tw:px-2 tw:py-6 tw:text-center tw:wrap-anywhere">
                    <CheckCircle2 class="tw:mx-auto tw:h-12 tw:w-12 tw:text-brand" />
                    <h2 class="tw:mt-3 tw:mb-1.5 tw:text-xl tw:font-semibold tw:text-foreground">
                        {{ t('success') }}
                    </h2>
                    <p v-if="completed.type === 'role'"
                        class="tw:m-0 tw:text-sm tw:text-muted-foreground tw:wrap-anywhere">
                        {{ t('roleSuccess', { role: completed.role, email: completed.user_email }) }}
                    </p>
                    <p v-else-if="completed.type === 'send_balance'"
                        class="tw:m-0 tw:text-sm tw:text-muted-foreground tw:wrap-anywhere">
                        {{ t('balanceSuccess', { amount: completed.amount, address: completed.address }) }}
                    </p>
                    <template v-else>
                        <p class="tw:m-0 tw:text-sm tw:text-muted-foreground tw:wrap-anywhere">
                            {{ t('addressSuccess') }}
                        </p>
                        <div class="tw:mt-4" style="--n-color-embedded: var(--muted);">
                            <AddressCredentialContent :address="completed.address"
                                :jwt="completed.jwt" :address-password="completed.password" />
                        </div>
                        <UiButton class="tw:mt-4" variant="brand" size="lg" block @click="useRedeemedAddress">
                            {{ t('openAddress') }}
                        </UiButton>
                    </template>
                    <div class="tw:mt-4">
                        <UiButton variant="secondary" size="md" @click="resetRedemption">
                            {{ t('redeemAnother') }}
                        </UiButton>
                    </div>
                </div>

                <div v-else class="tw:space-y-4">
                    <div class="tw:space-y-1.5">
                        <label :for="redeemCodeId" class="tw:block tw:text-xs tw:font-medium tw:text-foreground">
                            {{ t('codeLabel') }}
                        </label>
                        <UiInput
                            :input-id="redeemCodeId"
                            data-testid="redeem-code-input"
                            v-model="code"
                            size="lg"
                            :placeholder="t('codePlaceholder')"
                            @enter="queryCode"
                        />
                    </div>
                    <UiButton v-if="!codeInfo" variant="brand" size="lg" block :disabled="!code.trim()"
                        @click="queryCode">
                        {{ t('checkCode') }}
                    </UiButton>
                    <div v-if="redeemCodeUrl" class="tw:flex tw:justify-center">
                        <UiButton
                            as="a"
                            data-testid="redeem-code-link"
                            variant="link"
                            size="sm"
                            target="_blank"
                            rel="noopener noreferrer"
                            :href="redeemCodeUrl"
                            class="tw:no-underline"
                        >
                            {{ t('getCode') }}
                        </UiButton>
                    </div>

                    <div v-if="codeInfo" class="tw:space-y-4">
                        <UiSeparator />

                        <template v-if="codeInfo.redeem_type === 'role'">
                            <div class="tw:flex tw:items-start tw:gap-3">
                                <Gift class="tw:mt-0.5 tw:h-6 tw:w-6 tw:shrink-0 tw:text-brand" />
                                <div class="tw:min-w-0 tw:flex-1 tw:wrap-anywhere">
                                    <h2 class="tw:m-0 tw:mb-1 tw:text-lg tw:font-semibold tw:text-foreground">
                                        {{ t('roleTitle') }}
                                    </h2>
                                    <p class="tw:m-0 tw:text-sm tw:text-muted-foreground">
                                        {{ t('roleDescription', { role: codeInfo.value }) }}
                                    </p>
                                </div>
                                <UiBadge class="tw:ms-auto tw:shrink-0" :variant="codeStatusVariant">
                                    {{ t(codeInfo.status) }}
                                </UiBadge>
                            </div>
                            <UiButton v-if="codeInfo.status === 'unused' && !redeemStarted" data-testid="redeem-now"
                                variant="brand" size="lg" block @click="redeemStarted = true">
                                {{ t('redeemNow') }}
                            </UiButton>
                            <template v-else-if="codeInfo.status === 'unused'">
                                <div class="tw:space-y-1.5">
                                    <label :for="redeemUserEmailId" class="tw:block tw:text-xs tw:font-medium tw:text-foreground">
                                        {{ t('userEmail') }}
                                    </label>
                                    <UiInput
                                        :input-id="redeemUserEmailId"
                                        data-testid="redeem-user-email"
                                        v-model="targetUserEmail"
                                        :placeholder="t('userEmailPlaceholder')"
                                    />
                                </div>
                                <UiButton variant="brand" size="lg" block :disabled="!targetUserEmail.trim()"
                                    @click="redeem">
                                    {{ t('confirmRole') }}
                                </UiButton>
                            </template>
                            <UiButton v-else-if="codeInfo.status === 'redeemed'" data-testid="redeem-result"
                                variant="brand" size="lg" block @click="showRedeemResult">
                                {{ t('viewResult') }}
                            </UiButton>
                        </template>

                        <template v-else-if="codeInfo.redeem_type === 'send_balance'">
                            <div class="tw:flex tw:items-start tw:gap-3">
                                <Send class="tw:mt-0.5 tw:h-6 tw:w-6 tw:shrink-0 tw:text-brand" />
                                <div class="tw:min-w-0 tw:flex-1 tw:wrap-anywhere">
                                    <h2 class="tw:m-0 tw:mb-1 tw:text-lg tw:font-semibold tw:text-foreground">
                                        {{ t('balanceTitle') }}
                                    </h2>
                                    <p class="tw:m-0 tw:text-sm tw:text-muted-foreground">
                                        {{ t('balanceDescription', { amount: codeInfo.value }) }}
                                    </p>
                                </div>
                                <UiBadge class="tw:ms-auto tw:shrink-0" :variant="codeStatusVariant">
                                    {{ t(codeInfo.status) }}
                                </UiBadge>
                            </div>
                            <UiButton v-if="codeInfo.status === 'unused' && !redeemStarted" data-testid="redeem-now"
                                variant="brand" size="lg" block @click="redeemStarted = true">
                                {{ t('redeemNow') }}
                            </UiButton>
                            <template v-else-if="codeInfo.status === 'unused'">
                                <div class="tw:space-y-1.5">
                                    <label :for="redeemTargetAddressId" class="tw:block tw:text-xs tw:font-medium tw:text-foreground">
                                        {{ t('targetAddress') }}
                                    </label>
                                    <UiInput
                                        :input-id="redeemTargetAddressId"
                                        data-testid="redeem-target-address"
                                        v-model="targetAddress"
                                        :placeholder="t('targetAddress')"
                                    />
                                </div>
                                <UiButton variant="brand" size="lg" block :disabled="!targetAddress.trim()"
                                    @click="redeem">
                                    {{ t('confirmBalance') }}
                                </UiButton>
                            </template>
                            <UiButton v-else-if="codeInfo.status === 'redeemed'" data-testid="redeem-result"
                                variant="brand" size="lg" block @click="showRedeemResult">
                                {{ t('viewResult') }}
                            </UiButton>
                        </template>

                        <template v-else>
                            <div class="tw:flex tw:items-start tw:gap-3">
                                <AtSign class="tw:mt-0.5 tw:h-6 tw:w-6 tw:shrink-0 tw:text-brand" />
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
                                <UiBadge class="tw:ms-auto tw:shrink-0" :variant="codeStatusVariant">
                                    {{ t(codeInfo.status) }}
                                </UiBadge>
                            </div>
                            <UiButton v-if="codeInfo.status === 'redeemed'" data-testid="redeem-result"
                                variant="brand" size="lg" block @click="showRedeemResult">
                                {{ t('viewResult') }}
                            </UiButton>
                            <form v-else-if="codeInfo.status === 'unused'" class="tw:space-y-4"
                                @submit.prevent="createAddress">
                                <div class="tw:space-y-2">
                                    <div class="tw:flex tw:items-center tw:justify-between tw:gap-2">
                                        <label :for="redeemAddressNameId" class="tw:text-xs tw:font-medium tw:text-foreground">
                                            {{ t('address') }}
                                        </label>
                                        <UiButton v-if="!openSettings.disableCustomAddressName" variant="outline"
                                            size="xs" @click="generateName">
                                            <Sparkles class="tw:h-3.5 tw:w-3.5 tw:shrink-0" />
                                            <span>{{ t('randomName') }}</span>
                                        </UiButton>
                                    </div>
                                    <div class="tw:flex tw:flex-wrap tw:sm:flex-nowrap tw:items-stretch tw:gap-1.5">
                                        <div class="tw:flex tw:min-w-0 tw:flex-1 tw:items-stretch">
                                            <span
                                                v-if="codeInfo.value"
                                                class="tw:box-border tw:inline-flex tw:items-center tw:rounded-s-lg tw:border tw:border-e-0 tw:border-input tw:bg-muted tw:px-2.5 tw:text-xs tw:font-medium tw:text-muted-foreground tw:select-none tw:shrink-0"
                                            >
                                                {{ codeInfo.value }}
                                            </span>
                                            <UiInput
                                                v-if="!openSettings.disableCustomAddressName"
                                                :input-id="redeemAddressNameId"
                                                data-testid="redeem-address-name"
                                                v-model="emailName"
                                                :minlength="addressNameMinLength"
                                                :maxlength="addressNameMaxLength"
                                                :class="codeInfo.value ? 'tw:rounded-s-none' : ''"
                                            />
                                            <UiInput
                                                v-else
                                                :input-id="redeemAddressNameId"
                                                data-testid="redeem-address-name"
                                                :model-value="t('autoName')"
                                                disabled
                                                :class="codeInfo.value ? 'tw:rounded-s-none' : ''"
                                            />
                                        </div>
                                        <div class="tw:flex tw:items-center tw:gap-1.5 tw:w-full tw:sm:w-auto tw:sm:min-w-[160px]">
                                            <span class="tw:text-sm tw:font-medium tw:text-muted-foreground tw:select-none">@</span>
                                            <div class="tw:min-w-0 tw:flex-1">
                                                <n-select v-model:value="emailDomain" :options="domainsOptions"
                                                    :consistent-menu-width="false" />
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div v-if="canUseRandomSubdomain" class="tw:space-y-2">
                                    <div class="tw:space-y-1.5">
                                        <label class="tw:flex tw:items-center tw:gap-2 tw:cursor-pointer tw:text-sm tw:text-foreground">
                                            <input v-model="subdomainMode" :name="redeemSubdomainName" type="radio" value="normal" class="tw:accent-brand tw:cursor-pointer" />
                                            <span>{{ t('normalDomain') }}</span>
                                        </label>
                                        <label class="tw:flex tw:items-center tw:gap-2 tw:cursor-pointer tw:text-sm tw:text-foreground">
                                            <input v-model="subdomainMode" :name="redeemSubdomainName" type="radio" value="random" class="tw:accent-brand tw:cursor-pointer" />
                                            <span>{{ t('randomSubdomain') }}</span>
                                        </label>
                                        <label class="tw:flex tw:items-center tw:gap-2 tw:cursor-pointer tw:text-sm tw:text-foreground">
                                            <input v-model="subdomainMode" :name="redeemSubdomainName" type="radio" value="custom" class="tw:accent-brand tw:cursor-pointer" />
                                            <span>{{ t('customSubdomain') }}</span>
                                        </label>
                                    </div>
                                    <div v-if="subdomainMode === 'custom'" class="tw:flex tw:items-stretch tw:pt-1">
                                        <UiInput v-model="customSubdomain" class="tw:min-w-0 tw:flex-1 tw:rounded-e-none" />
                                        <span
                                            class="tw:box-border tw:inline-flex tw:min-w-0 tw:max-w-[55%] tw:items-center tw:rounded-e-lg tw:border tw:border-s-0 tw:border-input tw:bg-muted tw:px-2.5 tw:py-1 tw:text-xs tw:text-muted-foreground tw:wrap-anywhere"
                                        >
                                            .{{ emailDomain }}
                                        </span>
                                    </div>
                                </div>

                                <UiButton type="submit" variant="brand" size="lg" block
                                    :disabled="!emailDomain || (subdomainMode === 'custom' && !customSubdomain.trim())">
                                    {{ t('createAddress') }}
                                </UiButton>
                            </form>
                        </template>
                    </div>
                </div>
            </UiCard>
        </section>
    </main>
</template>
