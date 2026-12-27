<script setup lang="ts">
import { computed } from 'vue'
import { GithubAlt, Discord, Telegram } from '@vicons/fa'
import { useGlobalState } from '../../store'
import { sanitizeHtml } from '../../utils/sanitize-html'
import UiCard from '@/components/ui/UiCard.vue'
import UiButton from '@/components/ui/UiButton.vue'
import UiSeparator from '@/components/ui/UiSeparator.vue'

const { announcement } = useGlobalState()
const safeAnnouncement = computed(() => sanitizeHtml(announcement.value))
</script>

<template>
    <div class="tw:flex tw:justify-center tw:px-3 tw:py-4 tw:sm:py-6">
        <UiCard class="tw:w-full tw:max-w-[800px] tw:shadow-xs">
            <div v-if="safeAnnouncement" class="tw:text-start tw:leading-relaxed tw:wrap-anywhere"
                v-html="safeAnnouncement"></div>
            <UiSeparator v-if="safeAnnouncement" class="tw:my-5" />
            <div class="tw:flex tw:flex-wrap tw:items-center tw:justify-center tw:gap-2.5">
                <UiButton as="a" variant="outline" size="md" target="_blank" rel="noopener noreferrer"
                    href="https://github.com/dreamhunter2333/cloudflare_temp_email"
                    class="tw:no-underline">
                    <GithubAlt class="tw:h-4 tw:w-4 tw:shrink-0" />
                    <span>Github</span>
                </UiButton>
                <UiButton as="a" variant="outline" size="md" target="_blank" rel="noopener noreferrer"
                    href="https://discord.gg/dQEwTWhA6Q"
                    class="tw:no-underline">
                    <Discord class="tw:h-4 tw:w-4 tw:shrink-0" />
                    <span>Discord</span>
                </UiButton>
                <UiButton as="a" variant="outline" size="md" target="_blank" rel="noopener noreferrer"
                    href="https://t.me/cloudflare_temp_email"
                    class="tw:no-underline">
                    <Telegram class="tw:h-4 tw:w-4 tw:shrink-0" />
                    <span>Telegram</span>
                </UiButton>
            </div>
        </UiCard>
    </div>
</template>
