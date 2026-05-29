const express = require("express");
const router = express.Router();

const nidosController = require("../controllers/nidos.controller");

router.get("/", nidosController.obtenerNidos);
router.get("/buscar", nidosController.buscarNidoPorCodigo);
router.get("/corral/:idCorral", nidosController.obtenerNidosPorCorral);

router.post("/", nidosController.crearNido);

router.patch("/:id", nidosController.actualizarNido);
router.patch("/:id/anular", nidosController.anularNido);

router.delete("/:id", nidosController.eliminarNido);

module.exports = router;
