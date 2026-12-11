<script setup>
import { computed, ref } from 'vue'

// The verification code arrives in the URL fragment only: fragments are
// never sent to a server, and the QR code is rendered locally by
// n-qr-code. No third-party QR service ever sees the code.
const params = new URLSearchParams(window.location.hash.replace(/^#/, ''))
const code = ref(params.get('code') || '')
const to = ref(params.get('to') || '')
const copied = ref(false)
const qrValue = computed(() => code.value)

const copy = async () => {
    try {
        await navigator.clipboard.writeText(code.value)
        copied.value = true
    } catch { /* clipboard unavailable */ }
}
</script>

<template>
    <div style="display:flex;flex-direction:column;align-items:center;gap:16px;padding:40px 16px;">
        <n-card style="max-width:360px;width:100%;">
            <n-space vertical align="center">
                <n-text v-if="to" depth="3">{{ to }}</n-text>
                <n-qr-code v-if="code" :value="qrValue" :size="200" />
                <n-text v-if="code" strong style="font-size:28px;letter-spacing:4px;">{{ code }}</n-text>
                <n-text v-else depth="3">No code</n-text>
                <n-button v-if="code" type="primary" @click="copy">
                    {{ copied ? 'Copied' : 'Copy code' }}
                </n-button>
            </n-space>
        </n-card>
    </div>
</template>
