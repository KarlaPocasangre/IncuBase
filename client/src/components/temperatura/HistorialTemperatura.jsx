import { useMemo, useState } from "react";
import { CalendarClock, Eye, Pencil, Search, Thermometer } from "lucide-react";

import ClearButton from "../common/ClearButton";

import {
  formatEstadoTemperatura,
  getEstadoTemperaturaStyles,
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
    registro?.corral?.codigo ||
    registro?.sector_corral?.corral?.codigo ||
    registro?.codigoCorral ||
    "Sin corral"
  );
}

function getCorralId(registro) {
  return (
    registro?.corral?.id ||
    registro?.corral?.id_corral ||
    registro?.sector_corral?.corral?.id_corral ||
    registro?.sector_corral?.id_corral ||
    registro?.idCorral ||
    "sin-corral"
  );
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

function getFechaMedicion(registro) {
  return (
    registro?.fechaMedicion ||
    registro?.fechaHoraMedicion ||
    registro?.fecha_hora_medicion ||
    null
  );
}

function getPromedio(registro) {
  return (
    registro?.promedio ??
    registro?.promedio_temperatura ??
    registro?.promedioTemperatura ??
    0
  );
}

function getTotalMediciones(registro) {
  return (
    registro?.total_mediciones ||
    registro?.totalMediciones ||
    registro?.mediciones?.length ||
    registro?.detalle_temperatura?.length ||
    0
  );
}

function getEstado(registro) {
  return registro?.estado || "sin_datos";
}

function getRegistroId(registro) {
  return registro?.id || registro?.id_registro_temperatura;
}

function getMediciones(registro) {
  return registro?.mediciones || registro?.detalle_temperatura || [];
}

function getObservaciones(registro) {
  return registro?.observaciones || "";
}

function normalizeSearchValue(value) {
  return String(value || "")
    .toLowerCase()
    .trim();
}

function agruparRegistrosTemperatura(registros = []) {
  const grupos = new Map();

  registros.forEach((registro) => {
    const idRegistro = getRegistroId(registro);
    const corralId = getCorralId(registro);
    const fecha = getFechaMedicion(registro);
    const responsable = getResponsable(registro);
    const promedio = getPromedio(registro);
    const observaciones = getObservaciones(registro);

    const key = [corralId, fecha, responsable, promedio, observaciones].join(
      "|",
    );

    if (!grupos.has(key)) {
      grupos.set(key, {
        ...registro,
        id: key,
        idGrupo: key,
        idsRegistros: [],
        sectores: [],
        nidos: [],
        esRegistroAgrupado: true,
        corralCodigo: getCorralCodigo(registro),
        fechaHoraMedicion: fecha,
        usuarioRegistro: responsable,
        promedio,
        promedio_temperatura: promedio,
        total_mediciones: getTotalMediciones(registro),
        estado: getEstado(registro),
        mediciones: getMediciones(registro),
        observaciones,
        totalSectores: 0,
        totalNidosAfectados: 0,
      });
    }

    const grupo = grupos.get(key);

    if (idRegistro) {
      grupo.idsRegistros.push(idRegistro);
    }

    const sectorCodigo = getSectorCodigo(registro);

    if (sectorCodigo && sectorCodigo !== "Sin sector") {
      grupo.sectores.push({
        id: registro?.sector?.id || registro?.sector_corral?.id_sector_corral,
        codigo: sectorCodigo,
        fila: registro?.sector?.fila || registro?.sector_corral?.fila,
        columna: registro?.sector?.columna || registro?.sector_corral?.columna,
      });
    }

    const nido =
      registro?.nido ||
      registro?.sector_corral?.nido?.[0] ||
      registro?.sector_corral?.nidos?.[0];

    if (nido) {
      grupo.nidos.push({
        id: nido.id || nido.id_nido,
        codigo: nido.codigo || nido.codigo_nido,
        estado: nido.estado || nido.estado_nido?.nombre,
      });
    }

    grupo.totalSectores = grupo.sectores.length;
    grupo.totalNidosAfectados = grupo.nidos.length;
  });

  return Array.from(grupos.values());
}

function HistorialTemperatura({
  registros = [],
  onViewDetail,
  onEdit,
  loading = false,
}) {
  const [searchTerm, setSearchTerm] = useState("");
  const [estadoFilter, setEstadoFilter] = useState("Todos");

  const registrosAgrupados = useMemo(() => {
    return agruparRegistrosTemperatura(registros);
  }, [registros]);

  const registrosFiltrados = useMemo(() => {
    const busqueda = normalizeSearchValue(searchTerm);

    return registrosAgrupados.filter((registro) => {
      const corral = normalizeSearchValue(getCorralCodigo(registro));
      const responsable = normalizeSearchValue(getResponsable(registro));
      const fecha = normalizeSearchValue(
        formatFecha(getFechaMedicion(registro)),
      );
      const estadoTexto = formatEstadoTemperatura(getEstado(registro));

      const sectoresTexto = normalizeSearchValue(
        registro.sectores?.map((sector) => sector.codigo).join(" "),
      );

      const nidosTexto = normalizeSearchValue(
        registro.nidos?.map((nido) => nido.codigo).join(" "),
      );

      const matchesSearch =
        !busqueda ||
        corral.includes(busqueda) ||
        responsable.includes(busqueda) ||
        fecha.includes(busqueda) ||
        sectoresTexto.includes(busqueda) ||
        nidosTexto.includes(busqueda);

      const matchesEstado =
        estadoFilter === "Todos" || estadoTexto === estadoFilter;

      return matchesSearch && matchesEstado;
    });
  }, [registrosAgrupados, searchTerm, estadoFilter]);

  const limpiarFiltros = () => {
    setSearchTerm("");
    setEstadoFilter("Todos");
  };

  return (
    <section>
      <div className="mb-5 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <CalendarClock className="h-5 w-5 text-[#0F6B3D]" />

            <h3 className="text-base font-bold text-[#163832]">
              Historial de mediciones
            </h3>
          </div>

          <p className="mt-1 text-sm text-gray-500">
            Consulta las mediciones generales registradas por corral.
          </p>
        </div>

        <span className="w-fit rounded-full border border-[#BFD8D2] bg-[#EFF8F5] px-4 py-1.5 text-xs font-semibold text-[#0F6B3D]">
          {registrosFiltrados.length} registros encontrados
        </span>
      </div>

      <div className="mb-5 grid grid-cols-1 gap-4 lg:grid-cols-[1fr_240px_auto]">
        <div className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />

          <input
            type="text"
            placeholder="Buscar por corral, responsable, sector o nido..."
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            className="input-base input-icon-left"
          />
        </div>

        <select
          value={estadoFilter}
          onChange={(event) => setEstadoFilter(event.target.value)}
          className="select-base"
        >
          <option value="Todos">Todos los estados</option>
          <option value="Normal">Normal</option>
          <option value="Fuera de rango">Fuera de rango</option>
          <option value="En revisión">En revisión</option>
          <option value="Sin datos">Sin datos</option>
        </select>

        <ClearButton
          onClick={limpiarFiltros}
          variant="filters"
          className="w-full lg:w-auto"
        >
          Limpiar
        </ClearButton>
      </div>

      {loading ? (
        <div className="flex min-h-[220px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#C9DDD8] bg-[#F8FCFA] text-center">
          <Thermometer className="h-10 w-10 animate-pulse text-[#7BB9A0]" />

          <h3 className="mt-3 text-sm font-bold text-[#163832]">
            Cargando historial
          </h3>

          <p className="mt-1 text-sm text-gray-500">
            Obteniendo registros desde la base de datos...
          </p>
        </div>
      ) : registrosFiltrados.length > 0 ? (
        <div className="space-y-3">
          {registrosFiltrados.map((registro) => {
            const id = registro.idGrupo || registro.id;
            const corral = getCorralCodigo(registro);
            const responsable = getResponsable(registro);
            const fechaMedicion = formatFecha(getFechaMedicion(registro));
            const promedio = getPromedio(registro);
            const totalMediciones = getTotalMediciones(registro);
            const estado = getEstado(registro);

            return (
              <article
                key={id}
                className="rounded-2xl border border-[#D8E5DF] bg-white p-4 transition hover:-translate-y-0.5 hover:border-[#B6D5CC] hover:bg-[#F8FCFA] hover:shadow-sm"
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  <div className="flex items-start gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#D8E5DF] bg-white shadow-sm">
                      <Thermometer className="h-5 w-5 text-[#163832]" />
                    </div>

                    <div>
                      <h4 className="text-sm font-bold text-[#163832]">
                        {corral}
                      </h4>

                      <p className="mt-1 text-xs font-medium text-[#0F6B3D]">
                        Medición general del corral
                      </p>

                      <p className="mt-1 text-xs text-gray-500">
                        {fechaMedicion}
                      </p>

                      <p className="mt-1 text-xs text-gray-400">
                        Registrado por: {responsable}
                      </p>

                      <div className="mt-2 flex flex-wrap gap-2 text-xs text-gray-400">
                        <span>Mediciones: {totalMediciones}</span>

                        <span>·</span>

                        <span>
                          Sectores registrados: {registro.totalSectores}
                        </span>

                        <span>·</span>

                        <span>
                          Nidos afectados: {registro.totalNidosAfectados}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 lg:justify-end">
                    <div className="rounded-xl border border-[#D8E5DF] bg-[#F8FCFA] px-4 py-2">
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-gray-400">
                        Promedio
                      </p>

                      <p className="text-sm font-bold text-[#163832]">
                        {Number(promedio) > 0 ? `${promedio} °C` : "Sin datos"}
                      </p>
                    </div>

                    <span
                      className={`rounded-full border px-3 py-1 text-xs font-semibold ${getEstadoTemperaturaStyles(
                        estado,
                      )}`}
                    >
                      {formatEstadoTemperatura(estado)}
                    </span>

                    <button
                      type="button"
                      onClick={() => onViewDetail?.(registro)}
                      className="flex h-9 items-center gap-2 rounded-xl border border-[#D8E5DF] px-3 text-xs font-semibold text-[#163832] transition hover:border-[#0F6B3D] hover:bg-[#EFF8F5] hover:text-[#0F6B3D]"
                    >
                      <Eye className="h-4 w-4" />
                      Ver detalle
                    </button>

                    <button
                      type="button"
                      onClick={() => onEdit?.(registro)}
                      className="flex h-9 items-center gap-2 rounded-xl border border-[#D8E5DF] px-3 text-xs font-semibold text-[#163832] transition hover:border-[#0F6B3D] hover:bg-[#EFF8F5] hover:text-[#0F6B3D]"
                    >
                      <Pencil className="h-4 w-4" />
                      Editar grupo
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="flex min-h-[220px] flex-col items-center justify-center rounded-2xl border border-dashed border-[#C9DDD8] bg-[#F8FCFA] text-center">
          <Thermometer className="h-10 w-10 text-[#7BB9A0]" />

          <h3 className="mt-3 text-sm font-bold text-[#163832]">
            No se encontraron registros
          </h3>

          <p className="mt-1 text-sm text-gray-500">
            Prueba limpiando los filtros o cambiando la búsqueda.
          </p>
        </div>
      )}
    </section>
  );
}

export default HistorialTemperatura;
