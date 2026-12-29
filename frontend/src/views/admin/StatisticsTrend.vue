<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, type PropType } from 'vue'
import { useThemeVars } from 'naive-ui'
import { use, connect, disconnect } from 'echarts/core'
import { LineChart } from 'echarts/charts'
import { GridComponent, TooltipComponent, DataZoomComponent, AriaComponent } from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'
import VChart from 'vue-echarts'
import { useScopedI18n } from '@/i18n/app'

interface DailyPoint {
    day: string
    [key: string]: string | number
}

use([LineChart, GridComponent, TooltipComponent, DataZoomComponent, AriaComponent, CanvasRenderer])
const props = defineProps({
    title: { type: String, required: true },
    metric: { type: String, required: true },
    color: { type: String, required: true },
    points: { type: Array as PropType<DailyPoint[]>, required: true },
    group: { type: String, required: true },
})
const { t, locale } = useScopedI18n('views.admin.Statistics')
const theme = useThemeVars()
const format = (value: number): string => new Intl.NumberFormat(locale.value).format(value)
const getMetricValue = (point: DailyPoint): number => {
    const val = point[props.metric]
    return typeof val === 'number' ? val : 0
}
const total = computed(() => props.points.reduce((n, point) => n + getMetricValue(point), 0))
const option = computed(() => ({
    animation: false,
    color: [props.color],
    textStyle: { fontFamily: 'inherit' },
    aria: { enabled: true, label: { description: t('chartLabel', { title: props.title, count: format(total.value) }) } },
    grid: { top: 12, right: 12, bottom: 28, left: 48 },
    tooltip: { trigger: 'axis', renderMode: 'richText', backgroundColor: theme.value.popoverColor,
        borderColor: theme.value.borderColor, textStyle: { color: theme.value.textColor1 },
        valueFormatter: (value: unknown) => typeof value === 'number' ? format(value) : String(value ?? ''),
        axisPointer: { type: 'line', lineStyle: { color: theme.value.textColor3, type: 'dashed' } } },
    xAxis: { type: 'category', boundaryGap: false, data: props.points.map(point => point.day),
        axisLine: { show: false }, axisTick: { show: false }, axisLabel: { color: theme.value.textColor2,
            formatter: (day: string) => day.slice(5).replace('-', '/') } },
    yAxis: { type: 'value', min: 0, minInterval: 1, splitNumber: 3,
        axisLabel: { color: theme.value.textColor2, formatter: format }, splitLine: { lineStyle: { color: theme.value.borderColor } } },
    dataZoom: [{ type: 'inside', zoomOnMouseWheel: 'ctrl', moveOnMouseWheel: false }],
    series: [{ name: props.title, type: 'line', showSymbol: props.points.length === 1, symbolSize: 6,
        lineStyle: { width: 2 }, data: props.points.map(point => getMetricValue(point)) }],
}))
onMounted(() => connect(props.group))
onBeforeUnmount(() => disconnect(props.group))
</script>

<template>
    <div class="tw:box-border tw:min-w-0 tw:rounded-xl tw:border tw:border-border tw:bg-card tw:p-4 tw:sm:p-5 tw:shadow-xs"
        @wheel.capture.passive="!$event.ctrlKey && $event.stopPropagation()">
        <h3 class="tw:m-0 tw:text-sm tw:font-semibold tw:text-foreground">{{ title }}</h3>
        <div class="tw:my-2.5 tw:flex tw:items-baseline tw:gap-3">
            <strong class="tw:text-[26px] tw:font-semibold tw:leading-tight tw:tracking-tight tw:text-foreground tw:tabular-nums">{{ format(total) }}</strong>
        </div>
        <VChart class="trend-chart" :option="option" :group="group" autoresize />
    </div>
</template>

<style scoped>
.trend-chart { height: 210px; }
</style>
