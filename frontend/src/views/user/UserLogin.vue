<script setup lang="ts">
import { useMessage } from 'naive-ui'
import { computed, onBeforeUnmount, onMounted, ref, useId } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useScopedI18n } from '@/i18n/app'
import { ArrowLeft, KeyRound, LogIn, UserPlus } from '@lucide/vue'

import { api } from '../../api'
import { useGlobalState } from '../../store'
import { getErrorMessage, getRouterPathWithLang, hashPassword } from '../../utils'
import { startAuthentication, type PublicKeyCredentialRequestOptionsJSON } from '@simplewebauthn/browser'

import Turnstile from '../../components/Turnstile.vue'
import UiAlert from '@/components/ui/UiAlert.vue'
import UiButton from '@/components/ui/UiButton.vue'
import UiInput from '@/components/ui/UiInput.vue'
import UiSeparator from '@/components/ui/UiSeparator.vue'
import UiTabs from '@/components/ui/UiTabs.vue'

const {
    userJwt, userOpenSettings, openSettings,
    userOauth2SessionState, userOauth2SessionClientID
} = useGlobalState()
const message = useMessage()
const route = useRoute()
const router = useRouter()

const { t, locale } = useScopedI18n('views.user.UserLogin')

const tabValue = ref('signin')
const showResetView = ref(false)
const user = ref({
    email: '',
    password: '',
    code: '',
})
const signupCfToken = ref('')
const resetCfToken = ref('')
const loginCfToken = ref('')

const fieldIdPrefix = useId()
const signinTabId = `${fieldIdPrefix}-tab-signin`
const signupTabId = `${fieldIdPrefix}-tab-signup`
const signinPanelId = `${fieldIdPrefix}-panel-signin`
const signupPanelId = `${fieldIdPrefix}-panel-signup`
const signinEmailId = `${fieldIdPrefix}-signin-email`
const signinPasswordId = `${fieldIdPrefix}-signin-password`
const signupEmailId = `${fieldIdPrefix}-signup-email`
const signupPasswordId = `${fieldIdPrefix}-signup-password`
const signupCodeId = `${fieldIdPrefix}-signup-code`
const resetEmailId = `${fieldIdPrefix}-reset-email`
const resetPasswordId = `${fieldIdPrefix}-reset-password`
const resetCodeId = `${fieldIdPrefix}-reset-code`

interface JwtResponse {
    jwt: string
}

interface VerifyCodeResponse {
    expirationTtl?: number
}

interface Oauth2LoginUrlResponse {
    url: string
}

const signupTurnstileRef = ref<InstanceType<typeof Turnstile> | null>(null)
const resetTurnstileRef = ref<InstanceType<typeof Turnstile> | null>(null)
const loginTurnstileRef = ref<InstanceType<typeof Turnstile> | null>(null)

const authTabs = computed(() => {
    const items = [{ value: 'signin', label: t('login'), id: signinTabId, controls: signinPanelId }]
    if (userOpenSettings.value.enable) {
        items.push({ value: 'signup', label: t('register'), id: signupTabId, controls: signupPanelId })
    }
    return items
})

const activeHeading = computed(() => {
    if (showResetView.value) return t('forgotPassword')
    return tabValue.value === 'signup' && userOpenSettings.value.enable
        ? t('register')
        : t('login')
})

const getPostLoginRedirect = () => {
    const raw = Array.isArray(route.query.redirect) ? route.query.redirect[0] : route.query.redirect
    if (
        typeof raw === 'string'
        && raw.startsWith('/')
        && !raw.startsWith('//')
        && !raw.includes('\\')
        && !/[\u0000-\u001f\u007f]/.test(raw)
    ) {
        return raw
    }
    return getRouterPathWithLang('/user', locale.value)
}

const emailLogin = async () => {
    if (!user.value.email || !user.value.password) {
        message.error(t('pleaseInput'))
        return
    }
    try {
        const res = await api.fetch<JwtResponse>('/user_api/login', {
            method: 'POST',
            body: JSON.stringify({
                email: user.value.email,
                password: await hashPassword(user.value.password),
                cf_token: loginCfToken.value,
            }),
        })
        userJwt.value = res.jwt
        await api.getUserSettings(message)
        if (route.path.endsWith('/user/login')) {
            await router.replace(getPostLoginRedirect())
        }
    } catch (error) {
        message.error(getErrorMessage(error, 'login failed'))
        loginTurnstileRef.value?.refresh?.()
    }
}

const verifyCodeExpire = ref(0)
const verifyCodeTimeout = ref(0)
let verifyCodeInterval: ReturnType<typeof setInterval> | null = null

