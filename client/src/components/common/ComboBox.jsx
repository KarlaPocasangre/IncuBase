import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";

function ComboBox({
  options = [],
  value = "",
  onChange,
  onOptionHover,
  placeholder = "Seleccionar...",
  className = "w-full",
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");

  const containerRef = useRef(null);

  const filteredOptions = useMemo(() => {
    return options.filter((option) =>
      String(option).toLowerCase().includes(search.toLowerCase()),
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

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <div className="relative">
        <input
          value={open ? search : value}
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

              const selectedOption = filteredOptions[0] || search;

              if (selectedOption) {
                onChange?.(selectedOption);
                setSearch("");
                setOpen(false);
              }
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
        <div className="absolute left-0 top-full z-50 mt-2 max-h-48 w-full overflow-y-auto rounded-lg border border-[#D7E4E1] bg-white shadow-lg">
          {filteredOptions.length > 0 ? (
            filteredOptions.map((option) => (
              <button
                key={option}
                type="button"
                onMouseEnter={() => onOptionHover?.(option)}
                onClick={() => {
                  onChange?.(option);
                  setSearch("");
                  setOpen(false);
                }}
                className="block w-full px-4 py-2 text-left text-sm text-slate-600 transition hover:bg-[#E8F1EE]"
              >
                {option}
              </button>
            ))
          ) : (
            <p className="px-4 py-2 text-sm text-slate-400">Sin resultados</p>
          )}
        </div>
      )}
    </div>
  );
}

export default ComboBox;