<script setup>
import { computed, onBeforeUnmount, ref } from 'vue'
import { DeleteOutlineOutlined, DescriptionOutlined } from '@vicons/material'
import { api } from '../api'
import { mailboxScope } from '../store'
import { useScopedI18n } from '@/i18n/app'
import { mailTemplates } from '../utils/mail-templates'

const props = defineProps({
    scope: { type: String, required: true },
    accessPath: { type: String, required: true },
    disabled: Boolean,
    deleteOnly: Boolean,
})
const draft = defineModel({ type: Object })
const emit = defineEmits(['applied'])
const { t } = useScopedI18n('components.MailTemplates')
const { t: formatLabel } = useScopedI18n('views.index.SendMail')
const message = useMessage()
const show = ref(false)
const name = ref('')
const overwrite = ref(null)
const busy = ref(false)
const templates = ref([])
const hasDraft = computed(() => Boolean(draft.value?.subject?.trim() || draft.value?.content?.trim()))

let disposed = false
onBeforeUnmount(() => { disposed = true })

// Bindings and admin credentials can be revoked while a composer stays open.
// Validate access without sending any draft or template data to the Worker.
const checkAccess = async () => {
    const scope = props.scope
    try {
        const path = scope === 'admin' ? props.accessPath : `${props.accessPath}?access_only=true`
        const result = await api.fetch(path, { showLoading: false })
        if (disposed || scope !== props.scope) return false
        if (scope === 'admin') return true
        // Older Workers return full settings without an ID on these authenticated routes.
        if (result?.address && (result.address_id == null
            ? scope.endsWith(`:${result.address}`)
            : scope === mailboxScope(result.address_id, result.address))) return true
        message.error(t('changed'))
    } catch (error) {
        if (!disposed) message.error(error.message)
    }
    show.value = false
    templates.value = []
    return false
}

const open = async () => {
    busy.value = true
    try {
        if (!await checkAccess()) return
        templates.value = (await mailTemplates(props.scope)).items
        name.value = ''
        overwrite.value = null
        show.value = true
    } catch {
        message.error(t('storageError'))
    } finally {
        busy.value = false
    }
}

const update = async (action, target) => {
    if (busy.value || !target) return
    const save = action === 'save'
    const { subject, content, contentType } = draft.value ?? {}
    busy.value = true
    try {
        if (!await checkAccess()) return
        const { items, conflict } = await mailTemplates(props.scope, {
            name: target.name,
            revision: target.revision,
            draft: save ? { subject, content, contentType } : null,
        })
        templates.value = items
        if (conflict) {
            // An unconfirmed save is a create. Ask about the version actually in storage.
            const existing = items.find(item => item.name === target.name)
            if (save && !target.revision && existing && name.value.trim() === target.name) {
                overwrite.value = existing
            } else {
                message.warning(t('changed'))
            }
        } else if (save) {
            name.value = ''
            message.success(t('saved'))
        }
    } catch {
        message.error(t('storageError'))
    } finally {
        busy.value = false
    }
}

const requestSave = (visible) => {
    overwrite.value = null
    if (visible && name.value.trim()) update('save', { name: name.value.trim() })
}

const apply = async ({ subject, content, contentType }) => {
    if (busy.value) return
    busy.value = true
    try {
        if (!await checkAccess() || !show.value) return
        draft.value = { ...draft.value, subject, content, contentType }
        emit('applied')
        show.value = false
    } finally {
        busy.value = false
    }
}
</script>

<template>
    <n-button tertiary size="small" :disabled="disabled || busy" @click="open">
        <template #icon><n-icon :component="DescriptionOutlined" /></template>
        {{ t('title') }}
    </n-button>
    <n-modal v-model:show="show" preset="card" :title="t('title')"
        style="width: min(540px, calc(100vw - 32px))">
        <n-flex vertical :size="16">
            <n-text depth="3">{{ t('localOnly') }}</n-text>
            <n-empty v-if="deleteOnly && !templates.length" />
            <n-flex v-if="!deleteOnly && hasDraft">
                <n-input v-model:value="name" :placeholder="t('name')" :maxlength="100"
                    @update:value="overwrite = null" :disabled="busy"
                    :input-props="{ 'aria-label': t('name') }" style="flex: 1 1 160px" />
                <n-popconfirm :show="Boolean(overwrite)" @update:show="requestSave"
                    @positive-click="update('save', overwrite)">
                    <template #trigger>
                        <n-button type="primary" :disabled="busy || !name.trim()">{{ t('save') }}</n-button>
                    </template>
                    <span class="template-confirm">{{ t('overwrite') }}</span>
                </n-popconfirm>
            </n-flex>
            <n-text v-else-if="!deleteOnly">{{ t('emptyDraft') }}</n-text>
            <n-scrollbar v-if="templates.length" style="max-height: 45vh">
                <n-list class="template-list">
                    <n-list-item v-for="item in templates" :key="item.revision">
                        <n-flex align="center" :wrap="false">
                            <div class="template-info">
                                <n-text strong :title="item.name">{{ item.name }}</n-text>
                                <n-text depth="3" :title="item.subject">
                                    {{ formatLabel(item.contentType === 'rich' ? 'rich text' : item.contentType) }}
                                    <template v-if="item.subject"> · {{ item.subject }}</template>
                                </n-text>
                            </div>
                            <n-popconfirm v-if="!deleteOnly && hasDraft" @positive-click="apply(item)">
                                <template #trigger>
                                    <n-button size="small" type="primary" secondary>{{ t('use') }}</n-button>
                                </template>
                                <span class="template-confirm">{{ t('replaceDraft') }}</span>
                            </n-popconfirm>
                            <n-button v-else-if="!deleteOnly" size="small" type="primary" secondary @click="apply(item)">
                                {{ t('use') }}
                            </n-button>
                            <n-popconfirm @positive-click="update('delete', item)">
                                <template #trigger>
                                    <n-button size="small" tertiary type="error" :aria-label="t('delete')" :title="t('delete')">
                                        <template #icon><n-icon :component="DeleteOutlineOutlined" /></template>
                                    </n-button>
                                </template>
                                <span class="template-confirm">{{ t('confirmDelete') }}</span>
                            </n-popconfirm>
                        </n-flex>
                    </n-list-item>
                </n-list>
            </n-scrollbar>
        </n-flex>
    </n-modal>
</template>

<style scoped>
.template-confirm {
    max-width: calc(100vw - 96px);
}

.template-list :deep(.n-list-item__main) {
    min-width: 0;
}

.template-info {
    flex: 1;
    min-width: 0;
}

.template-info .n-text {
    display: block;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
}
</style>
