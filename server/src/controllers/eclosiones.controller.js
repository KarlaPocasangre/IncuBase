const eclosionesService = require("../services/eclosiones.service");

function getAuthenticatedUser(req) {
  return req.usuario || req.user || req.authUser || null;
}

const obtenerEclosiones = async (req, res) => {
  try {
    const eclosiones = await eclosionesService.obtenerEclosiones(req.query);

    return res.json({
      ok: true,
      eclosiones,
    });
  } catch (error) {
    console.error("Error al obtener eclosiones:", error);

    return res.status(error.statusCode || 500).json({
      ok: false,
      message: error.message || "Error al obtener las eclosiones",
    });
  }
};

const obtenerResumenEclosiones = async (req, res) => {
  try {
    const resumen = await eclosionesService.obtenerResumenEclosiones();

    return res.json({
      ok: true,
      resumen,
    });
  } catch (error) {
    console.error("Error al obtener resumen de eclosiones:", error);

    return res.status(error.statusCode || 500).json({
      ok: false,
      message: error.message || "Error al obtener el resumen de eclosiones",
    });
  }
};

const obtenerEclosionPorId = async (req, res) => {
  try {
    const eclosion = await eclosionesService.obtenerEclosionPorId(
      req.params.id,
    );

    return res.json({
      ok: true,
      eclosion,
    });
  } catch (error) {
    console.error("Error al obtener eclosión:", error);

    return res.status(error.statusCode || 404).json({
      ok: false,
      message: error.message || "No se encontró la eclosión",
    });
  }
};

const crearEclosion = async (req, res) => {
  try {
    const usuarioAutenticado = getAuthenticatedUser(req);

    const eclosion = await eclosionesService.crearEclosion(
      req.body,
      usuarioAutenticado,
    );

    return res.status(201).json({
      ok: true,
      message: "Eclosión registrada correctamente",
      eclosion,
    });
  } catch (error) {
    console.error("Error al crear eclosión:", error);

    return res.status(error.statusCode || 400).json({
      ok: false,
      message: error.message || "Error al registrar la eclosión",
    });
  }
};

const actualizarEclosion = async (req, res) => {
  try {
    const eclosion = await eclosionesService.actualizarEclosion(
      req.params.id,
      req.body,
    );

    return res.json({
      ok: true,
      message: "Eclosión actualizada correctamente",
      eclosion,
    });
  } catch (error) {
    console.error("Error al actualizar eclosión:", error);

    return res.status(error.statusCode || 400).json({
      ok: false,
      message: error.message || "Error al actualizar la eclosión",
    });
  }
};

const eliminarEclosion = async (req, res) => {
  try {
    await eclosionesService.eliminarEclosion(req.params.id);

    return res.json({
      ok: true,
      message: "Eclosión eliminada correctamente",
    });
  } catch (error) {
    console.error("Error al eliminar eclosión:", error);

    return res.status(error.statusCode || 400).json({
      ok: false,
      message:
        error.message ||
        "No se pueden eliminar nacimientos del historial del sistema",
    });
  }
};

module.exports = {
  obtenerEclosiones,
  obtenerResumenEclosiones,
  obtenerEclosionPorId,
  crearEclosion,
  actualizarEclosion,
  eliminarEclosion,
};
