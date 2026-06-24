const express = require("express");
const router = express.Router();

const nidosController = require("../controllers/nidos.controller");
const verificarToken = require("../middlewares/auth.middleware");

router.get("/", verificarToken, nidosController.obtenerNidos);
router.get("/buscar", verificarToken, nidosController.buscarNidoPorCodigo);
router.get(
  "/corral/:idCorral",
  verificarToken,
  nidosController.obtenerNidosPorCorral,
);

router.post("/", verificarToken, nidosController.crearNido);

router.patch("/:id", verificarToken, nidosController.actualizarNido);
router.patch("/:id/anular", verificarToken, nidosController.anularNido);

router.delete("/:id", verificarToken, nidosController.eliminarNido);

module.exports = router;
