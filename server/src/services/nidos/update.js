const prisma = require("../../config/prisma");

const { ESTADOS_NIDO } = require("../../constants/nidos.constants");

const {
  serializeBigInt,
  createError,
  normalizeText,
} = require("./helpers");

const {
  validarDatosNido,
  validarNumeroOpcionalNoNegativo,
} = require("./validations");

const {
  validarCorralActivo,
  obtenerEstadoAnulado,
  cancelarAlertasPendientesDelNido,
} = require("./estado");

const {
  validarSectorDisponible,
  validarProtocoloLlenado,
} = require("./sectores");

const obtenerNidoParaEdicion = async (idNido) => {
  const nido = await prisma.nido.findUnique({
    where: {
      id_nido: Number(idNido),
    },
    include: {
      estado_nido: true,
      eclosion: true,
      exhumacion: true,
      sector_corral: true,
    },
  });

  if (!nido) {
    throw createError("Nido no encontrado", 404);
  }

  return nido;
};

const puedeEditarAmpliamente = (nido) => {
  const estado = normalizeText(nido.estado_nido?.nombre);

  const estadosEditables = [
    normalizeText(ESTADOS_NIDO.REGISTRADO),
    normalizeText(ESTADOS_NIDO.EN_INCUBACION),
    normalizeText(ESTADOS_NIDO.PROXIMO_ECLOSION),
  ];

  return (
    estadosEditables.includes(estado) && !nido.eclosion && !nido.exhumacion
  );
};

const construirPayloadEdicionLimitada = (data) => {
  const camposPermitidos = [
    "procedenciaExacta",
    "largoCaparazon",
    "anchoCaparazon",
  ];

  const camposNoPermitidos = Object.keys(data).filter(
    (campo) => !camposPermitidos.includes(campo),
  );

  if (camposNoPermitidos.length > 0) {
    throw createError(
      `Este nido ya tiene eventos registrados, por lo que solo permite editar datos descriptivos. Campos no permitidos: ${camposNoPermitidos.join(", ")}.`,
      400,
    );
  }

  const payload = {};

  if (Object.prototype.hasOwnProperty.call(data, "procedenciaExacta")) {
    payload.procedencia_exacta = data.procedenciaExacta || null;
  }

  if (Object.prototype.hasOwnProperty.call(data, "largoCaparazon")) {
    payload.largo_caparazon = validarNumeroOpcionalNoNegativo(
      data.largoCaparazon,
      "El largo del caparazón",
    );
  }

  if (Object.prototype.hasOwnProperty.call(data, "anchoCaparazon")) {
    payload.ancho_caparazon = validarNumeroOpcionalNoNegativo(
      data.anchoCaparazon,
      "El ancho del caparazón",
    );
  }

  return payload;
};

