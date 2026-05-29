const DIAS_PROXIMO_ECLOSION = 40;

const ESTADOS_NIDO = {
  REGISTRADO: "Registrado",
  EN_INCUBACION: "En incubación",
  PROXIMO_ECLOSION: "Próximo a eclosión",
  ECLOSIONADO: "Eclosionado",
  EXHUMADO: "Exhumado",
  ANULADO: "Anulado",
};

const TIPOS_ALERTA = {
  NIDO_PROXIMO_ECLOSION: "Nido próximo a eclosión",
};

const NIVELES_ALERTA = {
  BAJA: "baja",
  MEDIA: "media",
  ALTA: "alta",
  CRITICA: "critica",
};

const ESTADOS_ALERTA = {
  PENDIENTE: "pendiente",
  EN_PROCESO: "en_proceso",
  RESUELTA: "resuelta",
  CANCELADA: "cancelada",
};

module.exports = {
  DIAS_PROXIMO_ECLOSION,
  ESTADOS_NIDO,
  TIPOS_ALERTA,
  NIVELES_ALERTA,
  ESTADOS_ALERTA,
};
