<template>
    <div class="mail-boundary">
        <div v-if="useFallback" class="mail-document" :dir="contentDir" v-html="htmlContent"></div>
        <div v-else ref="shadowHost" class="mail-document" :dir="contentDir"></div>
    </div>
</template>

<script setup>
import { computed, ref, watch, onMounted, onBeforeUnmount } from 'vue';

const props = defineProps({
    htmlContent: {
        type: String,
        required: true,
    },
    isDark: {
        type: Boolean,
        default: false,
    },
});

/**
 * Direction of the mail body. It comes from the email itself (dir on <html> or <body>),
 * never from the interface language, so switching the UI to Arabic does not flip
 * a mail that declares no direction. Emails without a declaration stay LTR.
 */
const contentDir = computed(() => {
    const doc = new DOMParser().parseFromString(props.htmlContent, 'text/html');
    const declared = (doc.documentElement.dir || doc.body?.dir || '').toLowerCase();
    return ['ltr', 'rtl', 'auto'].includes(declared) ? declared : 'ltr';
});

const shadowHost = ref(null);
let shadowRoot = null;
const useFallback = ref(false);

/**
 * Renders content into Shadow DOM with fallback to v-html
 */
const renderShadowDom = () => {
    if (!shadowHost.value && !useFallback.value) return;

    try {
        // Don't attempt to use Shadow DOM if already in fallback mode
        if (useFallback.value) return;

        // Initialize Shadow DOM if not already created
        if (!shadowRoot && shadowHost.value) {
            try {
                shadowRoot = shadowHost.value.attachShadow({ mode: 'open' });
            } catch (error) {
                console.warn('Shadow DOM not supported, falling back to v-html:', error);
                useFallback.value = true;
                return;
            }
        }

        // Update content if Shadow DOM exists
        if (shadowRoot) {
            shadowRoot.innerHTML = props.htmlContent;
        }
    } catch (error) {
        console.error('Failed to render Shadow DOM, falling back to v-html:', error);
        useFallback.value = true;
    }
};

// Initial render when component is mounted
onMounted(() => {
    // Check if Shadow DOM is supported in this browser
    if (typeof Element.prototype.attachShadow !== 'function') {
        console.warn('Shadow DOM is not supported in this browser, using v-html fallback');
        useFallback.value = true;
        return;
    }

    renderShadowDom();
});

// Clean up resources when component is unmounted
onBeforeUnmount(() => {
    if (shadowRoot) {
        shadowRoot.innerHTML = '';
    }
    shadowRoot = null;
});

// Update Shadow DOM when htmlContent or dark mode changes
watch(() => [props.htmlContent, props.isDark], () => {
    renderShadowDom();
}, { flush: 'post' });
</script>

<style scoped>
.mail-boundary {
    all: initial;
    display: block;
    width: 100%;
    color-scheme: normal;
    color: CanvasText;
    background-color: Canvas;
}
</style>
