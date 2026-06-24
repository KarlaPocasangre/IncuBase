const prisma = require("../../config/prisma");

const {
  createError,
  normalizeText,
  getUsuarioAutenticadoCompleto,
  usuarioSelect,
} = require("./helpers");

const desactivarUsuario = async (id, req) => {
  const usuarioAutenticado = await getUsuarioAutenticadoCompleto(req);

  if (!usuarioAutenticado) {
    throw createError("No se pudo validar la sesión del usuario", 401);
  }

  const esMismoUsuario = Number(usuarioAutenticado.id_usuario) === Number(id);

  if (esMismoUsuario) {
    throw createError("No puedes desactivar tu propio usuario", 403);
  }

  const estadoInactivo = await prisma.estado_usuario.findUnique({
    where: {
      nombre: "Inactivo",
    },
  });

  if (!estadoInactivo) {
    throw createError("No existe el estado Inactivo en la base de datos", 404);
  }

  const estadoActivo = await prisma.estado_usuario.findUnique({
    where: {
      nombre: "Activo",
    },
  });

  const usuarioExistente = await prisma.usuario.findUnique({
    where: {
      id_usuario: BigInt(id),
    },
    include: {
      rol: true,
      estado_usuario: true,
    },
  });

  if (!usuarioExistente) {
    throw createError("Usuario no encontrado", 404);
  }

  if (normalizeText(usuarioExistente.estado_usuario?.nombre) === "inactivo") {
    throw createError("Este usuario ya se encuentra inactivo", 400);
  }

  const rolUsuario = normalizeText(usuarioExistente.rol?.nombre_rol);

  if (rolUsuario === "administrador" && estadoActivo) {
    const administradoresActivos = await prisma.usuario.count({
      where: {
        id_rol: usuarioExistente.id_rol,
        id_estado_usuario: estadoActivo.id_estado_usuario,
      },
    });

    if (administradoresActivos <= 1) {
      throw createError(
        "No puedes desactivar el último administrador activo",
        400,
      );
    }
  }

  return prisma.usuario.update({
    where: {
      id_usuario: BigInt(id),
    },
    data: {
      id_estado_usuario: estadoInactivo.id_estado_usuario,
    },
    select: usuarioSelect,
  });
};

module.exports = {
  desactivarUsuario,
};