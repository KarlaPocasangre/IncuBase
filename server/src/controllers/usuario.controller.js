const usuarioService = require("../services/usuario.service");

function serializeBigInt(data) {
  return JSON.parse(
    JSON.stringify(data, (_, value) =>
      typeof value === "bigint" ? Number(value) : value,
    ),
  );
}

const obtenerUsuarios = async (req, res) => {
  try {
    const usuarios = await usuarioService.obtenerUsuarios();

    return res.json({
      ok: true,
      usuarios: serializeBigInt(usuarios),
    });
  } catch (error) {
    console.error("Error al obtener usuarios:", error);

    return res.status(error.statusCode || 500).json({
      ok: false,
      message: error.message || "Error al obtener los usuarios",
    });
  }
};

const crearUsuario = async (req, res) => {
  try {
    const usuario = await usuarioService.crearUsuario(req.body, req);

    return res.status(201).json({
      ok: true,
      message: "Usuario agregado correctamente",
      usuario: serializeBigInt(usuario),
    });
  } catch (error) {
    console.error("Error al crear usuario:", error);

    return res.status(error.statusCode || 500).json({
      ok: false,
      message: error.message || "Error al crear el usuario",
    });
  }
};

const actualizarUsuario = async (req, res) => {
  try {
    const { id } = req.params;

    const usuario = await usuarioService.actualizarUsuario(id, req.body, req);

    return res.json({
      ok: true,
      message: "Usuario actualizado correctamente",
      usuario: serializeBigInt(usuario),
    });
  } catch (error) {
    console.error("Error al actualizar usuario:", error);

    return res.status(error.statusCode || 500).json({
      ok: false,
      message: error.message || "Error al actualizar el usuario",
    });
  }
};

const desactivarUsuario = async (req, res) => {
  try {
    const { id } = req.params;

    const usuario = await usuarioService.desactivarUsuario(id, req);

    return res.json({
      ok: true,
      message: "Usuario desactivado correctamente",
      usuario: serializeBigInt(usuario),
    });
  } catch (error) {
    console.error("Error al desactivar usuario:", error);

    return res.status(error.statusCode || 500).json({
      ok: false,
      message: error.message || "Error al desactivar el usuario",
    });
  }
};

module.exports = {
  obtenerUsuarios,
  crearUsuario,
  actualizarUsuario,
  desactivarUsuario,
};
