const temperaturasService = require("../services/temperaturas.service");

function getAuthenticatedUser(req) {
  return req.usuario || req.user || req.authUser || null;
}

function getStatusCode(error, defaultStatus = 500) {
  return error.statusCode || defaultStatus;
}

const obtenerRegistrosTemperatura = async (req, res) => {
  try {
    const registros = await temperaturasService.obtenerRegistrosTemperatura(
      req.query,
    );

    return res.json({
      ok: true,
      registros,
    });
  } catch (error) {
    console.error("Error al obtener registros de temperatura:", error);

    return res.status(getStatusCode(error)).json({
      ok: false,
      message: error.message || "Error al obtener los registros de temperatura",
    });
  }
};

const obtenerResumenTemperaturas = async (req, res) => {
  try {
    const resumen = await temperaturasService.obtenerResumenTemperaturas();

    return res.json({
      ok: true,
      resumen,
    });
  } catch (error) {
    console.error("Error al obtener resumen de temperaturas:", error);

    return res.status(getStatusCode(error)).json({
      ok: false,
      message: error.message || "Error al obtener el resumen de temperaturas",
    });
  }
};

const obtenerRegistroTemperaturaPorId = async (req, res) => {
  try {
    const registro = await temperaturasService.obtenerRegistroTemperaturaPorId(
      req.params.id,
    );

    return res.json({
      ok: true,
      registro,
    });
  } catch (error) {
    console.error("Error al obtener registro de temperatura:", error);

    return res.status(getStatusCode(error, 404)).json({
      ok: false,
      message: error.message || "No se encontró el registro de temperatura",
    });
  }
};

const crearRegistroTemperatura = async (req, res) => {
  try {
    const usuarioAutenticado = getAuthenticatedUser(req);

    const resultado = await temperaturasService.crearRegistroTemperatura(
      req.body,
      usuarioAutenticado,
    );

    return res.status(201).json({
      ok: true,
      message: "Registro de temperatura creado correctamente",
      resultado,
    });
  } catch (error) {
    console.error("Error al crear registro de temperatura:", error);

    return res.status(getStatusCode(error, 400)).json({
      ok: false,
      message: error.message || "Error al crear el registro de temperatura",
    });
  }
};

const actualizarRegistroTemperatura = async (req, res) => {
  try {
    const usuarioAutenticado = getAuthenticatedUser(req);

    const registro = await temperaturasService.actualizarRegistroTemperatura(
      req.params.id,
      req.body,
      usuarioAutenticado,
    );

    return res.json({
      ok: true,
      message: "Registro de temperatura actualizado correctamente",
      registro,
    });
  } catch (error) {
    console.error("Error al actualizar registro de temperatura:", error);

    return res.status(getStatusCode(error, 400)).json({
      ok: false,
      message:
        error.message || "Error al actualizar el registro de temperatura",
    });
  }
};

const actualizarGrupoRegistrosTemperatura = async (req, res) => {
  try {
    const usuarioAutenticado = getAuthenticatedUser(req);

    const resultado =
      await temperaturasService.actualizarGrupoRegistrosTemperatura(
        req.body,
        usuarioAutenticado,
      );

    return res.json({
      ok: true,
      message: "Grupo de registros de temperatura actualizado correctamente",
      resultado,
    });
  } catch (error) {
    console.error("Error al actualizar grupo de temperatura:", error);

    return res.status(getStatusCode(error, 400)).json({
      ok: false,
      message:
        error.message ||
        "Error al actualizar el grupo de registros de temperatura",
    });
  }
};

const eliminarRegistroTemperatura = async (req, res) => {
  try {
    const resultado = await temperaturasService.eliminarRegistroTemperatura(
      req.params.id,
    );

    return res.json({
      ok: true,
      message: "Registro de temperatura eliminado correctamente",
      resultado,
    });
  } catch (error) {
    console.error("Error al eliminar registro de temperatura:", error);

    return res.status(getStatusCode(error, 400)).json({
      ok: false,
      message: error.message || "Error al eliminar el registro de temperatura",
    });
  }
};

const obtenerUltimaTemperaturaPorCorral = async (req, res) => {
  try {
    const registro =
      await temperaturasService.obtenerUltimaTemperaturaPorCorral(
        req.params.idCorral,
      );

    return res.json({
      ok: true,
      registro,
    });
  } catch (error) {
    console.error("Error al obtener temperatura del corral:", error);

    return res.status(getStatusCode(error, 400)).json({
      ok: false,
      message: error.message || "Error al obtener temperatura del corral",
    });
  }
};

module.exports = {
  obtenerRegistrosTemperatura,
  obtenerResumenTemperaturas,
  obtenerRegistroTemperaturaPorId,
  crearRegistroTemperatura,
  actualizarRegistroTemperatura,
  actualizarGrupoRegistrosTemperatura,
  eliminarRegistroTemperatura,
  obtenerUltimaTemperaturaPorCorral,
};
