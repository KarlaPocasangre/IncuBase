import { useEffect, useMemo, useState } from "react";

import ManagementPage from "../../../components/management/ManagementPage";
import { exhumacionConfig } from "../../../feature/exhumacion/exhumacion.config";

import {
  actualizarExhumacion,
  obtenerExhumaciones,
} from "../../../services/exhumaciones.service";

import { showLoadDataError, showUpdateError } from "../../../utils/alerts";

const EXHUMACION_MODULE = {
  article: "La",
  label: "exhumación",
};

function getArrayResponse(data, key) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.[key])) return data[key];
  if (Array.isArray(data?.data?.[key])) return data.data[key];

  return [];
}

function getObjectResponse(data, key) {
  if (data?.[key]) return data[key];
  if (data?.data?.[key]) return data.data[key];

  return {};
}

function formatDate(dateString) {
  if (!dateString) return "";

  const date = new Date(dateString);

  if (Number.isNaN(date.getTime())) {
    return dateString;
  }

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");

  return `${year}-${month}-${day} ${hours}:${minutes}`;
}

function normalizeOption(option) {
  if (typeof option === "string") {
    return {
      value: option,
      label: option,
    };
  }

  return {
    value: String(option.value ?? option.id ?? option.nombre ?? option.label),
    label: option.label ?? option.nombre ?? option.value,
  };
}

function mapExhumacion(exhumacion) {
  const raw = exhumacion.raw || exhumacion;

  const tipoDepredadorNombre =
    exhumacion.tipoDepredador ||
    raw.tipo_depredador?.nombre ||
    exhumacion.tipo_depredador?.nombre ||
    "";

  const idTipoDepredador =
    exhumacion.idTipoDepredador ||
    raw.id_tipo_depredador ||
    raw.tipo_depredador?.id_tipo_depredador ||
    "";

  const evidenciaDepredacion =
    exhumacion.evidenciaDepredacion ?? raw.evidencia_depredacion ?? false;

  return {
    id: exhumacion.id || exhumacion.idExhumacion || raw.id_exhumacion,

    idExhumacion: exhumacion.idExhumacion || exhumacion.id || raw.id_exhumacion,

    idNido: exhumacion.idNido || raw.id_nido,

    nido:
      exhumacion.nido ||
      exhumacion.codigoNido ||
      raw.nido?.codigo_nido ||
      "Sin nido",

    codigoNido:
      exhumacion.codigoNido ||
      exhumacion.nido ||
      raw.nido?.codigo_nido ||
      "Sin nido",

    fechaExhumacion: formatDate(
      exhumacion.fechaExhumacion ||
        exhumacion.fechaHoraExhumacion ||
        raw.fecha_hora_exhumacion,
    ),

    fechaExhumacionRaw:
      exhumacion.fechaExhumacion ||
      exhumacion.fechaHoraExhumacion ||
      raw.fecha_hora_exhumacion,

    responsable:
      exhumacion.responsable ||
      (raw.usuario
        ? `${raw.usuario.nombre} ${raw.usuario.apellido}`.trim()
        : "Sin responsable"),

    realizadoPor: exhumacion.realizadoPor || raw.realizado_por,

    eclosionados: exhumacion.eclosionados ?? raw.cascarones_eclosionados ?? 0,

    huevosSinEmbrion:
      exhumacion.huevosSinEmbrion ?? raw.huevos_sin_embrion ?? 0,

    embrionesMuertos: exhumacion.embrionesMuertos ?? raw.embriones_muertos ?? 0,

    noEclosionados:
      exhumacion.noEclosionados ?? raw.huevos_no_eclosionados ?? 0,

    neonatosMuertosEnNido:
      exhumacion.neonatosMuertosEnNido ?? raw.neonatos_muertos_en_nido ?? 0,

    evidenciaDepredacion,

    idTipoDepredador: idTipoDepredador ? String(idTipoDepredador) : "",

    tipoDepredador: tipoDepredadorNombre,

    depredacion:
      exhumacion.depredacion ||
      (evidenciaDepredacion
        ? tipoDepredadorNombre || "Depredador no especificado"
        : "Sin depredación"),

    fechaRegistro: formatDate(exhumacion.fechaRegistro || raw.fecha_registro),

    observaciones: exhumacion.observaciones || raw.observaciones || "",

    tiposDepredadorOptions: [],

    raw,
  };
}

