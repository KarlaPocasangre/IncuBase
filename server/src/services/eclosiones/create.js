const prisma = require("../../config/prisma");

const {
  createError,
  toNumber,
  obtenerEstadoNidoPorNombre,
} = require("./helpers");

const { validarCondicionMarea } = require("./condiciones");

const {
  buildEclosionPayload,
  validarCoherenciaConNido,
} = require("./validations");

const { obtenerEclosionPorId } = require("./queries");

async function crearEclosion(data, usuarioAutenticado) {
  const idNido = toNumber(data.idNido, "idNido");

  const registradoPor =
    usuarioAutenticado?.id_usuario ||
    usuarioAutenticado?.id ||
    data.registradoPor;

  if (!registradoPor) {
    throw createError(
      "No se pudo identificar el usuario que registra la eclosión",
      401,
    );
  }

  await validarCondicionMarea(data.idCondicionMarea);

  const nido = await prisma.nido.findUnique({
    where: {
      id_nido: idNido,
    },
    include: {
      eclosion: true,
    },
  });

  if (!nido) {
    throw createError("El nido seleccionado no existe", 404);
  }

  if (nido.eclosion) {
    throw createError("Este nido ya tiene una eclosión registrada");
  }

  const estadoEclosionado = await obtenerEstadoNidoPorNombre("Eclosionado");

  if (!estadoEclosionado) {
    throw createError(
      'No existe el estado de nido "Eclosionado" en catálogos',
      500,
    );
  }

  const payload = buildEclosionPayload(data);

  validarCoherenciaConNido(payload, nido);

  const eclosionCreada = await prisma.$transaction(async (tx) => {
    const nuevaEclosion = await tx.eclosion.create({
      data: {
        id_nido: idNido,
        ...payload,
        registrado_por: Number(registradoPor),
      },
    });

    await tx.nido.update({
      where: {
        id_nido: idNido,
      },
      data: {
        id_estado_nido: estadoEclosionado.id_estado_nido,
      },
    });

    return nuevaEclosion;
  });

  return obtenerEclosionPorId(eclosionCreada.id_eclosion);
}

module.exports = {
  crearEclosion,
};