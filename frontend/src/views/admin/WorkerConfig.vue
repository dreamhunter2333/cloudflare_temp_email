<script setup lang="ts">
import { onMounted, ref } from 'vue';

import { api } from '../../api'
import { getErrorMessage } from '../../utils'

const message = useMessage()

const settings = ref<Record<string, unknown>>({})
const initialLoading = ref(true)

const fetchData = async () => {
    try {
        const res = await api.fetch<Record<string, unknown>>(`/admin/worker/configs`)
        Object.assign(settings.value, res)
    } catch (error) {
        message.error(getErrorMessage(error));
    } finally {
        initialLoading.value = false
    }
}

onMounted(async () => {
    await fetchData();
})
</script>

<template>
    <div class="center">
        <n-card :bordered="false" embedded style="max-width: 800px; width: 100%; overflow: auto;">
            <n-skeleton v-if="initialLoading" text :repeat="6" />
            <pre v-else>{{ JSON.stringify(settings, null, 2) }}</pre>
        </n-card>
    </div>
</template>

<style scoped>
.center {
    display: flex;
    text-align: start;
    place-items: center;
    justify-content: center;
}
</style>
