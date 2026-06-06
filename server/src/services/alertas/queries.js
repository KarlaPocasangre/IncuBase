const prisma = require("../../config/prisma");

const {
  serializeBigInt,
  toNumber,
  validarEstado,
  validarNivel,
} = require("./helpers");

async function obtenerAlertas(filters = {}) {
  const { busqueda, estado, nivel, tipoAlerta, fechaInicio, fechaFin } =
    filters;

  const where = {};

  if (estado && estado !== "todos") {
    validarEstado(estado);
    where.estado = estado;
  }

  if (nivel && nivel !== "todos") {
    validarNivel(nivel);
    where.nivel = nivel;
  }

  if (tipoAlerta && tipoAlerta !== "todos") {
    where.id_tipo_alerta = Number(tipoAlerta);
  }

  if (fechaInicio || fechaFin) {
    where.fecha_generacion = {};

    if (fechaInicio) {
      where.fecha_generacion.gte = new Date(fechaInicio);
    }

    if (fechaFin) {
      where.fecha_generacion.lte = new Date(fechaFin);
    }
  }

  if (busqueda) {
    where.OR = [
      {
        titulo: {
          contains: busqueda,
          mode: "insensitive",
        },
      },
      {
        mensaje: {
          contains: busqueda,
          mode: "insensitive",
        },
      },
      {
        nido: {
          codigo_nido: {
            contains: busqueda,
            mode: "insensitive",
          },
        },
      },
      {
        corral: {
          codigo: {
            contains: busqueda,
            mode: "insensitive",
          },
        },
      },
    ];
  }

  const alertas = await prisma.alertas.findMany({
    where,
    include: {
      tipo_alerta: {
        select: {
          id_tipo_alerta: true,
          nombre: true,
          descripcion: true,
        },
      },
      corral: {
        select: {
          id_corral: true,
          codigo: true,
          ubicacion: true,
        },
      },
      nido: {
        select: {
          id_nido: true,
          codigo_nido: true,
        },
      },
      registro_temperatura: {
        select: {
          id_registro_temperatura: true,
          fecha_hora_medicion: true,
        },
      },
      usuario: {
        select: {
          id_usuario: true,
          nombre: true,
          apellido: true,
          email: true,
        },
      },
    },
    orderBy: [
      {
        fecha_generacion: "desc",
      },
      {
        id_alerta: "desc",
      },
    ],
  });

  return serializeBigInt(alertas);
}

async function obtenerResumenAlertas() {
  const [
    totalAlertas,
    pendientes,
    enProceso,
    resueltas,
    canceladas,
    criticas,
    altas,
    medias,
    bajas,
  ] = await Promise.all([
    prisma.alertas.count(),
    prisma.alertas.count({ where: { estado: "pendiente" } }),
    prisma.alertas.count({ where: { estado: "en_proceso" } }),
    prisma.alertas.count({ where: { estado: "resuelta" } }),
    prisma.alertas.count({ where: { estado: "cancelada" } }),
    prisma.alertas.count({
      where: {
        nivel: "critica",
        estado: {
          not: "resuelta",
        },
      },
    }),
    prisma.alertas.count({
      where: {
        nivel: "alta",
        estado: {
          not: "resuelta",
        },
      },
    }),
    prisma.alertas.count({
      where: {
        nivel: "media",
        estado: {
          not: "resuelta",
        },
      },
    }),
    prisma.alertas.count({
      where: {
        nivel: "baja",
        estado: {
          not: "resuelta",
        },
      },
    }),
  ]);

  return {
    totalAlertas,
    pendientes,
    enProceso,
    resueltas,
    canceladas,
    criticas,
    altas,
    medias,
    bajas,
  };
}

async function obtenerAlertaPorId(id) {
  const idAlerta = toNumber(id, "idAlerta");

  const alerta = await prisma.alertas.findUnique({
    where: {
      id_alerta: idAlerta,
    },
    include: {
      tipo_alerta: true,
      corral: true,
      nido: {
        include: {
          especie: true,
          estado_nido: true,
          sector_corral: {
            include: {
              corral: true,
            },
          },
        },
      },
      registro_temperatura: {
        include: {
          detalle_temperatura: true,
        },
      },
      usuario: {
        select: {
          id_usuario: true,
          nombre: true,
          apellido: true,
          email: true,
        },
      },
    },
  });

  if (!alerta) {
    throw new Error("No se encontró la alerta solicitada");
  }

  return serializeBigInt(alerta);
}

module.exports = {
  obtenerAlertas,
  obtenerResumenAlertas,
  obtenerAlertaPorId,
};