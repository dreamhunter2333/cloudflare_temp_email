<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useScopedI18n } from '@/i18n/app'
import { useRoute, useRouter } from 'vue-router';
import { AlertCircle, CheckCircle2, Loader2 } from '@lucide/vue';

import { useGlobalState } from '../../store'
import { api } from '../../api';
import { getErrorMessage } from '../../utils';
import UiButton from '@/components/ui/UiButton.vue';

interface Oauth2CallbackResponse {
    jwt: string
}

const {
    userJwt, userOauth2SessionState, userOauth2SessionClientID
} = useGlobalState()

const message = useMessage();
const route = useRoute()
const router = useRouter()
const isLoading = ref(true)
const errorInfo = ref('')
const pendingRedirectPath = ref('')
const { t } = useScopedI18n('views.user.UserOauth2Callback')
const { t: headerT } = useScopedI18n('views.Header')

onMounted(async () => {
    try {
        const state = route.query.state;
        if (state != userOauth2SessionState.value) {
            console.error('state not match');
            const err = t('stateNotMatch');
            errorInfo.value = err;
            message.error(err);
            return;
        }
        const code = route.query.code;
        if (!code) {
            console.error('code not found');
            const err = t('codeNotFound');
            errorInfo.value = err;
            message.error(err);
            return;
        }
        const res = await api.fetch<Oauth2CallbackResponse>(`/user_api/oauth2/callback`, {
            method: 'POST',
            body: JSON.stringify({
                code: code,
                clientID: userOauth2SessionClientID.value
            })
        });
        userJwt.value = res.jwt;
        const savedRedirect = window.sessionStorage.getItem('userOauth2Redirect');
        window.sessionStorage.removeItem('userOauth2Redirect');
        const nextPath = (
            savedRedirect
            && savedRedirect.startsWith('/')
            && !savedRedirect.startsWith('//')
            && !savedRedirect.includes('\\')
            && !/[\u0000-\u001f\u007f]/.test(savedRedirect)
        ) ? savedRedirect : '/user';
        const navResult = await router.push(nextPath);
        if (navResult) {
            pendingRedirectPath.value = nextPath;
        }
    } catch (error) {
        console.error(error);
        const err = getErrorMessage(error);
        errorInfo.value = err;
        message.error(err);
    } finally {
        isLoading.value = false;
        userOauth2SessionState.value = '';
        userOauth2SessionClientID.value = '';
        window.sessionStorage.removeItem('userOauth2Redirect');
    }
});
</script>

<template>
    <div class="tw:box-border tw:mx-auto tw:my-10 tw:w-full tw:max-w-md tw:px-4">
        <div class="tw:box-border tw:flex tw:flex-col tw:items-center tw:justify-center tw:gap-3 tw:rounded-xl tw:border tw:border-border tw:bg-card tw:p-8 tw:text-center tw:shadow-xs">
            <span
                v-if="isLoading"
                class="tw:grid tw:h-12 tw:w-12 tw:place-items-center tw:rounded-2xl tw:bg-brand-soft tw:text-brand"
            >
                <Loader2 class="tw:h-6 tw:w-6 tw:animate-spin" />
            </span>
            <span
                v-else-if="errorInfo"
                class="tw:grid tw:h-12 tw:w-12 tw:place-items-center tw:rounded-2xl tw:bg-destructive/10 tw:text-destructive"
            >
                <AlertCircle class="tw:h-6 tw:w-6" />
            </span>
            <span
                v-else
                class="tw:grid tw:h-12 tw:w-12 tw:place-items-center tw:rounded-2xl tw:bg-brand-soft tw:text-brand"
            >
                <CheckCircle2 class="tw:h-6 tw:w-6" />
            </span>
            <h2 v-if="isLoading" class="tw:m-0 tw:text-base tw:font-semibold tw:text-foreground">{{ t('logging') }}</h2>
            <p v-else-if="errorInfo" class="tw:m-0 tw:text-sm tw:text-destructive">{{ errorInfo }}</p>
            <UiButton
                v-else
                variant="brand"
                size="sm"
                @click="router.push(pendingRedirectPath || '/user')"
            >
                {{ headerT('user') }}
            </UiButton>
        </div>
    </div>
</template>
