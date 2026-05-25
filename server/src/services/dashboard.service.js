const prisma = require("../config/prisma");

function serializeBigInt(data) {
  return JSON.parse(
    JSON.stringify(data, (_, value) =>
      typeof value === "bigint" ? Number(value) : value,
    ),
  );
}

async function contarNidosPorEstado(nombreEstado) {
  return prisma.nido.count({
    where: {
      estado_nido: {
        nombre: {
          equals: nombreEstado,
          mode: "insensitive",
        },
      },
    },
  });
}

async function contarCorralesPorEstado(nombreEstado) {
  return prisma.corral.count({
    where: {
      estado_corral: {
        nombre: {
          equals: nombreEstado,
          mode: "insensitive",
        },
      },
    },
  });
}

async function contarUsuariosPorEstado(nombreEstado) {
  return prisma.usuario.count({
    where: {
      estado_usuario: {
        nombre: {
          equals: nombreEstado,
          mode: "insensitive",
        },
      },
    },
  });
}

async function obtenerAlertasRecientes(limite = 5) {
  const alertas = await prisma.alertas.findMany({
    take: limite,
    where: {
      estado: {
        in: ["pendiente", "en_proceso"],
      },
    },
    include: {
      tipo_alerta: {
        select: {
          nombre: true,
        },
      },
      corral: {
        select: {
          codigo: true,
        },
      },
      nido: {
        select: {
          codigo_nido: true,
        },
      },
    },
    orderBy: [
      {
        nivel: "desc",
      },
      {
        fecha_generacion: "desc",
      },
    ],
  });

  return serializeBigInt(alertas);
}

async function obtenerUltimosNidos(limite = 5) {
  const nidos = await prisma.nido.findMany({
    take: limite,
    include: {
      especie: {
        select: {
          nombre_comun: true,
        },
      },
      estado_nido: {
        select: {
          nombre: true,
        },
      },
      sector_corral: {
        select: {
          codigo_sector: true,
          corral: {
            select: {
              codigo: true,
            },
          },
        },
      },
    },
    orderBy: {
      fecha_creacion: "desc",
    },
  });

  return serializeBigInt(nidos);
}

async function obtenerUltimasEclosiones(limite = 5) {
  const eclosiones = await prisma.eclosion.findMany({
    take: limite,
    include: {
      nido: {
        select: {
          codigo_nido: true,
        },
      },
      condicion_marea: {
        select: {
          nombre: true,
        },
      },
    },
    orderBy: {
      fecha_registro: "desc",
    },
  });

  return serializeBigInt(eclosiones);
}

async function obtenerUltimasExhumaciones(limite = 5) {
  const exhumaciones = await prisma.exhumacion.findMany({
    take: limite,
    include: {
      nido: {
        select: {
          codigo_nido: true,
        },
      },
      tipo_depredador: {
        select: {
          nombre: true,
        },
      },
    },
    orderBy: {
      fecha_registro: "desc",
    },
  });

  return serializeBigInt(exhumaciones);
}

