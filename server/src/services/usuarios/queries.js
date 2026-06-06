const prisma = require("../../config/prisma");

const { usuarioSelect } = require("./helpers");

const obtenerUsuarios = async () => {
  return prisma.usuario.findMany({
    select: usuarioSelect,
    orderBy: {
      id_usuario: "desc",
    },
  });
};

module.exports = {
  obtenerUsuarios,
};