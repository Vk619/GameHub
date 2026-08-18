import { Download, FileSpreadsheet } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import {
  formatLocalDate,
  formatRangeForFileName,
  getDateRangeForPreset,
  isDateWithinRange,
} from "../../utils/export/dateRangeUtils";
import type { ExportColumn, ExportDatePreset, ExportDateRange } from "../../utils/export/exportTypes";
import { exportRowsToCsv, exportRowsToExcel } from "../../utils/export/exportUtils";
import "./ExportToolbar.css";

interface ExportToolbarProps<T> {
  rows: T[];
  columns: ExportColumn<T>[];
  moduleName: string;
  sheetName?: string;
  initialPreset?: ExportDatePreset;
  getRowDate: (row: T) => Date | string;
  onFilteredRowsChange?: (rows: T[]) => void;
}

function todayText() {
  return formatLocalDate(new Date());
}

export default function ExportToolbar<T>({
  rows, columns, moduleName, sheetName, initialPreset = "today",
  getRowDate, onFilteredRowsChange,
}: ExportToolbarProps<T>) {
  const [preset, setPreset] = useState<ExportDatePreset>(initialPreset);
  const [customRange, setCustomRange] = useState<ExportDateRange>({
    startDate: todayText(), endDate: todayText(),
  });

  const range = useMemo(
    () => getDateRangeForPreset(preset, customRange),
    [preset, customRange],
  );

  const customRangeInvalid =
    preset === "custom" &&
    (!customRange.startDate || !customRange.endDate || customRange.startDate > customRange.endDate);

  const filteredRows = useMemo(() => {
    if (customRangeInvalid) return [];
    return rows.filter((row) => isDateWithinRange(getRowDate(row), range));
  }, [rows, range, customRangeInvalid]);

  useEffect(() => {
    onFilteredRowsChange?.(filteredRows);
  }, [filteredRows, onFilteredRowsChange]);

  const fileName = `ZAMZ_${moduleName}_${formatRangeForFileName(range)}`;

  return (
    <section className="export-toolbar">
      <div className="export-toolbar__filters">
        <label>
          <span>Export period</span>
          <select value={preset} onChange={(event) => setPreset(event.target.value as ExportDatePreset)}>
            <option value="all">All Dates</option>
            <option value="today">Today</option>
            <option value="yesterday">Yesterday</option>
            <option value="last7days">Last 7 Days</option>
            <option value="thisMonth">This Month</option>
            <option value="custom">Custom Range</option>
          </select>
        </label>

        {preset === "custom" && (
          <>
            <label>
              <span>Start date</span>
              <input type="date" value={customRange.startDate}
                onChange={(event) => setCustomRange((current) => ({ ...current, startDate: event.target.value }))} />
            </label>
            <label>
              <span>End date</span>
              <input type="date" value={customRange.endDate}
                onChange={(event) => setCustomRange((current) => ({ ...current, endDate: event.target.value }))} />
            </label>
          </>
        )}
      </div>

      <div className="export-toolbar__summary">
        <strong>{filteredRows.length}</strong>
        <span>records in selected period</span>
      </div>

      <div className="export-toolbar__actions">
        <button type="button" disabled={!filteredRows.length}
          onClick={() => exportRowsToCsv(filteredRows, columns, { fileName })}>
          <Download size={17} /> Export CSV
        </button>
        <button type="button" disabled={!filteredRows.length}
          onClick={() => exportRowsToExcel(filteredRows, columns, { fileName }, sheetName ?? moduleName)}>
          <FileSpreadsheet size={17} /> Export Excel
        </button>
      </div>
    </section>
  );
}