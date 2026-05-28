import { CalendarDays } from "lucide-react";
import { useMemo, useRef } from "react";

function getTodayDate() {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function DateInput({
  label,
  name,
  value,
  onChange,
  required = false,
  min,
  max,
  disabled = false,
  placeholder = "",
  disableFutureDates = true,
  ...props
}) {
  const inputRef = useRef(null);

  const maxDate = useMemo(() => {
    if (max) return max;
    if (disableFutureDates) return getTodayDate();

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
          type="date"
          name={name}
          value={value}
          onChange={onChange}
          required={required}
          min={min}
          max={maxDate}
          disabled={disabled}
          placeholder={placeholder}
          className="input-base pr-10 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
          {...props}
        />

        <button
          type="button"
          onClick={abrirCalendario}
          disabled={disabled}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-[#6B7280] transition hover:text-[#007A4D] disabled:cursor-not-allowed disabled:opacity-50"
          aria-label="Abrir calendario"
        >
          <CalendarDays size={17} />
        </button>
      </div>
    </div>
  );
}

export default DateInput;
