import { useEffect, useMemo, useState } from "react";
import { ChartNoAxesColumnIncreasing, Skull, Turtle } from "lucide-react";

import ManagementPage from "../../../components/management/ManagementPage";
import { nacimientosConfig } from "../../../feature/nacimientos/nacimientos.config";

import {
  obtenerEclosiones,
  obtenerResumenEclosiones,
} from "../../../services/eclosiones.service";

import { getCondicionesMareaRequest } from "../../../services/catalogos.service";

function formatFecha(fecha) {
  if (!fecha) return "Sin fecha";

  const fechaObj = new Date(fecha);

  if (Number.isNaN(fechaObj.getTime())) {
    return "Fecha inválida";
  }

  return fechaObj.toLocaleString("es-SV", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getNombreUsuario(usuario) {
  if (!usuario) return "Sin responsable";

  const nombre = usuario.nombre || "";
  const apellido = usuario.apellido || "";

  const nombreCompleto = `${nombre} ${apellido}`.trim();

  return nombreCompleto || usuario.email || "Sin responsable";
}

function getVivos(eclosion) {
  return (
    Number(eclosion.neonatos_vivos_fuera_arena || 0) +
    Number(eclosion.neonatos_vivos_dentro_arena || 0)
  );
}

function getMuertos(eclosion) {
  return (
    Number(eclosion.neonatos_muertos_fuera_arena || 0) +
    Number(eclosion.neonatos_muertos_dentro_arena || 0)
  );
}

function mapEclosionToRow(eclosion) {
  const responsable = getNombreUsuario(eclosion.usuario);

  return {
    id: eclosion.id_eclosion,
    idEclosion: eclosion.id_eclosion,
    idNido: eclosion.id_nido,

    nido: eclosion.nido?.codigo_nido || "Sin código",
    vivos: getVivos(eclosion),
    muertos: getMuertos(eclosion),
    marea: eclosion.condicion_marea?.nombre || "Sin marea",

    fechaEclosion: formatFecha(eclosion.fecha_hora_eclosion),
    fechaLiberacion: formatFecha(eclosion.fecha_hora_liberacion),

    responsable,
    responsableLiberacion:
      eclosion.responsable_liberacion || responsable || "Sin responsable",

    vivosFueraArena: Number(eclosion.neonatos_vivos_fuera_arena || 0),
    muertosFueraArena: Number(eclosion.neonatos_muertos_fuera_arena || 0),
    vivosDentroArena: Number(eclosion.neonatos_vivos_dentro_arena || 0),
    muertosDentroArena: Number(eclosion.neonatos_muertos_dentro_arena || 0),

    registradoPor: responsable,
    fechaRegistro: formatFecha(eclosion.fecha_registro),
    observaciones: eclosion.observaciones || "Sin observaciones",

    raw: eclosion,
  };
}

function getResponsablesOptions(rows) {
  const responsables = rows
    .map((row) => row.responsable)
    .filter((responsable) => responsable && responsable !== "Sin responsable");

  return [...new Set(responsables)];
}

export default function GestionNacimientosPage() {
  const [eclosiones, setEclosiones] = useState([]);
  const [resumen, setResumen] = useState({
    totalEclosiones: 0,
    neonatosVivos: 0,
    neonatosMuertos: 0,
    tasaSupervivencia: 0,
  });

  const [condicionesMarea, setCondicionesMarea] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function cargarNacimientos() {
      try {
        setLoading(true);

        const [eclosionesResponse, resumenResponse, mareasResponse] =
          await Promise.all([
            obtenerEclosiones(),
            obtenerResumenEclosiones(),
            getCondicionesMareaRequest(),
          ]);

        setEclosiones(eclosionesResponse.eclosiones || []);

        setResumen(
          resumenResponse.resumen || {
            totalEclosiones: 0,
            neonatosVivos: 0,
            neonatosMuertos: 0,
            tasaSupervivencia: 0,
          },
        );

        setCondicionesMarea(mareasResponse || []);
      } catch (error) {
        console.error("Error cargando nacimientos:", error);

        setEclosiones([]);
        setResumen({
          totalEclosiones: 0,
          neonatosVivos: 0,
          neonatosMuertos: 0,
          tasaSupervivencia: 0,
        });
        setCondicionesMarea([]);
      } finally {
        setLoading(false);
      }
    }

    cargarNacimientos();
  }, []);

  const rows = useMemo(() => {
    return eclosiones.map(mapEclosionToRow);
  }, [eclosiones]);

  const responsablesOptions = useMemo(() => {
    return getResponsablesOptions(rows);
  }, [rows]);

  const config = useMemo(() => {
    return {
      ...nacimientosConfig,

      stats: [
        {
          title: "Eclosiones",
          value: resumen.totalEclosiones || 0,
          icon: Turtle,
          iconColor: "text-[#7BB9A0]",
        },
        {
          title: "Neonatos Vivos",
          value: resumen.neonatosVivos || 0,
          icon: Turtle,
          iconColor: "text-[#7BB9A0]",
        },
        {
          title: "Neonatos muertos",
          value: resumen.neonatosMuertos || 0,
          icon: Skull,
          iconColor: "text-[#7BB9A0]",
        },
        {
          title: "Tasa de supervivencia",
          value: `${resumen.tasaSupervivencia || 0}%`,
          icon: ChartNoAxesColumnIncreasing,
          iconColor: "text-[#7BB9A0]",
        },
      ],

      filters: nacimientosConfig.filters.map((filter) => {
        if (filter.key === "marea") {
          return {
            ...filter,
            label: "Todas las mareas",
            options: condicionesMarea.map((marea) => marea.nombre),
          };
        }

        if (filter.key === "responsable") {
          return {
            ...filter,
            label: "Todos los responsables",
            options: responsablesOptions,
          };
        }

        return filter;
      }),

      data: rows,

      emptyTitle: loading
        ? "Cargando nacimientos..."
        : nacimientosConfig.emptyTitle,

      emptyDescription: loading
        ? "Espera un momento mientras se cargan los registros."
        : nacimientosConfig.emptyDescription,
    };
  }, [resumen, condicionesMarea, responsablesOptions, rows, loading]);

  return <ManagementPage config={config} />;
}
