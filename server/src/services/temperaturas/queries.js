const prisma = require("../../config/prisma");

const {
  serializeBigInt,
  createError,
  calcularPromedioTemperatura,
  getEstadoGeneralTemperatura,
  getInicioFinDiaActual,
} = require("./helpers");

const { toBigInt } = require("./validations");

async function obtenerRegistrosTemperatura(filters = {}) {
  const { busqueda, corral, sector, fechaInicio, fechaFin } = filters;

  const where = {};

  if (sector) {
    where.id_sector_corral = toBigInt(sector, "sector");
  }

  if (corral) {
    where.sector_corral = {
      id_corral: toBigInt(corral, "corral"),
    };
  }

  if (fechaInicio || fechaFin) {
    where.fecha_hora_medicion = {};

    if (fechaInicio) {
      const fechaInicioDate = new Date(fechaInicio);

      if (Number.isNaN(fechaInicioDate.getTime())) {
        throw createError("La fecha de inicio no es válida");
      }

      where.fecha_hora_medicion.gte = fechaInicioDate;
    }

    if (fechaFin) {
      const fechaFinDate = new Date(fechaFin);

      if (Number.isNaN(fechaFinDate.getTime())) {
        throw createError("La fecha final no es válida");
      }

      where.fecha_hora_medicion.lte = fechaFinDate;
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
              estado_corral: {
                select: {
                  nombre: true,
                },
              },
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

  const registrosFormateados = registros.map((registro) => {
    const detalles = registro.detalle_temperatura || [];
    const promedio = calcularPromedioTemperatura(detalles);
    const promedioRedondeado = Number(promedio.toFixed(2));
    const estadoTemperatura = getEstadoGeneralTemperatura(promedio);

    return {
      ...registro,
      id: registro.id_registro_temperatura,
      fechaHoraMedicion: registro.fecha_hora_medicion,
      fechaRegistro: registro.fecha_registro,
      observaciones: registro.observaciones,

      corral: {
        id: registro.sector_corral?.corral?.id_corral || null,
        codigo: registro.sector_corral?.corral?.codigo || "Sin corral",
        ubicacion: registro.sector_corral?.corral?.ubicacion || "",
        estado:
          registro.sector_corral?.corral?.estado_corral?.nombre ||
          "Sin estado",
      },

      sector: {
        id: registro.sector_corral?.id_sector_corral || null,
        codigo: registro.sector_corral?.codigo_sector || "Sin sector",
        fila: registro.sector_corral?.fila || "",
        columna: registro.sector_corral?.columna || "",
      },

      nido: registro.sector_corral?.nido?.[0]
        ? {
            id: registro.sector_corral.nido[0].id_nido,
            codigo: registro.sector_corral.nido[0].codigo_nido,
            estado:
              registro.sector_corral.nido[0].estado_nido?.nombre ||
              "Sin estado",
          }
        : null,

      usuarioRegistro: registro.usuario
        ? `${registro.usuario.nombre} ${registro.usuario.apellido}`
        : "Sin usuario",

      promedio: promedioRedondeado,
      promedio_temperatura: promedioRedondeado,
      total_mediciones: detalles.length,
      estado: estadoTemperatura,

      mediciones: detalles.map((detalle) => ({
        id: detalle.id_detalle_temperatura,
        profundidad: Number(detalle.profundidad_cm),
        profundidadCm: Number(detalle.profundidad_cm),
        temperatura: Number(detalle.temperatura),
        orden: detalle.orden_medicion,
        ordenMedicion: detalle.orden_medicion,
      })),

      tieneAlertaActiva: registro.alertas?.some((alerta) =>
        ["pendiente", "en_proceso"].includes(alerta.estado),
      ),
    };
  });

  return serializeBigInt(registrosFormateados);
}

async function obtenerResumenTemperaturas() {
  const { inicio, fin } = getInicioFinDiaActual();

  const registrosHoy = await prisma.registro_temperatura.count({
    where: {
      fecha_hora_medicion: {
        gte: inicio,
        lte: fin,
      },
    },
  });

  const registros = await prisma.registro_temperatura.findMany({
    include: {
      detalle_temperatura: true,
      alertas: true,
    },
  });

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

  const fueraRango = registros.filter((registro) => {
    return registro.alertas?.some((alerta) =>
      ["pendiente", "en_proceso"].includes(alerta.estado),
    );
  }).length;

  const temperaturaMaxima =
    totalMediciones > 0
      ? Math.max(...todasLasMediciones.map((item) => Number(item.temperatura)))
      : 0;

  const temperaturaMinima =
    totalMediciones > 0
      ? Math.min(...todasLasMediciones.map((item) => Number(item.temperatura)))
      : 0;

  const promedioRedondeado = Number(promedioGeneral.toFixed(1));
  const estadoGeneral = getEstadoGeneralTemperatura(promedioRedondeado);

  return serializeBigInt({
    registrosHoy,
    totalRegistros: registros.length,
    totalMediciones,
    promedioGeneral: promedioRedondeado,
    temperaturaMaxima,
    temperaturaMinima,
    fueraRango,
    registrosConAlerta: fueraRango,
    estadoGeneral,
  });
}

async function obtenerRegistroTemperaturaPorId(id) {
  const idRegistroTemperatura = toBigInt(id, "idRegistroTemperatura");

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
          corral: {
            include: {
              estado_corral: true,
            },
          },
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
    throw createError(
      "No se encontró el registro de temperatura solicitado",
      404,
    );
  }

  const promedio = calcularPromedioTemperatura(registro.detalle_temperatura);
  const promedioRedondeado = Number(promedio.toFixed(2));

  return serializeBigInt({
    ...registro,
    id: registro.id_registro_temperatura,
    fechaHoraMedicion: registro.fecha_hora_medicion,
    fechaRegistro: registro.fecha_registro,

    corral: {
      id: registro.sector_corral?.corral?.id_corral || null,
      codigo: registro.sector_corral?.corral?.codigo || "Sin corral",
      ubicacion: registro.sector_corral?.corral?.ubicacion || "",
      estado:
        registro.sector_corral?.corral?.estado_corral?.nombre || "Sin estado",
    },

    sector: {
      id: registro.sector_corral?.id_sector_corral || null,
      codigo: registro.sector_corral?.codigo_sector || "Sin sector",
      fila: registro.sector_corral?.fila || "",
      columna: registro.sector_corral?.columna || "",
    },

    nido: registro.sector_corral?.nido?.[0]
      ? {
          id: registro.sector_corral.nido[0].id_nido,
          codigo: registro.sector_corral.nido[0].codigo_nido,
          estado:
            registro.sector_corral.nido[0].estado_nido?.nombre ||
            "Sin estado",
          especie:
            registro.sector_corral.nido[0].especie?.nombre_comun ||
            "Sin especie",
        }
      : null,

    usuarioRegistro: registro.usuario
      ? `${registro.usuario.nombre} ${registro.usuario.apellido}`
      : "Sin usuario",

    promedio: promedioRedondeado,
    promedio_temperatura: promedioRedondeado,
    total_mediciones: registro.detalle_temperatura.length,
    estado: getEstadoGeneralTemperatura(promedio),

    mediciones: registro.detalle_temperatura.map((detalle) => ({
      id: detalle.id_detalle_temperatura,
      profundidad: Number(detalle.profundidad_cm),
      profundidadCm: Number(detalle.profundidad_cm),
      temperatura: Number(detalle.temperatura),
      orden: detalle.orden_medicion,
      ordenMedicion: detalle.orden_medicion,
    })),
  });
}

async function obtenerUltimaTemperaturaPorCorral(idCorral) {
  const registros = await prisma.registro_temperatura.findMany({
    where: {
      sector_corral: {
        id_corral: BigInt(idCorral),
      },
    },
    orderBy: {
      fecha_hora_medicion: "desc",
    },
    take: 50,
    include: {
      detalle_temperatura: true,
      sector_corral: true,
    },
  });

  if (!registros.length) return null;

  const ultimaFecha = registros[0].fecha_hora_medicion;

  const registrosUltimaMedicion = registros.filter(
    (registro) =>
      registro.fecha_hora_medicion.getTime() === ultimaFecha.getTime(),
  );

  const detalles = registrosUltimaMedicion.flatMap(
    (registro) => registro.detalle_temperatura || [],
  );

  const promedio = calcularPromedioTemperatura(detalles);

  return serializeBigInt({
    fecha_hora_medicion: ultimaFecha,
    promedio: Number(promedio.toFixed(1)),
    total_registros: registrosUltimaMedicion.length,
    total_mediciones: detalles.length,
  });
}

module.exports = {
  obtenerRegistrosTemperatura,
  obtenerResumenTemperaturas,
  obtenerRegistroTemperaturaPorId,
  obtenerUltimaTemperaturaPorCorral,
};