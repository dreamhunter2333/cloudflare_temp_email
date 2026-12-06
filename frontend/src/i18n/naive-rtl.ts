import * as naive from 'naive-ui'

import type { RtlProp } from 'naive-ui/es/config-provider/src/internal-interface'

// naive-ui exposes each component's RTL item ({ name, style }) as an
// `unstable<Name>Rtl` export. NConfigProvider takes them as a list.
export const naiveRtl = Object.entries(naive)
  .filter(([key]) => key.startsWith('unstable') && key.endsWith('Rtl'))
  .map(([, item]) => item) as unknown as RtlProp
