import type {CustomProperty} from './CustomProperty'

export interface ScreenOptionValue {
  Value: string;
  Caption: string | null;
  ImageLink: string | null;
  IsVisible: boolean;
  IsEnabled: boolean;
  Tooltip: string | null;
  CustomProperties: CustomProperty[];
}