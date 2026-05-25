const prisma = require("../config/prisma");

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

function toPositiveNumber(value, fieldName) {
  const numberValue = Number(value);

  if (Number.isNaN(numberValue) || numberValue <= 0) {
    throw new Error(`El campo ${fieldName} debe ser mayor a 0`);
  }

  return numberValue;
}

function validarTemperatura(value) {
  const temperatura = Number(value);

  if (Number.isNaN(temperatura)) {
    throw new Error("La temperatura debe ser numérica");
  }

  if (temperatura < 0 || temperatura > 60) {
    throw new Error("La temperatura debe estar entre 0 y 60 °C");
  }

  return temperatura;
}

async function obtenerTipoAlertaPorNombre(nombre) {
  return prisma.tipo_alerta.findFirst({
    where: {
      nombre: {
        equals: nombre,
        mode: "insensitive",
      },
    },
  });
}

function calcularPromedioTemperatura(detalles = []) {
  if (!detalles.length) return 0;

  const total = detalles.reduce((sum, item) => {
    return sum + Number(item.temperatura || 0);
  }, 0);

  return total / detalles.length;
}

function obtenerNivelPorPromedio(promedio) {
  if (promedio >= 35 || promedio <= 24) return "critica";
  if (promedio >= 33 || promedio <= 26) return "alta";
  if (promedio >= 32 || promedio <= 27) return "media";

  return null;
}

async function crearAlertaTemperatura(tx, registro, sector, detalles) {
  const promedio = calcularPromedioTemperatura(detalles);
  const nivel = obtenerNivelPorPromedio(promedio);

  if (!nivel) return;

  const tipoAlerta = await tx.tipo_alerta.findFirst({
    where: {
      nombre: {
        equals: "Temperatura fuera de rango",
        mode: "insensitive",
      },
    },
  });

  if (!tipoAlerta) return;

  const nido = sector.nido?.[0];

  await tx.alertas.create({
    data: {
      id_tipo_alerta: tipoAlerta.id_tipo_alerta,
      id_corral: sector.id_corral,
      id_nido: nido?.id_nido || null,
      id_registro_temperatura: registro.id_registro_temperatura,
      nivel,
      titulo: "Temperatura fuera de rango",
      mensaje: `Se registró un promedio de ${promedio.toFixed(
        2,
      )} °C en el sector ${sector.codigo_sector}.`,
      estado: "pendiente",
    },
  });
}

async function obtenerRegistrosTemperatura(filters = {}) {
  const { busqueda, corral, sector, fechaInicio, fechaFin } = filters;

  const where = {};

  if (sector) {
    where.id_sector_corral = Number(sector);
  }

  if (corral) {
    where.sector_corral = {
      id_corral: Number(corral),
    };
  }

  if (fechaInicio || fechaFin) {
    where.fecha_hora_medicion = {};

    if (fechaInicio) {
      where.fecha_hora_medicion.gte = new Date(fechaInicio);
    }

    if (fechaFin) {
      where.fecha_hora_medicion.lte = new Date(fechaFin);
    }
  }

  if (busqueda) {
    where.OR = [
      {
        sector_corral: {
          codigo_sector: {
            contains: busqueda,
            mode: "insensitive",
          },
        },
      },
      {
        sector_corral: {
          corral: {
            codigo: {
              contains: busqueda,
              mode: "insensitive",
            },
          },
        },
      },
      {
        usuario: {
          nombre: {
            contains: busqueda,
            mode: "insensitive",
          },
        },
      },
      {
        usuario: {
          apellido: {
            contains: busqueda,
            mode: "insensitive",
          },
        },
      },
    ];
  }

  const registros = await prisma.registro_temperatura.findMany({
    where,
    include: {
      detalle_temperatura: {
        orderBy: {
          id_detalle_temperatura: "asc",
        },
      },
      sector_corral: {
        include: {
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
              estado_nido: {
                select: {
                  nombre: true,
                },
              },
            },
          },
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
      alertas: {
        select: {
          id_alerta: true,
          nivel: true,
          estado: true,
          titulo: true,
        },
      },
    },
    orderBy: {
      fecha_hora_medicion: "desc",
    },
  });

  const registrosConPromedio = registros.map((registro) => {
    const detalles = registro.detalle_temperatura || [];
    const promedio = calcularPromedioTemperatura(detalles);

    return {
      ...registro,
      promedio_temperatura: Number(promedio.toFixed(2)),
      total_mediciones: detalles.length,
    };
  });

  return serializeBigInt(registrosConPromedio);
}

