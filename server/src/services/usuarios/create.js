const bcrypt = require("bcryptjs");
const prisma = require("../../config/prisma");

const {
  createError,
  normalizeText,
  getUsuarioAutenticadoCompleto,
  usuarioSelect,
} = require("./helpers");

const crearUsuario = async (data = {}, req) => {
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

module.exports = {
  crearUsuario,
};