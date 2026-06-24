const nidosService = require("../services/nidos.service");

const obtenerNidosPorCorral = async (req, res) => {
  try {
    const { idCorral } = req.params;

    const nidos = await nidosService.obtenerNidosPorCorral(idCorral);

    return res.json({
      ok: true,
      message: "Nidos obtenidos correctamente",
      nidos,
    });
  } catch (error) {
    console.error("Error al obtener nidos del corral:", error);

    return res.status(error.statusCode || 500).json({
      ok: false,
      message: error.message || "Error al obtener nidos del corral",
    });
  }
};

const crearNido = async (req, res) => {
  try {
    const usuarioAutenticado = req.usuario || req.user || req.authUser;

    const nido = await nidosService.crearNido(req.body, usuarioAutenticado);

    return res.status(201).json({
      ok: true,
      message: "Nido registrado correctamente",
      nido,
    });
  } catch (error) {
    console.error("Error al registrar nido:", error);

    return res.status(error.statusCode || 500).json({
      ok: false,
      message: error.message || "Error al registrar nido",
    });
  }
};

const buscarNidoPorCodigo = async (req, res) => {
  try {
    const { codigo } = req.query;

    const nido = await nidosService.buscarNidoPorCodigo(codigo);

    return res.json({
      ok: true,
      message: "Nido encontrado correctamente",
      nido,
    });
  } catch (error) {
    console.error("Error al buscar nido:", error);

    return res.status(error.statusCode || 500).json({
      ok: false,
      message: error.message || "Error al buscar el nido",
    });
  }
};

const obtenerNidos = async (req, res) => {
  try {
    const nidos = await nidosService.obtenerNidos();

    return res.json({
      ok: true,
      message: "Nidos obtenidos correctamente",
      nidos,
    });
  } catch (error) {
    console.error("Error al obtener nidos:", error);

    return res.status(error.statusCode || 500).json({
      ok: false,
      message: error.message || "Error al obtener nidos",
    });
  }
};

const actualizarNido = async (req, res) => {
  try {
    const { id } = req.params;

    const nido = await nidosService.actualizarNido(id, req.body);

    return res.json({
      ok: true,
      message: "Nido actualizado correctamente",
      nido,
    });
  } catch (error) {
    console.error("Error al actualizar nido:", error);

    return res.status(error.statusCode || 500).json({
      ok: false,
      message: error.message || "Error al actualizar nido",
    });
  }
};

const anularNido = async (req, res) => {
  try {
    const { id } = req.params;

    const nido = await nidosService.anularNido(id);

    return res.json({
      ok: true,
      message: "Nido anulado correctamente",
      nido,
    });
  } catch (error) {
    console.error("Error al anular nido:", error);

    return res.status(error.statusCode || 500).json({
      ok: false,
      message: error.message || "Error al anular nido",
    });
  }
};

const eliminarNido = async (req, res) => {
  try {
    await nidosService.eliminarNido();

    return res.json({
      ok: true,
      message: "Nido eliminado correctamente",
    });
  } catch (error) {
    console.error("Error al eliminar nido:", error);

    return res.status(error.statusCode || 500).json({
      ok: false,
      message:
        error.message ||
        "No se pueden eliminar nidos del historial del sistema",
    });
  }
};

module.exports = {
  obtenerNidosPorCorral,
  crearNido,
  buscarNidoPorCodigo,
  obtenerNidos,
  actualizarNido,
  anularNido,
  eliminarNido,
};
