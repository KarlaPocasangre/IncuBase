const bcrypt = require("bcryptjs");
const prisma = require("../../config/prisma");

const {
  createError,
  normalizeText,
  getUsuarioAutenticadoCompleto,
  usuarioSelect,
} = require("./helpers");

const actualizarUsuario = async (id, data, req) => {
  const {
    nombre,
    apellido,
    email,
    telefono,
    id_rol,
    id_estado_usuario,
    adminPassword,
  } = data;

  if (!nombre || !apellido || !email || !id_rol || !id_estado_usuario) {
    throw createError("Todos los campos obligatorios deben completarse", 400);
  }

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

  const emailNormalizado = email.trim().toLowerCase();

  const correoEnUso = await prisma.usuario.findFirst({
    where: {
      email: emailNormalizado,
      NOT: {
        id_usuario: BigInt(id),
      },
    },
  });

  if (correoEnUso) {
    throw createError("Ya existe un usuario con ese correo", 409);
  }

  const usuarioAutenticado = await getUsuarioAutenticadoCompleto(req);

  if (!usuarioAutenticado) {
    throw createError("No se pudo validar la sesión del usuario", 401);
  }

  const esMismoUsuario = Number(usuarioAutenticado.id_usuario) === Number(id);

  const cambioRol = Number(usuarioExistente.id_rol) !== Number(id_rol);

  const cambioEstado =
    Number(usuarioExistente.id_estado_usuario) !== Number(id_estado_usuario);

  const rolAutenticado = normalizeText(usuarioAutenticado.rol?.nombre_rol);
  const esAdminAutenticado = rolAutenticado === "administrador";

  if (esMismoUsuario && cambioRol) {
    throw createError("No puedes cambiar tu propio rol", 403);
  }

  if (esMismoUsuario && cambioEstado) {
    throw createError("No puedes cambiar tu propio estado", 403);
  }

  if (cambioRol) {
    if (!esAdminAutenticado) {
      throw createError("Solo un administrador puede cambiar roles", 403);
    }

    const nuevoRol = await prisma.rol.findUnique({
      where: {
        id_rol: BigInt(id_rol),
      },
    });

    if (!nuevoRol) {
      throw createError("El rol seleccionado no existe", 404);
    }

    const nuevoRolEsAdministrador =
      normalizeText(nuevoRol.nombre_rol) === "administrador";

    if (nuevoRolEsAdministrador) {
      if (!adminPassword) {
        throw createError(
          "Debes ingresar la contraseña del administrador",
          400,
        );
      }

      const passwordValida = await bcrypt.compare(
        adminPassword,
        usuarioAutenticado.password_hash,
      );

      if (!passwordValida) {
        throw createError("Contraseña de administrador incorrecta", 401);
      }
    }

    const rolActualEsAdministrador =
      normalizeText(usuarioExistente.rol?.nombre_rol) === "administrador";

    const nuevoRolNoEsAdministrador =
      normalizeText(nuevoRol.nombre_rol) !== "administrador";

    if (rolActualEsAdministrador && nuevoRolNoEsAdministrador) {
      const estadoActivo = await prisma.estado_usuario.findUnique({
        where: {
          nombre: "Activo",
        },
      });

      if (estadoActivo) {
        const administradoresActivos = await prisma.usuario.count({
          where: {
            id_rol: usuarioExistente.id_rol,
            id_estado_usuario: estadoActivo.id_estado_usuario,
          },
        });

        if (administradoresActivos <= 1) {
          throw createError(
            "No puedes quitar el rol al último administrador activo del sistema",
            400,
          );
        }
      }
    }
  }

  return prisma.usuario.update({
    where: {
      id_usuario: BigInt(id),
    },
    data: {
      nombre: nombre.trim(),
      apellido: apellido.trim(),
      email: emailNormalizado,
      telefono: telefono?.trim() || null,
      id_rol: BigInt(id_rol),
      id_estado_usuario: BigInt(id_estado_usuario),
    },
    select: usuarioSelect,
  });
};

module.exports = {
  actualizarUsuario,
};