function buildUpdatePayload(exhumacionActualizada) {
  const evidenciaDepredacion = Boolean(
    exhumacionActualizada.evidenciaDepredacion,
  );

  return {
    fechaHoraExhumacion:
      exhumacionActualizada.fechaHoraExhumacion ||
      exhumacionActualizada.fechaExhumacionRaw ||
      exhumacionActualizada.fechaExhumacion,

    huevosSinEmbrion: Number(exhumacionActualizada.huevosSinEmbrion || 0),
    embrionesMuertos: Number(exhumacionActualizada.embrionesMuertos || 0),
    huevosNoEclosionados: Number(exhumacionActualizada.noEclosionados || 0),
    neonatosMuertosEnNido: Number(
      exhumacionActualizada.neonatosMuertosEnNido || 0,
    ),

    evidenciaDepredacion,

    idTipoDepredador: evidenciaDepredacion
      ? Number(exhumacionActualizada.idTipoDepredador)
      : null,

    cascaronesEclosionados: Number(exhumacionActualizada.eclosionados || 0),
    observaciones: exhumacionActualizada.observaciones || "",
  };
}

function GestionExhumacionPage() {
  const [exhumaciones, setExhumaciones] = useState([]);
  const [statsData, setStatsData] = useState({});

  const [tiposDepredadorOptions, setTiposDepredadorOptions] = useState([]);

  const [depredadoresOptions, setDepredadoresOptions] = useState([
    {
      value: "Todos",
      label: "Todos",
    },
  ]);

  const [responsablesOptions, setResponsablesOptions] = useState([
    {
      value: "Todos",
      label: "Todos",
    },
  ]);

  const [loading, setLoading] = useState(false);

  const cargarDatos = async () => {
    try {
      setLoading(true);

      const response = await obtenerExhumaciones();

      const exhumacionesData = getArrayResponse(response, "exhumaciones");
      const stats = getObjectResponse(response, "stats");
      const filtros = getObjectResponse(response, "filtros");

      const tiposDepredador = Array.isArray(filtros?.tiposDepredador)
        ? filtros.tiposDepredador.map(normalizeOption)
        : [];

      setTiposDepredadorOptions(tiposDepredador);

      setExhumaciones(
        exhumacionesData.map((item) => ({
          ...mapExhumacion(item),
          tiposDepredadorOptions: tiposDepredador,
        })),
      );

      setStatsData(stats);

      setDepredadoresOptions(
        Array.isArray(filtros?.depredadores)
          ? filtros.depredadores.map(normalizeOption)
          : [
              {
                value: "Todos",
                label: "Todos",
              },
            ],
      );

      setResponsablesOptions(
        Array.isArray(filtros?.responsables)
          ? filtros.responsables.map(normalizeOption)
          : [
              {
                value: "Todos",
                label: "Todos",
              },
            ],
      );
    } catch (error) {
      console.error("Error al cargar exhumaciones:", error);

      showLoadDataError({
        moduleName: "las exhumaciones",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  const stats = useMemo(() => {
    return exhumacionConfig.stats.map((stat) => {
      if (stat.title === "Total de Exhumaciones") {
        return {
          ...stat,
          value: statsData.totalExhumaciones ?? exhumaciones.length,
        };
      }

      if (stat.title === "Exhumaciones con Depredación") {
        return {
          ...stat,
          value:
            statsData.exhumacionesConDepredacion ??
            exhumaciones.filter((item) => item.evidenciaDepredacion).length,
        };
      }

      if (stat.title === "% Promedio de Eclosión") {
        return {
          ...stat,
          value: `${Number(statsData.promedioEclosion || 0).toFixed(0)}%`,
        };
      }

      if (stat.title === "Mortalidad en Nidos") {
        return {
          ...stat,
          value: statsData.mortalidadEnNidos ?? 0,
        };
      }

      return stat;
    });
  }, [statsData, exhumaciones]);

  const filters = useMemo(() => {
    return exhumacionConfig.filters.map((filter) => {
      if (filter.key === "depredacion") {
        return {
          ...filter,
          options: depredadoresOptions,
        };
      }

      if (filter.key === "responsable") {
        return {
          ...filter,
          options: responsablesOptions,
        };
      }

      return filter;
    });
  }, [depredadoresOptions, responsablesOptions]);

  const config = useMemo(() => {
    return {
      ...exhumacionConfig,
      data: [],
      stats,
      filters,
    };
  }, [stats, filters]);

  const handleUpdate = async (exhumacionActualizada) => {
    try {
      const idExhumacion =
        exhumacionActualizada.idExhumacion || exhumacionActualizada.id;

      const payload = buildUpdatePayload(exhumacionActualizada);

      await actualizarExhumacion(idExhumacion, payload);

      await cargarDatos();
    } catch (error) {
      console.error("Error al actualizar exhumación:", error);

      showUpdateError({
        module: EXHUMACION_MODULE,
        message:
          error.response?.data?.message ||
          error.message ||
          "No se pudo actualizar la exhumación.",
      });

      throw error;
    }
  };

  return (
    <ManagementPage
      config={config}
      data={exhumaciones}
      loading={loading}
      onUpdate={handleUpdate}
      onSave={handleUpdate}
    />
  );
}

export default GestionExhumacionPage;
