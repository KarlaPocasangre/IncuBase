const express = require("express");
const temperaturasController = require("../controllers/temperaturas.controller");

const router = express.Router();

router.get("/", temperaturasController.obtenerRegistrosTemperatura);
router.get("/resumen", temperaturasController.obtenerResumenTemperaturas);
router.get("/:id", temperaturasController.obtenerRegistroTemperaturaPorId);
router.post("/", temperaturasController.crearRegistroTemperatura);
router.delete("/:id", temperaturasController.eliminarRegistroTemperatura);

module.exports = router;
