import { Filter, Fence, Shell } from "lucide-react";

import ClearButton from "../common/ClearButton";
import DateTimeInput from "../common/DateTimeInput";

function ReportFilters({
  filters,
  corralesOptions,
  especiesOptions,
  onChange,
  onClear,
  showCorral = true,
  showEspecie = true,
  loadingCatalogos = false,
}) {
  return (
    <section className="rounded-2xl border border-[#D8E5DF] bg-white p-5 shadow-sm">
      <div className="mb-4 flex flex-col gap-1">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#E9F5F1]">
            <Filter className="h-4 w-4 text-[#0F6B3D]" />
          </span>

          <h3 className="text-base font-bold text-[#163832]">
            Filtros del reporte
          </h3>
        </div>

        <p className="pl-10 text-xs text-gray-500">
          Ajusta el rango de fecha y los criterios antes de generar la vista
          previa.
        </p>
      </div>

      <div
        className={`grid grid-cols-1 gap-4 ${
          showCorral && showEspecie
            ? "lg:grid-cols-[1fr_1fr_1fr_1fr_auto]"
            : "lg:grid-cols-[1fr_1fr_1fr_auto]"
        }`}
      >
        <DateTimeInput
          label="Fecha inicio"
          name="fechaInicio"
          value={filters.fechaInicio}
          onChange={onChange}
          max={filters.fechaFin || undefined}
        />

        <DateTimeInput
          label="Fecha fin"
          name="fechaFin"
          value={filters.fechaFin}
          onChange={onChange}
          min={filters.fechaInicio || undefined}
        />

        {showCorral && (
          <div>
            <label className="mb-2 block text-sm font-semibold text-[#111827]">
              Corral
            </label>

            <div className="relative">
              <Fence className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />

              <select
                name="corral"
                value={filters.corral}
                onChange={onChange}
                disabled={loadingCatalogos}
                className="select-base input-icon-left disabled:cursor-not-allowed disabled:opacity-60"
              >
                {corralesOptions.map((corral) => (
                  <option key={corral} value={corral}>
                    {corral}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        {showEspecie && (
          <div>
            <label className="mb-2 block text-sm font-semibold text-[#111827]">
              Especie
            </label>

            <div className="relative">
              <Shell className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />

              <select
                name="especie"
                value={filters.especie}
                onChange={onChange}
                disabled={loadingCatalogos}
                className="select-base input-icon-left disabled:cursor-not-allowed disabled:opacity-60"
              >
                {especiesOptions.map((especie) => (
                  <option key={especie} value={especie}>
                    {especie}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        <div className="flex items-end">
          <ClearButton
            onClick={onClear}
            variant="filters"
            className="w-full lg:w-auto"
          >
            Limpiar
          </ClearButton>
        </div>
      </div>
    </section>
  );
}

export default ReportFilters;
