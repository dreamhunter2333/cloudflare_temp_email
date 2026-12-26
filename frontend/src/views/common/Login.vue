<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, computed, nextTick, useId, watch, type PropType } from 'vue'
import { useScopedI18n } from '@/i18n/app'
import { useRouter } from 'vue-router'
import { ArrowLeft, Gift, HelpCircle, LifeBuoy, Mail, MessageSquare, PlusCircle, Sparkles } from '@lucide/vue'

import Turnstile from '../../components/Turnstile.vue'
import UiAlert from '@/components/ui/UiAlert.vue'
import UiButton from '@/components/ui/UiButton.vue'
import UiFlipCard from '@/components/ui/UiFlipCard.vue'
import UiInput from '@/components/ui/UiInput.vue'
import UiSeparator from '@/components/ui/UiSeparator.vue'
import UiTabs from '@/components/ui/UiTabs.vue'

import { useGlobalState } from '../../store'
import { api } from '../../api'
import { getRouterPathWithLang, hashPassword, resolveExpiryPayload } from '../../utils'

interface ExpiryPayload {
    expiresAt?: string
}

interface NewAddressResponse {
    jwt: string
    password?: string
}

interface AddressLoginResponse {
    jwt: string
}

interface FakerModule {
    faker: {
        internet: {
            email: () => string
        }
    }
}

type NewAddressPathFn = (
    address_name: string,
    domain: string,
    cf_token: string,
    enableRandomSubdomain: boolean,
    expiryPayload?: ExpiryPayload,
) => Promise<NewAddressResponse>

const getErrorMessage = (error: unknown): string => (
    error instanceof Error ? error.message || "error" : String(error)
)

const props = defineProps({
    bindUserAddress: {
        type: Function as PropType<() => Promise<void>>,
        default: async () => { await api.bindUserAddress(); },
        required: true
    },
    newAddressPath: {
        type: Function as PropType<NewAddressPathFn>,
        default: async (
            address_name: string,
            domain: string,
            cf_token: string,
            enableRandomSubdomain: boolean,
            expiryPayload: ExpiryPayload = {}
        ) => {
            return await api.fetch<NewAddressResponse>("/api/new_address", {
                method: "POST",
                body: JSON.stringify({
                    name: address_name,
                    domain: domain,
                    cf_token: cf_token,
                    enableRandomSubdomain: enableRandomSubdomain,
                    ...expiryPayload,
                }),
            });
        },
        required: true
    },
    enableExpiry: {
        type: Boolean,
        default: true,
    },
    card: {
        type: Boolean,
        default: false,
    },
})

const message = useMessage()
const notification = useNotification()
const router = useRouter()

const {
    jwt, loading, openSettings,
    showAddressCredential, userSettings, addressPassword
} = useGlobalState()

const tabValue = ref('signin')
const showHelpView = ref(false)
const loginRootRef = ref<HTMLElement | null>(null)
const fieldIdPrefix = useId()
const loginEmailId = `${fieldIdPrefix}-login-email`
const loginPasswordId = `${fieldIdPrefix}-login-password`
const loginCredentialId = `${fieldIdPrefix}-login-credential`
const registerNameId = `${fieldIdPrefix}-register-name`
const registerExpiryId = `${fieldIdPrefix}-register-expiry`
const registerSubdomainName = `${fieldIdPrefix}-subdomain-mode`
const signinTabId = `${fieldIdPrefix}-tab-signin`
const registerTabId = `${fieldIdPrefix}-tab-register`
const signinPanelId = `${fieldIdPrefix}-panel-signin`
const registerPanelId = `${fieldIdPrefix}-panel-register`
const credential = ref('')
const emailName = ref("")
const emailDomain = ref("")
const cfToken = ref("")
const createTurnstileRef = ref<InstanceType<typeof Turnstile> | null>(null)
const subdomainMode = ref("normal")
const customSubdomain = ref("")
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
const loginCfToken = ref("")
const loginTurnstileRef = ref<InstanceType<typeof Turnstile> | null>(null)
const loginMethod = ref('credential') // 'credential' or 'password'
const loginAddress = ref('')
const loginPassword = ref('')

