<script setup lang="ts">
import { computed, h, onMounted, ref } from 'vue'
import { useScopedI18n } from '@/i18n/app'
import { Plus, SlidersHorizontal, Trash2 } from '@lucide/vue'

import { useGlobalState } from '../../store'
import { api } from '../../api'
import { getErrorMessage } from '../../utils'
import UiAlert from '@/components/ui/UiAlert.vue'
import UiBadge from '@/components/ui/UiBadge.vue'
import UiButton from '@/components/ui/UiButton.vue'
import UiDataTable, { type UiTableColumn } from '@/components/ui/UiDataTable.vue'
import UiDialog from '@/components/ui/UiDialog.vue'
import UiInput from '@/components/ui/UiInput.vue'
import UiNumberInput from '@/components/ui/UiNumberInput.vue'
import UiRadio from '@/components/ui/UiRadio.vue'
import UiSettingsCard from '@/components/ui/UiSettingsCard.vue'
import UiStringList from '@/components/ui/UiStringList.vue'
import UiSwitch from '@/components/ui/UiSwitch.vue'
import UiTagInput from '@/components/ui/UiTagInput.vue'
import { useUiLabel } from '@/components/ui/useUiLabel'

type MatchMode = 'any' | 'all'

interface EmailForwardingRule {
  domains?: string[]
  forward: string
  sourcePatterns?: string[]
  sourceMatchMode?: MatchMode
  recipientPatterns?: string[]
  recipientMatchMode?: MatchMode
  deleteOriginal?: boolean
}

interface EmailRuleSettings {
  blockReceiveUnknowAddressEmail: boolean
  emailForwardingList: EmailForwardingRule[]
}

interface AddressCreationSubdomainMatchStatus {
  envConfigured: boolean
  envEnabled: boolean
  storedEnabled: boolean | undefined
  effectiveEnabled: boolean
}

interface SendMailLimitConfig {
  dailyEnabled?: boolean
  monthlyEnabled?: boolean
  dailyLimit?: number | null
  monthlyLimit?: number | null
}

interface AccountSettingsResponse {
  blockList?: string[]
  sendBlockList?: string[]
  verifiedAddressList?: string[]
  fromBlockList?: string[]
  noLimitSendAddressList?: string[]
  emailRuleSettings?: Partial<EmailRuleSettings>
  addressCreationSubdomainMatchStatus?: Partial<AddressCreationSubdomainMatchStatus>
  sendMailLimitConfig?: SendMailLimitConfig
}

const { openSettings } = useGlobalState()
const message = useMessage()
const { t } = useScopedI18n('views.admin.AccountSettings')
const { t: adminT } = useScopedI18n('views.Admin')

const addressBlockList = ref<string[]>([])
const sendAddressBlockList = ref<string[]>([])
const noLimitSendAddressList = ref<string[]>([])
const verifiedAddressList = ref<string[]>([])
const fromBlockList = ref<string[]>([])
const emailRuleSettings = ref<EmailRuleSettings>({
  blockReceiveUnknowAddressEmail: false,
  emailForwardingList: [],
})

const ADDRESS_CREATION_SUBDOMAIN_MATCH_MODE = {
  FOLLOW_ENV: 'follow_env',
  FORCE_ENABLE: 'force_enable',
  FORCE_DISABLE: 'force_disable',
} as const
type SubdomainMatchMode = typeof ADDRESS_CREATION_SUBDOMAIN_MATCH_MODE[keyof typeof ADDRESS_CREATION_SUBDOMAIN_MATCH_MODE]

const DEFAULT_SEND_MAIL_DAILY_LIMIT = 100
const DEFAULT_SEND_MAIL_MONTHLY_LIMIT = 3000
const addressCreationSubdomainMatchMode = ref<SubdomainMatchMode>(ADDRESS_CREATION_SUBDOMAIN_MATCH_MODE.FOLLOW_ENV)
const sendMailDailyLimitEnabled = ref(false)
const sendMailMonthlyLimitEnabled = ref(false)
const sendMailDailyLimit = ref<number | null>(DEFAULT_SEND_MAIL_DAILY_LIMIT)
const sendMailMonthlyLimit = ref<number | null>(DEFAULT_SEND_MAIL_MONTHLY_LIMIT)
const addressCreationSubdomainMatchStatus = ref<AddressCreationSubdomainMatchStatus>({
  envConfigured: false,
  envEnabled: false,
  storedEnabled: undefined,
  effectiveEnabled: false,
})

