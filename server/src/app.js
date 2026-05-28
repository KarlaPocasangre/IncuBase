const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");

const authRoutes = require("./routes/auth.routes");
const corralesRoutes = require("./routes/corrales.routes");
const nidosRoutes = require("./routes/nidos.routes");
const usuarioRoutes = require("./routes/usuario.routes");
const catalogosRoutes = require("./routes/catalogos.routes");
const alertasRoutes = require("./routes/alertas.routes");
const eclosionesRoutes = require("./routes/eclosiones.routes");
const exhumacionesRoutes = require("./routes/exhumaciones.routes");
const dashboardRoutes = require("./routes/dashboard.routes");
const temperaturasRoutes = require("./routes/temperaturas.routes");
const reportesRoutes = require("./routes/reportes.routes");

const verificarToken = require("./middlewares/auth.middleware");

const app = express();

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  }),
);

app.use(express.json());
app.use(cookieParser());

app.use("/api/auth", authRoutes);

app.use("/api/corrales", verificarToken, corralesRoutes);
app.use("/api/nidos", verificarToken, nidosRoutes);
app.use("/api/usuarios", verificarToken, usuarioRoutes);
app.use("/api/catalogos", verificarToken, catalogosRoutes);
app.use("/api/alertas", verificarToken, alertasRoutes);
app.use("/api/eclosiones", verificarToken, eclosionesRoutes);
app.use("/api/exhumaciones", verificarToken, exhumacionesRoutes);
app.use("/api/dashboard", verificarToken, dashboardRoutes);
app.use("/api/temperaturas", verificarToken, temperaturasRoutes);
app.use("/api/reportes", verificarToken, reportesRoutes);

module.exports = app;
