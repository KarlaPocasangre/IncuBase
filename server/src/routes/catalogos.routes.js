const express = require("express");
const catalogosController = require("../controllers/catalogos.controller");

const router = express.Router();

router.get("/roles", catalogosController.obtenerRoles);
router.get("/estados-usuario", catalogosController.obtenerEstadosUsuario);

router.get("/tipos-corral", catalogosController.obtenerTiposCorral);
router.get("/estados-corral", catalogosController.obtenerEstadosCorral);

router.get("/estados-nido", catalogosController.obtenerEstadosNido);
router.get("/especies", catalogosController.obtenerEspecies);

router.get("/tipos-alerta", catalogosController.obtenerTiposAlerta);
router.get("/tipos-depredador", catalogosController.obtenerTiposDepredador);
router.get("/condiciones-marea", catalogosController.obtenerCondicionesMarea);

module.exports = router;
