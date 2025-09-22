import type {MessageType} from './MessageType'

export interface Message {
  Type: MessageType;
  Value: string | null;
  Title?: string | null;
}