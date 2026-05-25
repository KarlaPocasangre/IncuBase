const alertasService = require("../services/alertas.service");

function getAuthenticatedUser(req) {
  return req.usuario || req.user || req.authUser || null;
}

const obtenerAlertas = async (req, res) => {
  try {
    const alertas = await alertasService.obtenerAlertas(req.query);

    return res.json({
      ok: true,
      alertas,
    });
  } catch (error) {
    console.error("Error al obtener alertas:", error);

    return res.status(500).json({
      ok: false,
      message: error.message || "Error al obtener las alertas",
    });
  }
};

const obtenerResumenAlertas = async (req, res) => {
  try {
    const resumen = await alertasService.obtenerResumenAlertas();

    return res.json({
      ok: true,
      resumen,
    });
  } catch (error) {
    console.error("Error al obtener resumen de alertas:", error);

    return res.status(500).json({
      ok: false,
      message: "Error al obtener el resumen de alertas",
    });
  }
};

const obtenerAlertaPorId = async (req, res) => {
  try {
    const alerta = await alertasService.obtenerAlertaPorId(req.params.id);

    return res.json({
      ok: true,
      alerta,
    });
  } catch (error) {
    console.error("Error al obtener alerta:", error);

    return res.status(404).json({
      ok: false,
      message: error.message || "No se encontró la alerta",
    });
  }
};

const crearAlerta = async (req, res) => {
  try {
    const alerta = await alertasService.crearAlerta(req.body);

    return res.status(201).json({
      ok: true,
      message: "Alerta creada correctamente",
      alerta,
    });
  } catch (error) {
    console.error("Error al crear alerta:", error);

    return res.status(400).json({
      ok: false,
      message: error.message || "Error al crear la alerta",
    });
  }
};

const actualizarEstadoAlerta = async (req, res) => {
  try {
    const usuarioAutenticado = getAuthenticatedUser(req);

    const alerta = await alertasService.actualizarEstadoAlerta(
      req.params.id,
      req.body,
      usuarioAutenticado,
    );

    return res.json({
      ok: true,
      message: "Estado de alerta actualizado correctamente",
      alerta,
    });
  } catch (error) {
    console.error("Error al actualizar estado de alerta:", error);

    return res.status(400).json({
      ok: false,
      message: error.message || "Error al actualizar el estado de la alerta",
    });
  }
};

const resolverAlerta = async (req, res) => {
  try {
    const usuarioAutenticado = getAuthenticatedUser(req);

    const alerta = await alertasService.resolverAlerta(
      req.params.id,
      req.body,
      usuarioAutenticado,
    );

    return res.json({
      ok: true,
      message: "Alerta resuelta correctamente",
      alerta,
    });
  } catch (error) {
    console.error("Error al resolver alerta:", error);

    return res.status(400).json({
      ok: false,
      message: error.message || "Error al resolver la alerta",
    });
  }
};

const eliminarAlerta = async (req, res) => {
  try {
    const resultado = await alertasService.eliminarAlerta(req.params.id);

    return res.json({
      ok: true,
      message: "Alerta eliminada correctamente",
      resultado,
    });
  } catch (error) {
    console.error("Error al eliminar alerta:", error);

    return res.status(400).json({
      ok: false,
      message: error.message || "Error al eliminar la alerta",
    });
  }
};

module.exports = {
  obtenerAlertas,
  obtenerResumenAlertas,
  obtenerAlertaPorId,
  crearAlerta,
  actualizarEstadoAlerta,
  resolverAlerta,
  eliminarAlerta,
};
