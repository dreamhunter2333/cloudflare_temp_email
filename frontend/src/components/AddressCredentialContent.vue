<script setup lang="ts">
import { computed } from 'vue'

import { useScopedI18n } from '@/i18n/app'
import { APP_CONFIG } from '@/config'

import { useGlobalState } from '../store'
import { decodeAddressToken } from '../utils/local-address-cache'

const props = defineProps({
  address: {
    type: String,
    default: '',
  },
  jwt: {
    type: String,
    default: '',
  },
  addressPassword: {
    type: String,
    default: '',
  },
})

const { openSettings, auth } = useGlobalState()
const { locale, t } = useScopedI18n('components.AddressCredentialModal')
const message = useMessage()

const tokenPayload = computed(() => decodeAddressToken(props.jwt))
const showToken = computed(() => !openSettings.value.addressPasswordLoginOnly
  || tokenPayload.value?.type === 'address_password_login')
const expiresAt = computed(() => {
  const exp = tokenPayload.value?.exp
  if (typeof exp !== 'number') return null
  const date = new Date(exp * 1000)
  return Number.isNaN(date.getTime()) ? null : date
})

const configuredApiBaseUrl = APP_CONFIG.API_BASE || ''
const frontendBaseUrl = computed(() => window.location.origin)
const apiBaseUrl = computed(() => (configuredApiBaseUrl || frontendBaseUrl.value).replace(/\/$/, ''))
const docLocale = computed(() => locale.value === 'zh' ? 'zh' : 'en')
const agentDocUrl = computed(() => `https://temp-mail-docs.awsl.uk/${docLocale.value}/guide/feature/agent-email.html`)
const smtpImapDocUrl = computed(() => `https://temp-mail-docs.awsl.uk/${docLocale.value}/guide/feature/config-smtp-proxy.html`)
const agentSkillUrl = 'https://github.com/dreamhunter2333/cloudflare_temp_email/blob/main/skills/cf-temp-mail-agent-mail/SKILL.md'
const autoLoginUrl = computed(() => `${frontendBaseUrl.value}/?jwt=${encodeURIComponent(props.jwt)}`)
const showAgent = computed(() => !!openSettings.value.enableAgentEmailInfo)
const smtpImapConfig = computed(() => openSettings.value.smtpImapProxyConfig || {})
const smtpConfig = computed(() => smtpImapConfig.value.smtp || {})
const imapConfig = computed(() => smtpImapConfig.value.imap || {})
const showSmtpImap = computed(() => !!smtpConfig.value.host || !!imapConfig.value.host)
const securityLabel = computed(() =>
  smtpConfig.value.starttls || imapConfig.value.starttls ? t('starttls') : t('plainOrProxyTls')
)
const agentConfigJson = computed(() => JSON.stringify({
  base: apiBaseUrl.value,
  jwt: props.jwt,
  site_password: auth.value || '',
}, null, 2))
const agentText = computed(() => [
  `${t('currentAddress')}: ${props.address || '-'}`,
  `${t('apiBase')}: ${apiBaseUrl.value}`,
  `${t('agentSkill')}: ${agentSkillUrl}`,
  `${t('agentConfig')}:`,
  agentConfigJson.value,
].join('\n'))
const smtpImapText = computed(() => [
  `${t('smtpHost')}: ${smtpConfig.value.host || '-'}`,
  `${t('smtpPort')}: ${smtpConfig.value.port || 8025}`,
  `${t('imapHost')}: ${imapConfig.value.host || '-'}`,
  `${t('imapPort')}: ${imapConfig.value.port || 11143}`,
  `${t('security')}: ${securityLabel.value}`,
  `${t('username')}: ${props.address || '-'}`,
  `${t('password')}: ${props.jwt}`,
].join('\n'))

