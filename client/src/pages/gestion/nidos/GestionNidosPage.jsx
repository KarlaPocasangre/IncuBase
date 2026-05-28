import { useEffect, useMemo, useState } from "react";

import ManagementPage from "../../../components/management/ManagementPage";
import { nidosConfig } from "../../../feature/nidos/nidos.config";

import { obtenerNidos, eliminarNido } from "../../../services/nidos.service";

import { obtenerCorrales } from "../../../services/corrales.service";
import { getEspeciesRequest } from "../../../services/catalogos.service";

import {
  showLoadDataError,
  showConfirmAction,
  showCancelSuccess,
  showCancelError,
} from "../../../utils/alerts";

const NIDOS_MODULE = {
  article: "El",
  label: "nido",
};

const ESTADOS_NIDO = [
  "Registrado",
  "En incubación",
  "Próximo a eclosión",
  "Eclosionado",
  "Exhumado",
];

function getArrayResponse(data, key) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.[key])) return data[key];
  if (Array.isArray(data?.data?.[key])) return data.data[key];

  return [];
}

function formatDate(dateString) {
  if (!dateString) return "";

  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return dateString;

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");

  return `${year}-${month}-${day} ${hours}:${minutes}`;
}

function calcularEstado(fechaSiembra, estadoOriginal) {
  if (estadoOriginal === "Exhumado") return "Exhumado";
  if (estadoOriginal === "Eclosionado") return "Eclosionado";

  const fecha = new Date(fechaSiembra);
  if (Number.isNaN(fecha.getTime())) return estadoOriginal || "Registrado";

  const hoy = new Date();
  const diferencia = hoy.getTime() - fecha.getTime();
  const dias = Math.floor(diferencia / (1000 * 60 * 60 * 24));

  if (dias >= 45) return "Próximo a eclosión";
  if (dias > 3) return "En incubación";

  return "Registrado";
}

function getSectorLabel(sector) {
  if (!sector) return "Sin sector";

  const filas = {
    1: "A",
    2: "B",
    3: "C",
    4: "D",
    5: "E",
    6: "F",
  };

  const fila = filas[sector.fila] || sector.fila;
  const columna = String(sector.columna || "").padStart(2, "0");

  return `${fila}-${columna}`;
}

function getUsuarioLabel(usuario) {
  if (!usuario) return "Sin usuario";

  const nombreCompleto = `${usuario.nombre || ""} ${
    usuario.apellido || ""
  }`.trim();

  if (nombreCompleto) return nombreCompleto;
  if (usuario.email) return usuario.email;

  return "Sin usuario";
}

function mapNido(nido) {
  const sector = getSectorLabel(nido.sector_corral);
  const corral = nido.sector_corral?.corral?.codigo || "Sin corral";

  const estado = calcularEstado(
    nido.fecha_hora_siembra,
    nido.estado_nido?.nombre,
  );

  return {
    id: nido.id_nido,

    codigo: nido.codigo_nido,
    codigoNido: nido.codigo_nido,

    especie: nido.especie?.nombre_comun || "Sin especie",
    ubicacion: `${corral} / ${sector}`,
    corral,
    sector,

    cantidadHuevos: nido.cantidad_huevos,

    estado,

    fechaDesove: formatDate(nido.fecha_hora_desove),
    fechaDesoveRaw: nido.fecha_hora_desove,

    fechaSiembra: formatDate(nido.fecha_hora_siembra),
    fechaSiembraRaw: nido.fecha_hora_siembra,

    profundidadNido: nido.profundidad_nido,
    largoCaparazon: nido.largo_caparazon,
    anchoCaparazon: nido.ancho_caparazon,

    procedenciaExacta: nido.procedencia_exacta || "",

    registradoPor: getUsuarioLabel(nido.usuario),

    observaciones: nido.observaciones || "",
  };
}

function GestionNidosPage() {
  const [nidos, setNidos] = useState([]);
  const [especies, setEspecies] = useState([]);
  const [corrales, setCorrales] = useState([]);
  const [loading, setLoading] = useState(false);

  const cargarDatos = async () => {
    try {
      setLoading(true);

      const [nidosResponse, especiesResponse, corralesResponse] =
        await Promise.all([
          obtenerNidos(),
          getEspeciesRequest(),
          obtenerCorrales(),
        ]);

      const nidosData = getArrayResponse(nidosResponse, "nidos");
      const especiesData = getArrayResponse(especiesResponse, "especies");
      const corralesData = getArrayResponse(corralesResponse, "corrales");

      setNidos(nidosData.map(mapNido));
      setEspecies(especiesData);
      setCorrales(corralesData);
    } catch (error) {
      console.error("Error al cargar datos de nidos:", error);

      showLoadDataError({
        moduleName: "los nidos",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    cargarDatos();
  }, []);

  const stats = useMemo(() => {
    const total = nidos.length;

    const incubacion = nidos.filter(
      (nido) => nido.estado === "En incubación",
    ).length;

    const proximos = nidos.filter(
      (nido) => nido.estado === "Próximo a eclosión",
    ).length;

    const exhumados = nidos.filter((nido) => nido.estado === "Exhumado").length;

    return nidosConfig.stats.map((stat) => {
      if (stat.title === "Total de Nidos") {
        return {
          ...stat,
          value: total,
        };
      }

      if (stat.title === "En incubación") {
        return {
          ...stat,
          value: incubacion,
        };
      }

      if (stat.title === "Próximos a eclosión") {
        return {
          ...stat,
          value: proximos,
        };
      }

      if (stat.title === "Exhumados") {
        return {
          ...stat,
          value: exhumados,
        };
      }

      return stat;
    });
  }, [nidos]);

  const filters = useMemo(() => {
    return nidosConfig.filters.map((filter) => {
      if (filter.key === "especie") {
        return {
          ...filter,
          options: especies.map((especie) => ({
            value: especie.nombre_comun,
            label: especie.nombre_comun,
          })),
        };
      }

      if (filter.key === "estado") {
        return {
          ...filter,
          options: ESTADOS_NIDO.map((estado) => ({
            value: estado,
            label: estado,
          })),
        };
      }

      if (filter.key === "corral") {
        return {
          ...filter,
          options: corrales.map((corral) => ({
            value: corral.codigo,
            label: corral.codigo,
          })),
        };
      }

      return filter;
    });
  }, [especies, corrales]);

  const config = useMemo(() => {
    return {
      ...nidosConfig,
      data: [],
      stats,
      filters,
    };
  }, [stats, filters]);

  const handleDelete = async (nido) => {
    const result = await showConfirmAction({
      title: "¿Eliminar nido?",
      text: `Se eliminará el registro ${nido.codigoNido}. Esta acción se usa para corregir errores manuales.`,
      confirmButtonText: "Sí, eliminar",
      cancelButtonText: "Cancelar",
      icon: "warning",
    });

    if (!result.isConfirmed) return;

    try {
      await eliminarNido(nido.id);
      await cargarDatos();

      showCancelSuccess({
        module: NIDOS_MODULE,
      });
    } catch (error) {
      console.error("Error al eliminar nido:", error);

      showCancelError({
        module: NIDOS_MODULE,
      });
    }
  };

  return (
    <ManagementPage
      config={config}
      data={nidos}
      loading={loading}
      onDelete={handleDelete}
    />
  );
}

export default GestionNidosPage;
