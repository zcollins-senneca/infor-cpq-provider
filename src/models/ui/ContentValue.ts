export interface ContentValue {
  ID: string | null;
  FileName: string | null;
  FileSize: number; // format: int64
  FilePath: string | null;
  FileType: string | null;
  Base64: string | null;
}