const copyText = async (text: string) => {
  if (!text) return
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
      message.success(t('copySuccess'))
      return
    }

    const textarea = document.createElement('textarea')
    try {
      textarea.value = text
      textarea.setAttribute('readonly', '')
      textarea.style.position = 'fixed'
      textarea.style.opacity = '0'
      document.body.appendChild(textarea)
      textarea.select()
      if (document.execCommand('copy')) {
        message.success(t('copySuccess'))
        return
      }
      message.error(t('copyFailed'))
    } finally {
      textarea.parentNode?.removeChild(textarea)
    }
  } catch (error) {
    console.error(error)
    message.error(t('copyFailed'))
  }
}
</script>

<template>
  <div class="credential-content">
    <n-alert type="info" :show-icon="false" :bordered="false">
      {{ t(showToken ? 'tip' : 'passwordOnlyTip') }}
    </n-alert>
    <section class="credential-panel">
      <h3 class="credential-title">{{ t(showToken && expiresAt ? 'sessionToken' : 'addressCredential') }}</h3>
      <div class="credential-section">
        <div v-if="address" class="credential-field">
          <span class="credential-label">{{ t('currentAddress') }}</span>
          <div class="credential-copy-row">
            <code data-testid="address-credential-address" class="credential-code">{{ address }}</code>
            <n-button size="tiny" tertiary type="primary" @click="copyText(address)">
              {{ t('copySection') }}
            </n-button>
          </div>
        </div>
        <div v-if="showToken" class="credential-field">
          <span class="credential-label">{{ t(expiresAt ? 'sessionToken' : 'addressCredentialLabel') }}</span>
          <div class="credential-copy-row">
            <code data-testid="address-credential-jwt" class="credential-code">{{ jwt }}</code>
            <n-button size="tiny" tertiary type="primary" @click="copyText(jwt)">
              {{ t('copySection') }}
            </n-button>
          </div>
        </div>
        <div v-if="showToken && expiresAt" class="credential-field">
          <span class="credential-label">{{ t('expiresAt') }}</span>
          <time data-testid="address-token-expires-at" class="credential-code" :datetime="expiresAt.toISOString()">
            {{ expiresAt.toLocaleString(locale) }}
          </time>
          <p class="credential-tip">{{ t('sessionTokenTip') }}</p>
        </div>
        <div v-if="addressPassword" class="credential-field">
          <span class="credential-label">{{ t('addressPassword') }}</span>
          <code data-testid="address-credential-password" class="credential-code">{{ addressPassword }}</code>
        </div>
      </div>
    </section>

    <n-collapse v-if="showToken" accordion class="credential-collapse">
      <n-collapse-item v-if="showAgent" name="agent" :title="t('agentAccess')">
        <template #header-extra>
          <n-button size="tiny" tertiary type="primary" @click.stop="copyText(agentText)">
            {{ t('copySection') }}
          </n-button>
        </template>
        <div class="credential-section">
          <p class="credential-tip">{{ t('agentAccessTip') }}</p>
          <div class="credential-field">
            <span class="credential-label">{{ t('apiBase') }}</span>
            <code class="credential-code">{{ apiBaseUrl }}</code>
          </div>
          <div class="credential-field">
            <span class="credential-label">{{ t('agentSkill') }}</span>
            <code class="credential-code">
              <a :href="agentSkillUrl" target="_blank" rel="noopener noreferrer">{{ agentSkillUrl }}</a>
            </code>
          </div>
          <div class="credential-field">
            <span class="credential-label">{{ t('agentConfig') }}</span>
            <pre class="credential-code credential-code-block" dir="ltr">{{ agentConfigJson }}</pre>
          </div>
          <div class="credential-actions">
            <n-button tag="a" :href="agentDocUrl" target="_blank" rel="noopener noreferrer" text type="primary">
              {{ t('docs') }}
            </n-button>
          </div>
        </div>
      </n-collapse-item>

      <n-collapse-item v-if="showSmtpImap" name="smtp-imap" :title="t('smtpImapAccess')">
        <template #header-extra>
          <n-button size="tiny" tertiary type="primary" @click.stop="copyText(smtpImapText)">
            {{ t('copySection') }}
          </n-button>
        </template>
        <div class="credential-section">
          <p class="credential-tip">{{ t('smtpImapTip') }}</p>
          <div class="credential-grid">
            <div class="credential-field">
              <span class="credential-label">{{ t('smtpHost') }}</span>
              <code class="credential-code">{{ smtpConfig.host || '-' }}</code>
            </div>
            <div class="credential-field">
              <span class="credential-label">{{ t('smtpPort') }}</span>
              <code class="credential-code">{{ smtpConfig.port || 8025 }}</code>
            </div>
            <div class="credential-field">
              <span class="credential-label">{{ t('imapHost') }}</span>
              <code class="credential-code">{{ imapConfig.host || '-' }}</code>
            </div>
            <div class="credential-field">
              <span class="credential-label">{{ t('imapPort') }}</span>
              <code class="credential-code">{{ imapConfig.port || 11143 }}</code>
            </div>
          </div>
          <div class="credential-field">
            <span class="credential-label">{{ t('security') }}</span>
            <code class="credential-code">{{ securityLabel }}</code>
          </div>
          <div class="credential-field">
            <span class="credential-label">{{ t('username') }}</span>
            <code class="credential-code">{{ address }}</code>
          </div>
          <div class="credential-field">
            <span class="credential-label">{{ t('password') }}</span>
            <code class="credential-code">{{ jwt }}</code>
          </div>
          <div class="credential-actions">
            <n-button tag="a" :href="smtpImapDocUrl" target="_blank" rel="noopener noreferrer" text type="primary">
              {{ t('docs') }}
            </n-button>
          </div>
        </div>
      </n-collapse-item>

      <n-collapse-item name="share-link" :title="t('autoLoginLink')">
        <template #header-extra>
          <n-button size="tiny" tertiary type="primary" @click.stop="copyText(autoLoginUrl)">
            {{ t('copySection') }}
          </n-button>
        </template>
        <div class="credential-section">
          <div class="credential-field">
            <code class="credential-code">{{ autoLoginUrl }}</code>
          </div>
          <div class="credential-field">
            <span class="credential-label">{{ t('autoLoginQrCode') }}</span>
            <n-qr-code class="credential-qr-code" :value="autoLoginUrl" :size="160" />
            <p class="credential-tip">{{ t('autoLoginQrCodeTip') }}</p>
          </div>
        </div>
      </n-collapse-item>
    </n-collapse>
  </div>
