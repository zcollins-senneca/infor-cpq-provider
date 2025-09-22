import type {Screen} from './Screen'

export interface Page {
  Caption: string | null;
  IsVisible: boolean;
  Screens: Screen[];
}