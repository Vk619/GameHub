import * as XLSX from "xlsx";
import type { ExportColumn, ExportFileOptions } from "./exportTypes";

function normalizeFileName(
  fileName: string,
  extension: "csv" | "xlsx",
) {
  const cleanName = fileName
    .trim()
    .replace(/[\\/:*?"<>|]+/g, "-")
    .replace(/\s+/g, "_");

  return cleanName.toLowerCase().endsWith(`.${extension}`)
    ? cleanName
    : `${cleanName}.${extension}`;
}

function triggerDownload(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");

  anchor.href = url;
  anchor.download = fileName;

  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();

  URL.revokeObjectURL(url);
}

function escapeCsvValue(value: unknown) {
  if (value === null || value === undefined) {
    return "";
  }

  const text = String(value);

  if (text.includes(",") || text.includes('"') || text.includes("\n")) {
    return `"${text.replace(/"/g, '""')}"`;
  }

  return text;
}

export function exportRowsToCsv<T>(
  rows: T[],
  columns: ExportColumn<T>[],
  options: ExportFileOptions,
) {
  const header = columns
    .map((column) => escapeCsvValue(column.header))
    .join(",");

  const body = rows.map((row) =>
    columns
      .map((column) => escapeCsvValue(column.value(row)))
      .join(","),
  );

  const csv = [header, ...body].join("\n");

  const blob = new Blob(
    [`\uFEFF${csv}`],
    { type: "text/csv;charset=utf-8" },
  );

  triggerDownload(
    blob,
    normalizeFileName(options.fileName, "csv"),
  );
}

export function exportRowsToExcel<T>(
  rows: T[],
  columns: ExportColumn<T>[],
  options: ExportFileOptions,
  sheetName = "Data",
) {
  const data = rows.map((row) => {
    const record: Record<string, unknown> = {};

    columns.forEach((column) => {
      record[column.header] = column.value(row) ?? "";
    });

    return record;
  });

  const worksheet = XLSX.utils.json_to_sheet(data);

  const workbook = XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(
    workbook,
    worksheet,
    sheetName.slice(0, 31),
  );

  XLSX.writeFile(
    workbook,
    normalizeFileName(options.fileName, "xlsx"),
  );
}