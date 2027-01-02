<script setup lang="ts">
import UiAlert from '@/components/ui/UiAlert.vue'
import UiButton from '@/components/ui/UiButton.vue'
import UiInput from '@/components/ui/UiInput.vue'
import UiSelect from '@/components/ui/UiSelect.vue'
import UiChoiceRow from '@/components/ui/UiChoiceRow.vue'
import { computed, ref, useId, watch } from 'vue'
import { useScopedI18n } from '@/i18n/app'
import { isValidFilterExpression, type FilterExpression, type FilterField, type FilterOperator } from '@/utils/filter'

const props = withDefaults(defineProps<{
    modelValue?: FilterExpression | null
    fields: FilterField[]
    operators: FilterOperator[]
    allowCustomFields?: boolean
    isFieldAllowed?: (field: string) => boolean
    depth?: number
}>(), { depth: 1, allowCustomFields: false })
const emit = defineEmits<{
    'update:modelValue': [value: FilterExpression | null]
    'validity-change': [valid: boolean]
}>()
const { t } = useScopedI18n('components.FilterEditor')
const modeName = useId()
const mode = ref('visual')
const json = ref('')
const jsonError = ref(false)
const model = computed(() => props.modelValue)
const validate = (value: unknown) => isValidFilterExpression(value, props.operators,
    field => props.isFieldAllowed ? props.isFieldAllowed(field) : props.fields.some(item => item.value === field))
const rulesValid = computed(() => props.depth > 1 || validate(model.value))
const group = computed(() => !!model.value && ['and', 'or', 'not'].includes(model.value.operator))
const nodeType = computed(() => !model.value ? null : group.value ? model.value.operator : 'condition')
const nodeOptions = computed(() => ['condition', 'and', 'or', 'not'].map(value => ({
    label: t(value), value, disabled: props.depth >= 8 && value !== 'condition',
})))
const operatorOptions = computed(() => props.operators.find(item => item.value === model.value?.operator)?.options || [])
const update = (value: FilterExpression | null) => emit('update:modelValue', value)
const patch = (value: Partial<FilterExpression>) => update({ ...model.value!, ...value })
const setOperator = (operator: string) => update({ field: model.value?.field, operator, value: model.value?.value || '' })
const setOption = (key: string, value: unknown) => patch({ options: { ...model.value?.options, [key]: value } })
const changeType = (type: string) => {
    if (type === nodeType.value) return
    if (type === 'condition') {
        update({ field: '', operator: '', value: '' })
        return
    }
    const children = ['and', 'or'].includes(type) && ['and', 'or'].includes(nodeType.value || '')
        ? model.value!.children : Array(type === 'not' ? 1 : 2).fill(null)
    update({ operator: type, children })
}
const updateChild = (index: number, value: FilterExpression | null) => {
    const children = [...(model.value?.children || [])]
    children[index] = value
    patch({ children })
}
const changeMode = (value: string) => {
    mode.value = value
    json.value = JSON.stringify(model.value ?? null, null, 2)
}
const editJson = (value: string) => {
    json.value = value
    try {
        const parsed = JSON.parse(value)
        if (!validate(parsed)) throw new Error('Invalid expression')
        jsonError.value = false
        update(parsed)
    } catch {
        jsonError.value = true
    }
}
watch([rulesValid, jsonError], ([valid, error]) => emit('validity-change', valid && !error), { immediate: true })
</script>

<template>
    <div class="filter-editor" :class="{ nested: depth > 1 }" data-testid="filter-editor">
        <div v-if="depth === 1" class="tw:mb-3 tw:flex tw:flex-wrap tw:items-center tw:gap-3">
            <span class="tw:text-muted-foreground">{{ t('hint') }}</span>
            <UiChoiceRow :model-value="mode" :name="modeName" hide-label :label="t('hint')" class="tw:min-w-28 tw:flex-1"
                :options="[{ value: 'visual', label: t('visual'), disabled: jsonError }, { value: 'json', label: 'JSON' }]"
                @update:model-value="changeMode" />
        </div>
        <template v-if="depth === 1 && mode === 'json'">
            <textarea :value="json" rows="8" aria-label="JSON" :aria-invalid="jsonError"
                class="tw:box-border tw:block tw:w-full tw:rounded-lg tw:border tw:border-input tw:bg-background tw:px-3 tw:py-2 tw:text-sm tw:text-foreground tw:focus:border-brand tw:focus:outline-none tw:focus:ring-2 tw:focus:ring-ring/30 tw:field-sizing-content tw:min-h-[8lh] tw:max-h-[24lh] tw:aria-invalid:border-destructive"
                @input="editJson(($event.target as HTMLTextAreaElement).value)" />
            <div v-if="jsonError" role="alert" class="tw:text-destructive">{{ t('invalid') }}</div>
        </template>
        <UiAlert v-else-if="depth > 8" variant="destructive">{{ t('invalid') }}</UiAlert>
        <template v-else>
            <div v-if="!rulesValid" role="alert" class="tw:text-destructive">{{ t('invalid') }}</div>
            <div class="node-toolbar tw:mb-3 tw:flex tw:flex-wrap tw:items-center tw:gap-2">
                <UiSelect class="group-select tw:max-w-48" flip :model-value="nodeType" :options="nodeOptions" :placeholder="t('logic')"
                    :aria-label="t('logic')" @update:model-value="changeType(String($event))" />
                <UiButton v-if="model" size="sm" variant="ghost" class="tw:text-destructive" @click="update(null)">{{ t('remove') }}</UiButton>
            </div>
            <template v-if="group && model">
                <FilterEditor v-for="(child, index) in model.children" :key="index"
                    :model-value="child" :fields="fields" :operators="operators" :depth="depth + 1"
                    :allow-custom-fields="allowCustomFields" :is-field-allowed="isFieldAllowed"
                    @update:model-value="updateChild(index, $event)" />
            </template>
            <template v-else-if="model">
                <div class="condition-inputs">
                    <UiSelect :model-value="model.field" :options="fields" filterable flip wrap-options :allow-custom="allowCustomFields"
                        :aria-label="t('field')" :placeholder="t('field')" @update:model-value="patch({ field: String($event) })" />
                    <UiSelect flip :model-value="model.operator || null" :options="operators" :aria-label="t('operator')" :placeholder="t('operator')"
                        @update:model-value="setOperator(String($event))" />
                    <UiInput :model-value="model.value" :placeholder="t('value')" :aria-label="t('value')"
                        :maxlength="500" @update:model-value="patch({ value: $event })" />
                </div>
                <div v-if="operatorOptions.length" class="tw:mt-2 tw:flex tw:flex-wrap tw:gap-2">
                    <UiInput v-for="option in operatorOptions" :key="option.key"
                        :model-value="String(model.options?.[option.key] || '')" size="sm"
                        :placeholder="option.placeholder || option.label" :aria-label="option.label"
                        @update:model-value="setOption(option.key, $event)" />
                </div>
            </template>
        </template>
    </div>
</template>

<style scoped>
.filter-editor { min-width: 0; width: 100%; box-sizing: border-box; }
.nested { border-inline-start: 2px solid var(--border); padding-inline-start: 14px; margin: 12px 0; }
.condition-inputs { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) minmax(0, 1.5fr); gap: 8px; }
@media (max-width: 640px) {
    .condition-inputs { grid-template-columns: minmax(0, 1fr); }
    .nested { padding-inline-start: 8px; }
}
</style>
