export const DEFAULT_ADDRESS_REGEX = /[^a-z0-9]/g
export const DEFAULT_RANDOM_NAME_LENGTH = 1
export const MAX_ADMIN_NAME_LENGTH = 30

const LETTERS = 'abcdefghijklmnopqrstuvwxyz'
const MAX_GENERATION_ATTEMPTS = 128

export const isValidAdminAddressName = (name, addressRegex) =>
    name.length > 0 && name.length <= MAX_ADMIN_NAME_LENGTH && name.replace(addressRegex, '') === name

const letterIndex = (value, size) => Math.floor(value / 2 ** 32 * size)

export function generateRandomAddressName(length, addressRegex, prefix = '', usedNames) {
    if (!Number.isInteger(length) || length < 1 || prefix.length + length > MAX_ADMIN_NAME_LENGTH) return ''

    const isAvailable = name => !usedNames?.has(name) && isValidAdminAddressName(prefix + name, addressRegex)
    if (length === 1) {
        const available = Array.from(LETTERS).filter(isAvailable)
        if (!available.length) return ''
        const [value] = crypto.getRandomValues(new Uint32Array(1))
        return available[letterIndex(value, available.length)]
    }

    // Prefer letters that survive the filter together, while still sampling the full
    // alphabet for rules that behave differently depending on the whole name.
    const preferred = LETTERS.replace(addressRegex, '') || LETTERS
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
        const alphabet = attempt % 2 === 0 ? preferred : LETTERS
        const values = crypto.getRandomValues(new Uint32Array(length))
        const name = Array.from(values, value => alphabet[letterIndex(value, alphabet.length)]).join('')
        if (isAvailable(name)) return name
    }
    return ''
}
