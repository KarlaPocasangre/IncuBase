const express = require("express");
const temperaturasController = require("../controllers/temperaturas.controller");

const router = express.Router();

router.get("/resumen", temperaturasController.obtenerResumenTemperaturas);
router.get("/", temperaturasController.obtenerRegistrosTemperatura);
router.get("/:id", temperaturasController.obtenerRegistroTemperaturaPorId);

router.post("/", temperaturasController.crearRegistroTemperatura);
router.put("/:id", temperaturasController.actualizarRegistroTemperatura);
router.delete("/:id", temperaturasController.eliminarRegistroTemperatura);

module.exports = router;
