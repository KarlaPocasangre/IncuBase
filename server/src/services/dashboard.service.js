const prisma = require("../config/prisma");

function serializeBigInt(data) {
  return JSON.parse(
    JSON.stringify(data, (_, value) =>
      typeof value === "bigint" ? Number(value) : value,
    ),
  );
}

function formatNivelLabel(nivel) {
  const labels = {
    baja: "Baja",
    media: "Media",
    alta: "Alta",
    critica: "Crítica",
  };

  return labels[nivel] || nivel;
}

function formatEstadoAlertaLabel(estado) {
  const labels = {
    pendiente: "Pendiente",
    en_proceso: "En proceso",
    resuelta: "Resuelta",
    cancelada: "Cancelada",
  };

  return labels[estado] || estado;
}

function calcularPromedio(numeros) {
  if (!numeros.length) return 0;

  const total = numeros.reduce((acc, numero) => acc + Number(numero || 0), 0);

  return Number((total / numeros.length).toFixed(1));
}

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
  const alertasPorNivelRaw = await prisma.alertas.groupBy({
    by: ["nivel"],
    _count: {
      id_alerta: true,
    },
  });

  const nivelesBase = ["baja", "media", "alta", "critica"];

  return nivelesBase.map((nivel) => {
    const encontrado = alertasPorNivelRaw.find((item) => item.nivel === nivel);

    return {
      nivel,
      label: formatNivelLabel(nivel),
      total: encontrado?._count?.id_alerta || 0,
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
  const [nidos, eclosiones, exhumaciones] = await Promise.all([
    prisma.nido.findMany({
      select: {
        fecha_creacion: true,
      },
    }),

    prisma.eclosion.findMany({
      select: {
        fecha_registro: true,
      },
    }),

    prisma.exhumacion.findMany({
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
          nido: true,
        },
      },
    },
    orderBy: {
      codigo: "asc",
    },
  });

  return corrales.map((corral) => {
    const totalSectores = corral.sector_corral.length;

    const sectoresOcupados = corral.sector_corral.filter(
      (sector) => sector.nido.length > 0,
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
        },
      },
    },
    orderBy: {
      nombre_comun: "asc",
    },
  });

  return especies.map((especie) => {
    const totalNidos = especie.nido.length;

    const totalHuevos = especie.nido.reduce(
      (total, nido) => total + Number(nido.cantidad_huevos || 0),
      0,
    );

    const totalNeonatosVivos = especie.nido.reduce((total, nido) => {
      if (!nido.eclosion) return total;

      return (
        total +
        Number(nido.eclosion.neonatos_vivos_fuera_arena || 0) +
        Number(nido.eclosion.neonatos_vivos_dentro_arena || 0)
      );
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
    take: 12,
    orderBy: {
      fecha_hora_medicion: "asc",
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

  return registros.map((registro) => {
    const temperaturas = registro.detalle_temperatura.map((detalle) =>
      Number(detalle.temperatura),
    );

    const promedio = calcularPromedio(temperaturas);

    return {
      id: registro.id_registro_temperatura,
      fecha: registro.fecha_hora_medicion,
      promedio,
      corral: registro.sector_corral?.corral?.codigo || "Sin corral",
      sector: registro.sector_corral?.codigo_sector || "Sin sector",
    };
  });
}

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
          nombre: "Activo",
        },
      },
    }),

    prisma.alertas.count({
      where: {
        nivel: "critica",
        estado: "pendiente",
      },
    }),

    prisma.usuario.count({
      where: {
        estado_usuario: {
          nombre: "Activo",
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
    nidosRegistrados,
    nidosEclosionados,
    alertasPendientes,
    alertasCriticas,
    registrosTemperatura,
    nidosPorEstado,
    alertasPorNivel,
    alertasRecientes,
    actividadReciente,
    temperaturaPromedio,
  ] = await Promise.all([
    prisma.nido.count(),

    prisma.eclosion.count(),

    prisma.alertas.count({
      where: {
        estado: "pendiente",
      },
    }),

    prisma.alertas.count({
      where: {
        nivel: "critica",
        estado: "pendiente",
      },
    }),

    prisma.registro_temperatura.count(),

    obtenerNidosPorEstado(),
    obtenerAlertasPorNivel(),
    obtenerAlertasRecientes(6),
    obtenerActividadReciente(8),
    obtenerTemperaturaPromedio(),
  ]);

  const tasaEclosion =
    nidosRegistrados > 0
      ? Math.round((nidosEclosionados / nidosRegistrados) * 100)
      : 0;

  return serializeBigInt({
    tipoDashboard: "tecnico",
    resumen: {
      nidosRegistrados,
      tasaEclosion,
      alertasPendientes,
      alertasCriticas,
      registrosTemperatura,
    },
    nidosPorEstado,
    alertasPorNivel,
    alertasRecientes,
    actividadReciente,
    temperaturaPromedio,
  });
}

module.exports = {
  obtenerDashboardAdmin,
  obtenerDashboardTecnico,
};
