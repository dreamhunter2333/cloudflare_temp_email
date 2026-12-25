import { useBreakpoint, useMemo } from 'vooks'
import type { ComputedRef } from 'vue'

export function useIsMobile(): ComputedRef<boolean> {
  const breakpointRef = useBreakpoint({ xs: 0, s: 768 })
  return useMemo(() => {
    return breakpointRef.value === 'xs'
  })
}
