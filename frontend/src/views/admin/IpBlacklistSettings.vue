<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useScopedI18n } from '@/i18n/app'

import { api } from '../../api'
import { getErrorMessage } from '../../utils'
import UiAlert from '@/components/ui/UiAlert.vue'
import UiNumberInput from '@/components/ui/UiNumberInput.vue'
import UiSettingsCard from '@/components/ui/UiSettingsCard.vue'
import UiStringList from '@/components/ui/UiStringList.vue'
import UiSwitch from '@/components/ui/UiSwitch.vue'

interface IpBlacklistSettingsResponse {
  enabled?: boolean
  blacklist?: string[]
  asnBlacklist?: string[]
  fingerprintBlacklist?: string[]
  enableWhitelist?: boolean
  whitelist?: string[]
  enableDailyLimit?: boolean
  dailyRequestLimit?: number
}

const message = useMessage()
const { t } = useScopedI18n('views.admin.IpBlacklistSettings')

const initialLoading = ref(true)
const saving = ref(false)
const enabled = ref(false)
const ipBlacklist = ref<string[]>([])
const asnBlacklist = ref<string[]>([])
const fingerprintBlacklist = ref<string[]>([])
const enableWhitelist = ref(false)
const ipWhitelist = ref<string[]>([])
const enableDailyLimit = ref(false)
const dailyRequestLimit = ref<number | null>(1000)

const fetchData = async () => {
  try {
    const res = await api.fetch<IpBlacklistSettingsResponse>('/admin/ip_blacklist/settings')
    enabled.value = res.enabled || false
    ipBlacklist.value = res.blacklist || []
    asnBlacklist.value = res.asnBlacklist || []
    fingerprintBlacklist.value = res.fingerprintBlacklist || []
    enableWhitelist.value = res.enableWhitelist || false
    ipWhitelist.value = res.whitelist || []
    enableDailyLimit.value = res.enableDailyLimit || false
    dailyRequestLimit.value = res.dailyRequestLimit || 1000
  } catch (error) {
    message.error(getErrorMessage(error))
  } finally {
    initialLoading.value = false
  }
}

