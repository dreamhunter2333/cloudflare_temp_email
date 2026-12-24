<script setup>
import { computed, ref } from 'vue'
import { DeleteOutlineOutlined, DescriptionOutlined } from '@vicons/material'
import { useScopedI18n } from '@/i18n/app'

const props = defineProps({
    scope: { type: String, required: true },
    disabled: Boolean,
})
const draft = defineModel({ type: Object, required: true })
const emit = defineEmits(['applied'])
const { t } = useScopedI18n('components.MailTemplates')
const { t: formatLabel } = useScopedI18n('views.index.SendMail')
const message = useMessage()
const show = ref(false)
const name = ref('')
const overwriteName = ref('')
const templates = ref([])
const storageKey = computed(() => `sendMailTemplates:${props.scope}`)
const hasDraft = computed(() => Boolean(draft.value.subject?.trim() || draft.value.content?.trim()))

const readTemplates = () => {
    const items = JSON.parse(localStorage.getItem(storageKey.value) ?? '[]')
    return items.filter(item => typeof item?.name === 'string' && item.name.trim()
        && typeof item.subject === 'string' && typeof item.content === 'string'
        && ['text', 'html', 'rich'].includes(item.contentType))
}

const open = () => {
    try {
        templates.value = readTemplates()
        name.value = ''
        overwriteName.value = ''
        show.value = true
    } catch {
        message.error(t('storageError'))
    }
}

const update = (action, templateName, confirmed = false) => {
    try {
        // Another tab may have saved a template since this dialog opened.
        const current = readTemplates()
        if (action === 'save' && !confirmed && current.some(item => item.name === templateName)) {
            templates.value = current
            overwriteName.value = templateName
            return
        }
        const next = current.filter(item => item.name !== templateName)
        if (action === 'save') {
            const { subject, content, contentType } = draft.value
            next.unshift({ name: templateName, subject, content, contentType })
        }
        if (next.length) localStorage.setItem(storageKey.value, JSON.stringify(next))
        else localStorage.removeItem(storageKey.value)
        templates.value = next
        if (action === 'save') {
            name.value = ''
            message.success(t('saved'))
        }
    } catch {
        message.error(t('storageError'))
    }
}

const requestSave = (visible) => {
    overwriteName.value = ''
    if (visible && name.value.trim()) update('save', name.value.trim())
}

const apply = ({ subject, content, contentType }) => {
    draft.value = { ...draft.value, subject, content, contentType }
    emit('applied')
    show.value = false
}
</script>

<template>
    <n-button tertiary size="small" :disabled="disabled" @click="open">
        <template #icon><n-icon :component="DescriptionOutlined" /></template>
        {{ t('title') }}
    </n-button>
    <n-modal v-model:show="show" preset="card" :title="t('title')"
        style="width: min(540px, calc(100vw - 32px))">
        <n-flex vertical :size="16">
            <n-text depth="3">{{ t('localOnly') }}</n-text>
            <n-flex v-if="hasDraft">
                <n-input v-model:value="name" :placeholder="t('name')" :maxlength="100"
                    @update:value="overwriteName = ''"
                    :input-props="{ 'aria-label': t('name') }" style="flex: 1 1 160px" />
                <n-popconfirm :show="Boolean(overwriteName)" @update:show="requestSave"
                    @positive-click="update('save', overwriteName, true)">
                    <template #trigger>
                        <n-button type="primary" :disabled="!name.trim()">{{ t('save') }}</n-button>
                    </template>
                    <span class="template-confirm">{{ t('overwrite') }}</span>
                </n-popconfirm>
            </n-flex>
            <n-text v-else>{{ t('emptyDraft') }}</n-text>
            <n-scrollbar v-if="templates.length" style="max-height: 45vh">
                <n-list class="template-list">
                    <n-list-item v-for="item in templates" :key="item.name">
                        <n-flex align="center" :wrap="false">
                            <div class="template-info">
                                <n-text strong :title="item.name">{{ item.name }}</n-text>
                                <n-text depth="3" :title="item.subject">
                                    {{ formatLabel(item.contentType === 'rich' ? 'rich text' : item.contentType) }}
                                    <template v-if="item.subject"> · {{ item.subject }}</template>
                                </n-text>
                            </div>
                            <n-popconfirm v-if="hasDraft" @positive-click="apply(item)">
                                <template #trigger>
                                    <n-button size="small" type="primary" secondary>{{ t('use') }}</n-button>
                                </template>
                                <span class="template-confirm">{{ t('replaceDraft') }}</span>
                            </n-popconfirm>
                            <n-button v-else size="small" type="primary" secondary @click="apply(item)">
                                {{ t('use') }}
                            </n-button>
                            <n-popconfirm @positive-click="update('delete', item.name)">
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
