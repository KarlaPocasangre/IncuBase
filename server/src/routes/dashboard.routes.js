const express = require("express");
const dashboardController = require("../controllers/dashboard.controller");

const router = express.Router();

router.get("/admin", dashboardController.obtenerDashboardAdmin);
router.get("/tecnico", dashboardController.obtenerDashboardTecnico);

module.exports = router;
