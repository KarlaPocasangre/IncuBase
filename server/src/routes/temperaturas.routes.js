const express = require('express')
const router = express.Router()

const temperaturasController = require('../controllers/temperaturas.controller')

router.post('/', temperaturasController.crearRegistroTemperatura)
router.get(
  '/sector/:idSector/latest',
  temperaturasController.obtenerUltimaTemperaturaPorSector
)

module.exports = router