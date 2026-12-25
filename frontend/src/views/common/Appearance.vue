<script setup lang="ts">
import { computed, ref } from 'vue'
import { useScopedI18n } from '@/i18n/app'
import { Monitor, Sun, Moon, RotateCcw, SlidersHorizontal, Check, ChevronDown } from '@lucide/vue'
import { useIsMobile } from '../../utils/composables'
import { useGlobalState } from '../../store'
import { LIGHT_THEME_PRESETS, DARK_THEME_PRESETS, type CustomThemeOverrides } from '../../theme/presets'
import UiCard from '../../components/ui/UiCard.vue'
import UiButton from '../../components/ui/UiButton.vue'

const props = defineProps({
  showUseSimpleIndex: {
    type: Boolean,
    default: false
  }
})

const {
  themeMode, setThemeMode,
  lightThemePreset, darkThemePreset, customLightTheme, customDarkTheme,
  mailboxSplitSize, mailListView, inboxShowTotal, mailListPreviewLineClamp, useIframeShowMail,
  preferShowTextMail, configAutoRefreshInterval, globalTabplacement, useSideMargin, useUTCDate,
  useSimpleIndex, autoLoadRemoteImages
} = useGlobalState()
const isMobile = useIsMobile()
const { t } = useScopedI18n('views.common.Appearance')

const showLightPresets = ref(false)
const showDarkPresets = ref(false)
const showCustomLight = ref(false)
const showCustomDark = ref(false)

const lightPresets = Object.values(LIGHT_THEME_PRESETS)
const darkPresets = Object.values(DARK_THEME_PRESETS)

const themeModeOptions = computed(() => [
  { key: 'auto', label: t('themeModeAuto'), icon: Monitor },
  { key: 'light', label: t('themeModeLight'), icon: Sun },
  { key: 'dark', label: t('themeModeDark'), icon: Moon },
])

type CustomColorKey = keyof CustomThemeOverrides

const colorFields = computed<Array<{ key: CustomColorKey; label: string }>>(() => [
  { key: 'primary', label: t('colorPrimary') },
  { key: 'background', label: t('colorBackground') },
  { key: 'card', label: t('colorCard') },
  { key: 'sidebar', label: t('colorSidebar') },
  { key: 'foreground', label: t('colorText') },
])

const activeLightBase = computed(() => LIGHT_THEME_PRESETS[lightThemePreset.value] || LIGHT_THEME_PRESETS['emerald-light'])
const activeDarkBase = computed(() => DARK_THEME_PRESETS[darkThemePreset.value] || DARK_THEME_PRESETS['emerald-dark'])
const activeLightPresetId = computed(() => activeLightBase.value.id)
const activeDarkPresetId = computed(() => activeDarkBase.value.id)

const activeLightPreview = computed(() => ({
  background: customLightTheme.value?.background || activeLightBase.value.background,
  sidebar: customLightTheme.value?.sidebar || activeLightBase.value.sidebar,
  primary: customLightTheme.value?.primary || activeLightBase.value.primary,
}))

const activeDarkPreview = computed(() => ({
  background: customDarkTheme.value?.background || activeDarkBase.value.background,
  sidebar: customDarkTheme.value?.sidebar || activeDarkBase.value.sidebar,
  primary: customDarkTheme.value?.primary || activeDarkBase.value.primary,
}))

const hasCustomLight = computed(() => Object.keys(customLightTheme.value || {}).length > 0)
const hasCustomDark = computed(() => Object.keys(customDarkTheme.value || {}).length > 0)

const selectLightPreset = (id: string) => {
  lightThemePreset.value = id
  customLightTheme.value = {}
}

const selectDarkPreset = (id: string) => {
  darkThemePreset.value = id
  customDarkTheme.value = {}
}

const updateCustomColor = (target: 'light' | 'dark', key: CustomColorKey, val: string) => {
  if (!val) return
  if (target === 'light') {
    customLightTheme.value = { ...(customLightTheme.value || {}), [key]: val }
  } else {
    customDarkTheme.value = { ...(customDarkTheme.value || {}), [key]: val }
  }
}
</script>