const getVerifyCodeTimeout = () => {
    if (!verifyCodeExpire.value || verifyCodeExpire.value < Date.now()) return 0
    return Math.round((verifyCodeExpire.value - Date.now()) / 1000)
}

const sendVerificationCode = async () => {
    if (!user.value.email) {
        message.error(t('pleaseInputEmail'))
        return
    }
    const currentCfToken = showResetView.value ? resetCfToken.value : signupCfToken.value
    if (openSettings.value.cfTurnstileSiteKey && !currentCfToken && userOpenSettings.value.enableMailVerify) {
        message.error(t('pleaseCompleteTurnstile'))
        return
    }
    try {
        const res = await api.fetch<VerifyCodeResponse>('/user_api/verify_code', {
            method: 'POST',
            body: JSON.stringify({
                email: user.value.email,
                cf_token: currentCfToken,
            }),
        })
        if (res && res.expirationTtl) {
            message.success(t('verifyCodeSent', { timeout: res.expirationTtl }))
            verifyCodeExpire.value = Date.now() + res.expirationTtl * 1000
            verifyCodeTimeout.value = getVerifyCodeTimeout()
            if (verifyCodeInterval) clearInterval(verifyCodeInterval)
            verifyCodeInterval = setInterval(() => {
                verifyCodeTimeout.value = getVerifyCodeTimeout()
                if (verifyCodeTimeout.value <= 0 && verifyCodeInterval) {
                    clearInterval(verifyCodeInterval)
                    verifyCodeInterval = null
                    verifyCodeTimeout.value = 0
                }
            }, 1000)
        }
    } catch (error) {
        message.error(getErrorMessage(error, 'send verification code failed'))
    }
    if (showResetView.value) {
        resetTurnstileRef.value?.refresh?.()
    } else {
        signupTurnstileRef.value?.refresh?.()
    }
}

const emailSignup = async () => {
    if (!user.value.email || !user.value.password) {
        message.error(t('pleaseInput'))
        return
    }
    if (!user.value.code && userOpenSettings.value.enableMailVerify) {
        message.error(t('pleaseInputCode'))
        return
    }
    try {
        const res = await api.fetch('/user_api/register', {
            method: 'POST',
            body: JSON.stringify({
                email: user.value.email,
                password: await hashPassword(user.value.password),
                code: user.value.code,
                cf_token: showResetView.value ? resetCfToken.value : signupCfToken.value,
            }),
            message,
        })
        if (res) {
            tabValue.value = 'signin'
            showResetView.value = false
            message.success(t('pleaseLogin'))
        }
    } catch (error) {
        message.error(getErrorMessage(error, 'register failed'))
    }
}

const passkeyLogin = async () => {
    try {
        const options = await api.fetch<PublicKeyCredentialRequestOptionsJSON>('/user_api/passkey/authenticate_request', {
            method: 'POST',
            body: JSON.stringify({
                domain: location.hostname,
            }),
        })
        const credential = await startAuthentication({ optionsJSON: options })

        const res = await api.fetch<JwtResponse>('/user_api/passkey/authenticate_response', {
            method: 'POST',
            body: JSON.stringify({
                origin: location.origin,
                domain: location.hostname,
                credential,
            }),
        })
        userJwt.value = res.jwt
        await api.getUserSettings(message)
        if (route.path.endsWith('/user/login')) {
            await router.replace(getPostLoginRedirect())
        }
    } catch (e) {
        console.error(e)
        message.error(getErrorMessage(e))
    }
}

const oauth2Login = async (clientID: string) => {
    try {
        userOauth2SessionClientID.value = clientID
        userOauth2SessionState.value = Math.random().toString(36).substring(2)
        const rawRedirect = Array.isArray(route.query.redirect) ? route.query.redirect[0] : route.query.redirect
        if (
            typeof rawRedirect === 'string'
            && rawRedirect.startsWith('/')
            && !rawRedirect.startsWith('//')
            && !rawRedirect.includes('\\')
            && !/[\u0000-\u001f\u007f]/.test(rawRedirect)
        ) {
            window.sessionStorage.setItem('userOauth2Redirect', rawRedirect)
        } else {
            window.sessionStorage.removeItem('userOauth2Redirect')
        }
        const res = await api.fetch<Oauth2LoginUrlResponse>(`/user_api/oauth2/login_url?clientID=${clientID}&state=${userOauth2SessionState.value}`)
        location.href = res.url
    } catch (error) {
        message.error(getErrorMessage(error, 'login failed'))
    }
}

