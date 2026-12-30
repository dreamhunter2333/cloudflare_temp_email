<script setup lang="ts">
import { computed, ref } from 'vue'
import { useScopedI18n } from '@/i18n/app'
import { ArrowLeft, Monitor, Sun, Moon, Check, ChevronDown, PanelTop, PanelLeft, PanelRight, PanelBottom } from '@lucide/vue'
import { getRouterPathWithLang } from '../../utils'
import { useIsMobile } from '../../utils/composables'
import { useGlobalState } from '../../store'
import {
  LIGHT_THEME_PRESETS,
  DARK_THEME_PRESETS,
  getLightThemePreset,
  getDarkThemePreset,
} from '../../theme/presets'
import UiCard from '../../components/ui/UiCard.vue'
import UiButton from '../../components/ui/UiButton.vue'
import UiChoiceRow from '../../components/ui/UiChoiceRow.vue'

const {
  themeMode, setThemeMode,
  lightThemePreset, darkThemePreset,
  mailboxSplitSize, mailListView, inboxShowTotal, mailListPreviewLineClamp, useIframeShowMail,
  preferShowTextMail, configAutoRefreshInterval, globalTabplacement, useSideMargin, useUTCDate,
  useSimpleIndex, autoLoadRemoteImages
} = useGlobalState()
const isMobile = useIsMobile()
const { t, locale } = useScopedI18n('views.common.Appearance')
const { t: headerT } = useScopedI18n('views.Header')
const { t: adminT } = useScopedI18n('views.Admin')

const showLightPresets = ref(false)
const showDarkPresets = ref(false)

const lightPresets = Object.values(LIGHT_THEME_PRESETS)
const darkPresets = Object.values(DARK_THEME_PRESETS)

const themeModeOptions = computed(() => [
  { value: 'auto', label: t('themeModeAuto'), icon: Monitor },
  { value: 'light', label: t('themeModeLight'), icon: Sun },
  { value: 'dark', label: t('themeModeDark'), icon: Moon },
])
const placementOptions = computed(() => [
  { value: 'top', label: t('top'), icon: PanelTop },
  { value: 'left', label: t('left'), icon: PanelLeft },
  { value: 'right', label: t('right'), icon: PanelRight },
  { value: 'bottom', label: t('bottom'), icon: PanelBottom },
])

const activeLightBase = computed(() => getLightThemePreset(lightThemePreset.value))
const activeDarkBase = computed(() => getDarkThemePreset(darkThemePreset.value))
const activeLightPresetId = computed(() => activeLightBase.value.id)
const activeDarkPresetId = computed(() => activeDarkBase.value.id)
</script>

