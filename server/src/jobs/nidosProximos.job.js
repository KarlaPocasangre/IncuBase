const cron = require("node-cron");

const {
  actualizarNidosProximosAEclosion,
} = require("../services/nidosEstado.service");

const iniciarJobNidosProximos = () => {
  cron.schedule("0 6 * * *", async () => {
    try {
      console.log("[JOB NIDOS] Revisando nidos próximos a eclosión...");

      const resultado = await actualizarNidosProximosAEclosion();

      console.log(
        `[JOB NIDOS] Revisión finalizada. Revisados: ${resultado.totalRevisados}, actualizados: ${resultado.totalActualizados}`,
      );
    } catch (error) {
      console.error(
        "[JOB NIDOS] Error al actualizar nidos próximos a eclosión:",
        error,
      );
    }
  });
};

module.exports = {
  iniciarJobNidosProximos,
};