// 根据 openSettings 初始化登录方式
const initLoginMethod = () => {
    if (openSettings.value?.enableAddressPassword) {
        loginMethod.value = 'password';
    } else {
        loginMethod.value = 'credential';
    }
}

const login = async () => {
    if (loginMethod.value === 'password') {
        // Password login
        if (!loginAddress.value || !loginPassword.value) {
            message.error(t('emailPasswordRequired'));
            return;
        }
        try {
            const res = await api.fetch<AddressLoginResponse>('/api/address_login', {
                method: 'POST',
                body: JSON.stringify({
                    email: loginAddress.value,
                    password: await hashPassword(loginPassword.value),
                    cf_token: loginCfToken.value
                })
            });
            jwt.value = res.jwt;
            await api.getSettings();
            try {
                await props.bindUserAddress();
            } catch (error: unknown) {
                message.error(`${t('bindUserAddressError')}: ${getErrorMessage(error)}`);
            }
            await router.push(getRouterPathWithLang("/", locale.value));
        } catch (error: unknown) {
            message.error(getErrorMessage(error));
            loginTurnstileRef.value?.refresh?.();
        }
        return;
    }
    const trimmedCredential = credential.value.trim();
    if (!trimmedCredential) {
        message.error(t('credentialInput'));
        return;
    }
    try {
        await api.fetch('/open_api/credential_login', {
            method: 'POST',
            body: JSON.stringify({
                credential: trimmedCredential,
                cf_token: loginCfToken.value
            })
        });
        jwt.value = trimmedCredential;
        await api.getSettings();
        try {
            await props.bindUserAddress();
        } catch (error: unknown) {
            message.error(`${t('bindUserAddressError')}: ${getErrorMessage(error)}`);
        }
        await router.push(getRouterPathWithLang("/", locale.value));
    } catch (error: unknown) {
        message.error(getErrorMessage(error));
        loginTurnstileRef.value?.refresh?.();
    }
}

const { locale, t } = useScopedI18n('views.common.Login')
const { t: adminContactT } = useScopedI18n('views.common.AdminContact')

const loginAndBindTag = computed(() => {
    if (userSettings.value.user_email) {
        return t('loginAndBind')
    }
    return t('login')
})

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

const generateNameLoading = ref(false);
const generateName = async () => {
    try {
        generateNameLoading.value = true;
        const fakerUrl: string = 'https://esm.sh/@faker-js/faker';
        const { faker } = await import(/* @vite-ignore */ fakerUrl) as FakerModule;
        emailName.value = faker.internet.email()
            .split('@')[0]
            .toLowerCase()
            .replace(/\s+/g, '.')
            .replace(/\.{2,}/g, '.')
            .replace(addressRegex.value, '');
        // support maxAddressLen
        const maxAddressLen = openSettings.value.maxAddressLen;
        if (maxAddressLen && emailName.value.length > maxAddressLen) {
            emailName.value = emailName.value.slice(0, maxAddressLen);
        }
    } catch (error: unknown) {
        message.error(getErrorMessage(error));
    } finally {
        generateNameLoading.value = false;
    }
};

const expiryEnabled = computed(() => props.enableExpiry && openSettings.value.enableAddressExpiry);

const createDisabled = computed(() => {
    if (generateNameLoading.value) return true;
    if (openSettings.value.cfTurnstileSiteKey && !cfToken.value) return true;
    if (subdomainMode.value === 'custom' && !customSubdomain.value.trim()) return true;
    return expiryEnabled.value && expiryMode.value === 'custom' && !expiresAt.value;
});

