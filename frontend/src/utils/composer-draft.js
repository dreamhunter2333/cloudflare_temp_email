import { ref, watch } from 'vue'
import { useGlobalState } from '../store'
import { decodeAddressToken } from './local-address-cache'

export const mailboxScope = (id, address) => Number.isSafeInteger(Number(id)) && Number(id) > 0 && address
    ? `mailbox:${Number(id)}` : null

export function currentMailboxScope() {
    const { jwt, settings } = useGlobalState()
    const mailbox = decodeAddressToken(jwt.value)
    return mailbox && mailbox.address === settings.value.address
        ? mailboxScope(mailbox.address_id, mailbox.address) : null
}

const cacheKey = 'sendMailDraftCache'
const blankDraft = () => ({ fromName: '', toName: '', toMail: '', subject: '', contentType: 'text', content: '' })

// Keep sendMailModel as the active draft, including on upgrade. Park the
// previous mailbox only if both writes succeed, before changing the editor.
export function activateDraft(scope) {
    if (!scope) return null
    const { sendMailModel } = useGlobalState()
    try {
        const previous = sessionStorage.getItem(cacheKey)
        const cache = JSON.parse(previous) ?? { inactive: {} }
        const { current, inactive } = cache
        if (current === scope) return sendMailModel.value
        const next = current ? inactive[scope] ?? blankDraft() : sendMailModel.value
        if (current) inactive[current] = sendMailModel.value
        else if (next.subject || next.content) cache.unconfirmed = scope
        delete inactive[scope]
        cache.current = scope
        sessionStorage.setItem(cacheKey, JSON.stringify(cache))
        try {
            sessionStorage.setItem('sendMailModel', JSON.stringify(next))
        } catch {
            if (previous === null) sessionStorage.removeItem(cacheKey)
            else sessionStorage.setItem(cacheKey, previous)
            return null
        }
        sendMailModel.value = next
        return sendMailModel.value
    } catch {
        return null
    }
}

// Older drafts have no mailbox ID. Keep them editable, but require consent
// before saving their contents in the selected mailbox's template library.
export function hasDraftOwner(scope, confirm = false) {
    if (scope === 'admin') return true
    try {
        const cache = JSON.parse(sessionStorage.getItem(cacheKey))
        if (cache?.unconfirmed !== scope) return true
        if (!confirm) return false
        delete cache.unconfirmed
        sessionStorage.setItem(cacheKey, JSON.stringify(cache))
        return true
    } catch {
        return false
    }
}

export function useComposerDraft(scope) {
    const { sendMailModel } = useGlobalState()
    const draftReady = ref(false)
    watch(scope, value => { draftReady.value = Boolean(activateDraft(value)) }, { immediate: true })
    return { sendMailModel, draftReady }
}

// A send may complete after switching mailboxes or editing the draft again.
export function clearSentDraft(scope, submitted) {
    const { sendMailModel } = useGlobalState()
    try {
        const cache = JSON.parse(sessionStorage.getItem(cacheKey))
        const active = cache?.current === scope
        const draft = active ? sendMailModel.value : cache?.inactive?.[scope]
        if (!draft || Object.keys(submitted).some(key => draft[key] !== submitted[key])) return false
        if (cache.unconfirmed === scope) delete cache.unconfirmed
        if (!active) delete cache.inactive[scope]
        sessionStorage.setItem(cacheKey, JSON.stringify(cache))
        if (active) sendMailModel.value = blankDraft()
        return active
    } catch {
        // The message was sent. Leave the editor untouched if ownership is unavailable.
        return false
    }
}
