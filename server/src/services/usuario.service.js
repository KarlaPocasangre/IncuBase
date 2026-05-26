const bcrypt = require("bcryptjs");
const prisma = require("../config/prisma");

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

const obtenerUsuarios = async () => {
  return prisma.usuario.findMany({
    select: usuarioSelect,
    orderBy: {
      id_usuario: "desc",
    },
  });
};

const crearUsuario = async (data, req) => {
  const {
    nombre,
    apellido,
    email,
    telefono,
    password,
    id_rol,
    id_estado_usuario,
    adminPassword,
  } = data;

  if (
    !nombre ||
    !apellido ||
    !email ||
    !password ||
    !id_rol ||
    !id_estado_usuario
  ) {
    throw createError("Todos los campos obligatorios deben completarse", 400);
  }

  const rolSeleccionado = await prisma.rol.findUnique({
    where: {
      id_rol: BigInt(id_rol),
    },
  });

  if (!rolSeleccionado) {
    throw createError("El rol seleccionado no existe", 404);
  }

  const nuevoUsuarioEsAdministrador =
    normalizeText(rolSeleccionado.nombre_rol) === "administrador";

  if (nuevoUsuarioEsAdministrador) {
    const usuarioAutenticado = await getUsuarioAutenticadoCompleto(req);

    if (!usuarioAutenticado) {
      throw createError("No se pudo validar la sesión del usuario", 401);
    }

    const rolAutenticado = normalizeText(usuarioAutenticado.rol?.nombre_rol);
    const esAdminAutenticado = rolAutenticado === "administrador";

    if (!esAdminAutenticado) {
      throw createError(
        "Solo un administrador puede crear usuarios administradores",
        403,
      );
    }

    if (!adminPassword) {
      throw createError("Debes ingresar la contraseña del administrador", 400);
    }

    const passwordValida = await bcrypt.compare(
      adminPassword,
      usuarioAutenticado.password_hash,
    );

    if (!passwordValida) {
      throw createError("Contraseña de administrador incorrecta", 401);
    }
  }

  const emailNormalizado = email.trim().toLowerCase();

  const usuarioExistente = await prisma.usuario.findUnique({
    where: {
      email: emailNormalizado,
    },
  });

  if (usuarioExistente) {
    throw createError("Ya existe un usuario con ese correo", 409);
  }

  const password_hash = await bcrypt.hash(password, 10);

  return prisma.usuario.create({
    data: {
      nombre: nombre.trim(),
      apellido: apellido.trim(),
      email: emailNormalizado,
      telefono: telefono?.trim() || null,
      password_hash,
      id_rol: BigInt(id_rol),
      id_estado_usuario: BigInt(id_estado_usuario),
    },
    select: usuarioSelect,
  });
};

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
  obtenerUsuarios,
  crearUsuario,
  actualizarUsuario,
  desactivarUsuario,
};