const initialLoading = ref(true)
const saving = ref(false)
const showEmailForwardingModal = ref(false)
const emailForwardingList = ref<EmailForwardingRule[]>([])

const subdomainMatchEnvLocked = computed(() =>
  addressCreationSubdomainMatchStatus.value.envConfigured
  && !addressCreationSubdomainMatchStatus.value.envEnabled,
)

const subdomainMatchModeOptions = computed(() => [
  {
    value: ADDRESS_CREATION_SUBDOMAIN_MATCH_MODE.FOLLOW_ENV,
    label: t('create_address_subdomain_match_follow_env'),
  },
  {
    value: ADDRESS_CREATION_SUBDOMAIN_MATCH_MODE.FORCE_ENABLE,
    label: t('create_address_subdomain_match_force_enable'),
  },
  {
    value: ADDRESS_CREATION_SUBDOMAIN_MATCH_MODE.FORCE_DISABLE,
    label: t('create_address_subdomain_match_force_disable'),
  },
])

const domainTagOptions = computed(() =>
  (openSettings.value?.domains || []).map((d: { label?: string; value?: string } | string) =>
    typeof d === 'string'
      ? { label: d, value: d }
      : { label: d.label ?? String(d.value ?? ''), value: String(d.value ?? '') },
  ),
)

const renderMatchModeRadios = (
  name: string,
  current: MatchMode,
  onChange: (next: MatchMode) => void,
) =>
  h('div', { class: 'tw:mt-1 tw:flex tw:items-center tw:gap-3 tw:text-xs tw:text-foreground' }, [
    h('label', { class: 'tw:inline-flex tw:cursor-pointer tw:items-center tw:gap-1' }, [
      h('input', {
        type: 'radio',
        name,
        value: 'any',
        checked: current === 'any',
        onChange: () => onChange('any'),
      }),
      h('span', t('match_any')),
    ]),
    h('label', { class: 'tw:inline-flex tw:cursor-pointer tw:items-center tw:gap-1' }, [
      h('input', {
        type: 'radio',
        name,
        value: 'all',
        checked: current === 'all',
        onChange: () => onChange('all'),
      }),
      h('span', t('match_all')),
    ]),
  ])

const emailForwardingColumns = computed<UiTableColumn<EmailForwardingRule>[]>(() => [
  {
    title: t('domain_list'),
    key: 'domains',
    minWidth: 180,
    render: (row, index) =>
      h(UiTagInput, {
        modelValue: Array.isArray(row.domains) ? row.domains : [],
        options: domainTagOptions.value,
        placeholder: t('select_domain'),
        'onUpdate:modelValue': (val: string[]) => {
          emailForwardingList.value[index].domains = val
        },
      }),
  },
  {
    title: t('source_patterns'),
    key: 'sourcePatterns',
    minWidth: 210,
    render: (row, index) =>
      h('div', { class: 'tw:space-y-1' }, [
        h(UiTagInput, {
          modelValue: Array.isArray(row.sourcePatterns) ? row.sourcePatterns : [],
          placeholder: t('source_patterns_placeholder'),
          'onUpdate:modelValue': (val: string[]) => {
            emailForwardingList.value[index].sourcePatterns = val
          },
        }),
        renderMatchModeRadios(`source-mode-${index}`, row.sourceMatchMode || 'any', (val) => {
          emailForwardingList.value[index].sourceMatchMode = val
        }),
      ]),
  },
  {
    title: t('recipient_patterns'),
    key: 'recipientPatterns',
    minWidth: 210,
    render: (row, index) =>
      h('div', { class: 'tw:space-y-1' }, [
        h(UiTagInput, {
          modelValue: Array.isArray(row.recipientPatterns) ? row.recipientPatterns : [],
          placeholder: t('recipient_patterns_placeholder'),
          'onUpdate:modelValue': (val: string[]) => {
            emailForwardingList.value[index].recipientPatterns = val
          },
        }),
        renderMatchModeRadios(`recipient-mode-${index}`, row.recipientMatchMode || 'any', (val) => {
          emailForwardingList.value[index].recipientMatchMode = val
        }),
      ]),
  },
  {
    title: t('forward_address'),
    key: 'forward',
    minWidth: 190,
    render: (row, index) =>
      h(UiInput, {
        modelValue: row.forward,
        size: 'sm',
        placeholder: 'forward@example.com',
        'onUpdate:modelValue': (val: string) => {
          emailForwardingList.value[index].forward = val
        },
      }),
  },
  {
    title: t('delete_original'),
    key: 'deleteOriginal',
    width: 110,
    align: 'center',
    render: (row, index) =>
      h(UiSwitch, {
        modelValue: row.deleteOriginal === true,
        'aria-label': t('delete_original'),
        'onUpdate:modelValue': (val: boolean) => {
          emailForwardingList.value[index] = {
            ...emailForwardingList.value[index],
            deleteOriginal: val,
          }
        },
      }),
  },
  {
    title: t('actions'),
    key: 'actions',
    width: 80,
    fixed: 'right',
    align: 'center',
    render: (_row, index) =>
      h('button', {
        type: 'button',
        title: t('delete_rule'),
        'aria-label': t('delete_rule'),
        class: 'tw:inline-flex tw:h-7 tw:w-7 tw:cursor-pointer tw:items-center tw:justify-center tw:rounded-md tw:border tw:border-transparent tw:bg-transparent tw:text-muted-foreground tw:transition-colors tw:hover:border-border tw:hover:bg-accent tw:hover:text-destructive',
        onClick: () => {
          pendingDeleteRuleIndex.value = index
        },
      }, [h(Trash2, { class: 'tw:h-3.5 tw:w-3.5' })]),
  },
])

