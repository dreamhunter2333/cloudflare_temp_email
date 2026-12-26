<script setup lang="ts">
import { computed } from 'vue'
import { GithubAlt, Discord, Telegram } from '@vicons/fa'
import { useGlobalState } from '../../store'
import { sanitizeHtml } from '../../utils/sanitize-html'
import UiCard from '@/components/ui/UiCard.vue'

const { announcement } = useGlobalState()
const safeAnnouncement = computed(() => sanitizeHtml(announcement.value))
</script>

<template>
    <div class="tw:flex tw:justify-center tw:px-3 tw:py-4 tw:sm:py-6">
        <UiCard class="tw:w-full tw:max-w-[800px] tw:shadow-xs">
            <div v-if="safeAnnouncement" class="tw:text-start tw:leading-relaxed tw:wrap-anywhere" v-html="safeAnnouncement"></div>
            <div
                class="tw:flex tw:flex-wrap tw:items-center tw:justify-center tw:gap-2.5"
                :class="safeAnnouncement ? 'tw:mt-5 tw:border-t tw:border-border tw:pt-4' : ''">
                <n-button secondary tag="a" target="_blank" rel="noopener noreferrer"
                    href="https://github.com/dreamhunter2333/cloudflare_temp_email">
                    <template #icon>
                        <n-icon :component="GithubAlt" />
                    </template>
                    Github
                </n-button>
                <n-button secondary tag="a" target="_blank" rel="noopener noreferrer"
                    href="https://discord.gg/dQEwTWhA6Q">
                    <template #icon>
                        <n-icon :component="Discord" />
                    </template>
                    Discord
                </n-button>
                <n-button secondary tag="a" target="_blank" rel="noopener noreferrer"
                    href="https://t.me/cloudflare_temp_email">
                    <template #icon>
                        <n-icon :component="Telegram" />
                    </template>
                    Telegram
                </n-button>
            </div>
        </UiCard>
    </div>
</template>
