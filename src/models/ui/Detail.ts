import type {DetailElementType} from './DetailElementType'

export interface Detail {
  Caption: string | null;
  Value: string | null;
  IsHighlighted: boolean;
  Type: DetailElementType;
}