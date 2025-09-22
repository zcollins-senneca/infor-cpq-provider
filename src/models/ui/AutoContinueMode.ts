export const AutoContinueMode = {
  None: 0,
  AutoContinueAndStay: 1,
  AutoContinueAndMove: 2,
}

export type AutoContinueMode = (typeof AutoContinueMode)[keyof typeof AutoContinueMode];