onMounted(async () => {
    if (!userOpenSettings.value.fetched) {
        await api.getUserOpenSettings(message)
    }
})

onBeforeUnmount(() => {
    if (verifyCodeInterval) {
        clearInterval(verifyCodeInterval)
        verifyCodeInterval = null
    }
})
</script>

<template>
    <div v-if="userOpenSettings.fetched" class="tw:w-full tw:space-y-5 tw:text-start">
        <div class="tw:space-y-1.5 tw:text-start">
            <UiButton
                v-if="showResetView"
                variant="outline"
                size="md"
                data-testid="reset-back-to-login"
                @click="showResetView = false"
            >
                <ArrowLeft class="tw:h-4 tw:w-4 tw:shrink-0 tw:rtl:rotate-180" />
                <span>{{ t('login') }}</span>
            </UiButton>
            <h2 class="tw:m-0 tw:text-xl tw:font-semibold tw:tracking-tight tw:text-foreground tw:wrap-anywhere">
                {{ activeHeading }}
            </h2>
        </div>

        <UiTabs
            v-if="userOpenSettings.enable && !showResetView"
            v-model="tabValue"
            :items="authTabs"
        />

        <!-- Forgot / Reset Password View (in-card) -->
        <div v-if="showResetView" data-testid="forgot-password-view" class="tw:space-y-4">
            <form
                v-if="userOpenSettings.enable && userOpenSettings.enableMailVerify"
                class="tw:space-y-4 tw:text-start"
                @submit.prevent="emailSignup"
            >
                <div class="tw:space-y-1.5">
                    <label :for="resetEmailId" class="tw:block tw:text-xs tw:font-medium tw:text-foreground">
                        {{ t('email') }} <span class="tw:text-destructive">*</span>
                    </label>
                    <UiInput
                        :input-id="resetEmailId"
                        v-model="user.email"
                        type="email"
                        autocomplete="email"
                        required
                    />
                </div>
                <div class="tw:space-y-1.5">
                    <label :for="resetPasswordId" class="tw:block tw:text-xs tw:font-medium tw:text-foreground">
                        {{ t('password') }} <span class="tw:text-destructive">*</span>
                    </label>
                    <UiInput
                        :input-id="resetPasswordId"
                        v-model="user.password"
                        type="password"
                        show-password-toggle
                        autocomplete="new-password"
                        required
                    />
                </div>
                <Turnstile ref="resetTurnstileRef" v-model:value="resetCfToken" />
                <div class="tw:space-y-1.5">
                    <label :for="resetCodeId" class="tw:block tw:text-xs tw:font-medium tw:text-foreground">
                        {{ t('verifyCode') }} <span class="tw:text-destructive">*</span>
                    </label>
                    <div class="tw:flex tw:items-stretch tw:gap-2">
                        <UiInput
                            :input-id="resetCodeId"
                            v-model="user.code"
                            class="tw:min-w-0 tw:flex-1"
                            required
                        />
                        <UiButton
                            variant="outline"
                            size="md"
                            class="tw:shrink-0"
                            :disabled="verifyCodeTimeout > 0"
                            @click="sendVerificationCode"
                        >
                            {{ verifyCodeTimeout > 0
                                ? t('waitforVerifyCode', { timeout: verifyCodeTimeout })
                                : t('sendVerificationCode') }}
                        </UiButton>
                    </div>
                </div>
                <div class="tw:pt-1">
                    <UiButton type="submit" variant="brand" size="lg" block>
                        {{ t('resetPassword') }}
                    </UiButton>
                </div>
            </form>
            <UiAlert v-else variant="default">
                <span>{{ t('cannotForgotPassword') }}</span>
            </UiAlert>
        </div>

        <!-- Sign In Form -->
        <form
            v-else-if="tabValue === 'signin'"
            :id="signinPanelId"
            :role="userOpenSettings.enable ? 'tabpanel' : undefined"
            :aria-labelledby="userOpenSettings.enable ? signinTabId : undefined"
            class="tw:space-y-4"
            @submit.prevent="emailLogin"
        >
            <div class="tw:space-y-1.5">
                <label :for="signinEmailId" class="tw:block tw:text-xs tw:font-medium tw:text-foreground">
                    {{ t('email') }} <span class="tw:text-destructive">*</span>
                </label>
                <UiInput
                    :input-id="signinEmailId"
                    v-model="user.email"
                    type="email"
                    autocomplete="email"
                    required
                />
            </div>

            <div class="tw:space-y-1.5">
                <div class="tw:flex tw:items-center tw:justify-between tw:gap-2">
                    <label :for="signinPasswordId" class="tw:block tw:text-xs tw:font-medium tw:text-foreground">
                        {{ t('password') }} <span class="tw:text-destructive">*</span>
                    </label>
                    <UiButton variant="link" size="xs" @click="showResetView = true">
                        {{ t('forgotPassword') }}
                    </UiButton>
                </div>
                <UiInput
                    :input-id="signinPasswordId"
                    v-model="user.password"
                    type="password"
                    show-password-toggle
                    autocomplete="current-password"
                    required
                />
            </div>

            <div v-if="openSettings.enableGlobalTurnstileCheck">
                <Turnstile ref="loginTurnstileRef" v-model:value="loginCfToken" />
            </div>

            <div class="tw:pt-1">
                <UiButton type="submit" variant="brand" size="lg" block>
                    <LogIn class="tw:h-4 tw:w-4 tw:shrink-0" />
                    <span>{{ t('login') }}</span>
                </UiButton>
            </div>

            <UiSeparator />

            <div class="tw:flex tw:flex-col tw:gap-2.5">
                <UiButton variant="outline" size="md" block @click="passkeyLogin">
                    <KeyRound class="tw:h-4 tw:w-4 tw:shrink-0" />
                    <span>{{ t('loginWithPasskey') }}</span>
                </UiButton>
                <UiButton
                    v-for="item in userOpenSettings.oauth2ClientIDs"
                    :key="item.clientID"
                    variant="outline"
                    size="md"
                    block
                    @click="oauth2Login(item.clientID)"
                >
                    <span v-if="item.icon" class="oauth2-icon" v-html="item.icon"></span>
                    <span>{{ t('loginWith', { provider: item.name }) }}</span>
                </UiButton>
            </div>
        </form>

        <!-- Register Form -->
        <form
            v-else-if="userOpenSettings.enable"
            :id="signupPanelId"
            role="tabpanel"
            :aria-labelledby="signupTabId"
            class="tw:space-y-4"
            @submit.prevent="emailSignup"
        >
            <div class="tw:space-y-1.5">
                <label :for="signupEmailId" class="tw:block tw:text-xs tw:font-medium tw:text-foreground">
                    {{ t('email') }} <span class="tw:text-destructive">*</span>
                </label>
                <UiInput
                    :input-id="signupEmailId"
                    v-model="user.email"
                    type="email"
                    autocomplete="email"
                    required
                />
            </div>

            <div class="tw:space-y-1.5">
                <label :for="signupPasswordId" class="tw:block tw:text-xs tw:font-medium tw:text-foreground">
                    {{ t('password') }} <span class="tw:text-destructive">*</span>
                </label>
                <UiInput
                    :input-id="signupPasswordId"
                    v-model="user.password"
                    type="password"
                    show-password-toggle
                    autocomplete="new-password"
                    required
                />
            </div>

            <div v-if="userOpenSettings.enableMailVerify">
                <Turnstile ref="signupTurnstileRef" v-model:value="signupCfToken" />
            </div>

            <div v-if="userOpenSettings.enableMailVerify" class="tw:space-y-1.5">
                <label :for="signupCodeId" class="tw:block tw:text-xs tw:font-medium tw:text-foreground">
                    {{ t('verifyCode') }} <span class="tw:text-destructive">*</span>
                </label>
                <div class="tw:flex tw:items-stretch tw:gap-2">
                    <UiInput
                        :input-id="signupCodeId"
                        v-model="user.code"
                        class="tw:min-w-0 tw:flex-1"
                        required
                    />
                    <UiButton
                        variant="outline"
                        size="md"
                        class="tw:shrink-0"
                        :disabled="verifyCodeTimeout > 0"
                        @click="sendVerificationCode"
                    >
                        {{ verifyCodeTimeout > 0
                            ? t('waitforVerifyCode', { timeout: verifyCodeTimeout })
                            : t('sendVerificationCode') }}
                    </UiButton>
                </div>
            </div>

            <div v-if="!userOpenSettings.enableMailVerify">
                <Turnstile ref="signupTurnstileRef" v-model:value="signupCfToken" />
            </div>

            <div class="tw:pt-1">
                <UiButton type="submit" variant="brand" size="lg" block>
                    <UserPlus class="tw:h-4 tw:w-4 tw:shrink-0" />
                    <span>{{ t('register') }}</span>
                </UiButton>
            </div>
        </form>
    </div>
</template>

<style scoped>
.oauth2-icon {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 16px;
    height: 16px;
    flex-shrink: 0;
}

.oauth2-icon :deep(svg) {
    width: 100%;
    height: 100%;
}
</style>
