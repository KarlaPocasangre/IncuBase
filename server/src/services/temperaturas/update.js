const prisma = require("../../config/prisma");

const {
  serializeBigInt,
  createError,
  normalizeText,
  calcularPromedioTemperatura,
  getEstadoGeneralTemperatura,
  obtenerNivelPorPromedio,
} = require("./helpers");

const {
  toBigInt,
  validarFechaMedicion,
  validarObservaciones,
  validarMotivoCorreccion,
  validarMediciones,
  validarIdsRegistrosGrupo,
  getIdUsuarioAutenticado,
  getNombreUsuario,
} = require("./validations");

const {
  crearAlertaTemperatura,
  crearAlertaTemperaturaCorral,
  cancelarAlertasActivasTemperatura,
  cancelarAlertasActivasGrupoTemperatura,
} = require("./alertas");

const { obtenerRegistroTemperaturaPorId } = require("./queries");

function construirObservacionesConCorreccion({
  observacionesBase,
  motivoCorreccion,
  usuarioEditor,
}) {
  const fechaCorreccion = new Date().toLocaleString("es-SV", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });

  const base = String(observacionesBase || "").trim();

  return `${base}${base ? "\n\n" : ""}[Corrección ${fechaCorreccion}]
Motivo: ${motivoCorreccion}
Editado por: ${usuarioEditor}`;
}

async function obtenerRegistrosGrupo(idsRegistros) {
  const registros = await prisma.registro_temperatura.findMany({
    where: {
      id_registro_temperatura: {
        in: idsRegistros,
      },
    },
    include: {
      sector_corral: {
        include: {
          corral: {
            include: {
              estado_corral: true,
            },
          },
          nido: {
            include: {
              estado_nido: true,
            },
          },
        },
      },
    },
    orderBy: {
      id_registro_temperatura: "asc",
    },
  });

  if (registros.length !== idsRegistros.length) {
    throw createError("Uno o más registros de temperatura no existen", 404);
  }

  const idsCorral = new Set(
    registros.map((registro) => registro.sector_corral?.id_corral?.toString()),
  );

  if (idsCorral.size !== 1) {
    throw createError(
      "Todos los registros del grupo deben pertenecer al mismo corral",
    );
  }

  const corral = registros[0].sector_corral?.corral;

  if (!corral) {
    throw createError("No se pudo identificar el corral del grupo");
  }

  const estadoCorral = normalizeText(corral.estado_corral?.nombre);

  if (estadoCorral !== "activo") {
    throw createError(
      "Solo se puede actualizar temperatura de corrales activos",
      400,
    );
  }

  return {
    registros,
    corral,
  };
}

async function validarRegistroDuplicado(
  idSectorCorral,
  fechaHoraMedicion,
  tx = prisma,
  idRegistroIgnorado = null,
) {
  const registroExistente = await tx.registro_temperatura.findFirst({
    where: {
      id_sector_corral: idSectorCorral,
      fecha_hora_medicion: fechaHoraMedicion,
      ...(idRegistroIgnorado
        ? {
            NOT: {
              id_registro_temperatura: idRegistroIgnorado,
            },
          }
        : {}),
    },
    select: {
      id_registro_temperatura: true,
    },
  });

  if (registroExistente) {
    throw createError(
      "Ya existe un registro de temperatura para este sector en esa fecha y hora",
      409,
    );
  }
}

async function validarRegistrosDuplicadosGrupo(
  idsSectores,
  fechaHoraMedicion,
  idsRegistrosIgnorados,
  tx = prisma,
) {
  const registrosDuplicados = await tx.registro_temperatura.findMany({
    where: {
      id_sector_corral: {
        in: idsSectores,
      },
      fecha_hora_medicion: fechaHoraMedicion,
      NOT: {
        id_registro_temperatura: {
          in: idsRegistrosIgnorados,
        },
      },
    },
    include: {
      sector_corral: {
        select: {
          codigo_sector: true,
        },
      },
    },
  });

  if (registrosDuplicados.length > 0) {
    const sectoresDuplicados = registrosDuplicados
      .map((registro) => registro.sector_corral?.codigo_sector)
      .filter(Boolean)
      .join(", ");

    throw createError(
      `Ya existen registros de temperatura para la misma fecha y hora en los sectores: ${sectoresDuplicados}`,
      409,
    );
  }
}

