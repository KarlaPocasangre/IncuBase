const prisma = require("../config/prisma");

const {
  addDays,
  endOfDay,
  formatDistanceToNowStrict,
  isAfter,
  isBefore,
  startOfDay,
} = require("date-fns");

const { es } = require("date-fns/locale");

const DIAS_ECLOSION_ESTIMADA = 45;
const DIAS_PROXIMIDAD_ECLOSION = 5;

function serializeBigInt(data) {
  return JSON.parse(
    JSON.stringify(data, (_, value) =>
      typeof value === "bigint" ? Number(value) : value,
    ),
  );
}

function normalizeText(value) {
  return String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

function formatNivelLabel(nivel) {
  const labels = {
    baja: "Baja",
    media: "Media",
    alta: "Alta",
    critica: "Crítica",
    crítica: "Crítica",
  };

  return labels[normalizeText(nivel)] || nivel || "Sin nivel";
}

function formatEstadoAlertaLabel(estado) {
  const labels = {
    pendiente: "Pendiente",
    en_proceso: "En proceso",
    resuelta: "Resuelta",
    cancelada: "Cancelada",
  };

  return labels[normalizeText(estado)] || estado || "Sin estado";
}

function calcularPromedio(numeros) {
  if (!numeros.length) return 0;

  const total = numeros.reduce((acc, numero) => acc + Number(numero || 0), 0);

  return Number((total / numeros.length).toFixed(1));
}

/*
  Para técnico:
  Activo = todavía necesita monitoreo operativo.
  No cuenta eclosionado, exhumado ni anulado.
*/
function nidoEstaActivo(nido) {
  const estado = normalizeText(nido.estado_nido?.nombre);

  return !["eclosionado", "exhumado", "anulado"].includes(estado);
}

/*
  Para próximos a eclosión y temperaturas pendientes.
*/
function nidoPendienteEclosion(nido) {
  const estado = normalizeText(nido.estado_nido?.nombre);

  return !["eclosionado", "exhumado", "anulado"].includes(estado);
}

/*
  Para ocupación de corrales:
  Un nido eclosionado todavía puede ocupar sector hasta ser exhumado.
*/
function nidoOcupaSector(nido) {
  const estado = normalizeText(nido.estado_nido?.nombre);

  return !["exhumado", "anulado"].includes(estado);
}

function getTiempoRelativo(fecha) {
  if (!fecha) return "Sin fecha";

  return `Hace ${formatDistanceToNowStrict(new Date(fecha), {
    locale: es,
    addSuffix: false,
  })}`;
}

function getNivelAlerta(nivel) {
  const nivelNormalizado = normalizeText(nivel);

  if (nivelNormalizado === "alta" || nivelNormalizado === "critica") {
    return {
      level: "Alta",
      color: "bg-red-100 text-red-700 border-red-200",
      dot: "bg-red-500",
    };
  }

  if (nivelNormalizado === "media" || nivelNormalizado === "moderada") {
    return {
      level: "Media",
      color: "bg-amber-100 text-amber-700 border-amber-200",
      dot: "bg-amber-500",
    };
  }

  return {
    level: "Baja",
    color: "bg-emerald-100 text-emerald-700 border-emerald-200",
    dot: "bg-emerald-500",
  };
}

/* =========================
   DASHBOARD ADMIN
========================= */

async function obtenerNidosPorEstado() {
  const [estadosNido, nidosPorEstadoRaw] = await Promise.all([
    prisma.estado_nido.findMany({
      select: {
        id_estado_nido: true,
        nombre: true,
      },
      orderBy: {
        id_estado_nido: "asc",
      },
    }),

    prisma.nido.groupBy({
      by: ["id_estado_nido"],
      _count: {
        id_nido: true,
      },
    }),
  ]);

  return estadosNido.map((estado) => {
    const encontrado = nidosPorEstadoRaw.find(
      (item) => item.id_estado_nido === estado.id_estado_nido,
    );

    return {
      estado: estado.nombre,
      total: encontrado?._count?.id_nido || 0,
    };
  });
}

async function obtenerAlertasPorNivel() {
  const alertas = await prisma.alertas.findMany({
    where: {
      NOT: [
        {
          estado: {
            equals: "resuelta",
            mode: "insensitive",
          },
        },
        {
          estado: {
            equals: "cancelada",
            mode: "insensitive",
          },
        },
      ],
    },
    select: {
      nivel: true,
    },
  });

  const nivelesBase = ["baja", "media", "alta", "critica"];

  return nivelesBase.map((nivel) => {
    const total = alertas.filter(
      (alerta) => normalizeText(alerta.nivel) === nivel,
    ).length;

    return {
      nivel,
      label: formatNivelLabel(nivel),
      total,
    };
  });
}

async function obtenerAlertasRecientes(limit = 5) {
  const alertas = await prisma.alertas.findMany({
    take: limit,
    orderBy: {
      fecha_generacion: "desc",
    },
    include: {
      tipo_alerta: true,
      corral: true,
      nido: true,
    },
  });

  return alertas.map((alerta) => ({
    id: alerta.id_alerta,
    titulo: alerta.titulo,
    mensaje: alerta.mensaje,
    nivel: alerta.nivel,
    nivelLabel: formatNivelLabel(alerta.nivel),
    estado: alerta.estado,
    estadoLabel: formatEstadoAlertaLabel(alerta.estado),
    tipo: alerta.tipo_alerta?.nombre || "Sin tipo",
    corral: alerta.corral?.codigo || null,
    nido: alerta.nido?.codigo_nido || null,
    fecha: alerta.fecha_generacion,
  }));
}

async function obtenerActividadReciente(limit = 8) {
  const [ultimosNidos, ultimasAlertas, ultimasTemperaturas, ultimasEclosiones] =
    await Promise.all([
      prisma.nido.findMany({
        take: 5,
        orderBy: {
          fecha_creacion: "desc",
        },
        include: {
          especie: true,
          sector_corral: {
            include: {
              corral: true,
            },
          },
        },
      }),

      prisma.alertas.findMany({
        take: 5,
        orderBy: {
          fecha_generacion: "desc",
        },
        include: {
          corral: true,
          nido: true,
        },
      }),

      prisma.registro_temperatura.findMany({
        take: 5,
        orderBy: {
          fecha_registro: "desc",
        },
        include: {
          detalle_temperatura: true,
          sector_corral: {
            include: {
              corral: true,
            },
          },
        },
      }),

      prisma.eclosion.findMany({
        take: 5,
        orderBy: {
          fecha_registro: "desc",
        },
        include: {
          nido: true,
        },
      }),
    ]);

  const actividadNidos = ultimosNidos.map((nido) => ({
    id: `nido-${nido.id_nido}`,
    tipo: "nido",
    titulo: `Nido ${nido.codigo_nido} registrado`,
    descripcion: `${nido.especie?.nombre_comun || "Sin especie"} · ${
      nido.sector_corral?.corral?.codigo || "Sin corral"
    } · Sector ${nido.sector_corral?.codigo_sector || "N/A"}`,
    fecha: nido.fecha_creacion,
  }));

  const actividadAlertas = ultimasAlertas.map((alerta) => ({
    id: `alerta-${alerta.id_alerta}`,
    tipo: "alerta",
    titulo: `Alerta ${formatNivelLabel(alerta.nivel)} generada`,
    descripcion: alerta.corral?.codigo
      ? `${alerta.titulo} · ${alerta.corral.codigo}`
      : alerta.titulo,
    fecha: alerta.fecha_generacion,
  }));

  const actividadTemperaturas = ultimasTemperaturas.map((registro) => {
    const temperaturas = registro.detalle_temperatura.map((detalle) =>
      Number(detalle.temperatura),
    );

    const promedio = calcularPromedio(temperaturas);

    return {
      id: `temperatura-${registro.id_registro_temperatura}`,
      tipo: "temperatura",
      titulo: "Registro de temperatura agregado",
      descripcion: `${
        registro.sector_corral?.corral?.codigo || "Corral sin código"
      } · Promedio ${promedio} °C`,
      fecha: registro.fecha_registro,
    };
  });

  const actividadEclosiones = ultimasEclosiones.map((eclosion) => {
    const totalVivos =
      Number(eclosion.neonatos_vivos_fuera_arena || 0) +
      Number(eclosion.neonatos_vivos_dentro_arena || 0);

    return {
      id: `eclosion-${eclosion.id_eclosion}`,
      tipo: "eclosion",
      titulo: "Eclosión registrada",
      descripcion: `${
        eclosion.nido?.codigo_nido || "Nido sin código"
      } · ${totalVivos} neonatos vivos`,
      fecha: eclosion.fecha_registro,
    };
  });

  return [
    ...actividadNidos,
    ...actividadAlertas,
    ...actividadTemperaturas,
    ...actividadEclosiones,
  ]
    .sort((a, b) => new Date(b.fecha) - new Date(a.fecha))
    .slice(0, limit);
}

async function obtenerTendenciaMensual() {
  const year = new Date().getFullYear();

  const inicioAnio = new Date(year, 0, 1);
  const finAnio = new Date(year, 11, 31, 23, 59, 59, 999);

  const [nidos, eclosiones, exhumaciones] = await Promise.all([
    prisma.nido.findMany({
      where: {
        fecha_creacion: {
          gte: inicioAnio,
          lte: finAnio,
        },
      },
      select: {
        fecha_creacion: true,
      },
    }),

    prisma.eclosion.findMany({
      where: {
        fecha_registro: {
          gte: inicioAnio,
          lte: finAnio,
        },
      },
      select: {
        fecha_registro: true,
      },
    }),

    prisma.exhumacion.findMany({
      where: {
        fecha_registro: {
          gte: inicioAnio,
          lte: finAnio,
        },
      },
      select: {
        fecha_registro: true,
      },
    }),
  ]);

  const meses = [
    "Ene",
    "Feb",
    "Mar",
    "Abr",
    "May",
    "Jun",
    "Jul",
    "Ago",
    "Sep",
    "Oct",
    "Nov",
    "Dic",
  ];

  const tendencia = meses.map((mes) => ({
    mes,
    nidos: 0,
    eclosiones: 0,
    exhumaciones: 0,
  }));

  nidos.forEach((nido) => {
    const mes = new Date(nido.fecha_creacion).getMonth();
    tendencia[mes].nidos += 1;
  });

  eclosiones.forEach((eclosion) => {
    const mes = new Date(eclosion.fecha_registro).getMonth();
    tendencia[mes].eclosiones += 1;
  });

  exhumaciones.forEach((exhumacion) => {
    const mes = new Date(exhumacion.fecha_registro).getMonth();
    tendencia[mes].exhumaciones += 1;
  });

  return tendencia;
}

async function obtenerOcupacionCorrales() {
  const corrales = await prisma.corral.findMany({
    include: {
      estado_corral: true,
      sector_corral: {
        include: {
          nido: {
            include: {
              estado_nido: true,
            },
          },
        },
      },
    },
    orderBy: {
      codigo: "asc",
    },
  });

  return corrales.map((corral) => {
    const totalSectores = corral.sector_corral.length;

    const sectoresOcupados = corral.sector_corral.filter((sector) =>
      sector.nido.some(nidoOcupaSector),
    ).length;

    const porcentaje =
      totalSectores > 0
        ? Math.round((sectoresOcupados / totalSectores) * 100)
        : 0;

    return {
      id: corral.id_corral,
      codigo: corral.codigo,
      estado: corral.estado_corral?.nombre || "Sin estado",
      totalSectores,
      sectoresOcupados,
      sectoresDisponibles: totalSectores - sectoresOcupados,
      porcentaje,
    };
  });
}

async function obtenerResultadosPorEspecie() {
  const especies = await prisma.especie.findMany({
    include: {
      nido: {
        include: {
          eclosion: true,
          estado_nido: true,
        },
      },
    },
    orderBy: {
      nombre_comun: "asc",
    },
  });

  return especies.map((especie) => {
    const nidosValidos = especie.nido.filter((nido) => {
      const estado = normalizeText(nido.estado_nido?.nombre);

      return estado !== "anulado";
    });

    const totalNidos = nidosValidos.length;

    const totalHuevos = nidosValidos.reduce(
      (total, nido) => total + Number(nido.cantidad_huevos || 0),
      0,
    );

    const totalNeonatosVivos = nidosValidos.reduce((total, nido) => {
      const eclosiones = Array.isArray(nido.eclosion)
        ? nido.eclosion
        : nido.eclosion
          ? [nido.eclosion]
          : [];

      const vivosNido = eclosiones.reduce((subtotal, eclosion) => {
        return (
          subtotal +
          Number(eclosion.neonatos_vivos_fuera_arena || 0) +
          Number(eclosion.neonatos_vivos_dentro_arena || 0)
        );
      }, 0);

      return total + vivosNido;
    }, 0);

    const tasaExito =
      totalHuevos > 0
        ? Math.round((totalNeonatosVivos / totalHuevos) * 100)
        : 0;

    return {
      id: especie.id_especie,
      especie: especie.nombre_comun,
      nombreCientifico: especie.nombre_cientifico,
      totalNidos,
      totalHuevos,
      totalNeonatosVivos,
      tasaExito,
    };
  });
}

async function obtenerTemperaturaPromedio() {
  const registros = await prisma.registro_temperatura.findMany({
    take: 120,
    orderBy: {
      fecha_registro: "desc",
    },
    include: {
      detalle_temperatura: true,
      sector_corral: {
        include: {
          corral: true,
        },
      },
    },
  });

  const grupos = new Map();

  registros.forEach((registro) => {
    const corral = registro.sector_corral?.corral?.codigo || "Sin corral";
    const fecha = registro.fecha_hora_medicion;

    const key = `${corral}-${new Date(fecha).toISOString()}`;

    if (!grupos.has(key)) {
      grupos.set(key, {
        id: key,
        fecha,
        corral,
        sector: "Todos",
        temperaturas: [],
      });
    }

    const grupo = grupos.get(key);

    registro.detalle_temperatura.forEach((detalle) => {
      grupo.temperaturas.push(Number(detalle.temperatura || 0));
    });
  });

  return Array.from(grupos.values())
    .map((grupo) => ({
      id: grupo.id,
      fecha: grupo.fecha,
      promedio: calcularPromedio(grupo.temperaturas),
      corral: grupo.corral,
      sector: grupo.sector,
    }))
    .sort((a, b) => new Date(a.fecha) - new Date(b.fecha))
    .slice(-12);
}

/* =========================
   DASHBOARD TÉCNICO
========================= */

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

/* =========================
   EXPORTS
========================= */

async function obtenerDashboardAdmin() {
  const [
    nidosRegistrados,
    nidosEclosionados,
    corralesActivos,
    alertasCriticas,
    usuariosActivos,
    nidosPorEstado,
    alertasPorNivel,
    alertasRecientes,
    actividadReciente,
    tendenciaMensual,
    ocupacionCorrales,
    resultadosPorEspecie,
    temperaturaPromedio,
  ] = await Promise.all([
    prisma.nido.count(),

    prisma.eclosion.count(),

    prisma.corral.count({
      where: {
        estado_corral: {
          nombre: {
            equals: "Activo",
            mode: "insensitive",
          },
        },
      },
    }),

    prisma.alertas.count({
      where: {
        nivel: {
          equals: "critica",
          mode: "insensitive",
        },
        estado: {
          equals: "pendiente",
          mode: "insensitive",
        },
      },
    }),

    prisma.usuario.count({
      where: {
        estado_usuario: {
          nombre: {
            equals: "Activo",
            mode: "insensitive",
          },
        },
      },
    }),

    obtenerNidosPorEstado(),
    obtenerAlertasPorNivel(),
    obtenerAlertasRecientes(5),
    obtenerActividadReciente(8),
    obtenerTendenciaMensual(),
    obtenerOcupacionCorrales(),
    obtenerResultadosPorEspecie(),
    obtenerTemperaturaPromedio(),
  ]);

  const tasaEclosion =
    nidosRegistrados > 0
      ? Math.round((nidosEclosionados / nidosRegistrados) * 100)
      : 0;

  return serializeBigInt({
    tipoDashboard: "admin",
    resumen: {
      nidosRegistrados,
      tasaEclosion,
      corralesActivos,
      alertasCriticas,
      usuariosActivos,
    },
    nidosPorEstado,
    alertasPorNivel,
    alertasRecientes,
    actividadReciente,
    tendenciaMensual,
    ocupacionCorrales,
    resultadosPorEspecie,
    temperaturaPromedio,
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
  obtenerDashboardAdmin,
  obtenerDashboardTecnico,
};
