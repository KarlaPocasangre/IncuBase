import { useMemo, useState } from "react";
import { AlertTriangle, Plus, Trash2, X } from "lucide-react";

import SaveButton from "../common/SaveButton";
import ClearButton from "../common/ClearButton";
import DateTimeInput from "../common/DateTimeInput";

function formatDateTimeLocal(value) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");

  return `${year}-${month}-${day}T${hours}:${minutes}`;
}

function getMediciones(registro) {
  return registro?.mediciones || registro?.detalle_temperatura || [];
}

function getProfundidad(medicion) {
  return (
    medicion?.profundidad ??
    medicion?.profundidadCm ??
    medicion?.profundidad_cm ??
    ""
  );
}

function getOrden(medicion, index) {
  return (
    medicion?.orden ||
    medicion?.ordenMedicion ||
    medicion?.orden_medicion ||
    `Medición ${index + 1}`
  );
}

function getTemperatura(medicion) {
  return medicion?.temperatura ?? "";
}

function getFechaMedicion(registro) {
  return (
    registro?.fechaHoraMedicion ||
    registro?.fechaMedicion ||
    registro?.fecha_hora_medicion ||
    ""
  );
}

function getIdRegistro(registro) {
  if (registro?.idsRegistros?.length > 0) {
    return registro.idsRegistros[0];
  }

  return registro?.id || registro?.id_registro_temperatura;
}

function getCorralCodigo(registro) {
  if (typeof registro?.corral === "string") return registro.corral;

  return (
    registro?.corralCodigo ||
    registro?.corral?.codigo ||
    registro?.sector_corral?.corral?.codigo ||
    "Sin corral"
  );
}

function getSectorCodigo(registro) {
  if (registro?.esRegistroAgrupado) {
    return "Medición general del corral";
  }

  if (typeof registro?.sector === "string") return registro.sector;

  return (
    registro?.sector?.codigo ||
    registro?.sector_corral?.codigo_sector ||
    "Sin sector"
  );
}

function createMedicion(index) {
  return {
    id: crypto.randomUUID(),
    profundidad: "",
    temperatura: "",
    orden: index === 0 ? "Primera medición" : "Control adicional",
  };
}