async function actualizarRegistroTemperatura(id, data, usuarioAutenticado) {
  const idRegistroTemperatura = toBigInt(id, "idRegistroTemperatura");
  getIdUsuarioAutenticado(usuarioAutenticado);

  const fechaHoraMedicion = validarFechaMedicion(data.fechaHoraMedicion);
  const observaciones = validarObservaciones(data.observaciones);
  const motivoCorreccion = validarMotivoCorreccion(data.motivoCorreccion);
  const detalles = validarMediciones(data.mediciones);

  const registroActual = await prisma.registro_temperatura.findUnique({
    where: {
      id_registro_temperatura: idRegistroTemperatura,
    },
    include: {
      sector_corral: {
        include: {
          corral: {
            include: {
              estado_corral: true,
            },
          },
          nido: {
            include: {
              estado_nido: true,
            },
          },
        },
      },
    },
  });

  if (!registroActual) {
    throw createError(
      "No se encontró el registro de temperatura solicitado",
      404,
    );
  }

  await validarRegistroDuplicado(
    registroActual.id_sector_corral,
    fechaHoraMedicion,
    prisma,
    idRegistroTemperatura,
  );

  const usuarioEditor = getNombreUsuario(usuarioAutenticado);

  const observacionesConCorreccion = construirObservacionesConCorreccion({
    observacionesBase: observaciones || registroActual.observaciones || "",
    motivoCorreccion,
    usuarioEditor,
  });

  const registroActualizado = await prisma.$transaction(async (tx) => {
    const registro = await tx.registro_temperatura.update({
      where: {
        id_registro_temperatura: idRegistroTemperatura,
      },
      data: {
        fecha_hora_medicion: fechaHoraMedicion,
        observaciones: observacionesConCorreccion,
      },
    });

    await tx.detalle_temperatura.deleteMany({
      where: {
        id_registro_temperatura: idRegistroTemperatura,
      },
    });

    await tx.detalle_temperatura.createMany({
      data: detalles.map((detalle) => ({
        id_registro_temperatura: idRegistroTemperatura,
        profundidad_cm: detalle.profundidad_cm,
        temperatura: detalle.temperatura,
        orden_medicion: detalle.orden_medicion,
      })),
    });

    await cancelarAlertasActivasTemperatura(tx, idRegistroTemperatura);

    await crearAlertaTemperatura(
      tx,
      registro,
      registroActual.sector_corral,
      detalles,
    );

    return registro;
  });

  return obtenerRegistroTemperaturaPorId(
    registroActualizado.id_registro_temperatura,
  );
}

async function actualizarGrupoRegistrosTemperatura(data, usuarioAutenticado) {
  getIdUsuarioAutenticado(usuarioAutenticado);

  const idsRegistros = validarIdsRegistrosGrupo(data.idsRegistros);

  const fechaHoraMedicion = validarFechaMedicion(data.fechaHoraMedicion);
  const observaciones = validarObservaciones(data.observaciones);
  const motivoCorreccion = validarMotivoCorreccion(data.motivoCorreccion);
  const detalles = validarMediciones(data.mediciones);

  const { registros, corral } = await obtenerRegistrosGrupo(idsRegistros);

  const idsSectores = [
    ...new Set(registros.map((registro) => registro.id_sector_corral)),
  ];

  const usuarioEditor = getNombreUsuario(usuarioAutenticado);

  const observacionesBase = observaciones || registros[0]?.observaciones || "";

  const observacionesConCorreccion = construirObservacionesConCorreccion({
    observacionesBase,
    motivoCorreccion,
    usuarioEditor,
  });

  const registrosActualizados = await prisma.$transaction(async (tx) => {
    await validarRegistrosDuplicadosGrupo(
      idsSectores,
      fechaHoraMedicion,
      idsRegistros,
      tx,
    );

    await tx.registro_temperatura.updateMany({
      where: {
        id_registro_temperatura: {
          in: idsRegistros,
        },
      },
      data: {
        fecha_hora_medicion: fechaHoraMedicion,
        observaciones: observacionesConCorreccion,
      },
    });

    await tx.detalle_temperatura.deleteMany({
      where: {
        id_registro_temperatura: {
          in: idsRegistros,
        },
      },
    });

    const nuevosDetalles = idsRegistros.flatMap((idRegistroTemperatura) => {
      return detalles.map((detalle) => ({
        id_registro_temperatura: idRegistroTemperatura,
        profundidad_cm: detalle.profundidad_cm,
        temperatura: detalle.temperatura,
        orden_medicion: detalle.orden_medicion,
      }));
    });

    await tx.detalle_temperatura.createMany({
      data: nuevosDetalles,
    });

    await cancelarAlertasActivasGrupoTemperatura(
      tx,
      idsRegistros,
      corral.id_corral,
    );

    const registroReferencia = await tx.registro_temperatura.findFirst({
      where: {
        id_registro_temperatura: {
          in: idsRegistros,
        },
      },
      orderBy: {
        id_registro_temperatura: "asc",
      },
    });

    await crearAlertaTemperaturaCorral(
      tx,
      corral,
      detalles,
      registros.length,
      registroReferencia,
    );

    return tx.registro_temperatura.findMany({
      where: {
        id_registro_temperatura: {
          in: idsRegistros,
        },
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
                estado_nido: true,
              },
            },
          },
        },
      },
      orderBy: {
        id_registro_temperatura: "asc",
      },
    });
  });

  const promedio = calcularPromedioTemperatura(detalles);
  const promedioRedondeado = Number(promedio.toFixed(2));
  const nivelAlerta = obtenerNivelPorPromedio(promedio);

  return serializeBigInt({
    totalRegistrosActualizados: registrosActualizados.length,
    totalAlertasCreadas: nivelAlerta ? 1 : 0,
    promedio: promedioRedondeado,
    estado: getEstadoGeneralTemperatura(promedio),
    corral: {
      id: corral.id_corral,
      codigo: corral.codigo,
      ubicacion: corral.ubicacion,
      estado: corral.estado_corral?.nombre || "Sin estado",
    },
    idsRegistros: registrosActualizados.map(
      (registro) => registro.id_registro_temperatura,
    ),
    sectoresActualizados: registrosActualizados.map((registro) => ({
      id_sector_corral: registro.id_sector_corral,
      codigo_sector: registro.sector_corral?.codigo_sector,
      nido: registro.sector_corral?.nido?.[0]
        ? {
            id_nido: registro.sector_corral.nido[0].id_nido,
            codigo_nido: registro.sector_corral.nido[0].codigo_nido,
            estado:
              registro.sector_corral.nido[0].estado_nido?.nombre ||
              "Sin estado",
          }
        : null,
    })),
  });
}

module.exports = {
  actualizarRegistroTemperatura,
  actualizarGrupoRegistrosTemperatura,
};