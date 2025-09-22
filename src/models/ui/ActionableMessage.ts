import type {OptionSelection} from './OptionSelection'

export interface ActionableMessage {
  Title?: string | null;
  Message: string | null;
  AcceptCaption: string | null;
  RejectCaption?: string | null;
  ScreenOptionIdToFocusAfterAccept?: string | null;
  ScreenOptionIdToFocusAfterReject?: string | null;
  AcceptAssignments: OptionSelection[];
  RejectAssignments: OptionSelection[];
}