const corralesService = require("../services/corrales.service");

function serializeBigInt(data) {
  return JSON.parse(
    JSON.stringify(data, (_, value) =>
      typeof value === "bigint" ? Number(value) : value,
    ),
  );
}

function getAuthenticatedUser(req) {
  return req.usuario || req.user || req.authUser || null;
}

const obtenerCorrales = async (req, res) => {
  try {
    const filtros = {
      search: req.query.search || "",
      idTipoCorral: req.query.idTipoCorral || "",
      idEstadoCorral: req.query.idEstadoCorral || "",
      fechaInicio: req.query.fechaInicio || "",
      fechaFin: req.query.fechaFin || "",
    };

    const resultado = await corralesService.obtenerCorrales(filtros);

    return res.json({
      ok: true,
      message: "Corrales obtenidos correctamente",
      ...serializeBigInt(resultado),
    });
  } catch (error) {
    console.error("Error al obtener corrales:", error);

    return res.status(500).json({
      ok: false,
      message: "Error al obtener los corrales",
    });
  }
};

const obtenerCorralPorId = async (req, res) => {
  try {
    const { id } = req.params;

    const corral = await corralesService.obtenerCorralPorId(id);

    if (!corral) {
      return res.status(404).json({
        ok: false,
        message: "Corral no encontrado",
      });
    }

    return res.json({
      ok: true,
      corral: serializeBigInt(corral),
    });
  } catch (error) {
    console.error("Error al obtener corral:", error);

    return res.status(500).json({
      ok: false,
      message: "Error al obtener el corral",
    });
  }
};

const crearCorral = async (req, res) => {
  try {
    const usuarioAutenticado = getAuthenticatedUser(req);

    const idUsuario =
      usuarioAutenticado?.id_usuario ||
      usuarioAutenticado?.id ||
      usuarioAutenticado?.usuario?.id_usuario;

    if (!idUsuario) {
      return res.status(401).json({
        ok: false,
        message: "No se pudo identificar al usuario autenticado",
      });
    }

    const {
      ubicacion,
      fechaInstalacion,
      idTipoCorral,
      idEstadoCorral,
      observaciones,
    } = req.body;

    if (!ubicacion || !fechaInstalacion || !idTipoCorral || !idEstadoCorral) {
      return res.status(400).json({
        ok: false,
        message: "Todos los campos obligatorios deben completarse",
      });
    }

    const corral = await corralesService.crearCorral({
      ubicacion,
      fechaInstalacion,
      idTipoCorral,
      idEstadoCorral,
      observaciones,
      creadoPor: idUsuario,
    });

    return res.status(201).json({
      ok: true,
      message: "Corral creado correctamente",
      corral: serializeBigInt(corral),
    });
  } catch (error) {
    console.error("Error al crear corral:", error);

    return res.status(500).json({
      ok: false,
      message: "Error al crear el corral",
    });
  }
};

const actualizarCorral = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      ubicacion,
      fechaInstalacion,
      idTipoCorral,
      idEstadoCorral,
      observaciones,
    } = req.body;

    if (!ubicacion || !fechaInstalacion || !idTipoCorral || !idEstadoCorral) {
      return res.status(400).json({
        ok: false,
        message: "Todos los campos obligatorios deben completarse",
      });
    }

    const corralActualizado = await corralesService.actualizarCorral(id, {
      ubicacion,
      fechaInstalacion,
      idTipoCorral,
      idEstadoCorral,
      observaciones,
    });

    return res.json({
      ok: true,
      message: "Corral actualizado correctamente",
      corral: serializeBigInt(corralActualizado),
    });
  } catch (error) {
    console.error("Error al actualizar corral:", error);

    if (error.message === "CORRAL_NO_ENCONTRADO") {
      return res.status(404).json({
        ok: false,
        message: "Corral no encontrado",
      });
    }

    return res.status(500).json({
      ok: false,
      message: "Error al actualizar el corral",
    });
  }
};

const cerrarCorral = async (req, res) => {
  try {
    const { id } = req.params;

    const corral = await corralesService.cerrarCorral(id);

    return res.json({
      ok: true,
      message: "Corral cerrado correctamente",
      corral: serializeBigInt(corral),
    });
  } catch (error) {
    console.error("Error al cerrar corral:", error);

    if (error.message === "ESTADO_CERRADO_NO_EXISTE") {
      return res.status(404).json({
        ok: false,
        message: "No existe el estado Cerrado en la base de datos",
      });
    }

    if (error.message === "CORRAL_NO_ENCONTRADO") {
      return res.status(404).json({
        ok: false,
        message: "Corral no encontrado",
      });
    }

    return res.status(500).json({
      ok: false,
      message: "Error al cerrar el corral",
    });
  }
};

const obtenerSectoresPorCorral = async (req, res) => {
  try {
    const sectores = await corralesService.obtenerSectoresPorCorral(
      req.params.id,
    );

    return res.json({
      ok: true,
      sectores,
    });
  } catch (error) {
    console.error("Error al obtener sectores por corral:", error);

    return res.status(error.statusCode || 400).json({
      ok: false,
      message: error.message || "Error al obtener los sectores del corral",
    });
  }
};

module.exports = {
  obtenerCorrales,
  obtenerCorralPorId,
  crearCorral,
  actualizarCorral,
  cerrarCorral,
  obtenerSectoresPorCorral,
};