const pendingDeleteRuleIndex = ref<number | null>(null)
const uiLabel = useUiLabel()

const confirmDeleteRule = () => {
  const index = pendingDeleteRuleIndex.value
  if (index === null) return
  emailForwardingList.value = emailForwardingList.value.filter((_, i) => i !== index)
  pendingDeleteRuleIndex.value = null
  message.success(t('delete_success'))
}

const openEmailForwardingModal = () => {
  emailForwardingList.value = emailRuleSettings.value.emailForwardingList
    ? emailRuleSettings.value.emailForwardingList.map(rule => ({ ...rule }))
    : []
  showEmailForwardingModal.value = true
}

const addNewEmailForwardingItem = () => {
  emailForwardingList.value = [
    ...emailForwardingList.value,
    {
      domains: [],
      forward: '',
      sourcePatterns: [],
      sourceMatchMode: 'any',
      recipientPatterns: [],
      recipientMatchMode: 'any',
    },
  ]
}

const MAX_REGEX_LENGTH = 200

const validateForwardingRules = () => {
  for (let i = 0; i < emailForwardingList.value.length; i++) {
    const rule = emailForwardingList.value[i]
    if (!rule.forward || rule.forward.trim() === '') {
      message.error(`${t('forward_address_required')} (${t('rule_index')} ${i + 1})`)
      return false
    }
    for (const patterns of [rule.sourcePatterns, rule.recipientPatterns]) {
      for (const pattern of patterns || []) {
        if (pattern.length > MAX_REGEX_LENGTH) {
          message.error(`${t('regex_too_long')}: ${pattern.substring(0, 30)}...`)
          return false
        }
        try {
          new RegExp(pattern, 'i')
        } catch {
          message.error(`${t('regex_invalid')}: ${pattern}`)
          return false
        }
      }
    }
  }
  return true
}

const saveEmailForwardingConfig = () => {
  if (!validateForwardingRules()) return
  emailRuleSettings.value.emailForwardingList = [...emailForwardingList.value]
  showEmailForwardingModal.value = false
}

const getSubdomainMatchModeByStoredValue = (storedEnabled: boolean | undefined): SubdomainMatchMode => {
  if (storedEnabled === true) return ADDRESS_CREATION_SUBDOMAIN_MATCH_MODE.FORCE_ENABLE
  if (storedEnabled === false) return ADDRESS_CREATION_SUBDOMAIN_MATCH_MODE.FORCE_DISABLE
  return ADDRESS_CREATION_SUBDOMAIN_MATCH_MODE.FOLLOW_ENV
}

const getSubdomainMatchPayloadValue = (mode: SubdomainMatchMode): boolean | null => {
  if (mode === ADDRESS_CREATION_SUBDOMAIN_MATCH_MODE.FORCE_ENABLE) return true
  if (mode === ADDRESS_CREATION_SUBDOMAIN_MATCH_MODE.FORCE_DISABLE) return false
  return null
}

const getSendMailLimitPayload = () => ({
  dailyEnabled: sendMailDailyLimitEnabled.value,
  monthlyEnabled: sendMailMonthlyLimitEnabled.value,
  dailyLimit: sendMailDailyLimitEnabled.value ? sendMailDailyLimit.value : null,
  monthlyLimit: sendMailMonthlyLimitEnabled.value ? sendMailMonthlyLimit.value : null,
})

