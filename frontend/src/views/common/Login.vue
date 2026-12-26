<script setup lang="ts">
import { ref, onMounted, computed, watch, type PropType } from 'vue'
import { useScopedI18n } from '@/i18n/app'
import { useRouter } from 'vue-router'
import { NewLabelOutlined, EmailOutlined, RedeemOutlined } from '@vicons/material'

import AdminContact from '../common/AdminContact.vue'
import Turnstile from '../../components/Turnstile.vue'

import { useGlobalState } from '../../store'
import { api } from '../../api'
import { getRouterPathWithLang, hashPassword, resolveExpiryPayload } from '../../utils'
import { useIsMobile } from '../../utils/composables'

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
})

const message = useMessage()
const notification = useNotification()
const router = useRouter()

const {
    jwt, loading, openSettings,
    showAddressCredential, userSettings, addressPassword
} = useGlobalState()
const isMobile = useIsMobile()

const tabValue = ref('signin')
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
    if (openSettings.value.cfTurnstileSiteKey && !cfToken.value) return true;
    if (subdomainMode.value === 'custom' && !customSubdomain.value.trim()) return true;
    return expiryEnabled.value && expiryMode.value === 'custom' && !expiresAt.value;
});

const newEmail = async () => {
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

onMounted(async () => {
    if (!openSettings.value.domains || openSettings.value.domains.length === 0) {
        await api.getOpenSettings(message, notification);
    }
    emailDomain.value = domainsOptions.value ? domainsOptions.value[0]?.value : "";
    initLoginMethod();
});
</script>

<template>
    <div class="tw:w-full">
        <n-alert v-if="userSettings.user_email" class="tw:mb-3 tw:text-center" :show-icon="false" :bordered="false"
            closable>
            <span>{{ t('bindUserInfo') }}</span>
        </n-alert>
        <n-tabs v-if="openSettings.fetched" v-model:value="tabValue" class="login-tabs"
            :size="isMobile ? 'medium' : 'large'"
            :justify-content="isMobile ? undefined : 'space-evenly'">
            <n-tab-pane name="signin" :tab="loginAndBindTag">
                <n-form class="tw:pt-2 tw:text-start">
                    <div v-if="loginMethod === 'password'">
                        <n-form-item-row :label="t('email')" required>
                            <n-input v-model:value="loginAddress" />
                        </n-form-item-row>
                        <n-form-item-row :label="t('password')" required>
                            <n-input v-model:value="loginPassword" type="password" show-password-on="click"
                                @keyup.enter="login" />
                        </n-form-item-row>
                    </div>

                    <div v-else>
                        <n-form-item-row :label="t('credential')" required>
                            <n-input v-model:value="credential" type="textarea" :autosize="{ minRows: 3 }" />
                        </n-form-item-row>
                    </div>

                    <div v-if="openSettings.enableGlobalTurnstileCheck" class="tw:mt-2">
                        <Turnstile ref="loginTurnstileRef" v-model:value="loginCfToken" />
                    </div>

                    <div v-if="openSettings?.enableAddressPassword && !openSettings.addressPasswordLoginOnly"
                        class="tw:my-2 tw:flex tw:justify-center">
                        <n-button
                            @click="loginMethod === 'password' ? loginMethod = 'credential' : loginMethod = 'password'"
                            type="info" quaternary size="tiny">
                            {{ loginMethod === 'password' ? t('credentialLogin') : t('passwordLogin') }}
                        </n-button>
                    </div>

                    <div class="tw:mt-3 tw:flex tw:flex-col tw:gap-2.5">
                        <n-button @click="login" :loading="loading" type="primary" block secondary strong>
                            <template #icon>
                                <n-icon :component="EmailOutlined" />
                            </template>
                            {{ loginAndBindTag }}
                        </n-button>
                        <n-button v-if="showNewAddressTab" @click="tabValue = 'register'" block secondary strong>
                            <template #icon>
                                <n-icon :component="NewLabelOutlined" />
                            </template>
                            {{ t('getNewEmail') }}
                        </n-button>
                    </div>

                    <div v-if="openSettings.enableRedeemCode" class="redeem-entry-section tw:mt-5">
                        <n-divider />
                        <n-text type="info"
                            class="tw:mb-2.5 tw:block tw:text-center tw:text-xs tw:leading-relaxed">
                            {{ t('redeemEntryTip') }}
                        </n-text>
                        <n-button data-testid="redeem-entry" block secondary strong @click="openRedeemPage">
                            <template #icon>
                                <n-icon :component="RedeemOutlined" />
                            </template>
                            {{ t('useRedeemCode') }}
                        </n-button>
                    </div>
                </n-form>
            </n-tab-pane>
            <n-tab-pane v-if="showNewAddressTab" name="register" :tab="t('getNewEmail')">
                <n-spin :show="generateNameLoading">
                    <n-form class="tw:pt-2 tw:text-start">
                        <div
                            class="tw:box-border tw:mb-3.5 tw:space-y-1 tw:rounded-lg tw:border tw:border-border tw:bg-muted/50 tw:px-3.5 tw:py-2.5 tw:text-xs tw:leading-relaxed tw:text-muted-foreground">
                            <p v-if="!openSettings.disableCustomAddressName" class="tw:m-0">
                                {{ t("getNewEmailTip1") + addressRegex.source }}
                            </p>
                            <p v-if="!openSettings.disableCustomAddressName" class="tw:m-0">
                                {{ t("getNewEmailTip2") }}
                            </p>
                            <p class="tw:m-0">{{ t("getNewEmailTip3") }}</p>
                        </div>

                        <div v-if="!openSettings.disableCustomAddressName" class="tw:mb-2.5">
                            <n-button size="small" secondary @click="generateName">
                                {{ t('generateName') }}
                            </n-button>
                        </div>

                        <div class="tw:mb-4">
                            <n-input-group>
                                <n-input-group-label v-if="addressPrefix">
                                    {{ addressPrefix }}
                                </n-input-group-label>
                                <n-input v-if="!openSettings.disableCustomAddressName" v-model:value="emailName"
                                    show-count :minlength="openSettings.minAddressLen"
                                    :maxlength="openSettings.maxAddressLen" />
                                <n-input v-else :value="t('autoGeneratedName')" disabled />
                                <n-input-group-label>@</n-input-group-label>
                                <n-select v-model:value="emailDomain" :consistent-menu-width="false"
                                    :options="domainsOptions" />
                            </n-input-group>
                        </div>

                        <div v-if="canUseRandomSubdomain" class="tw:mt-4">
                            <n-form-item-row :show-feedback="false">
                                <div class="tw:w-full">
                                    <n-radio-group v-model:value="subdomainMode">
                                        <n-space vertical>
                                            <n-radio value="normal">{{ t('normalSubdomain') }}</n-radio>
                                            <n-radio value="random">{{ t('enableRandomSubdomain') }}</n-radio>
                                            <n-radio value="custom">{{ t('enableCustomSubdomain') }}</n-radio>
                                        </n-space>
                                    </n-radio-group>
                                    <p v-if="subdomainMode === 'random'"
                                        class="tw:mt-2 tw:mb-0 tw:text-xs tw:text-muted-foreground">
                                        {{ t('randomSubdomainTip') }}
                                    </p>
                                    <div v-if="subdomainMode === 'custom'" class="tw:mt-2.5">
                                        <n-input-group>
                                            <n-input v-model:value="customSubdomain" />
                                            <n-input-group-label>.{{ emailDomain }}</n-input-group-label>
                                        </n-input-group>
                                    </div>
                                </div>
                            </n-form-item-row>
                        </div>

                        <div v-if="expiryEnabled" class="tw:mt-4">
                            <n-form-item-row :label="t('expiresAt')" :show-feedback="false">
                                <div class="tw:w-full">
                                    <n-select v-model:value="expiryMode" :options="expiryOptions" />
                                    <div v-if="expiryMode === 'custom'" class="tw:mt-2.5">
                                        <n-date-picker v-model:value="expiresAt"
                                            type="datetime" format="yyyy-MM-dd HH:mm:ss" clearable
                                            :placeholder="t('selectExpiryDateTime')"
                                            :is-date-disabled="(ts: number) => ts < new Date().setHours(0, 0, 0, 0)"
                                            class="tw:w-full" />
                                    </div>
                                </div>
                            </n-form-item-row>
                        </div>

                        <div class="tw:mt-4">
                            <Turnstile ref="createTurnstileRef" v-model:value="cfToken" />
                        </div>

                        <div class="tw:mt-5">
                            <n-button type="primary" block secondary strong @click="newEmail" :loading="loading"
                                :disabled="createDisabled">
                                <template #icon>
                                    <n-icon :component="NewLabelOutlined" />
                                </template>
                                {{ t('getNewEmail') }}
                            </n-button>
                        </div>

                        <div v-if="openSettings.enableRedeemCode" class="redeem-entry-section tw:mt-5">
                            <n-divider />
                            <n-text type="info"
                                class="tw:mb-2.5 tw:block tw:text-center tw:text-xs tw:leading-relaxed">
                                {{ t('redeemEntryTip') }}
                            </n-text>
                            <n-button data-testid="redeem-entry-register" block secondary strong
                                @click="openRedeemPage">
                                <template #icon>
                                    <n-icon :component="RedeemOutlined" />
                                </template>
                                {{ t('useRedeemCode') }}
                            </n-button>
                        </div>
                    </n-form>
                </n-spin>
            </n-tab-pane>
            <n-tab-pane name="help" :tab="t('help')">
                <div class="tw:space-y-3 tw:pt-2 tw:text-center">
                    <n-alert :show-icon="false" :bordered="false">
                        <span>{{ t('pleaseGetNewEmail') }}</span>
                    </n-alert>
                    <AdminContact />
                </div>
            </n-tab-pane>
        </n-tabs>
    </div>
</template>


<style scoped>
.redeem-entry-section :deep(.n-divider) {
    margin: 0 0 12px;
}

@media (max-width: 640px) {
    .login-tabs :deep(.n-tabs-tab) {
        font-size: 13.5px;
    }

    .login-tabs :deep(.n-tabs-tab-pad) {
        width: 16px;
    }
}
</style>
