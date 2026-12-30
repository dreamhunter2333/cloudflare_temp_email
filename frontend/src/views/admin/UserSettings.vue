<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useScopedI18n } from '@/i18n/app'

import { api } from '../../api'
import { getErrorMessage } from '../../utils'
import UiInput from '@/components/ui/UiInput.vue'
import UiNumberInput from '@/components/ui/UiNumberInput.vue'
import UiSettingsCard from '@/components/ui/UiSettingsCard.vue'
import UiStringList from '@/components/ui/UiStringList.vue'
import UiSwitch from '@/components/ui/UiSwitch.vue'

interface AdminUserSettingsModel {
  enable: boolean
  enableMailVerify: boolean
  verifyMailSender: string
  fallbackEmailSenders: string[]
  enableMailAllowList: boolean
  mailAllowList: string[]
  maxAddressCount: number | null
  enableEmailCheckRegex: boolean
  emailCheckRegex: string
}

const message = useMessage()
const { t } = useScopedI18n('views.admin.UserSettings')
const { t: adminT } = useScopedI18n('views.Admin')

const commonMail = [
  'gmail.com', '163.com', '126.com', 'qq.com', 'outlook.com', 'hotmail.com',
  'icloud.com', 'yahoo.com', 'foxmail.com',
]

const mailAllowOptions = commonMail.map(item => ({ label: item, value: item }))

const userSettings = ref<AdminUserSettingsModel>({
  enable: false,
  enableMailVerify: false,
  verifyMailSender: '',
  fallbackEmailSenders: [],
  enableMailAllowList: false,
  mailAllowList: commonMail,
  maxAddressCount: 5,
  enableEmailCheckRegex: false,
  emailCheckRegex: '',
})

const initialLoading = ref(true)
const saving = ref(false)

const fetchData = async () => {
  try {
    const res = await api.fetch<Partial<AdminUserSettingsModel>>('/admin/user_settings')
    Object.assign(userSettings.value, res)
    if (res?.mailAllowList === null) userSettings.value.mailAllowList = []
    if (res?.fallbackEmailSenders === null) userSettings.value.fallbackEmailSenders = []
  } catch (error) {
    message.error(getErrorMessage(error))
  } finally {
    initialLoading.value = false
  }
}

const save = async () => {
  if (saving.value) return
  if (
    typeof userSettings.value.maxAddressCount !== 'number'
    || !Number.isFinite(userSettings.value.maxAddressCount)
    || userSettings.value.maxAddressCount < 0
  ) {
    message.error(t('maxAddressCount'))
    return
  }
  saving.value = true
  try {
    await api.fetch('/admin/user_settings', {
      method: 'POST',
      body: JSON.stringify(userSettings.value),
    })
    message.success(t('successTip'))
  } catch (error) {
    message.error(getErrorMessage(error))
  } finally {
    saving.value = false
  }
}

onMounted(async () => {
  await fetchData()
})
</script>

<template>
  <UiSettingsCard
    :title="adminT('user_settings')"
    :save-label="t('save')"
    :saving="saving"
    :loading="initialLoading"
    @save="save"
  >
    <!-- Registration & Quota -->
    <div class="tw:divide-y tw:divide-border/70 tw:rounded-xl tw:border tw:border-border tw:bg-background">
      <div class="tw:flex tw:items-center tw:justify-between tw:gap-4 tw:px-4 tw:py-3.5">
        <span class="tw:text-sm tw:font-medium tw:text-foreground">{{ t('enableUserRegister') }}</span>
        <UiSwitch v-model="userSettings.enable" :aria-label="t('enableUserRegister')" />
      </div>

      <div class="tw:flex tw:flex-wrap tw:items-center tw:justify-between tw:gap-3 tw:px-4 tw:py-3.5">
        <span class="tw:text-sm tw:font-medium tw:text-foreground">{{ t('maxAddressCount') }}</span>
        <UiNumberInput
          v-model="userSettings.maxAddressCount"
          :min="0"
          size="sm"
          :placeholder="t('maxAddressCount')"
          class="tw:w-[180px]"
        />
      </div>
    </div>

    <!-- Verification & Validation Rules -->
    <div class="tw:divide-y tw:divide-border/70 tw:rounded-xl tw:border tw:border-border tw:bg-background">
      <!-- Mail Verify -->
      <div class="tw:px-4 tw:py-3.5">
        <div class="tw:flex tw:items-center tw:justify-between tw:gap-4">
          <span class="tw:text-sm tw:font-medium tw:text-foreground">{{ t('enableMailVerify') }}</span>
          <UiSwitch v-model="userSettings.enableMailVerify" :aria-label="t('enableMailVerify')" />
        </div>
        <div
          v-if="userSettings.enableMailVerify"
          class="tw:mt-3 tw:space-y-3 tw:rounded-lg tw:border tw:border-border/80 tw:bg-muted/25 tw:p-3.5"
        >
          <div class="tw:space-y-1.5">
            <label class="tw:block tw:text-xs tw:font-medium tw:text-muted-foreground">{{ t('verifyMailSender') }}</label>
            <UiInput
              v-model="userSettings.verifyMailSender"
              size="sm"
              :placeholder="t('verifyMailSender')"
            />
          </div>
          <div class="tw:space-y-1.5">
            <label class="tw:block tw:text-xs tw:font-medium tw:text-muted-foreground">{{ t('fallbackEmailSenders') }}</label>
            <UiStringList
              v-model="userSettings.fallbackEmailSenders"
              :placeholder="t('fallbackEmailSenders')"
              :empty-text="t('manualInputPrompt')"
            />
          </div>
        </div>
      </div>

      <!-- Mail Allow List -->
      <div class="tw:px-4 tw:py-3.5">
        <div class="tw:flex tw:items-center tw:justify-between tw:gap-4">
          <span class="tw:text-sm tw:font-medium tw:text-foreground">{{ t('enableMailAllowList') }}</span>
          <UiSwitch v-model="userSettings.enableMailAllowList" :aria-label="t('enableMailAllowList')" />
        </div>
        <div v-if="userSettings.enableMailAllowList" class="tw:mt-3">
          <UiStringList
            v-model="userSettings.mailAllowList"
            :options="mailAllowOptions"
            :placeholder="t('mailAllowList')"
            :empty-text="t('manualInputPrompt')"
          />
        </div>
      </div>

      <!-- Email Check Regex -->
      <div class="tw:px-4 tw:py-3.5">
        <div class="tw:flex tw:items-center tw:justify-between tw:gap-4">
          <span class="tw:text-sm tw:font-medium tw:text-foreground">{{ t('enableEmailCheckRegex') }}</span>
          <UiSwitch v-model="userSettings.enableEmailCheckRegex" :aria-label="t('enableEmailCheckRegex')" />
        </div>
        <div
          v-if="userSettings.enableEmailCheckRegex"
          class="tw:mt-3 tw:rounded-lg tw:border tw:border-border/80 tw:bg-muted/25 tw:p-3.5"
        >
          <UiInput
            v-model="userSettings.emailCheckRegex"
            size="sm"
            :placeholder="t('emailCheckRegex')"
          />
        </div>
      </div>
    </div>
  </UiSettingsCard>
</template>
