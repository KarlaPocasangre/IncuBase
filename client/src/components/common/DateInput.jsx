import { CalendarDays } from "lucide-react";
import { useRef } from "react";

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
  ...props
}) {
  const inputRef = useRef(null);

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
          max={max}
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
