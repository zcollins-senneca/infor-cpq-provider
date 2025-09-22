import type {AutoContinueMode} from './AutoContinueMode'
import type {ScreenOptionValue} from './ScreenOptionValue'
import type {ContentValue} from './ContentValue'
import type {Column} from './Column'
import type {Range as ScreenOptionRange} from './Range'
import type {DataType} from '../configservice/DataType'

export interface ScreenOption {
  ID: string;
  Name: string;
  Caption: string | null;
  Type: DataType;
  MaxColumnSpan: number; // format: int32
  Value: string;
  DisplayValue: string | null;
  IsRequired: boolean;
  IsEnabled: boolean;
  IsVisible: boolean;
  AutoContinueMode: AutoContinueMode;
  IsHighlighted: boolean;
  Tooltip: string | null;
  InformationMessage: string | null;
  ApplicationLink: string | null;
  InformationLink: string | null;
  ExternalApplicationTargetName: string | null;
  ExternalApplicationButtonType: string | null;
  ExternalApplicationButtonCaption: string | null;
  DisplayType: string;
  DisplayPrecision: string | null;
  DisplayFormat: string | null;
  IsPinnable: boolean;
  IsPinnableAcross: boolean;
  IsPinned: boolean;
  IsGlobalPinned: boolean;
  IsOverridden: boolean;
  IsDisplayableInRapidEntry: boolean;
  Ranges: ScreenOptionRange[];
  SelectableValues: ScreenOptionValue[];
  ContentValue: ContentValue;
  Columns: Column[];
}