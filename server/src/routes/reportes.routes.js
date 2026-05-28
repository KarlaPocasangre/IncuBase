const express = require("express");

const reportesController = require("../controllers/reportes.controller");
const verificarToken = require("../middlewares/auth.middleware");
const verificarRol = require("../middlewares/roles.middleware");

const router = express.Router();

router.get(
  "/resumen",
  verificarToken,
  verificarRol("Administrador", "Técnico"),
  reportesController.obtenerResumenReportes,
);

router.get(
  "/corrales",
  verificarToken,
  verificarRol("Administrador", "Técnico"),
  reportesController.obtenerReporteCorrales,
);

router.get(
  "/eclosion",
  verificarToken,
  verificarRol("Administrador"),
  reportesController.obtenerReporteEclosion,
);

router.get(
  "/estadistico",
  verificarToken,
  verificarRol("Administrador"),
  reportesController.obtenerReporteEstadistico,
);

module.exports = router;
