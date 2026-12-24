<script setup>
import { computed, ref } from 'vue'
import { useStorage } from '@vueuse/core'
import { DeleteOutlineOutlined, DescriptionOutlined } from '@vicons/material'
import { hasDraftOwner } from '../utils/composer-draft'
import { useScopedI18n } from '@/i18n/app'

const props = defineProps({
    scope: { type: String, required: true },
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
const confirmation = ref(null)
const hasDraft = computed(() => Boolean(draft.value?.subject?.trim() || draft.value?.content?.trim()))
const storageError = ref(false)
const templates = useStorage(`sendMailTemplates:${props.scope}`, [], undefined, {
    writeDefaults: false,
    flush: 'sync',
    onError: () => { storageError.value = true },
})

const open = () => {
    if (storageError.value || !Array.isArray(templates.value)) return message.error(t('storageError'))
    name.value = ''
    confirmation.value = null
    show.value = true
}

const update = (items) => {
    const previous = templates.value
    templates.value = items
    if (!storageError.value) return true
    templates.value = previous
    storageError.value = false
    message.error(t('storageError'))
    return false
}

const remove = (target) => update(templates.value.filter(item => item.name !== target))

const save = () => {
    const target = name.value.trim()
    if (!target || !hasDraft.value) return
    const legacy = !hasDraftOwner(props.scope)
    const others = templates.value.filter(item => item.name !== target)
    const overwrite = others.length !== templates.value.length
    if ((legacy && !confirmation.value?.legacy) || (overwrite && confirmation.value?.overwrite !== target)) {
        confirmation.value = { legacy, overwrite: overwrite ? target : null }
        return false
    }
    const { subject, content, contentType } = draft.value
    if (update([...others, { name: target, subject, content, contentType }])) {
        if (legacy) hasDraftOwner(props.scope, true)
        name.value = ''
        message.success(t('saved'))
    }
}

const requestSave = (visible) => {
    confirmation.value = null
    if (visible) save()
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
            <n-empty v-if="deleteOnly && !templates.length" />
            <n-flex v-if="!deleteOnly && hasDraft">
                <n-input v-model:value="name" :placeholder="t('name')" :maxlength="100"
                    @update:value="confirmation = null"
                    :input-props="{ 'aria-label': t('name') }" style="flex: 1 1 160px" />
                <n-popconfirm :show="Boolean(confirmation)" @update:show="requestSave"
                    @positive-click="save">
                    <template #trigger>
                        <n-button type="primary" :disabled="!name.trim()">{{ t('save') }}</n-button>
                    </template>
                    <span class="template-confirm">
                        <template v-if="confirmation?.legacy">{{ t('confirmLegacy') }}</template>
                        <template v-if="confirmation?.overwrite">{{ t('overwrite') }}</template>
                    </span>
                </n-popconfirm>
            </n-flex>
            <n-text v-else-if="!deleteOnly">{{ t('emptyDraft') }}</n-text>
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
                            <n-popconfirm v-if="!deleteOnly && hasDraft" @positive-click="apply(item)">
                                <template #trigger>
                                    <n-button size="small" type="primary" secondary>{{ t('use') }}</n-button>
                                </template>
                                <span class="template-confirm">{{ t('replaceDraft') }}</span>
                            </n-popconfirm>
                            <n-button v-else-if="!deleteOnly" size="small" type="primary" secondary @click="apply(item)">
                                {{ t('use') }}
                            </n-button>
                            <n-popconfirm @positive-click="remove(item.name)">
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
