// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest'
import { nextTick, ref } from 'vue'
import { activateDraft, clearSentDraft, useComposerDraft } from '../composer-draft'

vi.mock('../../store', () => {
    const sendMailModel = { value: { subject: '', content: '' } }
    return { useGlobalState: () => ({ sendMailModel }) }
})

describe('sending a mailbox draft', () => {
    it('clears the submitted draft after switching without clearing the new mailbox', async () => {
        const scope = ref('mailbox:1')
        const { sendMailModel } = useComposerDraft(scope)
        sendMailModel.value.subject = 'Sent'
        const submitted = { ...sendMailModel.value }
        const first = scope.value
        scope.value = 'mailbox:2'
        await nextTick()
        sendMailModel.value.subject = 'Still editing'

        expect(clearSentDraft(first, submitted)).toBe(false)
        expect(sendMailModel.value.subject).toBe('Still editing')
        expect(activateDraft(first).subject).toBe('')
    })

    it('leaves the editor intact when ownership is unavailable after sending', () => {
        const scope = 'mailbox:4'
        const draft = activateDraft(scope)
        draft.subject = 'Already sent'
        sessionStorage.setItem('sendMailDraftCache', '{')
        try {
            expect(clearSentDraft(scope, { ...draft })).toBe(false)
            expect(draft.subject).toBe('Already sent')
        } finally {
            sessionStorage.clear()
        }
    })

    it('preserves the active draft when the cache write fails after sending', () => {
        const scope = 'mailbox:5'
        const draft = activateDraft(scope)
        draft.subject = 'Already sent'
        const write = vi.spyOn(Storage.prototype, 'setItem').mockImplementationOnce(() => {
            throw new DOMException('Full', 'QuotaExceededError')
        })
        try {
            expect(clearSentDraft(scope, { ...draft })).toBe(false)
            expect(activateDraft(scope).subject).toBe('Already sent')
        } finally {
            write.mockRestore()
        }
    })

    it('keeps edits made while the request was pending', () => {
        const scope = 'mailbox:3'
        const draft = activateDraft(scope)
        draft.subject = 'Sent'
        const submitted = { ...draft }
        draft.subject = 'New draft'

        expect(clearSentDraft(scope, submitted)).toBe(false)
        expect(activateDraft(scope).subject).toBe('New draft')
        expect(clearSentDraft(scope, { ...draft })).toBe(true)
        expect(activateDraft(scope).subject).toBe('')
    })
})
