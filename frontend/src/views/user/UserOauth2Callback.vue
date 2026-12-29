<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useScopedI18n } from '@/i18n/app'
import { useRoute, useRouter } from 'vue-router';
import { Loader2 } from '@lucide/vue';

import { useGlobalState } from '../../store'
import { api } from '../../api';
import { getErrorMessage } from '../../utils';

interface Oauth2CallbackResponse {
    jwt: string
}

const {
    userJwt, userOauth2SessionState, userOauth2SessionClientID
} = useGlobalState()

const message = useMessage();
const route = useRoute()
const router = useRouter()
const errorInfo = ref('')
const { t } = useScopedI18n('views.user.UserOauth2Callback')

onMounted(async () => {
    try {
        const state = route.query.state;
        if (state != userOauth2SessionState.value) {
            console.error('state not match');
            message.error(t('stateNotMatch'));
            return;
        }
        const code = route.query.code;
        if (!code) {
            console.error('code not found');
            message.error(t('codeNotFound'));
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
        router.push(nextPath);
    } catch (error) {
        console.error(error);
        message.error(getErrorMessage(error));
    } finally {
        userOauth2SessionState.value = '';
        userOauth2SessionClientID.value = '';
        window.sessionStorage.removeItem('userOauth2Redirect');
    }
});
</script>

<template>
    <div class="tw:mx-auto tw:my-10 tw:w-full tw:max-w-md tw:px-4">
        <div class="tw:box-border tw:flex tw:flex-col tw:items-center tw:justify-center tw:gap-3 tw:rounded-xl tw:border tw:border-border tw:bg-card tw:p-8 tw:text-center tw:shadow-xs">
            <span class="tw:grid tw:h-12 tw:w-12 tw:place-items-center tw:rounded-2xl tw:bg-brand-soft tw:text-brand">
                <Loader2 class="tw:h-6 tw:w-6 tw:animate-spin" />
            </span>
            <h2 class="tw:m-0 tw:text-base tw:font-semibold tw:text-foreground">{{ t('logging') }}</h2>
            <p v-if="errorInfo" class="tw:m-0 tw:text-sm tw:text-destructive">{{ errorInfo }}</p>
        </div>
    </div>
</template>
