<script setup lang="ts">
import { ref, h, onMounted } from 'vue';
import { useScopedI18n } from '@/i18n/app'
import { Download } from '@lucide/vue'

import { api } from '../../api'
import { getErrorMessage } from '../../utils'
import { NPopconfirm, type DataTableColumns } from 'naive-ui';
import UiBadge from '@/components/ui/UiBadge.vue';
import UiButton from '@/components/ui/UiButton.vue';
import UiDialog from '@/components/ui/UiDialog.vue';

interface AttachmentRow {
    key: string
}

interface AttachmentListResponse {
    results?: AttachmentRow[]
}

interface AttachmentUrlResponse {
    url: string
}

const message = useMessage()

const { t } = useScopedI18n('views.index.Attachment')
const data = ref<AttachmentRow[]>([])
const showDownload = ref(false)
const curRow = ref<AttachmentRow>({ key: '' })
const curDownloadUrl = ref('')

const fetchData = async () => {
    try {
        const { results } = await api.fetch<AttachmentListResponse>(
            `/api/attachment/list`
        );
        data.value = results ?? [];
    } catch (error) {
        console.log(error)
        message.error(getErrorMessage(error));
    }
}

const columns: DataTableColumns<AttachmentRow> = [
    {
        title: "key",
        key: "key"
    },
    {
        title: t('action'),
        key: 'actions',
        render(row) {
            return h('div', [
                h(NButton,
                    {
                        type: 'success',
                        tertiary: true,
                        onClick: async () => {
                            try {
                                const { url } = await api.fetch<AttachmentUrlResponse>(`/api/attachment/get_url`, {
                                    method: 'POST',
                                    body: JSON.stringify({ key: row.key })
                                });
                                curDownloadUrl.value = url;
                                curRow.value = row;
                                showDownload.value = true;
                            }
                            catch (error) {
                                console.error(error);
                                message.error(getErrorMessage(error));
                            }
                        }
                    },
                    { default: () => t('download') }
                ),
                h(NPopconfirm,
                    {
                        onPositiveClick: async () => {
                            try {
                                await api.fetch(`/api/attachment/delete`, {
                                    method: 'POST',
                                    body: JSON.stringify({ key: row.key })
                                });
                                message.success(t('deleteSuccess'));
                                await fetchData();
                            }
                            catch (error) {
                                console.error(error);
                                message.error(getErrorMessage(error));
                            }
                        },
                    },
                    {
                        trigger: () => h(NButton,
                            {
                                tertiary: true,
                                type: "error",
                            },
                            { default: () => t('delete') }
                        ),
                        default: () => t('deleteConfirm')
                    }
                )
            ])
        }
    }
]

onMounted(async () => {
    await fetchData()
})
</script>

<template>
    <div class="tw:box-border tw:rounded-xl tw:border tw:border-border tw:bg-card tw:overflow-hidden tw:shadow-xs">
        <UiDialog v-model:show="showDownload" :title="t('download')" class="tw:max-w-[440px]">
            <div class="tw:flex tw:flex-col tw:items-start tw:gap-3">
                <UiBadge variant="default" class="tw:max-w-full tw:truncate">{{ curRow.key }}</UiBadge>
                <UiButton as="a" target="_blank" rel="noopener noreferrer" variant="brand" size="md" block
                    :download="curRow.key.replace('/', '_')" :href="curDownloadUrl" class="tw:no-underline">
                    <Download class="tw:h-4 tw:w-4 tw:shrink-0" />
                    <span>{{ t('download') }}</span>
                </UiButton>
            </div>
        </UiDialog>
        <n-data-table :columns="columns" :data="data" :bordered="false" embedded />
    </div>
</template>
