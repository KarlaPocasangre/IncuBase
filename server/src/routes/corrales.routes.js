const express = require("express");
const router = express.Router();

const corralesController = require("../controllers/corrales.controller");
const verificarToken = require("../middlewares/auth.middleware");

router.get("/", verificarToken, corralesController.obtenerCorrales);
router.get(
  "/:id/sectores",
  verificarToken,
  corralesController.obtenerSectoresPorCorral,
);
router.get("/:id", verificarToken, corralesController.obtenerCorralPorId);
router.post("/", verificarToken, corralesController.crearCorral);
router.put("/:id", verificarToken, corralesController.actualizarCorral);
router.patch("/:id/cerrar", verificarToken, corralesController.cerrarCorral);

module.exports = router;
