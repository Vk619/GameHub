import "./CalendarPicker.css";
import "@daypicker/react/style.css";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  CalendarDays,
  ChevronDown,
} from "lucide-react";

import {
  DayPicker,
} from "@daypicker/react";

interface CalendarPickerProps {
  value: string;
  onChange: (value: string) => void;
}

function parseStoredDate(
  value: string,
): Date | undefined {
  if (!value) {
    return undefined;
  }

  const parts =
    value.split("-");

  if (
    parts.length !== 3
  ) {
    return undefined;
  }

  const year =
    Number(parts[0]);

  const month =
    Number(parts[1]);

  const day =
    Number(parts[2]);

  const date =
    new Date(
      year,
      month - 1,
      day,
    );

  if (
    Number.isNaN(
      date.getTime(),
    )
  ) {
    return undefined;
  }

  return date;
}

function dateToStoredValue(
  date: Date,
): string {
  const year =
    date.getFullYear();

  const month =
    String(
      date.getMonth() + 1,
    ).padStart(2, "0");

  const day =
    String(
      date.getDate(),
    ).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function dateToInputValue(
  date: Date,
): string {
  const day =
    String(
      date.getDate(),
    ).padStart(2, "0");

  const month =
    String(
      date.getMonth() + 1,
    ).padStart(2, "0");

  const year =
    date.getFullYear();

  return `${day}/${month}/${year}`;
}

function parseTypedDate(
  value: string,
): Date | undefined {
  const cleaned =
    value.trim();

  /*
    Supports:

    27/07/2026
    27-07-2026
  */
  const match =
    cleaned.match(
      /^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/,
    );

  if (!match) {
    return undefined;
  }

  const day =
    Number(match[1]);

  const month =
    Number(match[2]);

  const year =
    Number(match[3]);

  const date =
    new Date(
      year,
      month - 1,
      day,
    );

  /*
    Prevent invalid values
    like 31/02/2026.
  */
  if (
    date.getFullYear() !==
      year ||
    date.getMonth() !==
      month - 1 ||
    date.getDate() !==
      day
  ) {
    return undefined;
  }

  return date;
}

function getTodayStart():
  Date {
  const today =
    new Date();

  today.setHours(
    0,
    0,
    0,
    0,
  );

  return today;
}

function CalendarPicker({
  value,
  onChange,
}: CalendarPickerProps) {
  const containerRef =
    useRef<HTMLDivElement>(
      null,
    );

  const selectedDate =
    useMemo(
      () =>
        parseStoredDate(
          value,
        ),
      [value],
    );

  const [
    inputValue,
    setInputValue,
  ] = useState(
    selectedDate
      ? dateToInputValue(
          selectedDate,
        )
      : "",
  );

  const [
    open,
    setOpen,
  ] = useState(false);

  const [
    error,
    setError,
  ] = useState("");

  useEffect(() => {
    if (
      selectedDate
    ) {
      setInputValue(
        dateToInputValue(
          selectedDate,
        ),
      );
    } else if (
      !value
    ) {
      setInputValue("");
    }
  }, [
    value,
    selectedDate,
  ]);

  useEffect(() => {
    function handleOutsideClick(
      event: MouseEvent,
    ) {
      if (
        containerRef.current &&
        !containerRef.current.contains(
          event.target as Node,
        )
      ) {
        setOpen(false);
      }
    }

    document.addEventListener(
      "mousedown",
      handleOutsideClick,
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handleOutsideClick,
      );
    };
  }, []);

  function applyTypedDate() {
    if (
      !inputValue.trim()
    ) {
      onChange("");
      setError("");
      return;
    }

    const date =
      parseTypedDate(
        inputValue,
      );

    if (!date) {
      setError(
        "Use DD/MM/YYYY",
      );

      return;
    }

    const today =
      getTodayStart();

    if (
      date.getTime() <
      today.getTime()
    ) {
      setError(
        "Past dates are not allowed.",
      );

      return;
    }

    setError("");

    onChange(
      dateToStoredValue(
        date,
      ),
    );
  }

  function handleCalendarSelect(
    date:
      | Date
      | undefined,
  ) {
    if (!date) {
      return;
    }

    setInputValue(
      dateToInputValue(
        date,
      ),
    );

    setError("");

    onChange(
      dateToStoredValue(
        date,
      ),
    );

    setOpen(false);
  }

  return (
    <div
      className="calendar-picker"
      ref={
        containerRef
      }
    >
      <div className="calendar-input-shell">
        <CalendarDays
          size={18}
        />

        <input
          type="text"
          value={
            inputValue
          }
          placeholder="DD/MM/YYYY"
          inputMode="numeric"
          onChange={(
            event,
          ) =>
            setInputValue(
              event.target
                .value,
            )
          }
          onBlur={
            applyTypedDate
          }
          onKeyDown={(
            event,
          ) => {
            if (
              event.key ===
              "Enter"
            ) {
              event.preventDefault();

              applyTypedDate();

              setOpen(false);
            }
          }}
        />

        <button
          type="button"
          className="calendar-open-button"
          onClick={() =>
            setOpen(
              (current) =>
                !current,
            )
          }
          aria-label="Open calendar"
        >
          <ChevronDown
            size={17}
          />
        </button>
      </div>

      {error && (
        <span className="calendar-error">
          {error}
        </span>
      )}

      {open && (
        <div className="calendar-popover">
          <DayPicker
            mode="single"
            required={false}
            selected={
              selectedDate
            }
            onSelect={
              handleCalendarSelect
            }
            disabled={{
              before:
                getTodayStart(),
            }}
            defaultMonth={
              selectedDate ??
              new Date()
            }
            showOutsideDays
          />
        </div>
      )}
    </div>
  );
}

export default CalendarPicker;