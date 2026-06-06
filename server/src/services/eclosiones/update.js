const prisma = require("../../config/prisma");

const { createError, toNumber } = require("./helpers");

const { validarCondicionMarea } = require("./condiciones");

const {
  validarCamposPermitidosActualizacion,
  buildEclosionPayload,
  validarCoherenciaConNido,
} = require("./validations");

const { obtenerEclosionPorId } = require("./queries");

async function actualizarEclosion(id, data) {
  validarCamposPermitidosActualizacion(data);

  const idEclosion = toNumber(id, "idEclosion");

  const eclosionActual = await prisma.eclosion.findUnique({
    where: {
      id_eclosion: idEclosion,
    },
    include: {
      nido: true,
    },
  });

  if (!eclosionActual) {
    throw createError("No se encontró la eclosión solicitada", 404);
  }

  const payload = buildEclosionPayload(data, eclosionActual);

  await validarCondicionMarea(payload.id_condicion_marea);

  validarCoherenciaConNido(payload, eclosionActual.nido);

  await prisma.eclosion.update({
    where: {
      id_eclosion: idEclosion,
    },
    data: payload,
  });

  return obtenerEclosionPorId(idEclosion);
}

module.exports = {
  actualizarEclosion,
};