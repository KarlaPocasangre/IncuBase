import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";

function ComboBox({
  options = [],
  value = "",
  onChange,
  onOptionHover,
  placeholder = "Seleccionar...",
  className = "w-full",
  getOptionLabel,
  getOptionValue,
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");

  const containerRef = useRef(null);

  const getLabel = (option) => {
    if (getOptionLabel) return getOptionLabel(option);

    if (typeof option === "object" && option !== null) {
      return String(
        option.label ||
          option.nombre ||
          option.codigo ||
          option.codigo_nido ||
          option.value ||
          "",
      );
    }

    return String(option || "");
  };

  const getValue = (option) => {
    if (getOptionValue) return getOptionValue(option);

    if (typeof option === "object" && option !== null) {
      return option.value ?? option.id ?? option.id_nido ?? option.codigo ?? "";
    }

    return option;
  };

  const selectedOption = useMemo(() => {
    return options.find((option) => String(getValue(option)) === String(value));
  }, [options, value]);

  const selectedLabel = selectedOption ? getLabel(selectedOption) : "";

  const filteredOptions = useMemo(() => {
    return options.filter((option) =>
      getLabel(option).toLowerCase().includes(search.toLowerCase()),
    );
  }, [options, search]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!containerRef.current?.contains(event.target)) {
        setOpen(false);
        setSearch("");
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const selectOption = (option) => {
    const optionValue = getValue(option);

    onChange?.(optionValue, option);
    setSearch("");
    setOpen(false);
  };

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <div className="relative">
        <input
          value={open ? search : selectedLabel}
          onChange={(event) => {
            setSearch(event.target.value);
            setOpen(true);
          }}
          onFocus={() => {
            setSearch("");
            setOpen(true);
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();

              const selected = filteredOptions[0];

              if (selected) {
                selectOption(selected);
              }
            }

            if (event.key === "Escape") {
              setOpen(false);
              setSearch("");
            }
          }}
          placeholder={placeholder}
          className="h-12 w-full rounded-lg border border-[#D7E4E1] bg-white px-4 pr-10 text-sm text-slate-600 outline-none transition placeholder:text-slate-400 focus:border-[#0F6B3D] focus:ring-4 focus:ring-[#0F6B3D]/10"
        />

        <button
          type="button"
          onClick={() => {
            setSearch("");
            setOpen((prev) => !prev);
          }}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500"
        >
          <ChevronDown size={17} />
        </button>
      </div>

      {open && (
        <div className="absolute left-0 top-full z-50 mt-2 max-h-56 w-full overflow-y-auto rounded-lg border border-[#D7E4E1] bg-white shadow-lg">
          {filteredOptions.length > 0 ? (
            filteredOptions.map((option) => {
              const optionValue = getValue(option);
              const optionLabel = getLabel(option);

              return (
                <button
                  key={String(optionValue)}
                  type="button"
                  onMouseEnter={() => onOptionHover?.(option)}
                  onClick={() => selectOption(option)}
                  className={`block w-full px-4 py-2 text-left text-sm transition ${
                    String(optionValue) === String(value)
                      ? "bg-[#E8F1EE] font-semibold text-[#0F6B3D]"
                      : "text-slate-600 hover:bg-[#E8F1EE]"
                  }`}
                >
                  {optionLabel}
                </button>
              );
            })
          ) : (
            <p className="px-4 py-2 text-sm text-slate-400">Sin resultados</p>
          )}
        </div>
      )}
    </div>
  );
}

export default ComboBox;
