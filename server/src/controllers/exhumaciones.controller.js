const exhumacionesService = require("../services/exhumaciones.service");

function getAuthenticatedUser(req) {
  return req.usuario || req.user || req.authUser || null;
}

const obtenerExhumaciones = async (req, res) => {
  try {
    const resultado = await exhumacionesService.obtenerExhumaciones(req.query);

    return res.json({
      ok: true,
      message: "Exhumaciones obtenidas correctamente",
      ...resultado,
    });
  } catch (error) {
    console.error("Error al obtener exhumaciones:", error);

    return res.status(error.statusCode || 500).json({
      ok: false,
      message: error.message || "Error al obtener las exhumaciones",
    });
  }
};

const obtenerResumenExhumaciones = async (req, res) => {
  try {
    const resumen = await exhumacionesService.obtenerResumenExhumaciones();

    return res.json({
      ok: true,
      resumen,
    });
  } catch (error) {
    console.error("Error al obtener resumen de exhumaciones:", error);

    return res.status(error.statusCode || 500).json({
      ok: false,
      message: error.message || "Error al obtener el resumen de exhumaciones",
    });
  }
};

const obtenerExhumacionPorId = async (req, res) => {
  try {
    const exhumacion = await exhumacionesService.obtenerExhumacionPorId(
      req.params.id,
    );

    return res.json({
      ok: true,
      exhumacion,
    });
  } catch (error) {
    console.error("Error al obtener exhumación:", error);

    return res.status(error.statusCode || 404).json({
      ok: false,
      message: error.message || "No se encontró la exhumación",
    });
  }
};

const crearExhumacion = async (req, res) => {
  try {
    const usuarioAutenticado = getAuthenticatedUser(req);

    const exhumacion = await exhumacionesService.crearExhumacion(
      req.body,
      usuarioAutenticado,
    );

    return res.status(201).json({
      ok: true,
      message: "Exhumación registrada correctamente",
      exhumacion,
    });
  } catch (error) {
    console.error("Error al crear exhumación:", error);

    return res.status(error.statusCode || 400).json({
      ok: false,
      message: error.message || "Error al registrar la exhumación",
    });
  }
};

const actualizarExhumacion = async (req, res) => {
  try {
    const exhumacion = await exhumacionesService.actualizarExhumacion(
      req.params.id,
      req.body,
    );

    return res.json({
      ok: true,
      message: "Exhumación actualizada correctamente",
      exhumacion,
    });
  } catch (error) {
    console.error("Error al actualizar exhumación:", error);

    return res.status(error.statusCode || 400).json({
      ok: false,
      message: error.message || "Error al actualizar la exhumación",
    });
  }
};

const eliminarExhumacion = async (req, res) => {
  try {
    await exhumacionesService.eliminarExhumacion(req.params.id);

    return res.json({
      ok: true,
      message: "Exhumación eliminada correctamente",
    });
  } catch (error) {
    console.error("Error al eliminar exhumación:", error);

    return res.status(error.statusCode || 400).json({
      ok: false,
      message:
        error.message ||
        "No se pueden eliminar exhumaciones del historial del sistema",
    });
  }
};

module.exports = {
  obtenerExhumaciones,
  obtenerResumenExhumaciones,
  obtenerExhumacionPorId,
  crearExhumacion,
  actualizarExhumacion,
  eliminarExhumacion,
};
