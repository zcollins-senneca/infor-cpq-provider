export const DataType = {
  String: 0,
  Number: 1,
  Boolean: 2,
  DateTime: 3,
  StringArray: 4,
  NumberArray: 5,
  BooleanArray: 6,
  Collection: 7,
  CollectionArray: 8,
  ArrayArray: 9,
  UnassignedArray: 10,
  Unassigned: 11,
  DateTimeArray: 12,
  Content: 13,
}

export type DataType = (typeof DataType)[keyof typeof DataType];