const newEmail = async () => {
    if (createDisabled.value) return;
    try {
        let expiryPayload: ExpiryPayload = {};
        if (expiryEnabled.value) {
            const resolvedExpiry = resolveExpiryPayload(expiryMode.value, expiresAt.value);
            if (!resolvedExpiry) {
                message.error(t('invalidExpiryDateTime'));
                return;
            }
            expiryPayload = resolvedExpiry;
        }
        // If custom names are disabled, send empty name to trigger backend auto-generation
        const nameToSend = openSettings.value.disableCustomAddressName ? "" : emailName.value;
        const domainToSend = subdomainMode.value === "custom"
            ? `${customSubdomain.value.trim()}.${emailDomain.value}`
            : emailDomain.value;
        const res = await props.newAddressPath(
            nameToSend,
            domainToSend,
            cfToken.value,
            subdomainMode.value === "random",
            expiryPayload
        );
        jwt.value = res["jwt"];
        addressPassword.value = res["password"] || '';
        await api.getSettings();
        await router.push(getRouterPathWithLang("/", locale.value));
        showAddressCredential.value = true;
        try {
            await props.bindUserAddress();
        } catch (error: unknown) {
            message.error(`${t('bindUserAddressError')}: ${getErrorMessage(error)}`);
        }
    } catch (error: unknown) {
        message.error(getErrorMessage(error));
        createTurnstileRef.value?.refresh?.();
    }
};

const openRedeemPage = async () => {
    await router.push(getRouterPathWithLang('/redeem', locale.value));
};

const addressPrefix = computed(() => {
    // if user has role, return role prefix
    if (userSettings.value?.user_role) {
        return userSettings.value.user_role.prefix || "";
    }
    // if user has no role, return default prefix
    return openSettings.value.prefix;
});

const canUseRandomSubdomain = computed(() => {
    if (!emailDomain.value) {
        return false;
    }
    return (openSettings.value.randomSubdomainDomains || []).includes(emailDomain.value);
});

watch(canUseRandomSubdomain, (enabled) => {
    if (!enabled) {
        subdomainMode.value = "normal";
    }
});

const domainsOptions = computed(() => {
    // if user has role, return role domains
    if (userSettings.value.user_role) {
        const allDomains = userSettings.value.user_role.domains;
        if (!allDomains) return openSettings.value.domains;
        return openSettings.value.domains.filter((domain) => {
            return allDomains.includes(domain.value);
        });
    }
    // if user has no role, return default domains
    if (!openSettings.value.defaultDomains) {
        return openSettings.value.domains;
    }
    // if user has no role and no default domains, return all domains
    return openSettings.value.domains.filter((domain) => {
        return openSettings.value.defaultDomains.includes(domain.value);
    });
});

const showNewAddressTab = computed(() => {
    if (openSettings.value.disableAnonymousUserCreateEmail
        && !userSettings.value.user_email
    ) {
        return false;
    }
    return openSettings.value.enableUserCreateEmail;
});

const authTabs = computed(() => {
    const items = [{ value: 'signin', label: loginAndBindTag.value, id: signinTabId, controls: signinPanelId }];
    if (showNewAddressTab.value) {
        items.push({ value: 'register', label: t('getNewEmail'), id: registerTabId, controls: registerPanelId });
    }
    return items;
});

const activeHeading = computed(() => (
    tabValue.value === 'register' && showNewAddressTab.value
        ? t('getNewEmail')
        : loginAndBindTag.value
));

const focusWithinLogin = (selector: string) => {
    const el = loginRootRef.value?.querySelector<HTMLElement>(selector)
    el?.focus()
}

const openHelp = async () => {
    showHelpView.value = true
    await nextTick()
    focusWithinLogin('[data-testid="login-help-back"]')
}

const closeHelp = async () => {
    showHelpView.value = false
    await nextTick()
    focusWithinLogin('[data-testid="login-help-button"]')
}

const onHelpKeydown = (event: KeyboardEvent) => {
    if (event.key !== 'Escape' || !showHelpView.value) return
    event.preventDefault()
    event.stopPropagation()
    event.stopImmediatePropagation()
    void closeHelp()
}

watch(showHelpView, (open) => {
    if (typeof window === 'undefined') return
    if (open) {
        window.addEventListener('keydown', onHelpKeydown, true)
    } else {
        window.removeEventListener('keydown', onHelpKeydown, true)
    }
})

onBeforeUnmount(() => {
    if (typeof window !== 'undefined') {
        window.removeEventListener('keydown', onHelpKeydown, true)
    }
})

const goToTabFromHelp = async (target: 'signin' | 'register') => {
    tabValue.value = target
    await closeHelp()
}

