// A readwrite transaction serializes the version check and mutation across tabs.
// A new revision on every save also detects a deletion followed by a recreation.
export function mailTemplates(scope, change) {
    const revision = change?.draft && crypto.getRandomValues(new Uint32Array(4)).join('-')
    return new Promise((resolve, reject) => {
        const request = indexedDB.open('sendMailTemplates', 1)
        request.onupgradeneeded = () => {
            const store = request.result.createObjectStore('templates', { keyPath: ['scope', 'name'] })
            store.createIndex('scope', 'scope')
        }
        request.onerror = () => reject(request.error)
        request.onsuccess = () => {
            const db = request.result
            const tx = db.transaction('templates', change ? 'readwrite' : 'readonly')
            db.close()
            const store = tx.objectStore('templates')
            let conflict = false
            let items
            tx.onabort = () => reject(tx.error)
            tx.oncomplete = () => resolve({ items, conflict })

            const list = () => {
                const all = store.index('scope').getAll(scope)
                all.onsuccess = () => {
                    items = all.result.filter(item => typeof item.name === 'string' && item.name.trim()
                        && typeof item.revision === 'string' && typeof item.subject === 'string'
                        && typeof item.content === 'string' && ['text', 'html', 'rich'].includes(item.contentType))
                }
            }
            if (!change) return list()

            const { name, revision: expected, draft } = change
            const key = [scope, name]
            const current = store.get(key)
            current.onsuccess = () => {
                if (expected ? current.result?.revision !== expected : current.result !== undefined) {
                    conflict = true
                    return list()
                }
                const write = draft ? store.put({ scope, name, ...draft, revision }) : store.delete(key)
                // Don't queue reads on an aborted transaction.
                if (write) write.onsuccess = list
            }
        }
    })
}
