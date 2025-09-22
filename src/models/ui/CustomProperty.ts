import type {DataType} from '../configservice/DataType'

export interface CustomProperty {
  Name: string | null;
  Type: DataType;
  Value: string | null;
}