onMounted(async () => {
    if (!openSettings.value.domains || openSettings.value.domains.length === 0) {
        await api.getOpenSettings(message, notification);
    }
    emailDomain.value = domainsOptions.value ? domainsOptions.value[0]?.value : "";
    initLoginMethod();
});
</script>

<template>
    <div ref="loginRootRef" class="tw:w-full">
    <UiFlipCard :flipped="showHelpView" :bordered="card" :padded="card">
        <template #front>
            <div class="tw:w-full">
                <slot name="before" />
                <UiAlert v-if="userSettings.user_email" variant="info" closable class="tw:mb-4">
                    <span>{{ t('bindUserInfo') }}</span>
                </UiAlert>

                <div v-if="openSettings.fetched" class="tw:space-y-5">
                    <!-- Header row: title + top-right Help flip trigger -->
                    <div class="tw:flex tw:items-center tw:justify-between tw:gap-2">
                        <h2 class="tw:m-0 tw:text-lg tw:font-semibold tw:tracking-tight tw:text-foreground tw:wrap-anywhere">
                            {{ activeHeading }}
                        </h2>
                        <UiButton
                            data-testid="login-help-button"
                            variant="ghost"
                            size="xs"
                            class="tw:shrink-0"
                            @click="openHelp"
                        >
                            <HelpCircle class="tw:h-3.5 tw:w-3.5 tw:shrink-0" />
                            <span>{{ t('help') }}</span>
                        </UiButton>
                    </div>

                    <!-- Clean 2-tab shadcn-vue segmented switcher -->
                    <UiTabs
                        v-if="showNewAddressTab"
                        v-model="tabValue"
                        :items="authTabs"
                    />

            <!-- Sign In Form -->
            <form
                v-if="tabValue === 'signin'"
                :id="signinPanelId"
                :role="showNewAddressTab ? 'tabpanel' : undefined"
                :aria-labelledby="showNewAddressTab ? signinTabId : undefined"
                data-testid="login-form"
                class="tw:space-y-4 tw:text-start"
                @submit.prevent="login"
            >
                <div v-if="loginMethod === 'password'" class="tw:space-y-4">
                    <div class="tw:space-y-1.5">
                        <label :for="loginEmailId" class="tw:block tw:text-xs tw:font-medium tw:text-foreground">
                            {{ t('email') }} <span class="tw:text-destructive">*</span>
                        </label>
                        <UiInput
                            :input-id="loginEmailId"
                            v-model="loginAddress"
                            autocomplete="email"
                            required
                        />
                    </div>
                    <div class="tw:space-y-1.5">
                        <div class="tw:flex tw:items-center tw:justify-between tw:gap-2">
                            <label :for="loginPasswordId" class="tw:block tw:text-xs tw:font-medium tw:text-foreground">
                                {{ t('password') }} <span class="tw:text-destructive">*</span>
                            </label>
                            <UiButton
                                v-if="openSettings?.enableAddressPassword && !openSettings.addressPasswordLoginOnly"
                                variant="link"
                                size="xs"
                                @click="loginMethod = 'credential'"
                            >
                                {{ t('credentialLogin') }}
                            </UiButton>
                        </div>
                        <UiInput
                            :input-id="loginPasswordId"
                            v-model="loginPassword"
                            type="password"
                            show-password-toggle
                            autocomplete="current-password"
                            required
                        />
                    </div>
                </div>

                <div v-else class="tw:space-y-1.5">
                    <div class="tw:flex tw:items-center tw:justify-between tw:gap-2">
                        <label :for="loginCredentialId" class="tw:block tw:text-xs tw:font-medium tw:text-foreground">
                            {{ t('credential') }} <span class="tw:text-destructive">*</span>
                        </label>
                        <UiButton
                            v-if="openSettings?.enableAddressPassword && !openSettings.addressPasswordLoginOnly"
                            variant="link"
                            size="xs"
                            @click="loginMethod = 'password'"
                        >
                            {{ t('passwordLogin') }}
                        </UiButton>
                    </div>
                    <textarea
                        :id="loginCredentialId"
                        v-model="credential"
                        rows="3"
                        class="tw:box-border tw:w-full tw:rounded-lg tw:border tw:border-input tw:bg-background tw:px-3 tw:py-2 tw:text-sm tw:text-foreground tw:placeholder:text-muted-foreground tw:resize-y tw:transition-colors tw:focus:border-brand tw:focus:outline-none tw:focus:ring-2 tw:focus:ring-ring/30"
                    />
                </div>

                <div v-if="openSettings.enableGlobalTurnstileCheck">
                    <Turnstile ref="loginTurnstileRef" v-model:value="loginCfToken" />
                </div>

                <div class="tw:flex tw:flex-col tw:gap-2.5 tw:pt-1">
                    <UiButton type="submit" variant="brand" size="lg" block :loading="loading">
                        <Mail class="tw:h-4 tw:w-4 tw:shrink-0" />
                        <span>{{ loginAndBindTag }}</span>
                    </UiButton>
                    <UiButton v-if="showNewAddressTab" variant="outline" size="md" block @click="tabValue = 'register'">
                        <PlusCircle class="tw:h-4 tw:w-4 tw:shrink-0" />
                        <span>{{ t('getNewEmail') }}</span>
                    </UiButton>
                </div>

                <div v-if="openSettings.enableRedeemCode" class="tw:space-y-3 tw:pt-1">
                    <UiSeparator />
                    <p class="tw:m-0 tw:text-center tw:text-xs tw:leading-relaxed tw:text-muted-foreground tw:wrap-anywhere">
                        {{ t('redeemEntryTip') }}
                    </p>
                    <UiButton data-testid="redeem-entry" variant="secondary" size="md" block @click="openRedeemPage">
                        <Gift class="tw:h-4 tw:w-4 tw:shrink-0" />
                        <span>{{ t('useRedeemCode') }}</span>
                    </UiButton>
                </div>
            </form>

            <!-- Create Email Address Form -->
            <form
                v-else-if="showNewAddressTab"
                :id="registerPanelId"
                role="tabpanel"
                :aria-labelledby="registerTabId"
                data-testid="register-form"
                class="tw:space-y-4 tw:text-start"
                @submit.prevent="newEmail"
            >
                <div
                    class="tw:box-border tw:space-y-1 tw:rounded-lg tw:border tw:border-border tw:bg-muted/45 tw:px-3.5 tw:py-2.5 tw:text-xs tw:leading-relaxed tw:text-muted-foreground tw:wrap-anywhere"
                >
                    <p v-if="!openSettings.disableCustomAddressName" class="tw:m-0">
                        {{ t("getNewEmailTip1") + addressRegex.source }}
                    </p>
                    <p v-if="!openSettings.disableCustomAddressName" class="tw:m-0">
                        {{ t("getNewEmailTip2") }}
                    </p>
                    <p class="tw:m-0">{{ t("getNewEmailTip3") }}</p>
                </div>

                <div class="tw:space-y-2">
                    <div v-if="!openSettings.disableCustomAddressName"
                        class="tw:flex tw:items-center tw:justify-between tw:gap-2">
                        <label :for="registerNameId" class="tw:text-xs tw:font-medium tw:text-foreground">
                            {{ t('email') }}
                        </label>
                        <UiButton
                            variant="outline"
                            size="xs"
                            :loading="generateNameLoading"
                            @click="generateName"
                        >
                            <Sparkles class="tw:h-3.5 tw:w-3.5 tw:shrink-0" />
                            <span>{{ t('generateName') }}</span>
                        </UiButton>
                    </div>

                    <div class="tw:flex tw:flex-wrap tw:sm:flex-nowrap tw:items-stretch tw:gap-1.5">
                        <div class="tw:flex tw:min-w-0 tw:flex-1 tw:items-stretch">
                            <span
                                v-if="addressPrefix"
                                class="tw:box-border tw:inline-flex tw:items-center tw:rounded-s-lg tw:border tw:border-e-0 tw:border-input tw:bg-muted tw:px-2.5 tw:text-xs tw:font-medium tw:text-muted-foreground tw:select-none tw:shrink-0"
                            >
                                {{ addressPrefix }}
                            </span>
                            <UiInput
                                v-if="!openSettings.disableCustomAddressName"
                                :input-id="registerNameId"
                                data-testid="register-address-name"
                                v-model="emailName"
                                show-count
                                :minlength="openSettings.minAddressLen"
                                :maxlength="openSettings.maxAddressLen"
                                :class="addressPrefix ? 'tw:rounded-s-none' : ''"
                            />
                            <UiInput
                                v-else
                                :input-id="registerNameId"
                                data-testid="register-address-name"
                                :model-value="t('autoGeneratedName')"
                                disabled
                                :class="addressPrefix ? 'tw:rounded-s-none' : ''"
                            />
                        </div>

                        <div class="tw:flex tw:items-center tw:gap-1.5 tw:w-full tw:sm:w-auto tw:sm:min-w-[160px]">
                            <span class="tw:text-sm tw:font-medium tw:text-muted-foreground tw:select-none">@</span>
                            <div data-testid="register-domain-select" class="tw:min-w-0 tw:flex-1">
                                <n-select v-model:value="emailDomain" :consistent-menu-width="false"
                                    :options="domainsOptions" />
                            </div>
                        </div>
                    </div>
                </div>

                <div v-if="canUseRandomSubdomain" class="tw:space-y-2">
                    <div class="tw:space-y-1.5">
                        <label class="tw:flex tw:items-center tw:gap-2 tw:cursor-pointer tw:text-sm tw:text-foreground">
                            <input v-model="subdomainMode" :name="registerSubdomainName" type="radio" value="normal" class="tw:accent-brand tw:cursor-pointer" />
                            <span>{{ t('normalSubdomain') }}</span>
                        </label>
                        <label class="tw:flex tw:items-center tw:gap-2 tw:cursor-pointer tw:text-sm tw:text-foreground">
                            <input v-model="subdomainMode" :name="registerSubdomainName" type="radio" value="random" class="tw:accent-brand tw:cursor-pointer" />
                            <span>{{ t('enableRandomSubdomain') }}</span>
                        </label>
                        <label class="tw:flex tw:items-center tw:gap-2 tw:cursor-pointer tw:text-sm tw:text-foreground">
                            <input v-model="subdomainMode" :name="registerSubdomainName" type="radio" value="custom" class="tw:accent-brand tw:cursor-pointer" />
                            <span>{{ t('enableCustomSubdomain') }}</span>
                        </label>
                    </div>
                    <p v-if="subdomainMode === 'random'"
                        class="tw:m-0 tw:text-xs tw:text-muted-foreground tw:wrap-anywhere">
                        {{ t('randomSubdomainTip') }}
                    </p>
                    <div v-if="subdomainMode === 'custom'" class="tw:flex tw:items-stretch tw:pt-1">
                        <UiInput
                            data-testid="custom-subdomain-input"
                            v-model="customSubdomain"
                            class="tw:min-w-0 tw:flex-1 tw:rounded-e-none"
                        />
                        <span
                            class="tw:box-border tw:inline-flex tw:min-w-0 tw:max-w-[55%] tw:items-center tw:rounded-e-lg tw:border tw:border-s-0 tw:border-input tw:bg-muted tw:px-2.5 tw:py-1 tw:text-xs tw:text-muted-foreground tw:wrap-anywhere"
                        >
                            .{{ emailDomain }}
                        </span>
                    </div>
                </div>

                <div v-if="expiryEnabled" class="tw:space-y-1.5">
                    <span :id="registerExpiryId" class="tw:block tw:text-xs tw:font-medium tw:text-foreground">
                        {{ t('expiresAt') }}
                    </span>
                    <n-select v-model:value="expiryMode" :options="expiryOptions"
                        :aria-labelledby="registerExpiryId" :aria-label="t('expiresAt')"
                        :input-props="{ 'aria-label': t('expiresAt') }" />
                    <div v-if="expiryMode === 'custom'" class="tw:pt-1">
                        <n-date-picker v-model:value="expiresAt"
                            type="datetime" format="yyyy-MM-dd HH:mm:ss" clearable
                            :placeholder="t('selectExpiryDateTime')"
                            :is-date-disabled="(ts: number) => ts < new Date().setHours(0, 0, 0, 0)"
                            class="tw:w-full" />
                    </div>
                </div>

                <Turnstile ref="createTurnstileRef" v-model:value="cfToken" />

                <div class="tw:pt-1">
                    <UiButton type="submit" variant="brand" size="lg" block :loading="loading"
                        :disabled="createDisabled">
                        <PlusCircle class="tw:h-4 tw:w-4 tw:shrink-0" />
                        <span>{{ t('getNewEmail') }}</span>
                    </UiButton>
                </div>

                <div v-if="openSettings.enableRedeemCode" class="tw:space-y-3 tw:pt-1">
                    <UiSeparator />
                    <p class="tw:m-0 tw:text-center tw:text-xs tw:leading-relaxed tw:text-muted-foreground tw:wrap-anywhere">
                        {{ t('redeemEntryTip') }}
                    </p>
                    <UiButton data-testid="redeem-entry-register" variant="secondary" size="md" block
                        @click="openRedeemPage">
                        <Gift class="tw:h-4 tw:w-4 tw:shrink-0" />
                        <span>{{ t('useRedeemCode') }}</span>
                    </UiButton>
                </div>
                </form>
                </div>
                <slot name="after" />
            </div>
        </template>

        <template #back>
            <slot
                name="back"
                :close="closeHelp"
                :go-to-tab="goToTabFromHelp"
            >
                <div data-testid="login-help-panel" class="tw:flex tw:h-full tw:flex-col tw:justify-between tw:gap-6">
                    <div class="tw:flex tw:items-center tw:justify-between tw:gap-2">
                        <h2 class="tw:m-0 tw:text-lg tw:font-semibold tw:tracking-tight tw:text-foreground tw:wrap-anywhere">
                            {{ t('help') }}
                        </h2>
                        <UiButton
                            data-testid="login-help-back"
                            variant="ghost"
                            size="xs"
                            class="tw:shrink-0"
                            @click="closeHelp"
                        >
                            <ArrowLeft class="tw:h-3.5 tw:w-3.5 tw:shrink-0" />
                            <span>{{ loginAndBindTag }}</span>
                        </UiButton>
                    </div>

                    <div class="tw:flex tw:flex-1 tw:flex-col tw:items-center tw:justify-center tw:gap-5 tw:py-4 tw:text-center">
                        <div
                            class="tw:grid tw:h-12 tw:w-12 tw:place-items-center tw:rounded-full tw:bg-brand-soft tw:text-brand"
                        >
                            <LifeBuoy class="tw:h-6 tw:w-6" />
                        </div>

                        <p class="tw:m-0 tw:max-w-[360px] tw:text-sm tw:leading-relaxed tw:text-foreground tw:wrap-anywhere">
                            {{ t('pleaseGetNewEmail') }}
                        </p>

                        <div class="tw:flex tw:w-full tw:max-w-[320px] tw:flex-col tw:gap-2.5">
                            <UiButton
                                v-if="showNewAddressTab"
                                variant="brand"
                                size="md"
                                block
                                @click="goToTabFromHelp('register')"
                            >
                                <PlusCircle class="tw:h-4 tw:w-4 tw:shrink-0" />
                                <span>{{ t('getNewEmail') }}</span>
                            </UiButton>
                            <UiButton
                                variant="outline"
                                size="md"
                                block
                                @click="goToTabFromHelp('signin')"
                            >
                                <Mail class="tw:h-4 tw:w-4 tw:shrink-0" />
                                <span>{{ loginAndBindTag }}</span>
                            </UiButton>
                        </div>
                    </div>

                    <div v-if="openSettings.adminContact" class="tw:space-y-3">
                        <UiSeparator />
                        <div class="tw:flex tw:items-center tw:justify-center tw:gap-2 tw:text-xs tw:leading-relaxed tw:text-muted-foreground tw:wrap-anywhere">
                            <MessageSquare class="tw:h-3.5 tw:w-3.5 tw:shrink-0 tw:text-brand" />
                            <span>{{ adminContactT('adminContact', { msg: openSettings.adminContact }) }}</span>
                        </div>
                    </div>
                </div>
            </slot>
        </template>
    </UiFlipCard>
    </div>
</template>
