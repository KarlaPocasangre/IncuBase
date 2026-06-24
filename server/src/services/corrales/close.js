const prisma = require("../../config/prisma");

const {
  serializeBigInt,
  toBigInt,
  formatCorral,
} = require("./helpers");

const cerrarCorral = async (idCorral) => {
  const idCorralBigInt = toBigInt(idCorral, "idCorral");

  const corralExiste = await prisma.corral.findUnique({
    where: {
      id_corral: idCorralBigInt,
    },
  });

  if (!corralExiste) {
    throw new Error("CORRAL_NO_ENCONTRADO");
  }

  const estadoCerrado = await prisma.estado_corral.findFirst({
    where: {
      nombre: {
        equals: "Cerrado",
        mode: "insensitive",
      },
    },
  });

  if (!estadoCerrado) {
    throw new Error("ESTADO_CERRADO_NO_EXISTE");
  }

  const corral = await prisma.corral.update({
    where: {
      id_corral: idCorralBigInt,
    },
    data: {
      id_estado_corral: estadoCerrado.id_estado_corral,
    },
    include: {
      tipo_corral: true,
      estado_corral: true,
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

  return serializeBigInt(formatCorral(corral));
};

module.exports = {
  cerrarCorral,
};