<template>
  <div class="tw:mx-auto tw:max-w-3xl tw:space-y-5 tw:text-start tw:pb-6">
    <!-- Theme Mode & Collapsible Light/Dark Theme Presets -->
    <UiCard :title="t('themeSettings')" :padded="false">
      <div class="tw:divide-y tw:divide-border">
        <!-- Theme Mode (Auto / Light / Dark) -->
        <div class="tw:px-5 tw:py-4 tw:space-y-2.5">
          <div class="tw:text-sm tw:font-medium tw:text-foreground">{{ t('themeMode') }}</div>
          <div class="tw:grid tw:grid-cols-3 tw:gap-1.5 tw:rounded-lg tw:bg-muted tw:p-1">
            <button
              v-for="opt in themeModeOptions"
              :key="opt.key"
              type="button"
              :aria-pressed="themeMode === opt.key"
              class="tw:box-border tw:inline-flex tw:items-center tw:justify-center tw:gap-1.5 tw:rounded-md tw:py-1.5 tw:px-2 tw:text-xs tw:font-medium tw:border-0 tw:cursor-pointer tw:transition-all"
              :class="themeMode === opt.key
                ? 'tw:bg-card tw:text-foreground tw:shadow-2xs tw:ring-1 tw:ring-border'
                : 'tw:bg-transparent tw:text-muted-foreground tw:hover:text-foreground'"
              @click="setThemeMode(opt.key)"
            >
              <component :is="opt.icon" class="tw:h-3.5 tw:w-3.5 tw:shrink-0" :class="themeMode === opt.key ? 'tw:text-brand' : ''" />
              <span class="tw:truncate">{{ opt.label }}</span>
            </button>
          </div>
        </div>

        <!-- Light Theme (Collapsed by default) -->
        <div>
          <button
            type="button"
            :aria-expanded="showLightPresets"
            class="tw:box-border tw:w-full tw:flex tw:items-center tw:justify-between tw:gap-3 tw:px-5 tw:py-3.5 tw:border-0 tw:bg-transparent tw:text-start tw:cursor-pointer tw:transition-colors tw:hover:bg-accent/50"
            @click="showLightPresets = !showLightPresets"
          >
            <div class="tw:flex tw:items-center tw:gap-2 tw:text-sm tw:font-medium tw:text-foreground">
              <Sun class="tw:h-4 tw:w-4 tw:text-brand tw:shrink-0" />
              <span>{{ t('lightTheme') }}</span>
            </div>
            <div class="tw:flex tw:items-center tw:gap-2.5 tw:min-w-0">
              <div class="tw:flex tw:-space-x-1 tw:shrink-0">
                <span class="tw:h-3.5 tw:w-3.5 tw:rounded-full tw:border tw:border-black/10" :style="{ backgroundColor: activeLightPreview.background }" />
                <span class="tw:h-3.5 tw:w-3.5 tw:rounded-full tw:border tw:border-black/10" :style="{ backgroundColor: activeLightPreview.sidebar }" />
                <span class="tw:h-3.5 tw:w-3.5 tw:rounded-full tw:border tw:border-black/10" :style="{ backgroundColor: activeLightPreview.primary }" />
              </div>
              <span class="tw:text-xs tw:text-muted-foreground tw:truncate">{{ activeLightBase.label }}</span>
              <ChevronDown
                class="tw:h-4 tw:w-4 tw:text-muted-foreground tw:shrink-0 tw:transition-transform tw:duration-150"
                :class="showLightPresets ? 'tw:rotate-180' : ''"
              />
            </div>
          </button>

          <div v-if="showLightPresets" class="tw:px-5 tw:pb-4 tw:pt-1 tw:space-y-3">
            <div class="tw:grid tw:grid-cols-2 tw:sm:grid-cols-3 tw:gap-2">
              <button
                v-for="preset in lightPresets"
                :key="preset.id"
                type="button"
                :aria-pressed="activeLightPresetId === preset.id"
                class="tw:box-border tw:flex tw:items-center tw:justify-between tw:gap-2 tw:rounded-lg tw:border tw:px-3 tw:py-2.5 tw:text-start tw:cursor-pointer tw:transition-all tw:bg-background"
                :class="activeLightPresetId === preset.id
                  ? 'tw:border-brand tw:ring-1 tw:ring-brand/40'
                  : 'tw:border-border tw:hover:border-foreground/30'"
                @click="selectLightPreset(preset.id)"
              >
                <div class="tw:flex tw:items-center tw:gap-2 tw:min-w-0">
                  <div class="tw:flex tw:-space-x-1 tw:shrink-0">
                    <span class="tw:h-4 tw:w-4 tw:rounded-full tw:border tw:border-black/10" :style="{ backgroundColor: preset.background }" />
                    <span class="tw:h-4 tw:w-4 tw:rounded-full tw:border tw:border-black/10" :style="{ backgroundColor: preset.sidebar }" />
                    <span class="tw:h-4 tw:w-4 tw:rounded-full tw:border tw:border-black/10" :style="{ backgroundColor: preset.primary }" />
                  </div>
                  <span class="tw:text-xs tw:font-medium tw:text-foreground tw:truncate">{{ preset.label }}</span>
                </div>
                <Check v-if="activeLightPresetId === preset.id" class="tw:h-3.5 tw:w-3.5 tw:text-brand tw:shrink-0" />
              </button>
            </div>

            <div class="tw:flex tw:items-center tw:justify-end tw:gap-1.5">
              <UiButton
                v-if="hasCustomLight"
                variant="ghost"
                size="xs"
                @click="customLightTheme = {}"
              >
                <RotateCcw class="tw:h-3 tw:w-3" />
                {{ t('resetColors') }}
              </UiButton>
              <UiButton
                variant="outline"
                size="xs"
                @click="showCustomLight = !showCustomLight"
              >
                <SlidersHorizontal class="tw:h-3 tw:w-3" />
                {{ t('customizeColors') }}
              </UiButton>
            </div>

            <div v-if="showCustomLight" class="tw:grid tw:grid-cols-2 tw:sm:grid-cols-5 tw:gap-3 tw:rounded-lg tw:border tw:border-border tw:bg-muted/40 tw:p-3">
              <div v-for="field in colorFields" :key="field.key" class="tw:space-y-1">
                <label class="tw:block tw:text-[11px] tw:text-muted-foreground">{{ field.label }}</label>
                <n-color-picker
                  size="small"
                  :aria-label="`${t('lightTheme')} ${field.label}`"
                  :show-alpha="false"
                  :modes="['hex']"
                  :value="customLightTheme?.[field.key] || activeLightBase[field.key]"
                  @update:value="(v: string) => updateCustomColor('light', field.key, v)"
                />
              </div>
            </div>
          </div>
        </div>

        <!-- Dark Theme (Collapsed by default) -->
        <div>
          <button
            type="button"
            :aria-expanded="showDarkPresets"
            class="tw:box-border tw:w-full tw:flex tw:items-center tw:justify-between tw:gap-3 tw:px-5 tw:py-3.5 tw:border-0 tw:bg-transparent tw:text-start tw:cursor-pointer tw:transition-colors tw:hover:bg-accent/50"
            @click="showDarkPresets = !showDarkPresets"
          >
            <div class="tw:flex tw:items-center tw:gap-2 tw:text-sm tw:font-medium tw:text-foreground">
              <Moon class="tw:h-4 tw:w-4 tw:text-brand tw:shrink-0" />
              <span>{{ t('darkTheme') }}</span>
            </div>
            <div class="tw:flex tw:items-center tw:gap-2.5 tw:min-w-0">
              <div class="tw:flex tw:-space-x-1 tw:shrink-0">
                <span class="tw:h-3.5 tw:w-3.5 tw:rounded-full tw:border tw:border-white/15" :style="{ backgroundColor: activeDarkPreview.background }" />
                <span class="tw:h-3.5 tw:w-3.5 tw:rounded-full tw:border tw:border-white/15" :style="{ backgroundColor: activeDarkPreview.sidebar }" />
                <span class="tw:h-3.5 tw:w-3.5 tw:rounded-full tw:border tw:border-white/15" :style="{ backgroundColor: activeDarkPreview.primary }" />
              </div>
              <span class="tw:text-xs tw:text-muted-foreground tw:truncate">{{ activeDarkBase.label }}</span>
              <ChevronDown
                class="tw:h-4 tw:w-4 tw:text-muted-foreground tw:shrink-0 tw:transition-transform tw:duration-150"
                :class="showDarkPresets ? 'tw:rotate-180' : ''"
              />
            </div>
          </button>

          <div v-if="showDarkPresets" class="tw:px-5 tw:pb-4 tw:pt-1 tw:space-y-3">
            <div class="tw:grid tw:grid-cols-2 tw:sm:grid-cols-3 tw:gap-2">
              <button
                v-for="preset in darkPresets"
                :key="preset.id"
                type="button"
                :aria-pressed="activeDarkPresetId === preset.id"
                class="tw:box-border tw:flex tw:items-center tw:justify-between tw:gap-2 tw:rounded-lg tw:border tw:px-3 tw:py-2.5 tw:text-start tw:cursor-pointer tw:transition-all tw:bg-background"
                :class="activeDarkPresetId === preset.id
                  ? 'tw:border-brand tw:ring-1 tw:ring-brand/40'
                  : 'tw:border-border tw:hover:border-foreground/30'"
                @click="selectDarkPreset(preset.id)"
              >
                <div class="tw:flex tw:items-center tw:gap-2 tw:min-w-0">
                  <div class="tw:flex tw:-space-x-1 tw:shrink-0">
                    <span class="tw:h-4 tw:w-4 tw:rounded-full tw:border tw:border-white/15" :style="{ backgroundColor: preset.background }" />
                    <span class="tw:h-4 tw:w-4 tw:rounded-full tw:border tw:border-white/15" :style="{ backgroundColor: preset.sidebar }" />
                    <span class="tw:h-4 tw:w-4 tw:rounded-full tw:border tw:border-white/15" :style="{ backgroundColor: preset.primary }" />
                  </div>
                  <span class="tw:text-xs tw:font-medium tw:text-foreground tw:truncate">{{ preset.label }}</span>
                </div>
                <Check v-if="activeDarkPresetId === preset.id" class="tw:h-3.5 tw:w-3.5 tw:text-brand tw:shrink-0" />
              </button>
            </div>

            <div class="tw:flex tw:items-center tw:justify-end tw:gap-1.5">
              <UiButton
                v-if="hasCustomDark"
                variant="ghost"
                size="xs"
                @click="customDarkTheme = {}"
              >
                <RotateCcw class="tw:h-3 tw:w-3" />
                {{ t('resetColors') }}
              </UiButton>
              <UiButton
                variant="outline"
                size="xs"
                @click="showCustomDark = !showCustomDark"
              >
                <SlidersHorizontal class="tw:h-3 tw:w-3" />
                {{ t('customizeColors') }}
              </UiButton>
            </div>

            <div v-if="showCustomDark" class="tw:grid tw:grid-cols-2 tw:sm:grid-cols-5 tw:gap-3 tw:rounded-lg tw:border tw:border-border tw:bg-muted/40 tw:p-3">
              <div v-for="field in colorFields" :key="field.key" class="tw:space-y-1">
                <label class="tw:block tw:text-[11px] tw:text-muted-foreground">{{ field.label }}</label>
                <n-color-picker
                  size="small"
                  :aria-label="`${t('darkTheme')} ${field.label}`"
                  :show-alpha="false"
                  :modes="['hex']"
                  :value="customDarkTheme?.[field.key] || activeDarkBase[field.key]"
                  @update:value="(v: string) => updateCustomColor('dark', field.key, v)"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </UiCard>

    <!-- Layout & Inbox -->
    <UiCard :padded="false">
      <div class="tw:divide-y tw:divide-border">
        <div v-if="!isMobile" class="tw:px-5 tw:py-4 tw:space-y-2">
          <div class="tw:flex tw:items-center tw:justify-between">
            <span class="tw:text-sm tw:font-medium tw:text-foreground">{{ t('mailboxSplitSize') }}</span>
            <span class="tw:text-xs tw:text-muted-foreground tw:tabular-nums">{{ Math.round(mailboxSplitSize * 100) }}%</span>
          </div>
          <n-slider
            v-model:value="mailboxSplitSize"
            :aria-label="t('mailboxSplitSize')"
            :min="0"
            :max="0.75"
            :step="0.01"
            :marks="{ 0: '0', 0.25: '0.25', 0.5: '0.5', 0.75: '0.75' }"
          />
        </div>

        <div v-if="!isMobile" class="tw:flex tw:items-center tw:justify-between tw:gap-4 tw:px-5 tw:py-3.5">
          <span class="tw:text-sm tw:font-medium tw:text-foreground">{{ t('mailListView') }}</span>
          <n-switch v-model:value="mailListView" :aria-label="t('mailListView')" :round="false" />
        </div>

        <div v-if="props.showUseSimpleIndex" class="tw:flex tw:items-center tw:justify-between tw:gap-4 tw:px-5 tw:py-3.5">
          <span class="tw:text-sm tw:font-medium tw:text-foreground">{{ t('useSimpleIndex') }}</span>
          <n-switch v-model:value="useSimpleIndex" :aria-label="t('useSimpleIndex')" :round="false" />
        </div>

        <div v-if="props.showUseSimpleIndex" class="tw:flex tw:items-center tw:justify-between tw:gap-4 tw:px-5 tw:py-3.5">
          <span class="tw:text-sm tw:font-medium tw:text-foreground">{{ t('inboxShowTotal') }}</span>
          <n-switch v-model:value="inboxShowTotal" :aria-label="t('inboxShowTotal')" :round="false" />
        </div>

        <div class="tw:px-5 tw:py-4 tw:space-y-2">
          <div class="tw:flex tw:items-center tw:justify-between">
            <span class="tw:text-sm tw:font-medium tw:text-foreground">{{ t('mailListPreviewLineClamp') }}</span>
            <span class="tw:text-xs tw:text-muted-foreground tw:tabular-nums">
              {{ mailListPreviewLineClamp === 0 ? t('off') : mailListPreviewLineClamp }}
            </span>
          </div>
          <n-slider
            v-model:value="mailListPreviewLineClamp"
            :aria-label="t('mailListPreviewLineClamp')"
            :min="0"
            :max="5"
            :step="1"
            :marks="{ 0: t('off'), 1: '1', 2: '2', 3: '3', 4: '4', 5: '5' }"
          />
        </div>

        <div class="tw:px-5 tw:py-4 tw:space-y-2">
          <div class="tw:flex tw:items-center tw:justify-between">
            <span class="tw:text-sm tw:font-medium tw:text-foreground">{{ t('autoRefreshInterval') }}</span>
            <span class="tw:text-xs tw:text-muted-foreground tw:tabular-nums">{{ configAutoRefreshInterval }}s</span>
          </div>
          <n-slider
            v-model:value="configAutoRefreshInterval"
            :aria-label="t('autoRefreshInterval')"
            :min="30"
            :max="300"
            :step="1"
            :marks="{ 60: '60', 120: '120', 180: '180', 240: '240' }"
          />
        </div>
      </div>
    </UiCard>

    <!-- Reader & General -->
    <UiCard :padded="false">
      <div class="tw:divide-y tw:divide-border">
        <div class="tw:flex tw:items-center tw:justify-between tw:gap-4 tw:px-5 tw:py-3.5">
          <span class="tw:text-sm tw:font-medium tw:text-foreground">{{ t('preferShowTextMail') }}</span>
          <n-switch v-model:value="preferShowTextMail" :aria-label="t('preferShowTextMail')" :round="false" />
        </div>
        <div class="tw:flex tw:items-center tw:justify-between tw:gap-4 tw:px-5 tw:py-3.5">
          <span class="tw:text-sm tw:font-medium tw:text-foreground">{{ t('useIframeShowMail') }}</span>
          <n-switch v-model:value="useIframeShowMail" :aria-label="t('useIframeShowMail')" :round="false" />
        </div>
        <div class="tw:flex tw:items-center tw:justify-between tw:gap-4 tw:px-5 tw:py-3.5">
          <span class="tw:text-sm tw:font-medium tw:text-foreground">{{ t('autoLoadRemoteImages') }}</span>
          <n-switch v-model:value="autoLoadRemoteImages" :aria-label="t('autoLoadRemoteImages')" :round="false" />
        </div>
        <div class="tw:flex tw:items-center tw:justify-between tw:gap-4 tw:px-5 tw:py-3.5">
          <span class="tw:text-sm tw:font-medium tw:text-foreground">{{ t('useUTCDate') }}</span>
          <n-switch v-model:value="useUTCDate" :aria-label="t('useUTCDate')" :round="false" />
        </div>
        <div v-if="!isMobile" class="tw:flex tw:items-center tw:justify-between tw:gap-4 tw:px-5 tw:py-3.5">
          <span class="tw:text-sm tw:font-medium tw:text-foreground">{{ t('useSideMargin') }}</span>
          <n-switch v-model:value="useSideMargin" :aria-label="t('useSideMargin')" :round="false" />
        </div>
        <div class="tw:px-5 tw:py-4 tw:space-y-2.5">
          <div class="tw:text-sm tw:font-medium tw:text-foreground">{{ t('globalTabplacement') }}</div>
          <n-radio-group v-model:value="globalTabplacement">
            <n-radio-button value="top" :label="t('top')" />
            <n-radio-button value="left" :label="t('left')" />
            <n-radio-button value="right" :label="t('right')" />
            <n-radio-button value="bottom" :label="t('bottom')" />
          </n-radio-group>
        </div>
      </div>
    </UiCard>
  </div>
</template>
