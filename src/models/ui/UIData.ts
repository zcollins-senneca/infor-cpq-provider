import type {Page} from './Page'
import type {Message} from './Message'
import type {Detail} from './Detail'
import type {ExternalApplication} from './ExternalApplication'
import type {DataGrid} from './DataGrid'

export interface UIData {
  Pages: Page[];
  Messages: Message[];
  ActionableMessage?: string | null;
  Details: Detail[];
  SelectionSummary: Detail[];
  ImageUrl: string | null;
  IsExecutionComplete: boolean;
  OptionToFocus: string | null;
  ConfiguredPrice?: number | null; // format: decimal
  CurrencyCode: string | null;
  ExchangeRate: number; // format: decimal
  CultureName: string | null;
  IsPartialSaveEnabled: boolean;
  SessionID: string;
  DefaultInformationPane?: string | null;
  ExternalApplications: ExternalApplication[];
  DataGrids: DataGrid[];
  TextFormattingEnabled: boolean;
}