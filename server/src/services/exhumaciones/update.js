const prisma = require("../../config/prisma");

const { createError, toNumber } = require("./helpers");

const {
  validarCamposPermitidosActualizacion,
  buildPayloadActualizacionExhumacion,
} = require("./validations");

const { obtenerExhumacionPorId } = require("./queries");

async function actualizarExhumacion(id, data) {
  validarCamposPermitidosActualizacion(data);

  const idExhumacion = toNumber(id, "idExhumacion");

  const exhumacionActual = await prisma.exhumacion.findUnique({
    where: {
      id_exhumacion: idExhumacion,
    },
    include: {
      nido: {
        include: {
          eclosion: true,
        },
      },
    },
  });

  if (!exhumacionActual) {
    throw createError("No se encontró la exhumación solicitada", 404);
  }

  const payload = buildPayloadActualizacionExhumacion(data, exhumacionActual);

  if (
    exhumacionActual.nido?.eclosion?.fecha_hora_eclosion &&
    payload.fecha_hora_exhumacion <
      new Date(exhumacionActual.nido.eclosion.fecha_hora_eclosion)
  ) {
    throw createError(
      "La fecha de exhumación no puede ser menor que la fecha de eclosión.",
      400,
    );
  }

  await prisma.exhumacion.update({
    where: {
      id_exhumacion: idExhumacion,
    },
    data: payload,
  });

  return obtenerExhumacionPorId(idExhumacion);
}

module.exports = {
  actualizarExhumacion,
};