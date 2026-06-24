const prisma = require("../../config/prisma");

const {
  serializeBigInt,
  toBigInt,
  formatCorral,
} = require("./helpers");

const actualizarCorral = async (idCorral, data) => {
  const idCorralBigInt = toBigInt(idCorral, "idCorral");

  const corralExiste = await prisma.corral.findUnique({
    where: {
      id_corral: idCorralBigInt,
    },
  });

  if (!corralExiste) {
    throw new Error("CORRAL_NO_ENCONTRADO");
  }

  const corral = await prisma.corral.update({
    where: {
      id_corral: idCorralBigInt,
    },
    data: {
      ubicacion: data.ubicacion,
      fecha_instalacion: new Date(data.fechaInstalacion),
      id_tipo_corral: Number(data.idTipoCorral),
      id_estado_corral: Number(data.idEstadoCorral),
      observaciones: data.observaciones || null,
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
  actualizarCorral,
};