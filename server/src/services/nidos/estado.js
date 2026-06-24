const prisma = require("../../config/prisma");

const { ESTADOS_NIDO } = require("../../constants/nidos.constants");

const { createError, normalizeText } = require("./helpers");

const validarCorralActivo = async (idCorral) => {
  const corral = await prisma.corral.findUnique({
    where: {
      id_corral: Number(idCorral),
    },
    include: {
      estado_corral: true,
    },
  });

  if (!corral) {
    throw createError("El corral seleccionado no existe.", 404);
  }

  const estadoCorral = normalizeText(corral.estado_corral?.nombre);

  if (estadoCorral !== "activo") {
    throw createError(
      "No se puede registrar un nido en un corral que no está activo.",
      400,
    );
  }

  return corral;
};

const obtenerEstadoEnIncubacion = async () => {
  const estadoEnIncubacion = await prisma.estado_nido.findUnique({
    where: {
      nombre: ESTADOS_NIDO.EN_INCUBACION,
    },
  });

  if (!estadoEnIncubacion) {
    throw createError("No existe el estado de nido: En incubación.", 500);
  }

  return estadoEnIncubacion;
};

const obtenerEstadoAnulado = async () => {
  const estadoAnulado = await prisma.estado_nido.findUnique({
    where: {
      nombre: ESTADOS_NIDO.ANULADO,
    },
  });

  if (!estadoAnulado) {
    throw createError("No existe el estado de nido: Anulado.", 500);
  }

  return estadoAnulado;
};

const cancelarAlertasPendientesDelNido = async (tx, idNido) => {
  await tx.alertas.updateMany({
    where: {
      id_nido: Number(idNido),
      estado: {
        in: ["pendiente", "en_proceso"],
      },
    },
    data: {
      estado: "cancelada",
      fecha_resolucion: new Date(),
    },
  });
};

module.exports = {
  validarCorralActivo,
  obtenerEstadoEnIncubacion,
  obtenerEstadoAnulado,
  cancelarAlertasPendientesDelNido,
};