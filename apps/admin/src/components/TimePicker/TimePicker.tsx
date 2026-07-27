import "./TimePicker.css";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  Check,
  ChevronDown,
  Clock3,
} from "lucide-react";

interface TimePickerProps {
  value: string;

  onChange: (
    value: string,
  ) => void;
}

interface TimeOption {
  value: string;
  label: string;
}

function createTimeOptions():
  TimeOption[] {
  const options:
    TimeOption[] = [];

  for (
    let hour = 0;
    hour < 24;
    hour++
  ) {
    for (
      let minute = 0;
      minute < 60;
      minute += 30
    ) {
      const hour24 =
        String(
          hour,
        ).padStart(
          2,
          "0",
        );

      const minuteText =
        String(
          minute,
        ).padStart(
          2,
          "0",
        );

      const value =
        `${hour24}:${minuteText}`;

      const period =
        hour >= 12
          ? "PM"
          : "AM";

      const displayHour =
        hour % 12 === 0
          ? 12
          : hour % 12;

      const label =
        `${displayHour}:${minuteText} ${period}`;

      options.push({
        value,
        label,
      });
    }
  }

  return options;
}

function convertStoredToDisplay(
  value: string,
): string {
  if (!value) {
    return "";
  }

  const [
    hoursText,
    minutesText,
  ] = value.split(":");

  const hour =
    Number(hoursText);

  const minute =
    Number(
      minutesText,
    );

  if (
    Number.isNaN(
      hour,
    ) ||
    Number.isNaN(
      minute,
    )
  ) {
    return "";
  }

  const period =
    hour >= 12
      ? "PM"
      : "AM";

  const displayHour =
    hour % 12 === 0
      ? 12
      : hour % 12;

  return `${displayHour}:${String(
    minute,
  ).padStart(
    2,
    "0",
  )} ${period}`;
}

function parseTypedTime(
  value: string,
): string | undefined {
  const cleaned =
    value
      .trim()
      .toUpperCase();

  /*
    24-hour format:

    18:30
  */
  const twentyFourHour =
    cleaned.match(
      /^([01]?\d|2[0-3]):([0-5]\d)$/,
    );

  if (
    twentyFourHour
  ) {
    const hour =
      String(
        Number(
          twentyFourHour[1],
        ),
      ).padStart(
        2,
        "0",
      );

    const minute =
      twentyFourHour[2];

    return `${hour}:${minute}`;
  }

  /*
    12-hour formats:

    6:30 PM
    06:30PM
  */
  const twelveHour =
    cleaned.match(
      /^(0?[1-9]|1[0-2]):([0-5]\d)\s*(AM|PM)$/,
    );

  if (
    !twelveHour
  ) {
    return undefined;
  }

  let hour =
    Number(
      twelveHour[1],
    );

  const minute =
    twelveHour[2];

  const period =
    twelveHour[3];

  if (
    period === "AM" &&
    hour === 12
  ) {
    hour = 0;
  }

  if (
    period === "PM" &&
    hour !== 12
  ) {
    hour += 12;
  }

  return `${String(
    hour,
  ).padStart(
    2,
    "0",
  )}:${minute}`;
}

function TimePicker({
  value,
  onChange,
}: TimePickerProps) {
  const containerRef =
    useRef<HTMLDivElement>(
      null,
    );

  const options =
    useMemo(
      () =>
        createTimeOptions(),
      [],
    );

  const [
    open,
    setOpen,
  ] = useState(false);

  const [
    inputValue,
    setInputValue,
  ] = useState(
    convertStoredToDisplay(
      value,
    ),
  );

  const [
    error,
    setError,
  ] = useState("");

  useEffect(() => {
    setInputValue(
      convertStoredToDisplay(
        value,
      ),
    );
  }, [value]);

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

  function applyTypedTime() {
    if (
      !inputValue.trim()
    ) {
      onChange("");
      setError("");
      return;
    }

    const parsed =
      parseTypedTime(
        inputValue,
      );

    if (!parsed) {
      setError(
        "Use 6:30 PM or 18:30",
      );

      return;
    }

    setError("");

    onChange(parsed);

    setInputValue(
      convertStoredToDisplay(
        parsed,
      ),
    );
  }

  function handleSelect(
    option: TimeOption,
  ) {
    onChange(
      option.value,
    );

    setInputValue(
      option.label,
    );

    setError("");

    setOpen(false);
  }

  return (
    <div
      className="time-picker"
      ref={
        containerRef
      }
    >
      <div className="time-input-shell">
        <Clock3
          size={18}
        />

        <input
          type="text"
          value={
            inputValue
          }
          placeholder="6:30 PM or 18:30"
          onChange={(
            event,
          ) =>
            setInputValue(
              event.target
                .value,
            )
          }
          onBlur={
            applyTypedTime
          }
          onKeyDown={(
            event,
          ) => {
            if (
              event.key ===
              "Enter"
            ) {
              event.preventDefault();

              applyTypedTime();

              setOpen(false);
            }
          }}
        />

        <button
          type="button"
          className="time-open-button"
          onClick={() =>
            setOpen(
              (current) =>
                !current,
            )
          }
          aria-label="Open time picker"
        >
          <ChevronDown
            size={17}
          />
        </button>
      </div>

      {error && (
        <span className="time-picker-error">
          {error}
        </span>
      )}

      {open && (
        <div className="time-picker-popover">
          <div className="time-picker-header">
            <Clock3
              size={17}
            />

            Select Start Time
          </div>

          <div className="time-picker-options">
            {options.map(
              (option) => {
                const selected =
                  option.value ===
                  value;

                return (
                  <button
                    type="button"
                    key={
                      option.value
                    }
                    className={
                      selected
                        ? "time-option selected"
                        : "time-option"
                    }
                    onMouseDown={(
                      event,
                    ) =>
                      event.preventDefault()
                    }
                    onClick={() =>
                      handleSelect(
                        option,
                      )
                    }
                  >
                    <span>
                      {
                        option.label
                      }
                    </span>

                    {selected && (
                      <Check
                        size={16}
                      />
                    )}
                  </button>
                );
              },
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default TimePicker;