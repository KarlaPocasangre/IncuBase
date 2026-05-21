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

const obtenerEstadosCorral = async (req, res) => {
  try {
    const estadosCorral = await catalogosService.obtenerEstadosCorral();

    return res.json({
      ok: true,
      estadosCorral: serializeBigInt(estadosCorral),
    });
  } catch (error) {
    console.error("Error al obtener estados de corral:", error);

    return res.status(500).json({
      ok: false,
      message: "Error al obtener los estados de corral",
    });
  }
};

const obtenerEstadosNido = async (req, res) => {
  try {
    const estadosNido = await catalogosService.obtenerEstadosNido();

    return res.json({
      ok: true,
      estadosNido: serializeBigInt(estadosNido),
    });
  } catch (error) {
    console.error("Error al obtener estados de nido:", error);

    return res.status(500).json({
      ok: false,
      message: "Error al obtener los estados de nido",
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

const obtenerTiposAlerta = async (req, res) => {
  try {
    const tiposAlerta = await catalogosService.obtenerTiposAlerta();

    return res.json({
      ok: true,
      tiposAlerta: serializeBigInt(tiposAlerta),
    });
  } catch (error) {
    console.error("Error al obtener tipos de alerta:", error);

    return res.status(500).json({
      ok: false,
      message: "Error al obtener los tipos de alerta",
    });
  }
};

const obtenerTiposDepredador = async (req, res) => {
  try {
    const tiposDepredador = await catalogosService.obtenerTiposDepredador();

    return res.json({
      ok: true,
      tiposDepredador: serializeBigInt(tiposDepredador),
    });
  } catch (error) {
    console.error("Error al obtener tipos de depredador:", error);

    return res.status(500).json({
      ok: false,
      message: "Error al obtener los tipos de depredador",
    });
  }
};

const obtenerCondicionesMarea = async (req, res) => {
  try {
    const condicionesMarea = await catalogosService.obtenerCondicionesMarea();

    return res.json({
      ok: true,
      condicionesMarea: serializeBigInt(condicionesMarea),
    });
  } catch (error) {
    console.error("Error al obtener condiciones de marea:", error);

    return res.status(500).json({
      ok: false,
      message: "Error al obtener las condiciones de marea",
    });
  }
};

module.exports = {
  obtenerRoles,
  obtenerEstadosUsuario,
  obtenerTiposCorral,
  obtenerEstadosCorral,
  obtenerEstadosNido,
  obtenerEspecies,
  obtenerTiposAlerta,
  obtenerTiposDepredador,
  obtenerCondicionesMarea,
};
