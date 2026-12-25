import { computed, onBeforeUnmount, ref, shallowRef, watch, type Ref } from 'vue'
import DOMPurify from 'dompurify'
import { useScopedI18n } from '@/i18n/app'
import { api } from '../../api'
import { useGlobalState } from '../../store'
import { blockRemoteContent } from '../../utils/remote-content-policy'
import type { MailItem, ParsedMailAttachment } from '../../utils/email-parser'
import { processWithCustomModel, type MailProcessingBody } from './customMailModel'
import { useCustomMailModel } from './useCustomMailModel'

export interface MailTranslationState {
  mailId: string | number
  subject?: string
  text?: string
  html?: string
  language: string
}

export interface MailSummaryState {
  text?: string
  language: string
}

interface ActiveProcessingRequest {
  action: 'summarize' | 'translate'
  controller: AbortController | null
}

const BLOCK_TAGS = [
  'p', 'div', 'br', 'li', 'tr', 'td', 'th', 'blockquote', 'pre',
  'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
]

function getMailText(mail: MailItem, translate: boolean): string {
  const text = mail.text?.trim() || ''
  if ((!translate && text) || !mail.message || mail.message === mail.raw || mail.message === mail.text) {
    return text
  }

  const content = DOMPurify.sanitize(mail.message, {
    RETURN_DOM_FRAGMENT: true,
    ALLOWED_TAGS: ['a', 'table', 'thead', 'tbody', 'tfoot', 'ul', 'ol', ...BLOCK_TAGS],
    ALLOWED_ATTR: ['href'],
  })
  if (!content) return text
  if (translate) {
    for (const link of content.querySelectorAll('a[href]')) {
      const href = (link.getAttribute('href') || '').trim()
      if (/^https?:\/\//i.test(href) && !(link.textContent || '').includes(href)) {
        link.after(` (${href})`)
      }
    }
  }
  for (const block of content.querySelectorAll(BLOCK_TAGS.join(','))) {
    block.after('\n')
  }
  return (content.textContent || '').trim() || text
}

function getTranslationHtml(mail: MailItem): string {
  if (!mail.message || mail.message === mail.raw || mail.message === mail.text) return ''
  const template = document.createElement('template')
  template.innerHTML = blockRemoteContent(mail.message, { allowRemoteImages: true }).html
  // The mail parser can synthesize HTML with only line breaks for plain-text mail.
  return template.content.querySelector('*:not(br)') ? template.innerHTML : ''
}

function getRequestBody(
  mail: MailItem,
  translate: boolean,
  showTextMail: boolean,
  targetLanguage: string | undefined,
  readFromServer: boolean,
): MailProcessingBody {
  if (readFromServer) {
    return translate ? { format: showTextMail ? 'text' : 'html', targetLanguage } : {}
  }
  const html = translate && !showTextMail ? getTranslationHtml(mail) : ''
  const content = html
    ? { html }
    : {
        text: translate && showTextMail ? (mail.text?.trim() ?? '') : getMailText(mail, translate),
      }
  return { subject: mail.subject || '', ...content, targetLanguage }
}

function restoreInlineImages(
  html: string | undefined,
  attachments: ParsedMailAttachment[] | undefined,
): string | undefined {
  if (!html || !attachments?.length) return html
  const template = document.createElement('template')
  template.innerHTML = html
  for (const [selector, attribute] of [
    ['img[src^="cid:" i]', 'src'],
    ['[background^="cid:" i]', 'background'],
  ] as const) {
    for (const element of template.content.querySelectorAll(selector)) {
      const id = (element.getAttribute(attribute) || '').slice(4)
      const attachment = attachments.find(item => item.id === id)
      if (attachment) element.setAttribute(attribute, attachment.url)
    }
  }
  return template.innerHTML
}