function TemperaturaEditModal({
  registro,
  onClose,
  onSubmit,
  loading = false,
}) {
  const [formData, setFormData] = useState(() => ({
    fechaHoraMedicion: formatDateTimeLocal(getFechaMedicion(registro)),
    observaciones: registro?.observaciones || "",
    motivoCorreccion: "",
  }));

  const [mediciones, setMediciones] = useState(() => {
    const medicionesRegistro = getMediciones(registro);

    if (!medicionesRegistro.length) {
      return [createMedicion(0)];
    }

    return medicionesRegistro.map((medicion, index) => ({
      id:
        medicion?.id || medicion?.id_detalle_temperatura || crypto.randomUUID(),
      profundidad: getProfundidad(medicion),
      temperatura: getTemperatura(medicion),
      orden: getOrden(medicion, index),
    }));
  });

  const promedio = useMemo(() => {
    const temperaturasValidas = mediciones
      .map((medicion) => Number(medicion.temperatura))
      .filter((temperatura) => !Number.isNaN(temperatura));

    if (!temperaturasValidas.length) return null;

    const total = temperaturasValidas.reduce((sum, item) => sum + item, 0);

    return Number((total / temperaturasValidas.length).toFixed(2));
  }, [mediciones]);

  if (!registro) return null;

  const esAgrupado = Boolean(registro.esRegistroAgrupado);
  const corralCodigo = getCorralCodigo(registro);
  const sectorCodigo = getSectorCodigo(registro);

  const totalSectores =
    registro.totalSectores || registro.sectores?.length || 0;
  const totalNidosAfectados =
    registro.totalNidosAfectados || registro.nidos?.length || 0;

  const handleChangeForm = (event) => {
    const { name, value } = event.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleChangeMedicion = (id, field, value) => {
    setMediciones((prev) =>
      prev.map((medicion) =>
        medicion.id === id
          ? {
              ...medicion,
              [field]: value,
            }
          : medicion,
      ),
    );
  };

  const handleAddMedicion = () => {
    setMediciones((prev) => [...prev, createMedicion(prev.length)]);
  };

  const handleRemoveMedicion = (id) => {
    setMediciones((prev) => {
      if (prev.length === 1) return prev;

      return prev.filter((medicion) => medicion.id !== id);
    });
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const payload = {
      fechaHoraMedicion: formData.fechaHoraMedicion,
      observaciones: formData.observaciones,
      motivoCorreccion: formData.motivoCorreccion,
      mediciones: mediciones.map((medicion) => ({
        profundidad: medicion.profundidad,
        temperatura: medicion.temperatura,
        orden: medicion.orden,
      })),
    };

    onSubmit?.(getIdRegistro(registro), payload);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-3 sm:p-4">
      <div className="flex max-h-[calc(100dvh-24px)] w-full max-w-[760px] flex-col overflow-hidden rounded-2xl bg-white shadow-2xl sm:max-h-[calc(100dvh-32px)]">
        <div className="shrink-0 border-b border-[#D8E5DF] px-4 py-4 sm:px-6 sm:py-5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 className="text-base font-bold leading-6 text-[#163832] sm:text-lg">
                {esAgrupado
                  ? "Editar medición general del corral"
                  : "Editar registro de temperatura"}
              </h2>

              <p className="mt-1 text-xs leading-5 text-gray-500 sm:text-sm">
                {esAgrupado
                  ? "La corrección se aplicará a todos los sectores del grupo."
                  : "Corrige los datos de medición sin cambiar corral ni sector."}
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="shrink-0 rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-600"
              aria-label="Cerrar modal"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="incubase-scroll min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-6 sm:py-5">
            <div className="mb-4 rounded-2xl border border-amber-200 bg-amber-50 p-4 sm:mb-5">
              <div className="flex gap-3">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />

                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-amber-800">
                    Corrección controlada
                  </h3>

                  <p className="mt-1 text-sm leading-5 text-amber-700">
                    {esAgrupado
                      ? "Esta edición actualizará todos los registros internos de esta medición general y recalculará la alerta del corral."
                      : "Esta edición recalculará las alertas asociadas al registro. El motivo se guardará dentro de las observaciones."}
                  </p>
                </div>
              </div>
            </div>

            <div className="mb-4 grid grid-cols-1 gap-4 sm:mb-5 sm:grid-cols-2">
              <div className="min-w-0">
                <label className="mb-2 block text-sm font-semibold text-[#163832]">
                  Corral
                </label>

                <input
                  type="text"
                  value={corralCodigo}
                  disabled
                  className="input-base bg-gray-100 text-gray-500"
                />
              </div>

              <div className="min-w-0">
                <label className="mb-2 block text-sm font-semibold text-[#163832]">
                  {esAgrupado ? "Tipo de medición" : "Sector"}
                </label>

                <input
                  type="text"
                  value={sectorCodigo}
                  disabled
                  className="input-base bg-gray-100 text-gray-500"
                />
              </div>

              {esAgrupado && (
                <>
                  <div className="min-w-0">
                    <label className="mb-2 block text-sm font-semibold text-[#163832]">
                      Sectores incluidos
                    </label>

                    <input
                      type="text"
                      value={`${totalSectores} sectores`}
                      disabled
                      className="input-base bg-gray-100 text-gray-500"
                    />
                  </div>

                  <div className="min-w-0">
                    <label className="mb-2 block text-sm font-semibold text-[#163832]">
                      Nidos afectados
                    </label>

                    <input
                      type="text"
                      value={`${totalNidosAfectados} nidos activos`}
                      disabled
                      className="input-base bg-gray-100 text-gray-500"
                    />
                  </div>
                </>
              )}

              <div className="min-w-0">
                <DateTimeInput
                  label="Fecha y hora de medición *"
                  name="fechaHoraMedicion"
                  value={formData.fechaHoraMedicion}
                  onChange={handleChangeForm}
                  required
                  disableFutureDates
                />
              </div>

              <div className="min-w-0">
                <label className="mb-2 block text-sm font-semibold text-[#163832]">
                  Motivo de corrección *
                </label>

                <input
                  type="text"
                  name="motivoCorreccion"
                  value={formData.motivoCorreccion}
                  onChange={handleChangeForm}
                  className="input-base"
                  placeholder="Ej. Error de digitación"
                  maxLength={300}
                  required
                />
              </div>
            </div>

            <div className="mb-4 sm:mb-5">
              <label className="mb-2 block text-sm font-semibold text-[#163832]">
                Observaciones
              </label>

              <textarea
                name="observaciones"
                value={formData.observaciones}
                onChange={handleChangeForm}
                className="min-h-[100px] w-full resize-none rounded-xl border border-[#C9DDD8] px-4 py-3 text-sm outline-none transition focus:border-[#0F6B3D] focus:ring-4 focus:ring-emerald-50"
                placeholder="Observaciones del registro"
                maxLength={500}
              />
            </div>

            <div className="overflow-hidden rounded-2xl border border-[#D8E5DF] bg-white">
              <div className="flex flex-col gap-3 border-b border-[#D8E5DF] px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                <div className="min-w-0">
                  <h3 className="text-base font-bold text-[#163832]">
                    Mediciones
                  </h3>

                  <p className="mt-1 text-sm leading-5 text-gray-500">
                    Edita profundidad, temperatura y orden de medición.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleAddMedicion}
                  className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-[#0F6B3D] px-4 text-sm font-semibold text-[#0F6B3D] transition hover:bg-[#EFF8F5] sm:w-auto"
                >
                  <Plus className="h-4 w-4" />
                  Agregar
                </button>
              </div>

              <div className="divide-y divide-[#E5ECE9]">
                {mediciones.map((medicion, index) => (
                  <div
                    key={medicion.id}
                    className="grid grid-cols-1 gap-3 px-4 py-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.4fr)_auto] md:px-5"
                  >
                    <input
                      type="number"
                      min="0.01"
                      step="0.01"
                      value={medicion.profundidad}
                      onChange={(event) =>
                        handleChangeMedicion(
                          medicion.id,
                          "profundidad",
                          event.target.value,
                        )
                      }
                      placeholder="Profundidad cm"
                      className="input-base"
                      required
                    />

                    <input
                      type="number"
                      min="0"
                      max="60"
                      step="0.01"
                      value={medicion.temperatura}
                      onChange={(event) =>
                        handleChangeMedicion(
                          medicion.id,
                          "temperatura",
                          event.target.value,
                        )
                      }
                      placeholder="Temperatura °C"
                      className="input-base"
                      required
                    />

                    <input
                      type="text"
                      value={medicion.orden}
                      onChange={(event) =>
                        handleChangeMedicion(
                          medicion.id,
                          "orden",
                          event.target.value,
                        )
                      }
                      placeholder={`Medición ${index + 1}`}
                      className="input-base"
                      required
                    />

                    <button
                      type="button"
                      onClick={() => handleRemoveMedicion(medicion.id)}
                      disabled={mediciones.length === 1}
                      className="flex h-11 w-full items-center justify-center rounded-xl border border-red-200 px-3 text-red-500 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40 md:w-11"
                      title="Eliminar medición"
                    >
                      <Trash2 className="h-4 w-4" />
                      <span className="ml-2 text-sm font-semibold md:hidden">
                        Eliminar
                      </span>
                    </button>
                  </div>
                ))}
              </div>

              <div className="border-t border-[#D8E5DF] bg-[#F8FCFA] px-4 py-4 sm:px-5">
                <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-sm font-semibold text-gray-500">
                    Nuevo promedio
                  </p>

                  <p className="text-lg font-bold text-[#163832]">
                    {promedio === null ? "Sin datos" : `${promedio} °C`}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="shrink-0 border-t border-[#D8E5DF] bg-white px-4 py-4 sm:px-6 sm:py-5">
            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <ClearButton
                type="button"
                onClick={onClose}
                variant="form"
                className="w-full sm:w-auto"
              >
                Cancelar
              </ClearButton>

              <SaveButton
                type="submit"
                disabled={loading}
                className="w-full sm:w-auto"
              >
                {loading ? "Guardando..." : "Guardar corrección"}
              </SaveButton>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

export default TemperaturaEditModal;
