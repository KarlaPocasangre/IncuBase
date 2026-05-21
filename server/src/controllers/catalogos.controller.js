const catalogosService = require("../services/catalogos.service");

function serializeBigInt(data) {
  return JSON.parse(
    JSON.stringify(data, (_, value) =>
      typeof value === "bigint" ? Number(value) : value,
    ),
  );
}

const obtenerRoles = async (req, res) => {
  try {
    const roles = await catalogosService.obtenerRoles();

    return res.json({
      ok: true,
      roles: serializeBigInt(roles),
    });
  } catch (error) {
    console.error("Error al obtener roles:", error);

    return res.status(500).json({
      ok: false,
      message: "Error al obtener los roles",
    });
  }
};

const obtenerEstadosUsuario = async (req, res) => {
  try {
    const estadosUsuario = await catalogosService.obtenerEstadosUsuario();

    return res.json({
      ok: true,
      estadosUsuario: serializeBigInt(estadosUsuario),
    });
  } catch (error) {
    console.error("Error al obtener estados de usuario:", error);

    return res.status(500).json({
      ok: false,
      message: "Error al obtener los estados de usuario",
    });
  }
};

const obtenerEspecies = async (req, res) => {
  try {
    const especies = await catalogosService.obtenerEspecies();

    return res.json({
      ok: true,
      especies: serializeBigInt(especies),
    });
  } catch (error) {
    console.error("Error al obtener especies:", error);

    return res.status(500).json({
      ok: false,
      message: "Error al obtener las especies",
    });
  }
};

const obtenerTiposCorral = async (req, res) => {
  try {
    const tiposCorral = await catalogosService.obtenerTiposCorral();

    return res.json({
      ok: true,
      tiposCorral: serializeBigInt(tiposCorral),
    });
  } catch (error) {
    console.error("Error al obtener tipos de corral:", error);

    return res.status(500).json({
      ok: false,
      message: "Error al obtener los tipos de corral",
    });
  }
};

module.exports = {
  obtenerRoles,
  obtenerEstadosUsuario,
  obtenerEspecies,
  obtenerTiposCorral,
};
