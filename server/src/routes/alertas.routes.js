const express = require("express");
const alertasController = require("../controllers/alertas.controller");

const router = express.Router();

router.get("/", alertasController.obtenerAlertas);
router.get("/resumen", alertasController.obtenerResumenAlertas);
router.get("/:id", alertasController.obtenerAlertaPorId);
router.post("/", alertasController.crearAlerta);
router.patch("/:id/estado", alertasController.actualizarEstadoAlerta);
router.patch("/:id/resolver", alertasController.resolverAlerta);
router.delete("/:id", alertasController.eliminarAlerta);

module.exports = router;