async function obtenerDashboardAdmin() {
  const [
    totalUsuarios,
    usuariosActivos,
    usuariosInactivos,
    totalCorrales,
    corralesActivos,
    corralesMantenimiento,
    corralesCerrados,
    totalNidos,
    nidosRegistrados,
    nidosIncubacion,
    nidosProximos,
    nidosEclosionados,
    nidosExhumados,
    totalEclosiones,
    totalExhumaciones,
    totalAlertas,
    alertasPendientes,
    alertasProceso,
    alertasCriticas,
    registrosTemperatura,
    alertasRecientes,
    ultimosNidos,
    ultimasEclosiones,
    ultimasExhumaciones,
  ] = await Promise.all([
    prisma.usuario.count(),
    contarUsuariosPorEstado("Activo"),
    contarUsuariosPorEstado("Inactivo"),

    prisma.corral.count(),
    contarCorralesPorEstado("Activo"),
    contarCorralesPorEstado("En mantenimiento"),
    contarCorralesPorEstado("Cerrado"),

    prisma.nido.count(),
    contarNidosPorEstado("Registrado"),
    contarNidosPorEstado("En incubación"),
    contarNidosPorEstado("Próximo a eclosión"),
    contarNidosPorEstado("Eclosionado"),
    contarNidosPorEstado("Exhumado"),

    prisma.eclosion.count(),
    prisma.exhumacion.count(),

    prisma.alertas.count(),
    prisma.alertas.count({
      where: {
        estado: "pendiente",
      },
    }),
    prisma.alertas.count({
      where: {
        estado: "en_proceso",
      },
    }),
    prisma.alertas.count({
      where: {
        nivel: "critica",
        estado: {
          not: "resuelta",
        },
      },
    }),

    prisma.registro_temperatura.count(),

    obtenerAlertasRecientes(5),
    obtenerUltimosNidos(5),
    obtenerUltimasEclosiones(5),
    obtenerUltimasExhumaciones(5),
  ]);

  return {
    usuarios: {
      total: totalUsuarios,
      activos: usuariosActivos,
      inactivos: usuariosInactivos,
    },
    corrales: {
      total: totalCorrales,
      activos: corralesActivos,
      mantenimiento: corralesMantenimiento,
      cerrados: corralesCerrados,
    },
    nidos: {
      total: totalNidos,
      registrados: nidosRegistrados,
      incubacion: nidosIncubacion,
      proximos: nidosProximos,
      eclosionados: nidosEclosionados,
      exhumados: nidosExhumados,
    },
    operaciones: {
      eclosiones: totalEclosiones,
      exhumaciones: totalExhumaciones,
      registrosTemperatura,
    },
    alertas: {
      total: totalAlertas,
      pendientes: alertasPendientes,
      enProceso: alertasProceso,
      criticas: alertasCriticas,
    },
    recientes: {
      alertas: alertasRecientes,
      nidos: ultimosNidos,
      eclosiones: ultimasEclosiones,
      exhumaciones: ultimasExhumaciones,
    },
  };
}

async function obtenerDashboardTecnico(usuarioAutenticado = null) {
  const idUsuario =
    usuarioAutenticado?.id_usuario || usuarioAutenticado?.id || null;

  const whereUsuario = idUsuario
    ? {
        registrado_por: Number(idUsuario),
      }
    : {};

  const [
    nidosRegistradosPorTecnico,
    registrosTemperaturaPorTecnico,
    eclosionesPorTecnico,
    exhumacionesPorTecnico,
    alertasPendientes,
    alertasProceso,
    alertasCriticas,
    nidosIncubacion,
    nidosProximos,
    alertasRecientes,
    ultimosNidos,
  ] = await Promise.all([
    prisma.nido.count({
      where: whereUsuario,
    }),

    prisma.registro_temperatura.count({
      where: whereUsuario,
    }),

    prisma.eclosion.count({
      where: whereUsuario,
    }),

    prisma.exhumacion.count({
      where: idUsuario
        ? {
            realizado_por: Number(idUsuario),
          }
        : {},
    }),

    prisma.alertas.count({
      where: {
        estado: "pendiente",
      },
    }),

    prisma.alertas.count({
      where: {
        estado: "en_proceso",
      },
    }),

    prisma.alertas.count({
      where: {
        nivel: "critica",
        estado: {
          not: "resuelta",
        },
      },
    }),

    contarNidosPorEstado("En incubación"),
    contarNidosPorEstado("Próximo a eclosión"),

    obtenerAlertasRecientes(8),
    obtenerUltimosNidos(5),
  ]);

  return {
    tecnico: {
      idUsuario,
    },
    registros: {
      nidos: nidosRegistradosPorTecnico,
      temperaturas: registrosTemperaturaPorTecnico,
      eclosiones: eclosionesPorTecnico,
      exhumaciones: exhumacionesPorTecnico,
    },
    nidos: {
      incubacion: nidosIncubacion,
      proximos: nidosProximos,
    },
    alertas: {
      pendientes: alertasPendientes,
      enProceso: alertasProceso,
      criticas: alertasCriticas,
    },
    recientes: {
      alertas: alertasRecientes,
      nidos: ultimosNidos,
    },
  };
}

module.exports = {
  obtenerDashboardAdmin,
  obtenerDashboardTecnico,
};
