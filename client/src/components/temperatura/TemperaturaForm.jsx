import { Fence, ClipboardList, Info } from "lucide-react";
import DateTimeInput from "../common/DateTimeInput";
import { MAX_OBSERVACIONES_TEMPERATURA } from "../../utils/temperaturas.helpers";

function TemperaturaForm({
  formData,
  corralesOptions = [],
  onChange,
  loadingCorrales = false,
}) {
  const observacionesLength = formData.observaciones?.length || 0;

  return (
    <section className="rounded-2xl border border-[#D8E5DF] bg-white p-5 shadow-sm">
      <div className="mb-5">
        <div className="flex items-center gap-2">
          <ClipboardList className="h-5 w-5 text-[#0F6B3D]" />

          <h3 className="text-base font-bold text-[#163832]">
            Datos del registro
          </h3>
        </div>

        <p className="mt-1 text-sm text-gray-500">
          Selecciona un corral activo y registra la medición general.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <div>
          <label className="mb-2 block text-sm font-semibold text-[#111827]">
            Corral activo
          </label>

          <div className="relative">
            <Fence className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />

            <select
              name="idCorral"
              value={formData.idCorral}
              onChange={onChange}
              required
              disabled={loadingCorrales}
              className="select-base input-icon-left disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
            >
              <option value="">
                {loadingCorrales
                  ? "Cargando corrales..."
                  : "Selecciona un corral activo"}
              </option>

              {corralesOptions.map((corral) => (
                <option key={corral.id} value={corral.id}>
                  {corral.codigo} · {corral.ubicacion}
                </option>
              ))}
            </select>
          </div>
        </div>

        <DateTimeInput
          label="Fecha y hora de medición"
          name="fechaHoraMedicion"
          value={formData.fechaHoraMedicion}
          onChange={onChange}
          required
        />

        <div>
          <label className="mb-2 block text-sm font-semibold text-[#111827]">
            Responsable
          </label>

          <input
            type="text"
            value="Usuario autenticado"
            disabled
            className="input-base disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-400"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold text-[#111827]">
            Aplicación de la medición
          </label>

          <div className="flex min-h-[44px] items-center gap-3 rounded-xl border border-[#C9DDD8] bg-[#F8FCFA] px-4 py-3 text-sm font-medium text-[#4B635D]">
            <Info className="h-4 w-4 shrink-0 text-[#0F6B3D]" />

            <span>
              Se aplicará a todos los nidos activos del corral. Los nidos
              eclosionados o exhumados serán excluidos.
            </span>
          </div>
        </div>
      </div>

      {corralesOptions.length === 0 && !loadingCorrales && (
        <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-700">
          No hay corrales activos disponibles para registrar temperatura.
        </div>
      )}

      <div className="mt-5">
        <div className="mb-2 flex items-center justify-between gap-3">
          <label className="block text-sm font-semibold text-[#111827]">
            Observaciones
          </label>

          <span
            className={`text-xs ${
              observacionesLength > MAX_OBSERVACIONES_TEMPERATURA
                ? "text-red-500"
                : "text-gray-400"
            }`}
          >
            {observacionesLength}/{MAX_OBSERVACIONES_TEMPERATURA}
          </span>
        </div>

        <textarea
          name="observaciones"
          value={formData.observaciones}
          onChange={onChange}
          rows="4"
          maxLength={MAX_OBSERVACIONES_TEMPERATURA}
          placeholder="Escribe observaciones sobre la medición..."
          className="textarea-base"
        />
      </div>
    </section>
  );
}

export default TemperaturaForm;
