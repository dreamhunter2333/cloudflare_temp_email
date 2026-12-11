<script setup>
import { onMounted, ref } from 'vue';
import { useScopedI18n } from '@/i18n/app'
import { useGlobalState } from '../../store'
import { api } from '../../api'

const { loading } = useGlobalState()
const message = useMessage()
const { t } = useScopedI18n('views.admin.Bark')

const settings = ref({
    enabled: false, mailPushEnabled: true, key: '', keyConfigured: false,
    serverUrl: 'https://api.day.app', sound: '', group: 'email',
    level: 'active', isArchive: false, qrCodeEnabled: false,
    titleTemplate: '{code} {subject}',
    bodyTemplate: 'From: {from}\nTo: {to}\n{preview}',
})
// Save/test/clear stay disabled until settings load successfully, so a
// failed GET can never overwrite stored settings with local defaults.
const loaded = ref(false)
const levelOptions = ['active', 'timeSensitive', 'passive', 'critical']
    .map(v => ({ label: v, value: v }))

const fetchData = async () => {
    try {
        loading.value = true
        settings.value = { ...settings.value, ...(await api.fetch('/admin/bark/settings')) }
        loaded.value = true
    } catch (error) {
        loaded.value = false
        message.error(error.message || 'error')
    } finally { loading.value = false }
}

// Typing a new key cancels a pending clear-retry marker immediately;
// an empty input keeps it so clearing can still be retried.
const onKeyInput = (value) => {
    settings.value.key = value
    if (value && value.trim()) settings.value.clearKey = undefined
}

const payload = () => ({
    ...settings.value,
    keyConfigured: undefined,
    // Defence in depth: a non-empty new key always wins over clearKey.
    clearKey: settings.value.key && settings.value.key.trim()
        ? undefined : settings.value.clearKey,
})

const save = async () => {
    if (!loaded.value) return false
    try {
        loading.value = true
        const res = await api.fetch('/admin/bark/settings', {
            method: 'POST', body: JSON.stringify(payload()),
        })
        settings.value = { ...settings.value, ...res, key: '', clearKey: undefined }
        message.success(t('saved'))
        return true
    } catch (error) {
        message.error(error.message || 'error')
        return false
    } finally { loading.value = false }
}

const test = async () => {
    if (!loaded.value) return
    try {
        loading.value = true
        await api.fetch('/admin/bark/test', {
            method: 'POST', body: JSON.stringify(payload()),
        })
        message.success(t('test_sent'))
    } catch (error) {
        message.error(error.message || 'error')
    } finally { loading.value = false }
}

const clearKey = async () => {
    settings.value = { ...settings.value, enabled: false, key: '', clearKey: true }
    // save() clears the marker on success and keeps it on failure for retry.
    await save()
}

onMounted(fetchData)
</script>

<template>
    <n-card :title="t('title')">
        <n-space vertical>
            <n-alert type="info">{{ t('tip') }}</n-alert>
            <n-form-item :label="t('enabled')"><n-switch v-model:value="settings.enabled" /></n-form-item>
            <n-form-item :label="t('mail_push')"><n-switch v-model:value="settings.mailPushEnabled" /></n-form-item>
            <n-form-item :label="t('key')">
                <n-input :value="settings.key" @update:value="onKeyInput" type="password" show-password-on="click"
                    :placeholder="settings.keyConfigured ? t('key_configured') : t('key_placeholder')" />
            </n-form-item>
            <n-form-item :label="t('server')">
                <n-input v-model:value="settings.serverUrl" placeholder="https://api.day.app" />
            </n-form-item>
            <n-form-item :label="t('group')"><n-input v-model:value="settings.group" /></n-form-item>
            <n-form-item :label="t('sound')"><n-input v-model:value="settings.sound" /></n-form-item>
            <n-form-item :label="t('level')">
                <n-select v-model:value="settings.level" :options="levelOptions" />
            </n-form-item>
            <n-form-item :label="t('archive')"><n-switch v-model:value="settings.isArchive" /></n-form-item>
            <n-form-item :label="t('qr')"><n-switch v-model:value="settings.qrCodeEnabled" /></n-form-item>
            <n-form-item :label="t('title_template')"><n-input v-model:value="settings.titleTemplate" /></n-form-item>
            <n-form-item :label="t('body_template')">
                <n-input v-model:value="settings.bodyTemplate" type="textarea" :rows="3" />
            </n-form-item>
            <n-space>
                <n-button type="primary" :disabled="!loaded" @click="save">{{ t('save') }}</n-button>
                <n-button :disabled="!loaded" @click="test">{{ t('test') }}</n-button>
                <n-button v-if="settings.keyConfigured" type="error" :disabled="!loaded" @click="clearKey">{{ t('clear_key') }}</n-button>
                <n-button v-if="!loaded" @click="fetchData">{{ t('reload') }}</n-button>
            </n-space>
            <!-- Local QR preview of the configured server (no key encoded) -->
            <n-space vertical align="center">
                <n-qr-code :value="settings.serverUrl" :size="140" />
                <n-text depth="3">{{ t('qr_tip') }}</n-text>
            </n-space>
        </n-space>
    </n-card>
</template>
