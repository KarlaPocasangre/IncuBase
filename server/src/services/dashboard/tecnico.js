const prisma = require("../../config/prisma");

const {
  addDays,
  endOfDay,
  isAfter,
  isBefore,
  startOfDay,
} = require("date-fns");

const {
  DIAS_ECLOSION_ESTIMADA,
  DIAS_PROXIMIDAD_ECLOSION,
  serializeBigInt,
  normalizeText,
  nidoEstaActivo,
  nidoPendienteEclosion,
  getTiempoRelativo,
  getNivelAlerta,
} = require("./helpers");

async function obtenerNidosActivosTecnico() {
  const nidos = await prisma.nido.findMany({
    include: {
      estado_nido: true,
    },
  });

  return nidos.filter(nidoEstaActivo).length;
}

async function obtenerProximosAEclosionTecnico() {
  const hoy = startOfDay(new Date());
  const limite = endOfDay(addDays(hoy, DIAS_PROXIMIDAD_ECLOSION));

  const nidos = await prisma.nido.findMany({
    include: {
      estado_nido: true,
    },
  });

  const nidosProximos = nidos.filter((nido) => {
    const estado = normalizeText(nido.estado_nido?.nombre);

    if (["eclosionado", "exhumado", "anulado"].includes(estado)) {
      return false;
    }

    if (estado === "proximo a eclosion") {
      return true;
    }

    const fechaEstimada = addDays(
      new Date(nido.fecha_hora_siembra),
      DIAS_ECLOSION_ESTIMADA,
    );

    return !isBefore(fechaEstimada, hoy) && !isAfter(fechaEstimada, limite);
  });

  return nidosProximos.length;
}

async function obtenerTemperaturasPendientesTecnico() {
  const inicioHoy = startOfDay(new Date());
  const finHoy = endOfDay(new Date());

  const sectores = await prisma.sector_corral.findMany({
    include: {
      nido: {
        include: {
          estado_nido: true,
        },
      },
      registro_temperatura: {
        where: {
          fecha_hora_medicion: {
            gte: inicioHoy,
            lte: finHoy,
          },
        },
      },
    },
  });

  const sectoresConNidosPendientes = sectores.filter((sector) =>
    sector.nido.some(nidoPendienteEclosion),
  );

  return sectoresConNidosPendientes.filter(
    (sector) => sector.registro_temperatura.length === 0,
  ).length;
}

async function obtenerEspeciesMonitoreoTecnico() {
  const especies = await prisma.especie.findMany({
    include: {
      nido: {
        include: {
          estado_nido: true,
        },
      },
    },
    orderBy: {
      nombre_comun: "asc",
    },
  });

  return especies
    .map((especie) => {
      const nidosActivos = especie.nido.filter(nidoEstaActivo);

      const huevos = nidosActivos.reduce((total, nido) => {
        return total + Number(nido.cantidad_huevos || 0);
      }, 0);

      return {
        id: especie.id_especie,
        name: especie.nombre_comun,
        scientificName: especie.nombre_cientifico,
        activeNests: nidosActivos.length,
        eggs: huevos,
        description:
          especie.descripcion ||
          "Especie registrada para seguimiento dentro del sistema IncuBase.",
      };
    })
    .filter((especie) => especie.activeNests > 0 || especie.eggs > 0);
}

async function obtenerAlertasPendientesTecnico() {
  const alertas = await prisma.alertas.findMany({
    where: {
      estado: {
        equals: "pendiente",
        mode: "insensitive",
      },
    },
    include: {
      tipo_alerta: true,
      corral: true,
      nido: {
        include: {
          especie: true,
        },
      },
      registro_temperatura: {
        include: {
          sector_corral: {
            include: {
              corral: true,
            },
          },
        },
      },
    },
    orderBy: {
      fecha_generacion: "desc",
    },
    take: 5,
  });

  return alertas.map((alerta) => {
    const nivel = getNivelAlerta(alerta.nivel);

    const corralTemperatura =
      alerta.registro_temperatura?.sector_corral?.corral?.codigo;

    const sectorTemperatura =
      alerta.registro_temperatura?.sector_corral?.codigo_sector;

    const corral = alerta.corral?.codigo || corralTemperatura;
    const nido = alerta.nido?.codigo_nido;
    const especie = alerta.nido?.especie?.nombre_comun;

    let description = "Requiere revisión";

    if (corral && sectorTemperatura) {
      description = `${corral} · ${sectorTemperatura}`;
    } else if (especie && nido) {
      description = `${especie} · ${nido}`;
    } else if (corral) {
      description = corral;
    } else if (alerta.mensaje) {
      description = alerta.mensaje;
    }

    return {
      id: alerta.id_alerta,
      title: alerta.titulo || "Alerta pendiente",
      description,
      level: nivel.level,
      time: getTiempoRelativo(alerta.fecha_generacion),
      color: nivel.color,
      dot: nivel.dot,
      tipo: alerta.tipo_alerta?.nombre || "Alerta",
      mensaje: alerta.mensaje || "Sin mensaje",
    };
  });
}

async function obtenerDashboardTecnico() {
  const [
    nidosActivos,
    proximosEclosion,
    alertasPendientes,
    tempPendientes,
    especies,
    alertas,
  ] = await Promise.all([
    obtenerNidosActivosTecnico(),
    obtenerProximosAEclosionTecnico(),

    prisma.alertas.count({
      where: {
        estado: {
          equals: "pendiente",
          mode: "insensitive",
        },
      },
    }),

    obtenerTemperaturasPendientesTecnico(),
    obtenerEspeciesMonitoreoTecnico(),
    obtenerAlertasPendientesTecnico(),
  ]);

  return serializeBigInt({
    tipoDashboard: "tecnico",
    resumen: {
      nidosActivos,
      proximosEclosion,
      alertasPendientes,
      tempPendientes,
    },
    especies,
    alertas,
  });
}

module.exports = {
  obtenerDashboardTecnico,
};