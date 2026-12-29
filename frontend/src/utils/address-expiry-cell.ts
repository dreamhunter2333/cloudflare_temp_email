import { h, onBeforeUnmount, onMounted, ref } from 'vue';
import AddressExpiryBadge from '../components/AddressExpiryBadge.vue';

/**
 * Provides a lifecycle-managed reactive timestamp (in ms) so mailbox expiry
 * status indicators update automatically if a deadline passes while open.
 */
export const useNowMs = (intervalMs: number = 10_000) => {
    const nowMs = ref(Date.now());
    let timer: ReturnType<typeof setInterval> | null = null;

    onMounted(() => {
        timer = setInterval(() => {
            nowMs.value = Date.now();
        }, intervalMs);
    });

    onBeforeUnmount(() => {
        if (timer !== null) {
            clearInterval(timer);
            timer = null;
        }
    });

    return nowMs;
};

/**
 * Renders the `expires_at` cell for mailbox tables using AddressExpiryBadge,
 * highlighting permanent, active, expiring-soon, and expired mailboxes.
 */
export const renderAddressExpiryCell = (
    expiresAt: string | null | undefined,
    useUTCDate: boolean,
    t: (key: string) => string,
    nowMs: number = Date.now(),
) => {
    return h(AddressExpiryBadge, {
        expiresAt,
        useUtcDate: useUTCDate,
        nowMs,
        neverLabel: t('neverExpires'),
        expiredLabel: t('expiredPendingDeletion'),
    });
};
