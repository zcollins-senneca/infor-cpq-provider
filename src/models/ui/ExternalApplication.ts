import type {ExternalApplicationMessage} from './ExternalApplicationMessage'

export interface ExternalApplication {
  Name: string;
  Url: string | null;
  TabCaption: string | null;
  WaitForMessage: boolean;
  Messages: ExternalApplicationMessage[];
}