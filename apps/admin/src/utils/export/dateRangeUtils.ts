import type { ExportDatePreset, ExportDateRange } from "./exportTypes";

export function formatLocalDate(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getDateRangeForPreset(
  preset: ExportDatePreset,
  customRange?: ExportDateRange,
): ExportDateRange {
  const today = new Date();
  const todayText = formatLocalDate(today);

  if (preset === "all") {
    return { startDate: "0001-01-01", endDate: "9999-12-31" };
  }
  if (preset === "today") {
    return { startDate: todayText, endDate: todayText };
  }
  if (preset === "yesterday") {
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const value = formatLocalDate(yesterday);
    return { startDate: value, endDate: value };
  }
  if (preset === "last7days") {
    const start = new Date(today);
    start.setDate(start.getDate() - 6);
    return { startDate: formatLocalDate(start), endDate: todayText };
  }
  if (preset === "thisMonth") {
    const start = new Date(today.getFullYear(), today.getMonth(), 1);
    return { startDate: formatLocalDate(start), endDate: todayText };
  }
  return customRange ?? { startDate: todayText, endDate: todayText };
}

function parseDateValue(value: Date | string) {
  if (value instanceof Date) return value;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (m) {
    const [, year, month, day] = m;
    return new Date(Number(year), Number(month)-1, Number(day));
  }
  return new Date(value);
}

export function isDateWithinRange(value: Date | string, range: ExportDateRange) {
  const date = parseDateValue(value);
  if (Number.isNaN(date.getTime())) return false;
  const dateText = formatLocalDate(date);
  return dateText >= range.startDate && dateText <= range.endDate;
}

export function formatRangeForFileName(range: ExportDateRange) {
  if (range.startDate === "0001-01-01" && range.endDate === "9999-12-31") {
    return "All_Dates";
  }
  return range.startDate === range.endDate
    ? range.startDate
    : `${range.startDate}_to_${range.endDate}`;
}