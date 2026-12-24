import { createGlobalState, useSessionStorage } from '@vueuse/core'
import { useGlobalState } from '../store'
import { decodeAddressToken } from './local-address-cache'

export const mailboxScope = (id, address) => Number.isSafeInteger(Number(id)) && Number(id) > 0 && address
    ? `mailbox:${Number(id)}:${address}` : null

export function currentMailboxScope() {
    const { jwt, settings } = useGlobalState()
    const mailbox = decodeAddressToken(jwt.value)
    return mailbox && mailbox.address === settings.value.address
        ? mailboxScope(mailbox.address_id, mailbox.address) : null
}

// Keep the active draft in the original sendMailModel, including on upgrade.
// Only park it when the composer, a reply or a forward changes mailboxes.
const useDraftCache = createGlobalState(() => useSessionStorage('sendMailDraftCache', {
    current: '', inactive: {},
}))

export function activateDraft(next = currentMailboxScope()) {
    const { sendMailModel } = useGlobalState()
    const cache = useDraftCache()
    const { current, inactive } = cache.value
    if (next && next !== current) {
        if (current) {
            inactive[current] = sendMailModel.value
            sendMailModel.value = inactive[next] ?? {
                fromName: '', toName: '', toMail: '', subject: '', contentType: 'text', content: '',
            }
            delete inactive[next]
        }
        cache.value.current = next
    }
    return sendMailModel.value
}
