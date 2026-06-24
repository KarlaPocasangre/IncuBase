const prisma = require("../../config/prisma");

function createError(message, statusCode = 400) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function normalizeText(value) {
  return String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

function getAuthenticatedUser(req) {
  return req.usuario || req.user || req.authUser || null;
}

async function getUsuarioAutenticadoCompleto(req) {
  const usuarioAutenticado = getAuthenticatedUser(req);

  const idUsuario =
    usuarioAutenticado?.id_usuario ||
    usuarioAutenticado?.id ||
    usuarioAutenticado?.userId;

  if (!idUsuario) return null;

  return prisma.usuario.findUnique({
    where: {
      id_usuario: BigInt(idUsuario),
    },
    include: {
      rol: true,
      estado_usuario: true,
    },
  });
}

const usuarioSelect = {
  id_usuario: true,
  nombre: true,
  apellido: true,
  email: true,
  telefono: true,
  fecha_creacion: true,
  rol: {
    select: {
      id_rol: true,
      nombre_rol: true,
    },
  },
  estado_usuario: {
    select: {
      id_estado_usuario: true,
      nombre: true,
    },
  },
};

module.exports = {
  createError,
  normalizeText,
  getAuthenticatedUser,
  getUsuarioAutenticadoCompleto,
  usuarioSelect,
};