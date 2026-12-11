<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useScopedI18n } from '@/i18n/app'

const { t } = useScopedI18n('views.BarkQr')
const route = useRoute()

// The verification code arrives in the URL fragment only: fragments are
// never sent to a server, and the QR code is rendered locally by
// n-qr-code. No third-party QR service ever sees the code.
const code = ref('')
const to = ref('')
const copied = ref(false)
const copyError = ref(false)
const qrValue = computed(() => code.value)

const syncFromHash = () => {
    const params = new URLSearchParams(window.location.hash.replace(/^#/, ''))
    code.value = params.get('code') || ''
    to.value = params.get('to') || ''
    copied.value = false
    copyError.value = false
}

// Same-page navigation to a new code only changes the fragment, so keep
// the view in sync with both router hash changes and raw hashchange.
watch(() => route.hash, syncFromHash)
onMounted(() => {
    syncFromHash()
    window.addEventListener('hashchange', syncFromHash)
})
onBeforeUnmount(() => window.removeEventListener('hashchange', syncFromHash))

const copy = async () => {
    const target = code.value
    try {
        await navigator.clipboard.writeText(target)
        // A hash change during the async write invalidates this result.
        if (code.value !== target) return
        copied.value = true
        copyError.value = false
    } catch {
        if (code.value !== target) return
        copied.value = false
        copyError.value = true
    }
}
</script>

<template>
    <div style="display:flex;flex-direction:column;align-items:center;gap:16px;padding:40px 16px;">
        <n-card style="max-width:360px;width:100%;">
            <n-space vertical align="center">
                <n-text v-if="to" depth="3">{{ to }}</n-text>
                <n-qr-code v-if="code" :value="qrValue" :size="200" />
                <n-text v-if="code" strong style="font-size:28px;letter-spacing:4px;">{{ code }}</n-text>
                <n-text v-else depth="3">{{ t('no_code') }}</n-text>
                <n-alert v-if="copyError" type="error">{{ t('copy_failed') }}</n-alert>
                <n-button v-if="code" type="primary" @click="copy">
                    {{ copied ? t('copied') : t('copy_code') }}
                </n-button>
            </n-space>
        </n-card>
    </div>
</template>
