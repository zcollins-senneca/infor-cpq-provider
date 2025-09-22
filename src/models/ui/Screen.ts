import type {ScreenOption} from './ScreenOption'

export interface Screen {
  IsVisible: boolean;
  ShowCaption: boolean;
  Caption: string | null;
  ShowDescription: boolean;
  Description: string | null;
  ShowSeparator: boolean;
  ApplicationLink: string | null;
  InformationLink: string | null;
  ImageLink: string | null;
  ScreenOptions: ScreenOption[];
}