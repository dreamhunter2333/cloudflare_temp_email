<script setup lang="ts">
import { useGlobalState } from '../../store'
import Login from '../common/Login.vue'

const { userSettings } = useGlobalState()
</script>

<template>
    <div class="tw:mx-auto tw:w-full tw:max-w-[600px] tw:py-2" v-if="userSettings.user_email">
        <Login />
    </div>
</template>
