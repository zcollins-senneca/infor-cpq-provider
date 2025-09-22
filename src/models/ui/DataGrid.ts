import type {DataGridRow} from './DataGridRow'
import type {DataGridColumn} from './DataGridColumn'

export interface DataGrid {
  TabName: string | null;
  DataGridRows: DataGridRow[];
  DataGridColumns: DataGridColumn[];
}