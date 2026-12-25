<script setup lang="ts">
import { ref, h, onMounted } from 'vue';
import { useScopedI18n } from '@/i18n/app'

import { api } from '../../api'
import { NPopconfirm, type DataTableColumns } from 'naive-ui';

interface AttachmentRow {
    key: string
}

interface AttachmentListResponse {
    results: AttachmentRow[]
}

interface AttachmentUrlResponse {
    url: string
}

const getErrorMessage = (error: unknown): string => {
    if (error instanceof Error && error.message) return error.message;
    if (typeof error === 'object' && error !== null && 'message' in error && typeof error.message === 'string' && error.message) {
        return error.message;
    }
    return "error";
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
        data.value = results;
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
    <div>
        <n-modal v-model:show="showDownload" preset="dialog" :title="t('download')">
            <n-tag type="info">{{ curRow.key }}</n-tag>
            <n-button tag="a" target="_blank" tertiary type="info" size="small" :download="curRow.key.replace('/', '_')"
                :href="curDownloadUrl">
                {{ t('download') }}
            </n-button>
        </n-modal>
        <n-data-table :columns="columns" :data="data" :bordered="false" embedded />
    </div>
</template>
