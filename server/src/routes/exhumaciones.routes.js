const express = require("express");
const exhumacionesController = require("../controllers/exhumaciones.controller");

const router = express.Router();

router.get("/", exhumacionesController.obtenerExhumaciones);
router.get("/resumen", exhumacionesController.obtenerResumenExhumaciones);
router.get("/:id", exhumacionesController.obtenerExhumacionPorId);

router.post("/", exhumacionesController.crearExhumacion);

router.patch("/:id", exhumacionesController.actualizarExhumacion);
router.put("/:id", exhumacionesController.actualizarExhumacion);

router.delete("/:id", exhumacionesController.eliminarExhumacion);

module.exports = router;
