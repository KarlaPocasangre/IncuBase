const dashboardService = require("../services/dashboard.service");

function getAuthenticatedUser(req) {
  return req.usuario || req.user || req.authUser || null;
}

const obtenerDashboardAdmin = async (req, res) => {
  try {
    const dashboard = await dashboardService.obtenerDashboardAdmin();

    return res.json({
      ok: true,
      dashboard,
    });
  } catch (error) {
    console.error("Error al obtener dashboard admin:", error);

    return res.status(500).json({
      ok: false,
      message: "Error al obtener el dashboard del administrador",
    });
  }
};

const obtenerDashboardTecnico = async (req, res) => {
  try {
    const usuarioAutenticado = getAuthenticatedUser(req);

    const dashboard =
      await dashboardService.obtenerDashboardTecnico(usuarioAutenticado);

    return res.json({
      ok: true,
      dashboard,
    });
  } catch (error) {
    console.error("Error al obtener dashboard técnico:", error);

    return res.status(500).json({
      ok: false,
      message: "Error al obtener el dashboard del técnico",
    });
  }
};

module.exports = {
  obtenerDashboardAdmin,
  obtenerDashboardTecnico,
};
