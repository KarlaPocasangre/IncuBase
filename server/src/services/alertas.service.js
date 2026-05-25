const prisma = require("../config/prisma");

const ESTADOS_ALERTA = ["pendiente", "en_proceso", "resuelta", "cancelada"];
const NIVELES_ALERTA = ["baja", "media", "alta", "critica"];

function serializeBigInt(data) {
  return JSON.parse(
    JSON.stringify(data, (_, value) =>
      typeof value === "bigint" ? Number(value) : value,
    ),
  );
}

function toNumber(value, fieldName) {
  const numberValue = Number(value);

  if (Number.isNaN(numberValue)) {
    throw new Error(`El campo ${fieldName} debe ser numérico`);
  }

  return numberValue;
}

function validarEstado(estado) {
  if (!ESTADOS_ALERTA.includes(estado)) {
    throw new Error("El estado de la alerta no es válido");
  }
}

function validarNivel(nivel) {
  if (!NIVELES_ALERTA.includes(nivel)) {
    throw new Error("El nivel de la alerta no es válido");
  }
}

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
        estado: "resuelta",
      },
    }),
    prisma.alertas.count({
      where: {
        estado: "cancelada",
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

async function crearAlerta(data) {
  if (!data.idTipoAlerta) {
    throw new Error("Debe seleccionar el tipo de alerta");
  }

  if (!data.nivel) {
    throw new Error("Debe seleccionar el nivel de alerta");
  }

  if (!data.titulo) {
    throw new Error("El título de la alerta es obligatorio");
  }

  if (!data.mensaje) {
    throw new Error("El mensaje de la alerta es obligatorio");
  }

  validarNivel(data.nivel);

  const nuevaAlerta = await prisma.alertas.create({
    data: {
      id_tipo_alerta: Number(data.idTipoAlerta),
      id_corral: data.idCorral ? Number(data.idCorral) : null,
      id_nido: data.idNido ? Number(data.idNido) : null,
      id_registro_temperatura: data.idRegistroTemperatura
        ? Number(data.idRegistroTemperatura)
        : null,
      nivel: data.nivel,
      titulo: data.titulo.trim(),
      mensaje: data.mensaje.trim(),
      estado: data.estado || "pendiente",
    },
  });

  return obtenerAlertaPorId(nuevaAlerta.id_alerta);
}

async function actualizarEstadoAlerta(id, data, usuarioAutenticado) {
  const idAlerta = toNumber(id, "idAlerta");

  if (!data.estado) {
    throw new Error("Debe enviar el nuevo estado de la alerta");
  }

  validarEstado(data.estado);

  const alerta = await prisma.alertas.findUnique({
    where: {
      id_alerta: idAlerta,
    },
  });

  if (!alerta) {
    throw new Error("No se encontró la alerta solicitada");
  }

  const usuarioResolucion =
    usuarioAutenticado?.id_usuario ||
    usuarioAutenticado?.id ||
    data.resueltaPor ||
    null;

  const dataUpdate = {
    estado: data.estado,
  };

  if (data.estado === "resuelta") {
    dataUpdate.resuelta_por = usuarioResolucion
      ? Number(usuarioResolucion)
      : null;
    dataUpdate.fecha_resolucion = new Date();
  } else {
    dataUpdate.resuelta_por = null;
    dataUpdate.fecha_resolucion = null;
  }

  await prisma.alertas.update({
    where: {
      id_alerta: idAlerta,
    },
    data: dataUpdate,
  });

  return obtenerAlertaPorId(idAlerta);
}

async function resolverAlerta(id, data = {}, usuarioAutenticado) {
  return actualizarEstadoAlerta(
    id,
    {
      ...data,
      estado: "resuelta",
    },
    usuarioAutenticado,
  );
}

async function eliminarAlerta(id) {
  const idAlerta = toNumber(id, "idAlerta");

  const alerta = await prisma.alertas.findUnique({
    where: {
      id_alerta: idAlerta,
    },
  });

  if (!alerta) {
    throw new Error("No se encontró la alerta solicitada");
  }

  await prisma.alertas.delete({
    where: {
      id_alerta: idAlerta,
    },
  });

  return {
    id_alerta: idAlerta,
  };
}

module.exports = {
  obtenerAlertas,
  obtenerResumenAlertas,
  obtenerAlertaPorId,
  crearAlerta,
  actualizarEstadoAlerta,
  resolverAlerta,
  eliminarAlerta,
};
