import { useEffect, useMemo, useState } from "react";

import ManagementPage from "../../../components/management/ManagementPage";
import { exhumacionConfig } from "../../../feature/exhumacion/exhumacion.config";

import {
  eliminarExhumacion,
  obtenerExhumaciones,
} from "../../../services/exhumaciones.service";

import {
  showCancelError,
  showCancelSuccess,
  showConfirmAction,
  showLoadDataError,
} from "../../../utils/alerts";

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
    value: option.value ?? option.id ?? option.nombre ?? option.label,
    label: option.label ?? option.nombre ?? option.value,
  };
}

function mapExhumacion(exhumacion) {
  return {
    id: exhumacion.id || exhumacion.idExhumacion || exhumacion.id_exhumacion,

    idExhumacion:
      exhumacion.idExhumacion || exhumacion.id || exhumacion.id_exhumacion,

    idNido: exhumacion.idNido || exhumacion.id_nido,

    nido:
      exhumacion.nido ||
      exhumacion.codigoNido ||
      exhumacion.nido?.codigo_nido ||
      "Sin nido",

    codigoNido:
      exhumacion.codigoNido ||
      exhumacion.nido ||
      exhumacion.nido?.codigo_nido ||
      "Sin nido",

    fechaExhumacion: formatDate(
      exhumacion.fechaExhumacion ||
        exhumacion.fechaHoraExhumacion ||
        exhumacion.fecha_hora_exhumacion,
    ),

    fechaExhumacionRaw:
      exhumacion.fechaExhumacion ||
      exhumacion.fechaHoraExhumacion ||
      exhumacion.fecha_hora_exhumacion,

    responsable:
      exhumacion.responsable ||
      (exhumacion.usuario
        ? `${exhumacion.usuario.nombre} ${exhumacion.usuario.apellido}`.trim()
        : "Sin responsable"),

    realizadoPor: exhumacion.realizadoPor || exhumacion.realizado_por,

    eclosionados:
      exhumacion.eclosionados ?? exhumacion.cascarones_eclosionados ?? 0,

    huevosSinEmbrion:
      exhumacion.huevosSinEmbrion ?? exhumacion.huevos_sin_embrion ?? 0,

    embrionesMuertos:
      exhumacion.embrionesMuertos ?? exhumacion.embriones_muertos ?? 0,

    noEclosionados:
      exhumacion.noEclosionados ?? exhumacion.huevos_no_eclosionados ?? 0,

    neonatosMuertosEnNido:
      exhumacion.neonatosMuertosEnNido ??
      exhumacion.neonatos_muertos_en_nido ??
      0,

    evidenciaDepredacion:
      exhumacion.evidenciaDepredacion ??
      exhumacion.evidencia_depredacion ??
      false,

    tipoDepredador:
      exhumacion.tipoDepredador || exhumacion.tipo_depredador?.nombre || "",

    depredacion:
      exhumacion.depredacion ||
      (exhumacion.evidenciaDepredacion || exhumacion.evidencia_depredacion
        ? exhumacion.tipoDepredador ||
          exhumacion.tipo_depredador?.nombre ||
          "Depredador no especificado"
        : "Sin depredación"),

    fechaRegistro: formatDate(
      exhumacion.fechaRegistro || exhumacion.fecha_registro,
    ),

    observaciones: exhumacion.observaciones || "",

    raw: exhumacion.raw || exhumacion,
  };
}

function GestionExhumacionPage() {
  const [exhumaciones, setExhumaciones] = useState([]);
  const [statsData, setStatsData] = useState({});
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

      setExhumaciones(exhumacionesData.map(mapExhumacion));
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

  const handleDelete = async (exhumacion) => {
    const result = await showConfirmAction({
      title: "¿Eliminar exhumación?",
      text: `Se eliminará el registro de exhumación del nido ${exhumacion.nido}. Esta acción debe usarse solo para correcciones.`,
      confirmButtonText: "Sí, eliminar",
      cancelButtonText: "Cancelar",
      icon: "warning",
    });

    if (!result.isConfirmed) return;

    try {
      await eliminarExhumacion(exhumacion.id);
      await cargarDatos();

      showCancelSuccess({
        module: EXHUMACION_MODULE,
      });
    } catch (error) {
      console.error("Error al eliminar exhumación:", error);

      showCancelError({
        module: EXHUMACION_MODULE,
      });
    }
  };

  return (
    <ManagementPage
      config={config}
      data={exhumaciones}
      loading={loading}
      onDelete={handleDelete}
    />
  );
}

export default GestionExhumacionPage;