const isValidSendMailLimit = (value: number | null): value is number =>
  typeof value === 'number' && Number.isInteger(value) && value >= -1

const validateSendMailLimit = () => {
  if (sendMailDailyLimitEnabled.value && !isValidSendMailLimit(sendMailDailyLimit.value)) {
    message.error(t('send_mail_daily_limit_invalid'))
    return false
  }
  if (sendMailMonthlyLimitEnabled.value && !isValidSendMailLimit(sendMailMonthlyLimit.value)) {
    message.error(t('send_mail_monthly_limit_invalid'))
    return false
  }
  return true
}

const fetchData = async ({ suppressErrorMessage = false } = {}) => {
  try {
    const res = await api.fetch<AccountSettingsResponse>('/admin/account_settings')
    addressBlockList.value = res.blockList || []
    sendAddressBlockList.value = res.sendBlockList || []
    verifiedAddressList.value = res.verifiedAddressList || []
    fromBlockList.value = res.fromBlockList || []
    noLimitSendAddressList.value = res.noLimitSendAddressList || []
    emailRuleSettings.value = {
      blockReceiveUnknowAddressEmail: res.emailRuleSettings?.blockReceiveUnknowAddressEmail || false,
      emailForwardingList: res.emailRuleSettings?.emailForwardingList || [],
    }
    addressCreationSubdomainMatchStatus.value = {
      envConfigured: !!res.addressCreationSubdomainMatchStatus?.envConfigured,
      envEnabled: !!res.addressCreationSubdomainMatchStatus?.envEnabled,
      storedEnabled: typeof res.addressCreationSubdomainMatchStatus?.storedEnabled === 'boolean'
        ? res.addressCreationSubdomainMatchStatus.storedEnabled
        : undefined,
      effectiveEnabled: !!res.addressCreationSubdomainMatchStatus?.effectiveEnabled,
    }
    addressCreationSubdomainMatchMode.value = getSubdomainMatchModeByStoredValue(
      addressCreationSubdomainMatchStatus.value.storedEnabled,
    )
    const sendMailLimitConfig = res.sendMailLimitConfig
    sendMailDailyLimitEnabled.value = !!sendMailLimitConfig?.dailyEnabled
    sendMailMonthlyLimitEnabled.value = !!sendMailLimitConfig?.monthlyEnabled
    sendMailDailyLimit.value = sendMailDailyLimitEnabled.value
      ? (sendMailLimitConfig?.dailyLimit ?? DEFAULT_SEND_MAIL_DAILY_LIMIT)
      : DEFAULT_SEND_MAIL_DAILY_LIMIT
    sendMailMonthlyLimit.value = sendMailMonthlyLimitEnabled.value
      ? (sendMailLimitConfig?.monthlyLimit ?? DEFAULT_SEND_MAIL_MONTHLY_LIMIT)
      : DEFAULT_SEND_MAIL_MONTHLY_LIMIT
  } catch (error) {
    if (!suppressErrorMessage) {
      message.error(getErrorMessage(error))
    }
    throw error
  } finally {
    initialLoading.value = false
  }
}

