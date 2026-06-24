const prisma = require("../../config/prisma");

const {
  serializeBigInt,
  createError,
  normalizeText,
  calcularPromedioTemperatura,
  obtenerNivelPorPromedio,
} = require("./helpers");

const {
  toBigInt,
  validarFechaMedicion,
  validarObservaciones,
  validarMediciones,
  getIdUsuarioAutenticado,
} = require("./validations");

const { crearAlertaTemperaturaCorral } = require("./alertas");

async function validarCorralParaTemperatura(idCorral) {
  const corral = await prisma.corral.findUnique({
    where: {
      id_corral: idCorral,
    },
    include: {
      estado_corral: true,
    },
  });

  if (!corral) {
    throw createError("El corral seleccionado no existe", 404);
  }

  const estadoCorral = normalizeText(corral.estado_corral?.nombre);

  if (estadoCorral !== "activo") {
    throw createError(
      "Solo se puede registrar temperatura en corrales activos",
      400,
    );
  }

  return corral;
}

async function obtenerNidosActivosPorCorral(idCorral) {
  const nidos = await prisma.nido.findMany({
    where: {
      sector_corral: {
        id_corral: idCorral,
      },
      estado_nido: {
        nombre: {
          notIn: ["Eclosionado", "Exhumado"],
        },
      },
    },
    include: {
      estado_nido: true,
      sector_corral: {
        include: {
          corral: {
            include: {
              estado_corral: true,
            },
          },
        },
      },
    },
    orderBy: {
      id_sector_corral: "asc",
    },
  });

  if (!nidos.length) {
    throw createError(
      "No hay nidos activos en este corral para registrar temperatura",
      404,
    );
  }

  return nidos;
}

async function validarRegistrosDuplicadosMasivos(
  idsSectores,
  fechaHoraMedicion,
  tx = prisma,
) {
  const registrosDuplicados = await tx.registro_temperatura.findMany({
    where: {
      id_sector_corral: {
        in: idsSectores,
      },
      fecha_hora_medicion: fechaHoraMedicion,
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

async function crearRegistroTemperatura(data, usuarioAutenticado) {
  const idUsuario = getIdUsuarioAutenticado(usuarioAutenticado);

  const idCorralValue = data.idCorral ?? data.id_corral;

  if (!idCorralValue) {
    throw createError("El campo idCorral es obligatorio");
  }

  const idCorral = toBigInt(idCorralValue, "idCorral");
  const fechaHoraMedicion = validarFechaMedicion(data.fechaHoraMedicion);
  const observaciones = validarObservaciones(data.observaciones);
  const detalles = validarMediciones(data.mediciones);

  const corral = await validarCorralParaTemperatura(idCorral);
  const nidosActivos = await obtenerNidosActivosPorCorral(idCorral);

  const idsSectores = [
    ...new Set(nidosActivos.map((nido) => nido.id_sector_corral)),
  ];

  const registrosCreados = await prisma.$transaction(async (tx) => {
    await validarRegistrosDuplicadosMasivos(idsSectores, fechaHoraMedicion, tx);

    const nuevosRegistros = [];

    for (const nido of nidosActivos) {
      const nuevoRegistro = await tx.registro_temperatura.create({
        data: {
          id_sector_corral: nido.id_sector_corral,
          fecha_hora_medicion: fechaHoraMedicion,
          observaciones,
          registrado_por: idUsuario,
          detalle_temperatura: {
            create: detalles,
          },
        },
        include: {
          detalle_temperatura: true,
        },
      });

      nuevosRegistros.push(nuevoRegistro);
    }

    await crearAlertaTemperaturaCorral(
      tx,
      corral,
      detalles,
      nidosActivos.length,
      nuevosRegistros[0] || null,
    );

    return nuevosRegistros;
  });

  const promedio = calcularPromedioTemperatura(detalles);
  const nivelAlerta = obtenerNivelPorPromedio(promedio);

  return serializeBigInt({
    totalRegistrosCreados: registrosCreados.length,
    totalAlertasCreadas: nivelAlerta ? 1 : 0,
    idsRegistros: registrosCreados.map(
      (registro) => registro.id_registro_temperatura,
    ),
    registros: registrosCreados,
    nidosActualizados: nidosActivos.map((nido) => ({
      id_nido: nido.id_nido,
      codigo_nido: nido.codigo_nido,
      estado: nido.estado_nido?.nombre,
      id_sector_corral: nido.id_sector_corral,
      codigo_sector: nido.sector_corral?.codigo_sector,
    })),
  });
}

module.exports = {
  crearRegistroTemperatura,
};