/**
 * Browser-based CSV processing module.
 * Executes 100% locally in the client with zero server uploads.
 */

export {
  CsvValidationError,
  MAX_CSV_FILE_SIZE_BYTES,
  MAX_PREVIEW_ROWS,
  formatFileSize,
  parseCsvFileToDataset,
} from "./parser";
