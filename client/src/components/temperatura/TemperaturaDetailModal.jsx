import {
  X,
  Thermometer,
  CalendarClock,
  User,
  MapPin,
  Grid2X2,
  Egg,
} from "lucide-react";

import {
  formatEstadoTemperatura,
  getEstadoTemperaturaStyles,
  getTemperatureStatus,
} from "../../pages/registro/temperatura/temperatura.config";

function formatFecha(value) {
  if (!value) return "Sin fecha";

  const fecha = new Date(value);

  if (Number.isNaN(fecha.getTime())) {
    return String(value);
  }

  return fecha.toLocaleString("es-SV", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getCorralCodigo(registro) {
  if (typeof registro?.corral === "string") return registro.corral;

  return (
    registro?.corralCodigo ||
    registro?.corral?.codigo ||
    registro?.sector_corral?.corral?.codigo ||
    registro?.codigoCorral ||
    "Sin corral"
  );
}

function getCorralUbicacion(registro) {
  if (typeof registro?.corral === "object") {
    return registro?.corral?.ubicacion || "Sin ubicación";
  }

  return registro?.sector_corral?.corral?.ubicacion || "Sin ubicación";
}

function getSectorCodigo(registro) {
  if (typeof registro?.sector === "string") return registro.sector;

  return (
    registro?.sector?.codigo ||
    registro?.sector_corral?.codigo_sector ||
    registro?.codigoSector ||
    "Sin sector"
  );
}

function getFechaMedicion(registro) {
  return (
    registro?.fechaMedicion ||
    registro?.fechaHoraMedicion ||
    registro?.fecha_hora_medicion ||
    null
  );
}

function getResponsable(registro) {
  if (registro?.registradoPor) return registro.registradoPor;
  if (registro?.usuarioRegistro) return registro.usuarioRegistro;

  if (registro?.usuario) {
    return `${registro.usuario.nombre || ""} ${
      registro.usuario.apellido || ""
    }`.trim();
  }

  return "Sin responsable";
}

function getPromedio(registro) {
  return (
    registro?.promedio ??
    registro?.promedio_temperatura ??
    registro?.promedioTemperatura ??
    0
  );
}

function getMediciones(registro) {
  return registro?.mediciones || registro?.detalle_temperatura || [];
}

function getMedicionId(medicion, index) {
  return medicion?.id || medicion?.id_detalle_temperatura || index;
}

function getProfundidad(medicion) {
  return (
    medicion?.profundidad ??
    medicion?.profundidadCm ??
    medicion?.profundidad_cm ??
    0
  );
}

function getOrden(medicion) {
  return (
    medicion?.orden ||
    medicion?.ordenMedicion ||
    medicion?.orden_medicion ||
    "Sin orden"
  );
}

function getTemperatura(medicion) {
  return medicion?.temperatura ?? 0;
}

function getSectores(registro) {
  return Array.isArray(registro?.sectores) ? registro.sectores : [];
}

function getNidos(registro) {
  return Array.isArray(registro?.nidos) ? registro.nidos : [];
}

function TemperaturaDetailModal({ registro, onClose }) {
  if (!registro) return null;

  const esAgrupado = Boolean(registro?.esRegistroAgrupado);
  const corralCodigo = getCorralCodigo(registro);
  const corralUbicacion = getCorralUbicacion(registro);
  const sectorCodigo = getSectorCodigo(registro);
  const fechaMedicion = formatFecha(getFechaMedicion(registro));
  const responsable = getResponsable(registro);
  const promedio = getPromedio(registro);
  const mediciones = getMediciones(registro);
  const estado = registro?.estado || "sin_datos";
  const sectores = getSectores(registro);
  const nidos = getNidos(registro);

  const totalSectores =
    registro?.totalSectores || sectores.length || (esAgrupado ? 0 : 1);

  const totalNidosAfectados =
    registro?.totalNidosAfectados || nidos.length || (registro?.nido ? 1 : 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-3 sm:p-4">
      <div className="flex max-h-[calc(100dvh-24px)] w-full max-w-[760px] flex-col overflow-hidden rounded-2xl bg-white shadow-2xl sm:max-h-[calc(100dvh-32px)]">
        <div className="shrink-0 border-b border-[#D8E5DF] px-4 py-4 sm:px-6 sm:py-5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 className="text-base font-bold text-[#163832] sm:text-lg">
                Detalle de temperatura
              </h2>

              <p className="mt-1 text-xs leading-5 text-gray-500 sm:text-sm">
                {esAgrupado
                  ? "Información completa de la medición general del corral."
                  : "Información completa del registro seleccionado."}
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

        <div className="incubase-scroll min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-6 sm:py-5">
          <div className="mb-4 rounded-2xl border border-[#D8E5DF] bg-[#F8FCFA] p-4 sm:mb-5">
            <div className="flex items-start gap-3 sm:gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white shadow-sm sm:h-12 sm:w-12">
                <Thermometer className="h-5 w-5 text-[#163832]" />
              </div>

              <div className="min-w-0">
                <h3 className="text-sm font-bold leading-5 text-[#163832] sm:text-base">
                  {esAgrupado
                    ? `${corralCodigo} · Medición general`
                    : `${corralCodigo} · ${sectorCodigo}`}
                </h3>

                <p className="mt-1 text-sm leading-5 text-gray-500">
                  {registro.observaciones || "Sin observaciones registradas."}
                </p>
              </div>
            </div>
          </div>

          <div className="mb-4 grid grid-cols-1 gap-3 sm:mb-5 sm:grid-cols-2">
            <DetailItem icon={MapPin} label="Corral" value={corralCodigo} />

            <DetailItem
              icon={MapPin}
              label="Ubicación del corral"
              value={corralUbicacion}
            />

            <DetailItem
              icon={CalendarClock}
              label="Fecha de medición"
              value={fechaMedicion}
            />

            <DetailItem
              icon={User}
              label="Registrado por"
              value={responsable}
            />

            {esAgrupado ? (
              <>
                <DetailItem
                  icon={Grid2X2}
                  label="Sectores registrados"
                  value={totalSectores}
                />

                <DetailItem
                  icon={Egg}
                  label="Nidos afectados"
                  value={totalNidosAfectados}
                />
              </>
            ) : (
              <DetailItem icon={MapPin} label="Sector" value={sectorCodigo} />
            )}

            <div className="rounded-xl border border-[#D8E5DF] bg-white p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                Estado
              </p>

              <span
                className={`mt-2 inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${getEstadoTemperaturaStyles(
                  estado,
                )}`}
              >
                {formatEstadoTemperatura(estado)}
              </span>
            </div>
          </div>

          {esAgrupado && (
            <div className="mb-4 grid grid-cols-1 gap-4 sm:mb-5 lg:grid-cols-2">
              <div className="overflow-hidden rounded-2xl border border-[#D8E5DF] bg-white">
                <div className="border-b border-[#D8E5DF] px-4 py-4 sm:px-5">
                  <h3 className="text-sm font-bold text-[#163832]">
                    Sectores incluidos
                  </h3>

                  <p className="mt-1 text-xs text-gray-500">
                    Sectores donde se registró la medición.
                  </p>
                </div>

                <div className="max-h-[180px] overflow-y-auto p-4">
                  {sectores.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {sectores.map((sector, index) => (
                        <span
                          key={`${sector.codigo}-${index}`}
                          className="rounded-full border border-[#C9DDD8] bg-[#F8FCFA] px-3 py-1 text-xs font-semibold text-[#163832]"
                        >
                          {sector.codigo}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-gray-500">
                      No hay sectores asociados.
                    </p>
                  )}
                </div>
              </div>

              <div className="overflow-hidden rounded-2xl border border-[#D8E5DF] bg-white">
                <div className="border-b border-[#D8E5DF] px-4 py-4 sm:px-5">
                  <h3 className="text-sm font-bold text-[#163832]">
                    Nidos afectados
                  </h3>

                  <p className="mt-1 text-xs text-gray-500">
                    Nidos activos que recibieron esta temperatura.
                  </p>
                </div>

                <div className="max-h-[180px] overflow-y-auto p-4">
                  {nidos.length > 0 ? (
                    <div className="space-y-2">
                      {nidos.map((nido, index) => (
                        <div
                          key={`${nido.codigo}-${index}`}
                          className="rounded-xl border border-[#E5ECE9] bg-[#F8FCFA] px-3 py-2"
                        >
                          <p className="text-xs font-bold text-[#163832]">
                            {nido.codigo || "Sin código"}
                          </p>

                          <p className="text-[11px] text-gray-500">
                            Estado: {nido.estado || "Sin estado"}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-gray-500">
                      No hay nidos asociados.
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          <div className="overflow-hidden rounded-2xl border border-[#D8E5DF] bg-white">
            <div className="border-b border-[#D8E5DF] px-4 py-4 sm:px-5">
              <h3 className="text-base font-bold text-[#163832]">
                Mediciones registradas
              </h3>

              <p className="mt-1 text-sm text-gray-500">
                Detalle por profundidad y temperatura.
              </p>
            </div>

            <div className="divide-y divide-[#E5ECE9]">
              {mediciones.length > 0 ? (
                mediciones.map((medicion, index) => {
                  const temperatura = getTemperatura(medicion);
                  const status = getTemperatureStatus(temperatura);

                  return (
                    <div
                      key={getMedicionId(medicion, index)}
                      className="grid grid-cols-1 gap-3 px-4 py-4 sm:grid-cols-4 sm:items-center sm:px-5"
                    >
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                          Profundidad
                        </p>

                        <p className="mt-1 text-sm font-bold text-[#163832]">
                          {getProfundidad(medicion)} cm
                        </p>
                      </div>

                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                          Temperatura
                        </p>

                        <p className="mt-1 text-sm font-bold text-[#163832]">
                          {temperatura} °C
                        </p>
                      </div>

                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                          Orden
                        </p>

                        <p className="mt-1 text-sm font-bold text-[#163832]">
                          {getOrden(medicion)}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
                          Estado
                        </p>

                        <p
                          className={`mt-1 text-sm font-bold ${status.className}`}
                        >
                          {status.label}
                        </p>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="px-5 py-6 text-center text-sm text-gray-500">
                  No hay mediciones asociadas a este registro.
                </div>
              )}
            </div>

            <div className="border-t border-[#D8E5DF] bg-[#F8FCFA] px-4 py-4 sm:px-5">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm font-semibold text-gray-500">
                  Promedio del registro
                </p>

                <p className="text-lg font-bold text-[#163832]">
                  {Number(promedio) > 0 ? `${promedio} °C` : "Sin datos"}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="shrink-0 border-t border-[#D8E5DF] bg-white px-4 py-4 sm:px-6 sm:py-5">
          <button
            type="button"
            onClick={onClose}
            className="h-11 w-full rounded-xl bg-[#0F6B3D] px-6 text-sm font-semibold text-white transition hover:bg-[#0B5732] sm:w-auto sm:float-right"
          >
            Aceptar
          </button>
        </div>
      </div>
    </div>
  );
}

function DetailItem({ icon: Icon, label, value }) {
  return (
    <div className="min-w-0 rounded-xl border border-[#D8E5DF] bg-white p-4">
      <div className="flex min-w-0 items-center gap-2">
        <Icon className="h-4 w-4 shrink-0 text-[#0F6B3D]" />

        <p className="truncate text-xs font-semibold uppercase tracking-wide text-gray-400">
          {label}
        </p>
      </div>

      <p className="mt-2 break-words text-sm font-bold text-[#163832]">
        {value || "Sin datos"}
      </p>
    </div>
  );
}

export default TemperaturaDetailModal;
