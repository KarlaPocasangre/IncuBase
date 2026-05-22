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
    const nido = await nidosService.crearNido(req.body);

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

module.exports = {
  obtenerNidosPorCorral,
  crearNido,
};
