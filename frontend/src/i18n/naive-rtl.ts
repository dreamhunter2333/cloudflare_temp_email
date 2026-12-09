import {
  unstableAlertRtl,
  unstableAvatarGroupRtl,
  unstableBadgeRtl,
  unstableButtonGroupRtl,
  unstableButtonRtl,
  unstableCardRtl,
  unstableCheckboxRtl,
  unstableCollapseRtl,
  unstableCollapseTransitionRtl,
  unstableDataTableRtl,
  unstableDialogRtl,
  unstableDrawerRtl,
  unstableDynamicInputRtl,
  unstableFlexRtl,
  unstableInputNumberRtl,
  unstableInputOtpRtl,
  unstableInputRtl,
  unstableListRtl,
  unstableMessageRtl,
  unstableNotificationRtl,
  unstablePageHeaderRtl,
  unstablePaginationRtl,
  unstablePopoverRtl,
  unstableRadioRtl,
  unstableRowRtl,
  unstableScrollbarRtl,
  unstableSelectRtl,
  unstableSpaceRtl,
  unstableStatisticRtl,
  unstableStepsRtl,
  unstableTableRtl,
  unstableTabsRtl,
  unstableTagRtl,
  unstableThingRtl,
  unstableTreeRtl,
  unstableTreeSelectRtl,
  unstableUploadsRtl,
} from 'naive-ui'

import type { RtlProp } from 'naive-ui/es/config-provider/src/internal-interface'

// naive-ui exposes each component's RTL item ({ name, style }) as an
// `unstable<Name>Rtl` export. Import them by name so unused components can be
// tree-shaken, and pass them to NConfigProvider as a list.
export const naiveRtl = [
  unstableAlertRtl, unstableAvatarGroupRtl, unstableBadgeRtl, unstableButtonGroupRtl, unstableButtonRtl, unstableCardRtl, unstableCheckboxRtl, unstableCollapseRtl, unstableCollapseTransitionRtl, unstableDataTableRtl, unstableDialogRtl, unstableDrawerRtl, unstableDynamicInputRtl, unstableFlexRtl, unstableInputNumberRtl, unstableInputOtpRtl, unstableInputRtl, unstableListRtl, unstableMessageRtl, unstableNotificationRtl, unstablePageHeaderRtl, unstablePaginationRtl, unstablePopoverRtl, unstableRadioRtl, unstableRowRtl, unstableScrollbarRtl, unstableSelectRtl, unstableSpaceRtl, unstableStatisticRtl, unstableStepsRtl, unstableTableRtl, unstableTabsRtl, unstableTagRtl, unstableThingRtl, unstableTreeRtl, unstableTreeSelectRtl, unstableUploadsRtl,
] as unknown as RtlProp
