const express = require("express");

const dashboardController = require("../controllers/dashboard.controller");
const verificarToken = require("../middlewares/auth.middleware");
const router = express.Router();

router.get("/admin", verificarToken, dashboardController.obtenerDashboardAdmin);
router.get(
  "/tecnico",
  verificarToken,
  dashboardController.obtenerDashboardTecnico,
);

module.exports = router;
