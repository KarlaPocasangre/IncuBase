# IncuBase

[English](README.md) · **Español**

Sistema web para viveros de tortugas marinas: sigue cada nido desde la siembra hasta la exhumación, con corrales, temperaturas, nacimientos y reportes en un solo lugar. Desarrollado por un equipo de cinco personas.

`React 19` · `Vite 8` · `Tailwind CSS 4` · `Express 5` · `Prisma 5` · `PostgreSQL`

> **Publicado como muestra de trabajo.** El código puede leerse con fines de evaluación, pero no reutilizarse; consulta la [licencia](LICENSE.md). Para probarlo, sigue la [puesta en marcha](#puesta-en-marcha).

![Dashboard del administrador con indicadores, nidos por estado y alertas por nivel](docs/screenshots/03-dashboard-admin-desktop.png)

## Presentación

| Vista de corral | Centro de alertas |
|---|---|
| ![Cuadrícula de un corral con nidos en distintas fases](docs/screenshots/06-corrales-desktop.png) | ![Centro de alertas con filtros y alertas pendientes](docs/screenshots/12-alertas-desktop.png) |
| Una cuadrícula de 6 × 8 muestra la fase de cada nido | Filtros por estado, nivel y tipo |
| **Panel del técnico** | **Reportes** |
| ![Panel del técnico con nidos activos y especies en monitoreo](docs/screenshots/05-dashboard-tecnico-desktop.png) | ![Centro de reportes con filtros y opciones de exportación](docs/screenshots/18-reportes-desktop.png) |
| Primero el trabajo de campo: nidos activos, especies y acciones rápidas | Vista previa por corral o fecha, y exportación a PDF o Excel |

<details>
<summary>Más: registro de nidos, temperatura, gestión y estados controlados</summary>

| Detalle de un nido | Registro de un nido |
|---|---|
| ![Detalle con huevos, días de incubación y temperatura](docs/screenshots/07-nido-detalle-desktop.png) | ![Formulario de registro con selección de posición](docs/screenshots/09-registro-nido-desktop.png) |
| **Registro de temperatura** | **Historial de temperatura** |
| ![Formulario de registro de temperatura](docs/screenshots/10-temperatura-registro-desktop.png) | ![Historial de mediciones por corral](docs/screenshots/11-temperatura-historial-desktop.png) |
| **Nacimiento** | **Exhumación** |
| ![Registro de neonatos vivos y muertos](docs/screenshots/14-registro-nacimiento-desktop.png) | ![Registro de cascarones, embriones y depredación](docs/screenshots/15-registro-exhumacion-desktop.png) |
| **Gestión de nidos** | **Usuarios** |
| ![Tabla de nidos con filtros y acciones](docs/screenshots/16-gestion-nidos-desktop.png) | ![Tabla de usuarios con rol y estado](docs/screenshots/17-usuarios-desktop.png) |
| **Credenciales incorrectas** | **Acceso denegado por rol** |
| ![Inicio de sesión con mensaje de credenciales incorrectas](docs/screenshots/02-login-error-desktop.png) | ![Página 403 de acceso no autorizado](docs/screenshots/20-acceso-denegado-desktop.png) |
| **Corral en mantenimiento** | **Sin resultados** |
| ![Corral con posiciones bloqueadas por mantenimiento](docs/screenshots/08-corral-mantenimiento-desktop.png) | ![Centro de alertas sin resultados](docs/screenshots/13-alertas-vacio-desktop.png) |

</details>

<details>
<summary>En un teléfono</summary>

| Acceso | Dashboard | Corral | Menú |
|---|---|---|---|
| ![Inicio de sesión en un teléfono](docs/screenshots/01-login-mobile.png) | ![Dashboard en un teléfono](docs/screenshots/03-dashboard-admin-mobile.png) | ![Vista de corral en un teléfono](docs/screenshots/06-corrales-mobile.png) | ![Menú de navegación en un teléfono](docs/screenshots/22-menu-mobile.png) |

</details>

<sub>Todos los registros, personas y cifras que se muestran son ficticios. Consulta el [índice de capturas](docs/screenshots/README.md).</sub>

## Resumen del proyecto

- **Objetivo:** sustituir los registros en papel y las hojas de cálculo dispersas por un historial único de cada nido.
- **Alcance:** 21 rutas en la aplicación web, 67 endpoints en la API y 19 modelos de datos.
- **Usuarios:** técnicos, que registran el trabajo de campo, y administradores, que además gestionan corrales, registros y cuentas.

## Problema y solución

| Problema | Solución |
|---|---|
| Es difícil seguir un nido desde la siembra hasta la liberación | Cada nido conserva su posición, estado, nacimiento y exhumación |
| Las temperaturas de riesgo se detectan tarde | Un promedio fuera del rango seguro genera una alerta, graduada por gravedad |
| Alguien debe recordar cuándo le toca a cada nido | A los 40 días pasa a *Próximo a eclosión* y genera una alerta |
| Borrar un registro erróneo elimina historial | Los nidos se anulan, no se borran; nacimientos y exhumaciones se conservan |

## Arquitectura técnica

```mermaid
flowchart LR
    cliente["Cliente<br/>React + Vite"] -->|"HTTP + cookie JWT"| api["API<br/>Express"]
    api -->|Prisma| bd[("PostgreSQL")]
    cron["Tarea diaria<br/>node-cron, 06:00"] --> api
    api -->|Nodemailer| correo["Gmail<br/>recuperación de contraseña"]
```

| Capa | Tecnología |
|---|---|
| Cliente | React 19, Vite 8, React Router 7, Tailwind CSS 4, Axios, Recharts |
| Exportación | jsPDF y ExcelJS, en el navegador |
| API | Node.js, Express 5, Prisma 5, node-cron, Nodemailer |
| Datos | PostgreSQL |
| Seguridad | JWT en cookie `httpOnly`, contraseñas con hash de bcrypt |

Es un monorepo con npm workspaces: `client/` y `server/`. En la API, cada petición pasa por `routes`, `middlewares`, `controllers` y `services`, donde están las reglas de negocio.

## Funcionalidades clave

- **Protocolo de siembra.** La API solo acepta un nido si el corral está activo y la posición libre, y exige llenar las casillas claras antes que las alternas.
- **Temperatura por profundidad.** Una medición por corral, a una o varias profundidades, se aplica a sus nidos.
- **Alertas automáticas.** Cubren temperatura, nidos próximos a eclosión y evidencia de depredación.
- **Paneles por rol.** El administrador ve indicadores y tendencias; el técnico, el trabajo pendiente.
- **Protección de cuentas.** Crear un administrador exige que quien lo crea sea administrador y confirme su contraseña.

| Temperatura promedio (°C) | Nivel de alerta |
|---|---|
| ≥ 35 o ≤ 24 | Crítica |
| ≥ 33 o ≤ 26 | Alta |
| ≥ 32 o ≤ 27 | Media |

<details>
<summary>Ciclo de vida de un nido</summary>

```mermaid
stateDiagram-v2
    state "En incubación" as incubacion
    state "Próximo a eclosión" as proximo
    [*] --> incubacion: siembra
    incubacion --> proximo: 40 días
    incubacion --> Eclosionado: nacimiento
    proximo --> Eclosionado: nacimiento
    Eclosionado --> Exhumado: exhumación
    incubacion --> Anulado: anulación
    proximo --> Anulado: anulación
```

</details>

## Puesta en marcha

Necesitas **Node.js** 20.19 o superior de la rama 20, o 22.12 en adelante, y **PostgreSQL** 14 o superior. La cuenta de Gmail con [contraseña de aplicación](https://support.google.com/accounts/answer/185833) solo hace falta para recuperar contraseñas.

**1. Instala**

```bash
git clone https://github.com/KarlaPocasangre/IncuBase.git
cd IncuBase
npm install
cp server/.env.example server/.env
```

**2. Completa `server/.env`**

| Variable | Uso |
|---|---|
| `DATABASE_URL` | Conexión a PostgreSQL |
| `JWT_SECRET` | Clave que firma las sesiones; usa un valor largo y aleatorio |
| `JWT_EXPIRES_IN` | Duración del token, por ejemplo `1d` |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Administrador que crea el seed |
| `EMAIL_USER`, `EMAIL_PASS` | Cuenta de Gmail para recuperar contraseñas |
| `PORT` | Puerto opcional de la API; `4000` por defecto |

**3. Prepara la base de datos**

Crea una base vacía llamada `incubase` y carga las tablas, los catálogos y el primer administrador:

```bash
cd server
npx prisma generate
npx prisma migrate deploy
npx prisma db seed
cd ..
```

**4. Inicia**

```bash
npm run dev
```

Abre http://localhost:5173 y entra con el administrador del paso 2. La API queda en http://localhost:4000.

<details>
<summary>Referencia de la API</summary>

Todas las rutas requieren la cookie de sesión, salvo las de inicio y cierre de sesión y las de recuperación de contraseña.

| Recurso | Rutas principales |
|---|---|
| **Autenticación** | `POST /api/auth/login`, `/logout`, `/forgot-password`, `/verify-code`, `/reset-password` · `GET /api/auth/perfil` |
| **Corrales** | `GET`, `POST /api/corrales` · `GET`, `PUT /:id` · `GET /:id/sectores` · `PATCH /:id/cerrar` |
| **Nidos** | `GET`, `POST /api/nidos` · `GET /buscar?codigo=` · `GET /corral/:idCorral` · `PATCH /:id` · `PATCH /:id/anular` |
| **Temperaturas** | `GET`, `POST /api/temperaturas` · `GET /resumen` · `GET /corral/:idCorral/latest` · `GET`, `PUT /:id` · `PUT /grupo` |
| **Eclosiones** | `GET`, `POST /api/eclosiones` · `GET /resumen` · `GET`, `PATCH /:id` |
| **Exhumaciones** | `GET`, `POST /api/exhumaciones` · `GET /resumen` · `GET`, `PATCH /:id` |
| **Alertas** | `GET`, `POST /api/alertas` · `GET /resumen` · `PATCH /:id/estado` · `PATCH /:id/resolver` |
| **Usuarios** | `GET`, `POST /api/usuarios` · `PATCH /:id` · `PATCH /:id/desactivar` |
| **Dashboard** | `GET /api/dashboard/admin` · `GET /api/dashboard/tecnico` |
| **Reportes** | `GET /api/reportes/resumen`, `/corrales` · solo Administrador: `/eclosion`, `/estadistico` |
| **Catálogos** | `GET /api/catalogos/especies`, `/roles`, `/estados-nido`, `/tipos-corral`, entre otros |

**Iniciar sesión**

```bash
curl -i -c cookies.txt -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "admin@ejemplo.com", "password": "tu_contraseña"}'
```

**Registrar un nido**

```bash
curl -b cookies.txt -X POST http://localhost:4000/api/nidos \
  -H "Content-Type: application/json" \
  -d '{
    "idCorral": 1,
    "fila": "A",
    "columna": 1,
    "idEspecie": 1,
    "fechaHoraDesove": "2026-10-20T22:15:00",
    "fechaHoraSiembra": "2026-10-21T01:30:00",
    "cantidadHuevos": 95,
    "profundidadNido": 45,
    "largoCaparazon": 65.5,
    "anchoCaparazon": 60.2
  }'
```

</details>

<details>
<summary>Notas de despliegue</summary>

El repositorio no incluye configuración para una plataforma concreta. Ejecuta las migraciones y el seed contra la base de producción, inicia la API con `npm start --workspace server` y publica `client/dist` tras `npm run build --workspace client`.

Algunos valores están fijados para desarrollo y deben cambiarse antes:

- **URL de la API:** `http.js`, `alertas.service.js`, `catalogos.service.js` y `usuarios.service.js`, en `client/src/services/`.
- **Origen de CORS:** `server/src/app.js`.
- **Cookie de sesión:** `server/src/controllers/auth.controller.js`. Con HTTPS necesita `secure: true` y, si la API está en otro sitio, `sameSite: "none"`.

</details>

## Equipo

Josué Abraham Flores Sánchez · Karla Estefany Hernández Pocasangre · Karla Xiomara Jimenez Hernandez · Erick Ulises Martínez Navas · Mario Eliseo Rodríguez Vásquez

Este repositorio no acepta contribuciones externas. Para comentarios, contacta al equipo a través de [GitHub](https://github.com/KarlaPocasangre).

---

<sub>© 2026 Equipo IncuBase. Todos los derechos reservados. No se permite copiar, modificar, distribuir, desplegar ni utilizar este software sin autorización previa y por escrito. Consulta [LICENSE.md](LICENSE.md).</sub>
