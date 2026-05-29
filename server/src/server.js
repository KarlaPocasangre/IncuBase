require("dotenv").config();

const app = require("./app");

const { iniciarJobNidosProximos } = require("./jobs/nidosProximos.job");

const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
  iniciarJobNidosProximos();

  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