const save = async () => {
  if (saving.value) return
  if (enableWhitelist.value && (!ipWhitelist.value || ipWhitelist.value.length === 0)) {
    message.warning(t('whitelist_empty_warning'))
    return
  }
  saving.value = true
  const resolvedLimit = dailyRequestLimit.value ?? 1000
  try {
    await api.fetch('/admin/ip_blacklist/settings', {
      method: 'POST',
      body: JSON.stringify({
        enabled: enabled.value,
        blacklist: ipBlacklist.value || [],
        asnBlacklist: asnBlacklist.value || [],
        fingerprintBlacklist: fingerprintBlacklist.value || [],
        enableWhitelist: enableWhitelist.value,
        whitelist: ipWhitelist.value || [],
        enableDailyLimit: enableDailyLimit.value,
        dailyRequestLimit: resolvedLimit,
      }),
    })
    dailyRequestLimit.value = resolvedLimit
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
    :title="t('title')"
    :save-label="t('save')"
    :saving="saving"
    :loading="initialLoading"
    @save="save"
  >
    <UiAlert variant="info">
      <div class="tw:space-y-1 tw:text-xs tw:leading-relaxed">
        <div class="tw:font-semibold">{{ t('tip_scope') }}</div>
        <div>• {{ t('tip_whitelist') }}</div>
        <div>• {{ t('tip_ip') }}</div>
        <div>• {{ t('tip_asn') }}</div>
        <div>• {{ t('tip_fingerprint') }}</div>
        <div>• {{ t('tip_daily_limit') }}</div>
      </div>
    </UiAlert>

    <!-- IP Whitelist -->
    <div class="tw:rounded-xl tw:border tw:border-border tw:bg-background tw:p-4">
      <div class="tw:flex tw:items-center tw:justify-between tw:gap-4">
        <div class="tw:min-w-0 tw:flex-1">
          <div class="tw:text-sm tw:font-medium tw:text-foreground">{{ t('enable_ip_whitelist') }}</div>
          <p class="tw:mt-0.5 tw:mb-0 tw:text-xs tw:text-muted-foreground">{{ t('enable_whitelist_tip') }}</p>
        </div>
        <UiSwitch v-model="enableWhitelist" :aria-label="t('enable_ip_whitelist')" />
      </div>
      <div class="tw:mt-3 tw:space-y-1.5">
        <label class="tw:block tw:text-xs tw:font-medium tw:text-muted-foreground">{{ t('ip_whitelist') }}</label>
        <UiStringList
          v-model="ipWhitelist"
          :disabled="!enableWhitelist"
          :placeholder="t('ip_whitelist_placeholder')"
        />
      </div>
    </div>

    <!-- Blacklist Rules -->
    <div class="tw:rounded-xl tw:border tw:border-border tw:bg-background tw:p-4">
      <div class="tw:flex tw:items-center tw:justify-between tw:gap-4">
        <div class="tw:min-w-0 tw:flex-1">
          <div class="tw:text-sm tw:font-medium tw:text-foreground">{{ t('enable_ip_blacklist') }}</div>
          <p class="tw:mt-0.5 tw:mb-0 tw:text-xs tw:text-muted-foreground">{{ t('enable_tip') }}</p>
        </div>
        <UiSwitch v-model="enabled" :aria-label="t('enable_ip_blacklist')" />
      </div>
      <div class="tw:mt-3.5 tw:grid tw:grid-cols-1 tw:gap-3.5 tw:md:grid-cols-2">
        <div class="tw:space-y-1.5">
          <label class="tw:block tw:text-xs tw:font-medium tw:text-muted-foreground">{{ t('ip_blacklist') }}</label>
          <UiStringList
            v-model="ipBlacklist"
            :disabled="!enabled"
            :placeholder="t('ip_blacklist_placeholder')"
          />
        </div>
        <div class="tw:space-y-1.5">
          <label class="tw:block tw:text-xs tw:font-medium tw:text-muted-foreground">{{ t('asn_blacklist') }}</label>
          <UiStringList
            v-model="asnBlacklist"
            :disabled="!enabled"
            :placeholder="t('asn_blacklist_placeholder')"
          />
        </div>
        <div class="tw:space-y-1.5 tw:md:col-span-2">
          <label class="tw:block tw:text-xs tw:font-medium tw:text-muted-foreground">{{ t('fingerprint_blacklist') }}</label>
          <UiStringList
            v-model="fingerprintBlacklist"
            :disabled="!enabled"
            :placeholder="t('fingerprint_blacklist_placeholder')"
          />
        </div>
      </div>
      <p class="tw:mt-2.5 tw:mb-0 tw:text-xs tw:text-muted-foreground">{{ t('manualInputPrompt') }}</p>
    </div>

    <!-- Daily Request Limit -->
    <div class="tw:rounded-xl tw:border tw:border-border tw:bg-background tw:p-4">
      <div class="tw:flex tw:items-center tw:justify-between tw:gap-4">
        <div class="tw:min-w-0 tw:flex-1">
          <div class="tw:text-sm tw:font-medium tw:text-foreground">{{ t('enable_daily_limit') }}</div>
          <p class="tw:mt-0.5 tw:mb-0 tw:text-xs tw:text-muted-foreground">{{ t('enable_daily_limit_tip') }}</p>
        </div>
        <UiSwitch v-model="enableDailyLimit" :aria-label="t('enable_daily_limit')" />
      </div>
      <div class="tw:mt-3 tw:space-y-1.5">
        <label class="tw:block tw:text-xs tw:font-medium tw:text-muted-foreground">{{ t('daily_request_limit') }}</label>
        <UiNumberInput
          v-model="dailyRequestLimit"
          :min="1"
          :max="1000000"
          size="sm"
          :disabled="!enableDailyLimit"
          :placeholder="t('daily_request_limit_placeholder')"
          class="tw:max-w-[240px]"
        />
      </div>
    </div>
  </UiSettingsCard>
</template>