export function useMailProcessing(
  currentMail: () => MailItem | null | undefined,
  translation: Ref<MailTranslationState | null>,
  showTextMail: Ref<boolean>,
) {
  const { t, locale } = useScopedI18n('components.MailProcessing')
  const { jwt, mailTranslationLanguage, settings } = useGlobalState()
  const { available: customAvailable, profile, apiKey } = useCustomMailModel()
  const request = shallowRef<ActiveProcessingRequest | null>(null)
  const pending = computed(() => request.value?.action)
  const summary = ref<MailSummaryState | null>(null)
  const error = ref('')

  onBeforeUnmount(() => {
    request.value?.controller?.abort()
    request.value = null
  })

  watch(
    [() => currentMail()?.id, customAvailable],
    () => {
      request.value?.controller?.abort()
      request.value = null
      translation.value = null
      summary.value = null
      error.value = ''
    },
    { flush: 'sync' },
  )

  watch(
    showTextMail,
    () => {
      translation.value = null
      if (request.value?.action === 'translate') {
        request.value.controller?.abort()
        request.value = null
      }
    },
    { flush: 'sync' },
  )

  const processMail = async (action: 'summarize' | 'translate'): Promise<void> => {
    const mail = currentMail()
    const showOriginal = action === 'translate' && translation.value
    if (!mail?.id || (request.value && !showOriginal)) return
    error.value = ''
    if (showOriginal) {
      translation.value = null
      return
    }
    const useCustom =
      customAvailable.value && (!settings.value.enableMailProcessing || Boolean(profile.value))
    const customProfile = useCustom ? profile.value : null
    const customApiKey = useCustom ? apiKey.value : ''
    if (useCustom && (!customProfile || !customApiKey)) {
      error.value = t('customSetupRequired')
      return
    }
    if (action === 'summarize') summary.value = null
    const translate = action === 'translate'
    const targetLanguage = translate ? mailTranslationLanguage.value || undefined : undefined
    const language = targetLanguage || locale.value
    const current: ActiveProcessingRequest = {
      action,
      controller: useCustom ? new AbortController() : null,
    }
    request.value = current
    try {
      if (customProfile?.useProxy) {
        if (window.location.protocol !== 'https:') {
          error.value = t('customProxyUnavailable')
          return
        }
        const requestJwt = jwt.value
        const query = new URLSearchParams({ baseUrl: customProfile.baseUrl })
        const { allowed } = await api.fetch<{ allowed: boolean }>(`/api/mails/custom-model?${query}`, {
          showLoading: false,
        })
        if (
          request.value !== current
          || jwt.value !== requestJwt
          || profile.value !== customProfile
          || apiKey.value !== customApiKey
        ) {
          return
        }
        if (allowed !== true) {
          error.value = t('customProxyUnavailable')
          return
        }
      }
      const readFromServer = !useCustom && settings.value.enableMailProcessingReadFromServer
      const body = getRequestBody(mail, translate, showTextMail.value, targetLanguage, readFromServer)
      if (useCustom && !translate && !body.text && mail.subjectIsPlaceholder) body.subject = ''
      const { subject, text, html } = useCustom && customProfile && current.controller
        ? await processWithCustomModel(
            mail.id,
            { ...customProfile, apiKey: customApiKey },
            action,
            body,
            language,
            current.controller.signal,
            t,
          )
        : await api.fetch<{ subject?: string; text?: string; html?: string }>(
            `/api/mails/${mail.id}/${action}`,
            {
              method: 'POST',
              showLoading: false,
              body,
              timeout: 120_000,
            },
          )
      if (request.value !== current) return
      if (action === 'summarize') {
        summary.value = { text, language }
        return
      }
      const translatedHtml = readFromServer ? restoreInlineImages(html, mail.attachments) : html
      translation.value = { mailId: mail.id, subject, text, html: translatedHtml, language }
    } catch (e) {
      if (request.value === current) error.value = (e as Error).message || t('failed')
    } finally {
      if (request.value === current) request.value = null
    }
  }

  return { t, pending, summary, error, processMail }
}