</template>

<style scoped>
.credential-collapse {
  margin-top: 14px;
}

.credential-panel {
  display: grid;
  gap: 12px;
  margin-top: 14px;
}

.credential-title {
  margin: 0;
  font-size: 15px;
  font-weight: 600;
  line-height: 1.4;
}

.credential-section {
  display: grid;
  gap: 12px;
  text-align: start;
}

.credential-tip {
  margin: 0;
  color: var(--n-text-color-2);
  line-height: 1.6;
}

.credential-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}

.credential-field {
  display: grid;
  gap: 6px;
  min-width: 0;
}

.credential-label {
  color: var(--n-text-color-2);
  font-size: 12px;
  font-weight: 600;
}

.credential-code {
  display: block;
  min-width: 0;
  overflow-wrap: anywhere;
  border-radius: 6px;
  padding: 6px 8px;
  background: var(--n-color-embedded);
  font-size: 12px;
  line-height: 1.5;
}

.credential-copy-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: start;
  gap: 8px;
}

.credential-code-block {
  margin: 0;
  white-space: pre-wrap;
}

.credential-qr-code {
  justify-self: start;
}

.credential-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  justify-content: flex-end;
}

@media (max-width: 640px) {
  .credential-grid {
    grid-template-columns: 1fr;
  }

  .credential-copy-row {
    grid-template-columns: 1fr;
  }
}
</style>
