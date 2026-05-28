import { CalendarDays } from "lucide-react";
import { useMemo, useRef } from "react";

function getCurrentDateTimeLocal() {
  const now = new Date();

  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  const hours = String(now.getHours()).padStart(2, "0");
  const minutes = String(now.getMinutes()).padStart(2, "0");

  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

function DateTimeInput({
  label,
  name,
  value,
  onChange,
  required = false,
  max,
  min,
  disabled = false,
  disableFutureDates = true,
}) {
  const inputRef = useRef(null);

  const maxDateTime = useMemo(() => {
    if (max) return max;
    if (disableFutureDates) return getCurrentDateTimeLocal();

    return undefined;
  }, [max, disableFutureDates]);

  const abrirCalendario = () => {
    if (!inputRef.current || disabled) return;

    if (typeof inputRef.current.showPicker === "function") {
      inputRef.current.showPicker();
    } else {
      inputRef.current.focus();
    }
  };

  return (
    <div>
      {label && (
        <label className="mb-2 block text-sm font-semibold text-[#111827]">
          {label}
        </label>
      )}

      <div className="relative">
        <input
          ref={inputRef}
          type="datetime-local"
          name={name}
          value={value}
          onChange={onChange}
          required={required}
          max={maxDateTime}
          min={min}
          disabled={disabled}
          className="input-base pr-10 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
        />

        <button
          type="button"
          onClick={abrirCalendario}
          disabled={disabled}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-[#6B7280] transition hover:text-[#007A4D] disabled:cursor-not-allowed disabled:opacity-50"
          aria-label="Abrir selector de fecha y hora"
        >
          <CalendarDays size={17} />
        </button>
      </div>
    </div>
  );
}

export default DateTimeInput;