const save = async () => {
  if (saving.value || !validateSendMailLimit()) return
  saving.value = true
  try {
    const payload = {
      blockList: addressBlockList.value || [],
      sendBlockList: sendAddressBlockList.value || [],
      verifiedAddressList: verifiedAddressList.value || [],
      fromBlockList: fromBlockList.value || [],
      noLimitSendAddressList: noLimitSendAddressList.value || [],
      emailRuleSettings: emailRuleSettings.value,
      addressCreationSettings: {
        enableSubdomainMatch: getSubdomainMatchPayloadValue(addressCreationSubdomainMatchMode.value),
      },
      sendMailLimitConfig: getSendMailLimitPayload(),
    }
    await api.fetch('/admin/account_settings', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
    message.success(t('successTip'))
  } catch (error) {
    message.error(getErrorMessage(error))
    saving.value = false
    return
  }

  try {
    await fetchData({ suppressErrorMessage: true })
  } catch (error) {
    console.warn('Failed to refresh account settings after save', error)
    message.warning(getErrorMessage(error))
  } finally {
    saving.value = false
  }
}

onMounted(async () => {
  try {
    await fetchData()
  } catch {
    // Error toast already shown in fetchData
  }
})
</script>

<template>
  <div>
    <UiSettingsCard
      :title="adminT('mailbox_settings')"
      :description="t('tip')"
      :save-label="t('save')"
      :saving="saving"
      :loading="initialLoading"
      @save="save"
    >
      <!-- Block & Allow Lists (2-column grid on desktop) -->
      <div class="tw:rounded-xl tw:border tw:border-border tw:bg-background tw:p-4">
        <div class="tw:grid tw:grid-cols-1 tw:gap-4 tw:md:grid-cols-2">
          <div class="tw:space-y-1.5">
            <label class="tw:block tw:text-xs tw:font-medium tw:text-muted-foreground">{{ t('address_block_list') }}</label>
            <UiStringList v-model="addressBlockList" :placeholder="t('address_block_list_placeholder')" />
          </div>

          <div class="tw:space-y-1.5">
            <label class="tw:block tw:text-xs tw:font-medium tw:text-muted-foreground">{{ t('send_address_block_list') }}</label>
            <UiStringList v-model="sendAddressBlockList" :placeholder="t('address_block_list_placeholder')" />
          </div>

          <div class="tw:space-y-1.5">
            <label class="tw:block tw:text-xs tw:font-medium tw:text-muted-foreground">{{ t('noLimitSendAddressList') }}</label>
            <UiStringList v-model="noLimitSendAddressList" :placeholder="t('noLimitSendAddressList')" />
          </div>

          <div class="tw:space-y-1.5">
            <label class="tw:block tw:text-xs tw:font-medium tw:text-muted-foreground">{{ t('verified_address_list') }}</label>
            <UiStringList v-model="verifiedAddressList" :placeholder="t('verified_address_list')" />
          </div>

          <div class="tw:space-y-1.5 tw:md:col-span-2">
            <label class="tw:block tw:text-xs tw:font-medium tw:text-muted-foreground">{{ t('fromBlockList') }}</label>
            <UiStringList v-model="fromBlockList" :placeholder="t('fromBlockList')" />
          </div>
        </div>
        <p class="tw:mt-3 tw:mb-0 tw:text-xs tw:text-muted-foreground">{{ t('manualInputPrompt') }}</p>
      </div>

      <!-- Send Mail Limits (2-column cards) -->
      <div class="tw:space-y-3 tw:rounded-xl tw:border tw:border-border tw:bg-background tw:p-4">
        <div class="tw:text-xs tw:font-semibold tw:text-foreground">{{ t('send_mail_limit') }}</div>
        <div class="tw:grid tw:grid-cols-1 tw:gap-3 tw:sm:grid-cols-2">
          <div class="tw:space-y-2.5 tw:rounded-lg tw:border tw:border-border/80 tw:bg-muted/20 tw:p-3">
            <div class="tw:flex tw:items-center tw:justify-between tw:gap-2">
              <span class="tw:text-sm tw:font-medium tw:text-foreground">{{ t('send_mail_daily_limit') }}</span>
              <UiSwitch v-model="sendMailDailyLimitEnabled" :aria-label="t('send_mail_daily_limit')" />
            </div>
            <UiNumberInput
              v-model="sendMailDailyLimit"
              :disabled="!sendMailDailyLimitEnabled"
              :min="-1"
              size="sm"
            />
          </div>

          <div class="tw:space-y-2.5 tw:rounded-lg tw:border tw:border-border/80 tw:bg-muted/20 tw:p-3">
            <div class="tw:flex tw:items-center tw:justify-between tw:gap-2">
              <span class="tw:text-sm tw:font-medium tw:text-foreground">{{ t('send_mail_monthly_limit') }}</span>
              <UiSwitch v-model="sendMailMonthlyLimitEnabled" :aria-label="t('send_mail_monthly_limit')" />
            </div>
            <UiNumberInput
              v-model="sendMailMonthlyLimit"
              :disabled="!sendMailMonthlyLimitEnabled"
              :min="-1"
              size="sm"
            />
          </div>
        </div>
        <p class="tw:m-0 tw:text-xs tw:text-muted-foreground">{{ t('send_mail_limit_tip') }}</p>
      </div>

      <!-- Receive & Forwarding Rules -->
      <div class="tw:divide-y tw:divide-border/70 tw:overflow-hidden tw:rounded-xl tw:border tw:border-border tw:bg-background">
        <div class="tw:flex tw:items-center tw:justify-between tw:gap-4 tw:px-4 tw:py-3.5">
          <span class="tw:text-sm tw:font-medium tw:text-foreground">{{ t('block_receive_unknow_address_email') }}</span>
          <UiSwitch v-model="emailRuleSettings.blockReceiveUnknowAddressEmail" :aria-label="t('block_receive_unknow_address_email')" />
        </div>

        <div class="tw:flex tw:flex-wrap tw:items-center tw:justify-between tw:gap-3 tw:px-4 tw:py-3.5">
          <div class="tw:flex tw:items-center tw:gap-2">
            <span class="tw:text-sm tw:font-medium tw:text-foreground">{{ t('email_forwarding_config') }}</span>
            <UiBadge v-if="emailRuleSettings.emailForwardingList.length > 0" variant="brand">
              {{ emailRuleSettings.emailForwardingList.length }}
            </UiBadge>
          </div>
          <UiButton variant="outline" size="sm" @click="openEmailForwardingModal">
            <SlidersHorizontal class="tw:h-3.5 tw:w-3.5 tw:shrink-0" />
            <span>{{ t('config') }}</span>
          </UiButton>
        </div>
      </div>

      <!-- Subdomain Match Mode -->
      <div class="tw:space-y-3 tw:rounded-xl tw:border tw:border-border tw:bg-background tw:p-4">
        <div class="tw:text-xs tw:font-semibold tw:text-foreground">{{ t('create_address_subdomain_match') }}</div>
        <div role="radiogroup" class="tw:inline-flex tw:flex-wrap tw:items-center tw:rounded-lg tw:border tw:border-border tw:bg-muted/40 tw:p-0.5">
          <UiRadio
            v-for="item in subdomainMatchModeOptions"
            :key="item.value"
            v-model="addressCreationSubdomainMatchMode"
            name="subdomain-match-mode"
            :value="item.value"
            variant="segmented"
          >
            {{ item.label }}
          </UiRadio>
        </div>
        <div class="tw:space-y-1 tw:text-xs tw:text-muted-foreground">
          <p class="tw:m-0">{{ t('create_address_subdomain_match_tip') }}</p>
          <p class="tw:m-0">{{ t('create_address_subdomain_match_note') }}</p>
          <p class="tw:m-0">{{ t('create_address_subdomain_match_follow_env_note') }}</p>
        </div>
        <UiAlert v-if="subdomainMatchEnvLocked" variant="warning">
          {{ t('create_address_subdomain_match_env_locked') }}
        </UiAlert>
      </div>
    </UiSettingsCard>

    <UiDialog
      :show="showEmailForwardingModal"
      :title="t('email_forwarding_config')"
      class="tw:max-w-[1160px]"
      @update:show="(val: boolean) => { showEmailForwardingModal = val }"
    >
      <div class="tw:space-y-3">
        <UiAlert variant="warning">
          <div>{{ t('forwarding_rule_warning') }}</div>
          <div>{{ t('source_patterns_tip') }}</div>
        </UiAlert>
        <div class="tw:flex tw:justify-end">
          <UiButton variant="outline" size="sm" @click="addNewEmailForwardingItem">
            <Plus class="tw:h-3.5 tw:w-3.5 tw:shrink-0" />
            <span>{{ t('add') }}</span>
          </UiButton>
        </div>
        <UiDataTable
          :columns="emailForwardingColumns"
          :data="emailForwardingList"
          :row-key="(row: EmailForwardingRule) => emailForwardingList.indexOf(row)"
          :min-width="980"
        />
        <div class="tw:flex tw:justify-end tw:pt-2">
          <UiButton variant="brand" size="sm" @click="saveEmailForwardingConfig">
            {{ t('save') }}
          </UiButton>
        </div>
      </div>
    </UiDialog>

    <UiDialog
      :show="pendingDeleteRuleIndex !== null"
      :title="t('delete_rule')"
      class="tw:max-w-[420px]"
      @update:show="(val: boolean) => { if (!val) pendingDeleteRuleIndex = null }"
    >
      <div class="tw:space-y-4">
        <p class="tw:m-0 tw:text-sm tw:text-muted-foreground">{{ t('delete_rule_confirm') }}</p>
        <div class="tw:flex tw:justify-end tw:gap-2">
          <UiButton variant="outline" size="sm" @click="pendingDeleteRuleIndex = null">
            {{ uiLabel('cancel', 'Cancel') }}
          </UiButton>
          <UiButton variant="destructive" size="sm" @click="confirmDeleteRule">
            {{ t('delete_rule') }}
          </UiButton>
        </div>
      </div>
    </UiDialog>
  </div>
</template>
