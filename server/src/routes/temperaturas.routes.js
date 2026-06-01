const express = require("express");
const temperaturasController = require("../controllers/temperaturas.controller");

const router = express.Router();

router.get("/resumen", temperaturasController.obtenerResumenTemperaturas);
router.get("/", temperaturasController.obtenerRegistrosTemperatura);

router.post("/", temperaturasController.crearRegistroTemperatura);

router.put(
  "/grupo",
  temperaturasController.actualizarGrupoRegistrosTemperatura,
);

router.get(
  "/corral/:idCorral/latest",
  temperaturasController.obtenerUltimaTemperaturaPorCorral,
);

router.get("/:id", temperaturasController.obtenerRegistroTemperaturaPorId);
router.put("/:id", temperaturasController.actualizarRegistroTemperatura);
router.delete("/:id", temperaturasController.eliminarRegistroTemperatura);

module.exports = router;
