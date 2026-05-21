const temperaturasService = require('../services/temperaturas.service')

const crearRegistroTemperatura = async (req, res) => {
  try {
    const registro = await temperaturasService.crearRegistroTemperatura(req.body)

    res.status(201).json(registro)
  } catch (error) {
    console.error(error)

    res.status(400).json({
      message: error.message || 'Error al registrar temperatura',
    })
  }
}

const obtenerUltimaTemperaturaPorSector = async (req, res) => {
  try {
    const { idSector } = req.params

    const temperatura =
      await temperaturasService.obtenerUltimaTemperaturaPorSector(idSector)

    res.json(temperatura)
  } catch (error) {
    console.error(error)

    res.status(500).json({
      message: 'Error al obtener temperatura del sector',
    })
  }
}

module.exports = {
  crearRegistroTemperatura,
  obtenerUltimaTemperaturaPorSector,
}