const actualizarNido = async (idNido, data) => {
  const nidoActual = await obtenerNidoParaEdicion(idNido);

  const estadoActual = normalizeText(nidoActual.estado_nido?.nombre);

  if (estadoActual === "anulado") {
    throw createError("No se puede editar un nido anulado.", 400);
  }

  const edicionAmpliaPermitida = puedeEditarAmpliamente(nidoActual);

  if (!edicionAmpliaPermitida) {
    const payloadLimitado = construirPayloadEdicionLimitada(data);

    if (Object.keys(payloadLimitado).length === 0) {
      throw createError(
        "Este nido solo permite editar datos descriptivos como procedencia, largo o ancho del caparazón.",
        400,
      );
    }

    const nidoActualizado = await prisma.nido.update({
      where: {
        id_nido: Number(idNido),
      },
      data: payloadLimitado,
      include: {
        estado_nido: true,
        especie: true,
        eclosion: true,
        exhumacion: true,
        usuario: {
          select: {
            id_usuario: true,
            nombre: true,
            apellido: true,
            email: true,
          },
        },
        sector_corral: {
          include: {
            corral: true,
          },
        },
      },
    });

    return serializeBigInt(nidoActualizado);
  }

  const datosValidados = validarDatosNido(data);

  await validarCorralActivo(data.idCorral);

  await validarProtocoloLlenado({
    idCorral: data.idCorral,
    filaSeleccionada: datosValidados.filaNumero,
    columnaSeleccionada: datosValidados.columnaNumero,
    idNidoIgnorado: idNido,
  });

  const codigoSector = `C${data.idCorral}-${String(data.fila).toUpperCase()}-${String(
    datosValidados.columnaNumero,
  ).padStart(2, "0")}`;

  let sector = await prisma.sector_corral.findFirst({
    where: {
      id_corral: Number(data.idCorral),
      fila: datosValidados.filaNumero,
      columna: datosValidados.columnaNumero,
    },
  });

  if (!sector) {
    sector = await prisma.sector_corral.create({
      data: {
        id_corral: Number(data.idCorral),
        fila: datosValidados.filaNumero,
        columna: datosValidados.columnaNumero,
        codigo_sector: codigoSector,
      },
    });
  }

  await validarSectorDisponible(sector.id_sector_corral, idNido);

  const nidoActualizado = await prisma.nido.update({
    where: {
      id_nido: Number(idNido),
    },
    data: {
      id_especie: Number(data.idEspecie),
      id_sector_corral: Number(sector.id_sector_corral),

      fecha_hora_desove: datosValidados.fechaHoraDesove,
      fecha_hora_siembra: datosValidados.fechaHoraSiembra,

      procedencia_exacta: data.procedenciaExacta || null,

      largo_caparazon: datosValidados.largoCaparazon,
      ancho_caparazon: datosValidados.anchoCaparazon,

      profundidad_nido: datosValidados.profundidadNido,
      cantidad_huevos: datosValidados.cantidadHuevos,
    },
    include: {
      estado_nido: true,
      especie: true,
      eclosion: true,
      exhumacion: true,
      usuario: {
        select: {
          id_usuario: true,
          nombre: true,
          apellido: true,
          email: true,
        },
      },
      sector_corral: {
        include: {
          corral: true,
        },
      },
    },
  });

  return serializeBigInt(nidoActualizado);
};

const anularNido = async (idNido) => {
  const nido = await prisma.nido.findUnique({
    where: {
      id_nido: Number(idNido),
    },
    include: {
      estado_nido: true,
      eclosion: true,
      exhumacion: true,
    },
  });

  if (!nido) {
    throw createError("Nido no encontrado", 404);
  }

  const estadoActual = normalizeText(nido.estado_nido?.nombre);

  if (estadoActual === "anulado") {
    throw createError("Este nido ya se encuentra anulado.", 400);
  }

  if (estadoActual === "eclosionado") {
    throw createError(
      "No se puede anular este nido porque ya se encuentra eclosionado.",
      400,
    );
  }

  if (estadoActual === "exhumado") {
    throw createError(
      "No se puede anular este nido porque ya se encuentra exhumado.",
      400,
    );
  }

  if (nido.eclosion) {
    throw createError(
      "No se puede anular este nido porque ya tiene un nacimiento registrado.",
      400,
    );
  }

  if (nido.exhumacion) {
    throw createError(
      "No se puede anular este nido porque ya tiene una exhumación registrada.",
      400,
    );
  }

  const estadoAnulado = await obtenerEstadoAnulado();

  const nidoAnulado = await prisma.$transaction(async (tx) => {
    const actualizado = await tx.nido.update({
      where: {
        id_nido: Number(idNido),
      },
      data: {
        id_estado_nido: estadoAnulado.id_estado_nido,
      },
      include: {
        estado_nido: true,
        especie: true,
        eclosion: true,
        exhumacion: true,
        usuario: {
          select: {
            id_usuario: true,
            nombre: true,
            apellido: true,
            email: true,
          },
        },
        sector_corral: {
          include: {
            corral: true,
          },
        },
      },
    });

    await cancelarAlertasPendientesDelNido(tx, idNido);

    return actualizado;
  });

  return serializeBigInt(nidoAnulado);
};

module.exports = {
  obtenerNidoParaEdicion,
  puedeEditarAmpliamente,
  construirPayloadEdicionLimitada,
  actualizarNido,
  anularNido,
};