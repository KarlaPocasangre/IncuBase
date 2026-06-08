import { Check, Fence, Lock, MapPin } from "lucide-react";
import ClearButton from "../common/ClearButton";
import SaveButton from "../common/SaveButton";
import CorralGrid from "../corral/CorralGrid";

export default function SeleccionPosicionCard({
  form,
  onChange,
  onClear,
  onSave,
  resetGridKey,
  posicionesOcupadas = [],
  corrales = [],
}) {
  const hayCorralSeleccionado = Boolean(form.corral);

  const handleSelect = (celda) => {
    if (!hayCorralSeleccionado) return;

    onChange("posicion", celda);
  };

  const posicionSeleccionada = form.posicion
    ? `${form.posicion.fila}${String(form.posicion.col).padStart(2, "0")}`
    : "Sin seleccionar";

  return (
    <div className="w-full min-w-0 overflow-hidden rounded-2xl border border-[#BFD8D2] bg-white px-4 py-5 shadow-md sm:px-6 sm:py-6">
      <div className="flex min-w-0 items-start gap-3">
        <MapPin className="mt-1 h-5 w-5 shrink-0 text-[#007A4D]" />

        <div className="min-w-0">
          <h3 className="text-base font-bold text-[#111827]">
            Selección de posición
          </h3>

          <p className="mt-1 text-sm leading-5 text-[#6B7280]">
            Primero selecciona un corral activo para habilitar la cuadrícula de
            posiciones.
          </p>
        </div>
      </div>

      <div className="mt-5 w-full max-w-[320px]">
        <label className="mb-2 block text-sm font-semibold text-[#111827]">
          Corral
        </label>

        <div className="relative min-w-0">
          <Fence className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />

          <select
            value={form.corral}
            onChange={(event) => onChange("corral", event.target.value)}
            className="select-base input-icon-left w-full truncate"
          >
            <option value="" disabled>
              Selecciona el corral
            </option>

            {corrales.map((corral) => (
              <option
                key={String(corral.id_corral)}
                value={String(corral.id_corral)}
              >
                {corral.codigo} - {corral.ubicacion}
              </option>
            ))}
          </select>
        </div>
      </div>

      {!hayCorralSeleccionado ? (
        <EmptyCorralSelectionState />
      ) : (
        <>
          <div className="mt-6 w-full min-w-0">
            <div className="incubase-scroll w-full overflow-x-auto overflow-y-hidden pb-3">
              <div className="min-w-[560px]">
                <div className="flex justify-center">
                  <CorralGrid
                    key={`${resetGridKey}-${form.corral}`}
                    selected={form.posicion}
                    onSelect={handleSelect}
                    posicionesOcupadas={posicionesOcupadas}
                  />
                </div>
              </div>
            </div>
          </div>

          {posicionesOcupadas.length >= 48 && (
            <p className="mt-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">
              Este corral ya está lleno. No se pueden registrar más nidos.
            </p>
          )}

          <LeyendaGrid />

          <div className="mt-5 rounded-2xl border border-[#D8E5DF] bg-[#F8FCFA] p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
              Posición seleccionada
            </p>

            <div className="mt-2 flex min-w-0 flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-lg font-bold text-[#163832]">
                {posicionSeleccionada}
              </p>

              <span
                className={`w-fit rounded-full border px-3 py-1 text-xs font-semibold ${
                  form.posicion
                    ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                    : "border-gray-200 bg-gray-50 text-gray-500"
                }`}
              >
                {form.posicion ? "Disponible para registro" : "Pendiente"}
              </span>
            </div>

            <p className="mt-2 text-xs leading-5 text-gray-500">
              Esta posición se asociará al nido al guardar el registro.
            </p>
          </div>

          <div className="mt-5 rounded-2xl border border-[#D8E5DF] bg-white p-4">
            <p className="mb-3 text-sm leading-5 text-gray-500">
              Verifica los datos del nido y la posición seleccionada antes de
              guardar.
            </p>

            <div className="flex flex-col gap-3 sm:flex-row">
              <ClearButton
                variant="form"
                className="w-full sm:flex-1"
                onClick={onClear}
              >
                Limpiar formulario
              </ClearButton>

              <SaveButton
                type="button"
                className="w-full sm:flex-1"
                onClick={onSave}
              >
                Guardar registro
              </SaveButton>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function EmptyCorralSelectionState() {
  return (
    <div className="mt-8 flex min-h-[300px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#D8E5DF] bg-[#F8FCFA] px-4 text-center sm:min-h-[430px] sm:px-6">
      <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-[#7A8A86] shadow-sm sm:h-20 sm:w-20">
        <Fence size={38} strokeWidth={1.6} />
      </div>

      <h3 className="text-[17px] font-semibold text-[#163832] sm:text-[18px]">
        Selecciona un corral
      </h3>

      <p className="mt-2 max-w-[360px] text-sm leading-6 text-[#6B7280]">
        Debes seleccionar un corral activo antes de elegir una posición para el
        nido.
      </p>
    </div>
  );
}

function LeyendaGrid() {
  return (
    <div className="mt-5 grid grid-cols-1 gap-3 rounded-2xl border border-[#D8E5DF] bg-[#F8FCFA] p-4 sm:grid-cols-2 lg:grid-cols-4">
      <LeyendaItem
        color="bg-white"
        border="border-[#D7E4E0]"
        iconBg="bg-emerald-50"
        label="Clara disponible"
      />

      <LeyendaItem
        color="bg-[#BFD8D2]"
        border="border-[#BFD8D2]"
        iconBg="bg-blue-50"
        label="Casilla alterna"
      />

      <div className="flex min-w-0 items-center gap-2">
        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-[#0F6B3D] bg-[#0F6B3D]">
          <Check className="h-3 w-3 text-white" />
        </span>

        <span className="text-xs font-semibold text-gray-500">
          Seleccionada
        </span>
      </div>

      <div className="flex min-w-0 items-center gap-2">
        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-amber-200 bg-amber-50">
          <Lock className="h-3 w-3 text-amber-600" />
        </span>

        <span className="text-xs font-semibold text-gray-500">
          Alterna bloqueada
        </span>
      </div>
    </div>
  );
}

function LeyendaItem({ color, border, iconBg, label }) {
  return (
    <div className="flex min-w-0 items-center gap-2">
      <span
        className={`relative h-5 w-5 shrink-0 rounded-md border ${color} ${border}`}
      >
        <span
          className={`absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full ${iconBg} ring-1 ring-white`}
        />
      </span>

      <span className="text-xs font-semibold text-gray-500">{label}</span>
    </div>
  );
}