async function obtenerResumenTemperaturas() {
  const registros = await prisma.registro_temperatura.findMany({
    include: {
      detalle_temperatura: true,
      alertas: true,
    },
  });

  const totalRegistros = registros.length;

  const todasLasMediciones = registros.flatMap(
    (registro) => registro.detalle_temperatura || [],
  );

  const totalMediciones = todasLasMediciones.length;

  const promedioGeneral =
    totalMediciones > 0
      ? todasLasMediciones.reduce((total, item) => {
          return total + Number(item.temperatura || 0);
        }, 0) / totalMediciones
      : 0;

  const registrosConAlerta = registros.filter((registro) => {
    return registro.alertas?.some((alerta) => alerta.estado !== "resuelta");
  }).length;

  const temperaturaMaxima =
    totalMediciones > 0
      ? Math.max(...todasLasMediciones.map((item) => Number(item.temperatura)))
      : 0;

  const temperaturaMinima =
    totalMediciones > 0
      ? Math.min(...todasLasMediciones.map((item) => Number(item.temperatura)))
      : 0;

  return {
    totalRegistros,
    totalMediciones,
    promedioGeneral: Number(promedioGeneral.toFixed(2)),
    temperaturaMaxima,
    temperaturaMinima,
    registrosConAlerta,
  };
}

async function obtenerRegistroTemperaturaPorId(id) {
  const idRegistroTemperatura = toNumber(id, "idRegistroTemperatura");

  const registro = await prisma.registro_temperatura.findUnique({
    where: {
      id_registro_temperatura: idRegistroTemperatura,
    },
    include: {
      detalle_temperatura: {
        orderBy: {
          id_detalle_temperatura: "asc",
        },
      },
      sector_corral: {
        include: {
          corral: true,
          nido: {
            include: {
              especie: true,
              estado_nido: true,
            },
          },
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
      alertas: true,
    },
  });

  if (!registro) {
    throw new Error("No se encontró el registro de temperatura solicitado");
  }

  const promedio = calcularPromedioTemperatura(registro.detalle_temperatura);

  return serializeBigInt({
    ...registro,
    promedio_temperatura: Number(promedio.toFixed(2)),
    total_mediciones: registro.detalle_temperatura.length,
  });
}

async function crearRegistroTemperatura(data, usuarioAutenticado) {
  const idSectorCorral = toNumber(data.idSectorCorral, "idSectorCorral");

  const registradoPor =
    usuarioAutenticado?.id_usuario ||
    usuarioAutenticado?.id ||
    data.registradoPor;

  if (!registradoPor) {
    throw new Error(
      "No se pudo identificar el usuario que registra la temperatura",
    );
  }

  if (!data.fechaHoraMedicion) {
    throw new Error("La fecha y hora de medición es obligatoria");
  }

  if (!Array.isArray(data.mediciones) || data.mediciones.length === 0) {
    throw new Error("Debe agregar al menos una medición de temperatura");
  }

  const sector = await prisma.sector_corral.findUnique({
    where: {
      id_sector_corral: idSectorCorral,
    },
    include: {
      corral: true,
      nido: {
        include: {
          estado_nido: true,
        },
      },
    },
  });

  if (!sector) {
    throw new Error("El sector seleccionado no existe");
  }

  const nido = sector.nido?.[0];

  if (!nido) {
    throw new Error("No existe un nido asociado a este sector");
  }

  const estadoNido = String(nido.estado_nido?.nombre || "").toLowerCase();

  if (estadoNido === "eclosionado" || estadoNido === "exhumado") {
    throw new Error(
      "No se puede registrar temperatura para un nido finalizado",
    );
  }

  const detalles = data.mediciones.map((medicion, index) => {
    return {
      profundidad_cm: toPositiveNumber(
        medicion.profundidad,
        `profundidad de la medición ${index + 1}`,
      ),
      temperatura: validarTemperatura(medicion.temperatura),
      orden_medicion: medicion.orden || medicion.ordenMedicion || null,
    };
  });

  const registroCreado = await prisma.$transaction(async (tx) => {
    const nuevoRegistro = await tx.registro_temperatura.create({
      data: {
        id_sector_corral: idSectorCorral,
        fecha_hora_medicion: new Date(data.fechaHoraMedicion),
        observaciones: data.observaciones || null,
        registrado_por: Number(registradoPor),
        detalle_temperatura: {
          create: detalles,
        },
      },
      include: {
        detalle_temperatura: true,
      },
    });

    await crearAlertaTemperatura(tx, nuevoRegistro, sector, detalles);

    return nuevoRegistro;
  });

  return obtenerRegistroTemperaturaPorId(
    registroCreado.id_registro_temperatura,
  );
}

async function eliminarRegistroTemperatura(id) {
  const idRegistroTemperatura = toNumber(id, "idRegistroTemperatura");

  const registro = await prisma.registro_temperatura.findUnique({
    where: {
      id_registro_temperatura: idRegistroTemperatura,
    },
  });

  if (!registro) {
    throw new Error("No se encontró el registro de temperatura solicitado");
  }

  await prisma.registro_temperatura.delete({
    where: {
      id_registro_temperatura: idRegistroTemperatura,
    },
  });

  return {
    id_registro_temperatura: idRegistroTemperatura,
  };
}

module.exports = {
  obtenerRegistrosTemperatura,
  obtenerResumenTemperaturas,
  obtenerRegistroTemperaturaPorId,
  crearRegistroTemperatura,
  eliminarRegistroTemperatura,
};
