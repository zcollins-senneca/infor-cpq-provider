export const MessageType = {
  Message: 0,
  Critical: 1,
  Warning: 2,
  Error: 3,
  Information: 4,
  Pause: 5,
}

export type MessageType = (typeof MessageType)[keyof typeof MessageType];