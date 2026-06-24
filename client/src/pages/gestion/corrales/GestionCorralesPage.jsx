import { useEffect, useMemo, useState } from "react";

import ManagementPage from "../../../components/management/ManagementPage";
import { corralesConfig } from "../../../feature/corrales/corrales.config";

import {
  actualizarCorral,
  cerrarCorral,
  crearCorral,
  obtenerCorrales,
} from "../../../services/corrales.service";

import {
  getEstadosCorralRequest,
  getTiposCorralRequest,
} from "../../../services/catalogos.service";

import {
  showCrudError,
  showCrudSuccess,
  showLoadDataError,
} from "../../../utils/alerts";

import { ACTIONS } from "../../../constants/actions";
import { MODULES } from "../../../constants/modules";

function normalizeText(value) {
  return String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

function getArrayResponse(data, key) {
  if (Array.isArray(data)) return data;

  if (Array.isArray(data?.[key])) return data[key];

  if (Array.isArray(data?.data?.[key])) return data.data[key];

  return [];
}

function formatFecha(fecha) {
  if (!fecha) return "Sin fecha";

  return new Date(fecha).toLocaleString("es-SV", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function puedeCerrarCorral(corral) {
  const estado = normalizeText(corral.estado);

  return estado !== "cerrado";
}

function mapCorralToRow(corral) {
  const estado = corral.estado || corral.estado_corral?.nombre || "Sin estado";
  const tipo = corral.tipo || corral.tipo_corral?.nombre || "Sin tipo";

  const fechaInstalacion =
    corral.fechaInstalacion || corral.fecha_instalacion || "";

  const fechaCreacion = corral.fechaCreacion || corral.fecha_creacion || "";

  const usuario =
    corral.usuario ||
    corral.raw?.usuario ||
    corral.creador ||
    corral.creado_por_usuario ||
    null;

  const creadoPor =
    corral.creadoPorNombre ||
    corral.creadoPor ||
    (usuario
      ? `${usuario.nombre || ""} ${usuario.apellido || ""}`.trim()
      : "") ||
    "Sin usuario";

  const mapped = {
    id: corral.id_corral || corral.id,
    id_corral: corral.id_corral || corral.id,

    codigo: corral.codigo,
    ubicacion: corral.ubicacion,

    tipo,
    tipoCorral: tipo,

    estado,

    fechaInstalacion: formatFecha(fechaInstalacion),
    fechaInstalacionRaw: fechaInstalacion,

    fechaCreacion: fechaCreacion ? formatFecha(fechaCreacion) : "Sin fecha",
    fechaCreacionRaw: fechaCreacion,

    observaciones: corral.observaciones || "Sin observaciones",

    idTipoCorral: corral.idTipoCorral || corral.id_tipo_corral,
    idEstadoCorral: corral.idEstadoCorral || corral.id_estado_corral,

    creadoPor,
    creadoPorId: corral.creado_por || corral.creadoPorId || null,

    usuario,

    raw: corral,
  };

  return {
    ...mapped,
    canCerrar: puedeCerrarCorral(mapped),
  };
}

function getIdEstadoPorNombre(estadosCorral, nombreBuscado) {
  const estado = estadosCorral.find(
    (item) => normalizeText(item.nombre) === normalizeText(nombreBuscado),
  );

  return estado?.id_estado_corral || "";
}

function calcularStats(corralesData) {
  return {
    total: corralesData.length,

    activos: corralesData.filter((corral) => {
      const estado = normalizeText(
        corral.estado || corral.estado_corral?.nombre,
      );

      return estado === "activo";
    }).length,

    cerrados: corralesData.filter((corral) => {
      const estado = normalizeText(
        corral.estado || corral.estado_corral?.nombre,
      );

      return estado === "cerrado";
    }).length,

    mantenimiento: corralesData.filter((corral) => {
      const estado = normalizeText(
        corral.estado || corral.estado_corral?.nombre,
      );

      return estado === "en mantenimiento" || estado === "mantenimiento";
    }).length,
  };
}

function CorralesPage() {
  const [corrales, setCorrales] = useState([]);

  const [stats, setStats] = useState({
    total: 0,
    activos: 0,
    cerrados: 0,
    mantenimiento: 0,
  });

  const [tiposCorral, setTiposCorral] = useState([]);
  const [estadosCorral, setEstadosCorral] = useState([]);

  const [loading, setLoading] = useState(false);

  const cargarCatalogos = async () => {
    try {
      const [tiposResponse, estadosResponse] = await Promise.all([
        getTiposCorralRequest(),
        getEstadosCorralRequest(),
      ]);

      const tiposData = getArrayResponse(tiposResponse, "tiposCorral");
      const estadosData = getArrayResponse(estadosResponse, "estadosCorral");

      setTiposCorral(tiposData);
      setEstadosCorral(estadosData);
    } catch (error) {
      console.error("Error al cargar catálogos de corrales:", error);

      showLoadDataError({
        moduleName: "los catálogos de corrales",
      });
    }
  };

  const cargarCorrales = async () => {
    try {
      setLoading(true);

      const data = await obtenerCorrales();

      const corralesData = getArrayResponse(data, "corrales");
      const corralesMapeados = corralesData.map(mapCorralToRow);

      setCorrales(corralesMapeados);

      const statsBackend = data?.stats || data?.data?.stats;

      if (statsBackend) {
        setStats({
          total: statsBackend.total || 0,
          activos: statsBackend.activos || 0,
          cerrados: statsBackend.cerrados || 0,
          mantenimiento: statsBackend.mantenimiento || 0,
        });
      } else {
        setStats(calcularStats(corralesData));
      }
    } catch (error) {
      console.error("Error al cargar corrales:", error);

      showLoadDataError({
        moduleName: "los corrales",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarCatalogos();
    cargarCorrales();
  }, []);

  const handleCreate = async (formData) => {
    try {
      const idEstadoActivo = getIdEstadoPorNombre(estadosCorral, "Activo") || 1;

      await crearCorral({
        ubicacion: formData.ubicacion,
        fechaInstalacion: formData.fechaInstalacion,
        idTipoCorral: Number(formData.idTipoCorral),
        idEstadoCorral: Number(formData.idEstadoCorral || idEstadoActivo),
        observaciones: formData.observaciones,
      });

      await cargarCorrales();

      showCrudSuccess({
        module: MODULES.CORRAL,
        action: ACTIONS.CREATE,
      });
    } catch (error) {
      console.error("Error al crear corral:", error);

      showCrudError({
        module: MODULES.CORRAL,
        action: ACTIONS.CREATE,
      });
    }
  };

  const handleUpdate = async (formData) => {
    try {
      await actualizarCorral(formData.id_corral || formData.id, {
        ubicacion: formData.ubicacion,
        fechaInstalacion: formData.fechaInstalacion,
        idTipoCorral: Number(formData.idTipoCorral),
        idEstadoCorral: Number(formData.idEstadoCorral),
        observaciones: formData.observaciones,
      });

      await cargarCorrales();

      showCrudSuccess({
        module: MODULES.CORRAL,
        action: ACTIONS.UPDATE,
      });
    } catch (error) {
      console.error("Error al actualizar corral:", error);

      showCrudError({
        module: MODULES.CORRAL,
        action: ACTIONS.UPDATE,
      });
    }
  };

  const handleDelete = async (corral) => {
    const estado = normalizeText(corral.estado);

    if (estado === "cerrado") {
      showCrudError({
        module: MODULES.CORRAL,
        action: ACTIONS.UPDATE,
      });

      return;
    }

    try {
      await cerrarCorral(corral.id_corral || corral.id);

      await cargarCorrales();

      showCrudSuccess({
        module: MODULES.CORRAL,
        action: ACTIONS.UPDATE,
      });
    } catch (error) {
      console.error("Error al cerrar corral:", error);

      showCrudError({
        module: MODULES.CORRAL,
        action: ACTIONS.UPDATE,
      });
    }
  };

  const config = useMemo(() => {
    const filters = corralesConfig.filters?.map((filter) => {
      if (filter.key === "tipo") {
        return {
          ...filter,
          options: tiposCorral.map((tipo) => ({
            label: tipo.nombre,
            value: tipo.nombre,
          })),
        };
      }

      if (filter.key === "estado") {
        return {
          ...filter,
          options: estadosCorral.map((estado) => ({
            label: estado.nombre,
            value: estado.nombre,
          })),
        };
      }

      return filter;
    });

    const statsActualizadas = corralesConfig.stats?.map((stat) => {
      const title = normalizeText(stat.title || stat.label);

      if (title.includes("total")) {
        return {
          ...stat,
          value: stats.total || 0,
        };
      }

      if (title.includes("cerrado")) {
        return {
          ...stat,
          value: stats.cerrados || 0,
        };
      }

      if (title.includes("mantenimiento")) {
        return {
          ...stat,
          value: stats.mantenimiento || 0,
        };
      }

      if (title.includes("activo")) {
        return {
          ...stat,
          value: stats.activos || 0,
        };
      }

      return stat;
    });

    return {
      ...corralesConfig,

      data: [],

      filters,
      stats: statsActualizadas,

      catalogos: {
        tiposCorral,
        estadosCorral,
      },
    };
  }, [stats, tiposCorral, estadosCorral]);

  return (
    <ManagementPage
      config={config}
      data={corrales}
      loading={loading}
      onCreate={handleCreate}
      onUpdate={handleUpdate}
      onDelete={handleDelete}
    />
  );
}

export default CorralesPage;
