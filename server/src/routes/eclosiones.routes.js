const express = require("express");
const eclosionesController = require("../controllers/eclosiones.controller");

const router = express.Router();

router.get("/", eclosionesController.obtenerEclosiones);
router.get("/resumen", eclosionesController.obtenerResumenEclosiones);
router.get("/:id", eclosionesController.obtenerEclosionPorId);

router.post("/", eclosionesController.crearEclosion);

router.patch("/:id", eclosionesController.actualizarEclosion);
router.put("/:id", eclosionesController.actualizarEclosion);

router.delete("/:id", eclosionesController.eliminarEclosion);

module.exports = router;
