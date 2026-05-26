const dashboardService = require("../services/dashboard.service");

const obtenerDashboardAdmin = async (req, res) => {
  try {
    const dashboard = await dashboardService.obtenerDashboardAdmin();

    return res.status(200).json({
      success: true,
      message: "Dashboard de administrador obtenido correctamente",
      data: dashboard,
    });
  } catch (error) {
    console.error("Error al obtener dashboard de administrador:", error);

    return res.status(500).json({
      success: false,
      message: "Error al obtener los datos del dashboard de administrador",
    });
  }
};

const obtenerDashboardTecnico = async (req, res) => {
  try {
    const dashboard = await dashboardService.obtenerDashboardTecnico();

    return res.status(200).json({
      success: true,
      message: "Dashboard de técnico obtenido correctamente",
      data: dashboard,
    });
  } catch (error) {
    console.error("Error al obtener dashboard de técnico:", error);

    return res.status(500).json({
      success: false,
      message: "Error al obtener los datos del dashboard de técnico",
    });
  }
};

module.exports = {
  obtenerDashboardAdmin,
  obtenerDashboardTecnico,
};