<template>
  <div class="tw:box-border tw:mx-auto tw:w-full tw:max-w-[720px] tw:space-y-5 tw:text-start tw:py-6 tw:sm:py-10">
    <div class="tw:grid tw:grid-cols-[1fr_auto_1fr] tw:items-center tw:gap-3">
      <UiButton variant="outline" class="tw:justify-self-start" :aria-label="headerT('mailbox')"
        @click="$router.push(getRouterPathWithLang('/', locale))">
        <ArrowLeft class="tw:h-4 tw:w-4 tw:rtl:rotate-180" />
        <span class="tw:hidden tw:sm:inline">{{ headerT('mailbox') }}</span>
      </UiButton>
      <h1 class="tw:m-0 tw:text-center tw:text-lg tw:font-semibold tw:tracking-tight tw:text-foreground">
        {{ adminT('appearance') }}
      </h1>
    </div>

    <!-- Theme Mode & Collapsible Light/Dark Theme Presets -->
    <UiCard :padded="false">
      <div class="tw:divide-y tw:divide-border">
        <UiChoiceRow class="tw:px-5 tw:py-3.5" :label="t('themeMode')" :model-value="themeMode" :options="themeModeOptions"
          @update:model-value="setThemeMode" />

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
                <span class="tw:h-3.5 tw:w-3.5 tw:rounded-full tw:border tw:border-black/10" :style="{ backgroundColor: activeLightBase.background }" />
                <span class="tw:h-3.5 tw:w-3.5 tw:rounded-full tw:border tw:border-black/10" :style="{ backgroundColor: activeLightBase.sidebar }" />
                <span class="tw:h-3.5 tw:w-3.5 tw:rounded-full tw:border tw:border-black/10" :style="{ backgroundColor: activeLightBase.primary }" />
              </div>
              <span class="tw:text-xs tw:text-muted-foreground tw:wrap-anywhere">{{ t(activeLightBase.id) }}</span>
              <ChevronDown
                class="tw:h-4 tw:w-4 tw:text-muted-foreground tw:shrink-0 tw:transition-transform tw:duration-150"
                :class="showLightPresets ? 'tw:rotate-180' : ''"
              />
            </div>
          </button>

          <div v-if="showLightPresets" class="tw:px-5 tw:pb-4 tw:pt-1">
            <div class="tw:grid tw:min-[23rem]:grid-cols-2 tw:sm:grid-cols-3 tw:gap-2">
              <button
                v-for="preset in lightPresets"
                :key="preset.id"
                type="button"
                :aria-pressed="activeLightPresetId === preset.id"
                class="tw:box-border tw:flex tw:items-center tw:justify-between tw:gap-2 tw:rounded-lg tw:border tw:px-3 tw:py-2.5 tw:text-start tw:cursor-pointer tw:transition-all tw:bg-background"
                :class="activeLightPresetId === preset.id
                  ? 'tw:border-brand tw:ring-1 tw:ring-brand/40'
                  : 'tw:border-border tw:hover:border-foreground/30'"
                @click="lightThemePreset = preset.id"
              >
                <div class="tw:flex tw:items-center tw:gap-2 tw:min-w-0">
                  <div class="tw:flex tw:-space-x-1 tw:shrink-0">
                    <span class="tw:h-4 tw:w-4 tw:rounded-full tw:border tw:border-black/10" :style="{ backgroundColor: preset.background }" />
                    <span class="tw:h-4 tw:w-4 tw:rounded-full tw:border tw:border-black/10" :style="{ backgroundColor: preset.sidebar }" />
                    <span class="tw:h-4 tw:w-4 tw:rounded-full tw:border tw:border-black/10" :style="{ backgroundColor: preset.primary }" />
                  </div>
                  <span class="tw:text-xs tw:font-medium tw:text-foreground tw:wrap-anywhere">{{ t(preset.id) }}</span>
                </div>
                <Check v-if="activeLightPresetId === preset.id" class="tw:h-3.5 tw:w-3.5 tw:text-brand tw:shrink-0" />
              </button>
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
                <span class="tw:h-3.5 tw:w-3.5 tw:rounded-full tw:border tw:border-white/15" :style="{ backgroundColor: activeDarkBase.background }" />
                <span class="tw:h-3.5 tw:w-3.5 tw:rounded-full tw:border tw:border-white/15" :style="{ backgroundColor: activeDarkBase.sidebar }" />
                <span class="tw:h-3.5 tw:w-3.5 tw:rounded-full tw:border tw:border-white/15" :style="{ backgroundColor: activeDarkBase.primary }" />
              </div>
              <span class="tw:text-xs tw:text-muted-foreground tw:wrap-anywhere">{{ t(activeDarkBase.id) }}</span>
              <ChevronDown
                class="tw:h-4 tw:w-4 tw:text-muted-foreground tw:shrink-0 tw:transition-transform tw:duration-150"
                :class="showDarkPresets ? 'tw:rotate-180' : ''"
              />
            </div>
          </button>

          <div v-if="showDarkPresets" class="tw:px-5 tw:pb-4 tw:pt-1">
            <div class="tw:grid tw:min-[23rem]:grid-cols-2 tw:sm:grid-cols-3 tw:gap-2">
              <button
                v-for="preset in darkPresets"
                :key="preset.id"
                type="button"
                :aria-pressed="activeDarkPresetId === preset.id"
                class="tw:box-border tw:flex tw:items-center tw:justify-between tw:gap-2 tw:rounded-lg tw:border tw:px-3 tw:py-2.5 tw:text-start tw:cursor-pointer tw:transition-all tw:bg-background"
                :class="activeDarkPresetId === preset.id
                  ? 'tw:border-brand tw:ring-1 tw:ring-brand/40'
                  : 'tw:border-border tw:hover:border-foreground/30'"
                @click="darkThemePreset = preset.id"
              >
                <div class="tw:flex tw:items-center tw:gap-2 tw:min-w-0">
                  <div class="tw:flex tw:-space-x-1 tw:shrink-0">
                    <span class="tw:h-4 tw:w-4 tw:rounded-full tw:border tw:border-white/15" :style="{ backgroundColor: preset.background }" />
                    <span class="tw:h-4 tw:w-4 tw:rounded-full tw:border tw:border-white/15" :style="{ backgroundColor: preset.sidebar }" />
                    <span class="tw:h-4 tw:w-4 tw:rounded-full tw:border tw:border-white/15" :style="{ backgroundColor: preset.primary }" />
                  </div>
                  <span class="tw:text-xs tw:font-medium tw:text-foreground tw:wrap-anywhere">{{ t(preset.id) }}</span>
                </div>
                <Check v-if="activeDarkPresetId === preset.id" class="tw:h-3.5 tw:w-3.5 tw:text-brand tw:shrink-0" />
              </button>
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

        <div class="tw:flex tw:items-center tw:justify-between tw:gap-4 tw:px-5 tw:py-3.5">
          <span class="tw:text-sm tw:font-medium tw:text-foreground">{{ t('useSimpleIndex') }}</span>
          <n-switch v-model:value="useSimpleIndex" :aria-label="t('useSimpleIndex')" :round="false" />
        </div>

        <div class="tw:flex tw:items-center tw:justify-between tw:gap-4 tw:px-5 tw:py-3.5">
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
        <UiChoiceRow class="tw:px-5 tw:py-3.5" v-model="globalTabplacement" :label="t('globalTabplacement')" :options="placementOptions" />
      </div>
    </UiCard>
  </div>
</template>
