const express = require("express");
const catalogosController = require("../controllers/catalogos.controller");

const router = express.Router();

router.get("/roles", catalogosController.obtenerRoles);
router.get("/estados-usuario", catalogosController.obtenerEstadosUsuario);
router.get("/especies", catalogosController.obtenerEspecies);
router.get("/tipos-corral", catalogosController.obtenerTiposCorral);

module.exports = router;
