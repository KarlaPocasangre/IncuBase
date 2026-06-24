const prisma = require("../../config/prisma");

const {
  toNumber,
} = require("./helpers");

async function eliminarAlerta(id) {
  const idAlerta = toNumber(id, "idAlerta");

  const alerta = await prisma.alertas.findUnique({
    where: {
      id_alerta: idAlerta,
    },
  });

  if (!alerta) {
    throw new Error("No se encontró la alerta solicitada");
  }

  await prisma.alertas.delete({
    where: {
      id_alerta: idAlerta,
    },
  });

  return {
    id_alerta: idAlerta,
  };
}

module.exports = {
  eliminarAlerta,
};
