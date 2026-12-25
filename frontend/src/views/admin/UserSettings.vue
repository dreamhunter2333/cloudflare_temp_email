<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useScopedI18n } from '@/i18n/app'

import { useGlobalState } from '../../store'
import { api } from '../../api'
import { getErrorMessage } from '../../utils'

interface AdminUserSettingsModel {
    enable: boolean
    enableMailVerify: boolean
    verifyMailSender: string
    fallbackEmailSenders: string[]
    enableMailAllowList: boolean
    mailAllowList: string[]
    maxAddressCount: number
    enableEmailCheckRegex: boolean
    emailCheckRegex: string
}

const { loading } = useGlobalState()
const message = useMessage()

const { t } = useScopedI18n('views.admin.UserSettings')

const commonMail = [
    "gmail.com", "163.com", "126.com", "qq.com", "outlook.com", "hotmail.com",
    "icloud.com", "yahoo.com", "foxmail.com"
]

const mailAllowOptions = commonMail.map((item) => {
    return { label: item, value: item }
})

const userSettings = ref<AdminUserSettingsModel>({
    enable: false,
    enableMailVerify: false,
    verifyMailSender: "",
    fallbackEmailSenders: [],
    enableMailAllowList: false,
    mailAllowList: commonMail,
    maxAddressCount: 5,
    enableEmailCheckRegex: false,
    emailCheckRegex: "",
});

const pendingSender = ref('')
const senderOptions = computed(() => {
    const value = pendingSender.value
    if (!value || userSettings.value.fallbackEmailSenders.includes(value)) return []
    return [{ label: value, value }]
})

const addSenderOnBlur = () => {
    if (senderOptions.value.length) userSettings.value.fallbackEmailSenders.push(pendingSender.value)
    pendingSender.value = ''
}

const fetchData = async () => {
    try {
        const res = await api.fetch<Partial<AdminUserSettingsModel>>(`/admin/user_settings`)
        Object.assign(userSettings.value, res)
    } catch (error) {
        message.error(getErrorMessage(error));
    }
}

const save = async () => {
    try {
        await api.fetch(`/admin/user_settings`, {
            method: 'POST',
            body: JSON.stringify(userSettings.value)
        })
        message.success(t('successTip'))
    } catch (error) {
        message.error(getErrorMessage(error));
    }
}


onMounted(async () => {
    await fetchData();
})
</script>

<template>
    <div class="center">
        <n-card :bordered="false" embedded style="max-width: 600px;">
            <n-flex justify="end">
                <n-button @click="save" type="primary" :loading="loading">
                    {{ t('save') }}
                </n-button>
            </n-flex>
            <n-form :model="userSettings">
                <n-form-item-row :label="t('enableUserRegister')">
                    <n-switch v-model:value="userSettings.enable" :round="false" />
                </n-form-item-row>
                <n-form-item-row :label="t('enableMailVerify')">
                    <n-input-group>
                        <n-checkbox v-model:checked="userSettings.enableMailVerify" style="width: 20%;">
                            {{ t('enable') }}
                        </n-checkbox>
                        <n-input v-model:value="userSettings.verifyMailSender" v-if="userSettings.enableMailVerify"
                            style="width: 80%;" :placeholder="t('verifyMailSender')" />
                    </n-input-group>
                </n-form-item-row>
                <n-form-item-row v-if="userSettings.enableMailVerify" :label="t('fallbackEmailSenders')">
                    <n-select v-model:value="userSettings.fallbackEmailSenders" filterable multiple remote
                        :options="senderOptions" @search="pendingSender = $event.trim()"
                        @update:value="pendingSender = ''" @keydown.esc="pendingSender = ''"
                        @blur="addSenderOnBlur"
                        :placeholder="t('fallbackEmailSenders')">
                        <template #empty>
                            <n-text depth="3">{{ t('manualInputPrompt') }}</n-text>
                        </template>
                    </n-select>
                </n-form-item-row>
                <n-form-item-row :label="t('enableMailAllowList')">
                    <n-input-group>
                        <n-checkbox v-model:checked="userSettings.enableMailAllowList" style="width: 20%;">
                            {{ t('enable') }}
                        </n-checkbox>
                        <n-select v-model:value="userSettings.mailAllowList" v-if="userSettings.enableMailAllowList"
                            filterable multiple tag style="width: 80%;" :options="mailAllowOptions"
                            :placeholder="t('mailAllowList')">
                            <template #empty>
                                <n-text depth="3">
                                    {{ t('manualInputPrompt') }}
                                </n-text>
                            </template>
                        </n-select>
                    </n-input-group>
                </n-form-item-row>
                <n-form-item-row :label="t('maxAddressCount')">
                    <n-input-group>
                        <n-input-number v-model:value="userSettings.maxAddressCount"
                            :placeholder="t('maxAddressCount')" />
                    </n-input-group>
                </n-form-item-row>
                <n-form-item-row :label="t('enableEmailCheckRegex')">
                    <n-flex align="center" :wrap="false" style="width: 100%;">
                        <n-checkbox v-model:checked="userSettings.enableEmailCheckRegex" style="flex: 0 0 auto;">
                            {{ t('enable') }}
                        </n-checkbox>
                        <n-input v-model:value="userSettings.emailCheckRegex"
                            v-show="userSettings.enableEmailCheckRegex"
                            style="flex: 1 1 auto;" :placeholder="t('emailCheckRegex')" />
                    </n-flex>
                </n-form-item-row>
            </n-form>
        </n-card>
    </div>
</template>

<style scoped>
.center {
    display: flex;
    text-align: start;
    place-items: center;
    justify-content: center;
}
</style>
