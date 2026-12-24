<div align="center">

<img src="client/public/logo-tortugaSVG.svg" alt="Logotipo de IncuBase" width="96">

# IncuBase

**Sistema web para gestionar y monitorear viveros de incubación de tortugas marinas.**

Corrales, nidos, temperaturas, nacimientos y exhumaciones en un solo lugar.

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-5-2D3748?logo=prisma&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-14%2B-4169E1?logo=postgresql&logoColor=white)
![Licencia](https://img.shields.io/badge/licencia-todos_los_derechos_reservados-red)

[Recorrido](#recorrido-visual) · [Arquitectura](#arquitectura) · [Instalación](#instalación) · [API](#api) · [Despliegue](#despliegue) · [Licencia](#licencia)

</div>

![Dashboard del administrador con indicadores, nidos por estado y alertas por nivel](docs/screenshots/03-dashboard-admin-desktop.png)

## Descripción

Los viveros de conservación suelen llevar sus registros en papel o en hojas de cálculo dispersas. Eso dificulta seguir cada nido desde la siembra hasta la liberación de los neonatos, detectar a tiempo temperaturas de riesgo y obtener estadísticas de eclosión.

IncuBase reúne ese ciclo en una aplicación:

- **Corrales en cuadrícula** de 6 × 8 posiciones, con el estado de cada nido a la vista.
- **Protocolo de llenado** validado al sembrar: primero las casillas claras y después las alternas.
- **Temperatura por profundidad**, con alertas automáticas según el promedio.
- **Avance automático** de los nidos a *Próximo a eclosión* a los 40 días de la siembra.
- **Nacimientos y exhumaciones** vinculados al historial de cada nido.
- **Dashboards por rol y reportes** exportables a PDF y Excel.

## Recorrido visual

Capturas reales de la aplicación con datos ficticios. El [índice de capturas](docs/screenshots/README.md) incluye el resto de las vistas y explica cómo regenerarlas.

### Acceso y roles

Cada usuario entra con su correo y contraseña, y la interfaz se adapta a su rol.

| Rol | Qué encuentra |
|---|---|
| **Administrador** | Todo lo del técnico, más la gestión de corrales, nidos, nacimientos, exhumaciones y usuarios, y los reportes de eclosión y estadístico |
| **Técnico** | Registro y monitoreo de campo, alertas y reporte de corrales |

| Inicio de sesión | Panel del técnico |
|---|---|
| ![Formulario de inicio de sesión](docs/screenshots/01-login-desktop.png) | ![Panel del técnico con nidos activos y especies en monitoreo](docs/screenshots/05-dashboard-tecnico-desktop.png) |

El dashboard del administrador también compara resultados por especie y la evolución de la temperatura:

![Gráficos de resultados por especie y temperatura promedio](docs/screenshots/04-dashboard-admin-graficos-desktop.png)

### Corrales y nidos

La cuadrícula muestra qué posiciones están ocupadas y en qué fase está cada nido.

![Vista de un corral con nidos en distintos estados](docs/screenshots/06-corrales-desktop.png)

| Detalle de un nido | Registro de un nido |
|---|---|
| ![Detalle con huevos, días de incubación y temperatura](docs/screenshots/07-nido-detalle-desktop.png) | ![Formulario de registro con selección de posición](docs/screenshots/09-registro-nido-desktop.png) |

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

### Temperatura y alertas

Cada medición se registra por corral, con una o varias profundidades, y se aplica a sus nidos. El promedio determina si se genera una alerta:

| Promedio (°C) | Nivel |
|---|---|
| ≥ 35 o ≤ 24 | Crítica |
| ≥ 33 o ≤ 26 | Alta |
| ≥ 32 o ≤ 27 | Media |

| Registro de temperatura | Historial |
|---|---|
| ![Formulario de registro de temperatura](docs/screenshots/10-temperatura-registro-desktop.png) | ![Historial de mediciones por corral](docs/screenshots/11-temperatura-historial-desktop.png) |

El centro de alertas reúne además los nidos próximos a eclosión y la evidencia de depredación, con filtros por estado, nivel y tipo.

![Centro de alertas con filtros y alertas pendientes](docs/screenshots/12-alertas-desktop.png)

### Nacimientos y exhumaciones

| Nacimiento | Exhumación |
|---|---|
| ![Registro de neonatos vivos y muertos, liberación y marea](docs/screenshots/14-registro-nacimiento-desktop.png) | ![Registro de cascarones, embriones y depredación](docs/screenshots/15-registro-exhumacion-desktop.png) |

### Gestión y reportes

| Gestión de nidos | Usuarios |
|---|---|
| ![Tabla de nidos con filtros y acciones](docs/screenshots/16-gestion-nidos-desktop.png) | ![Tabla de usuarios con rol y estado](docs/screenshots/17-usuarios-desktop.png) |

![Centro de reportes con filtros y exportación a PDF y Excel](docs/screenshots/18-reportes-desktop.png)

### Estados controlados

| Credenciales incorrectas | Acceso denegado por rol |
|---|---|
| ![Mensaje de credenciales incorrectas](docs/screenshots/02-login-error-desktop.png) | ![Página 403 de acceso no autorizado](docs/screenshots/20-acceso-denegado-desktop.png) |

| Corral en mantenimiento | Búsqueda sin resultados |
|---|---|
| ![Corral con posiciones bloqueadas por mantenimiento](docs/screenshots/08-corral-mantenimiento-desktop.png) | ![Centro de alertas sin resultados](docs/screenshots/13-alertas-vacio-desktop.png) |

### Diseño adaptable

| Acceso | Dashboard | Corral | Menú |
|---|---|---|---|
| ![Inicio de sesión en móvil](docs/screenshots/01-login-mobile.png) | ![Dashboard en móvil](docs/screenshots/03-dashboard-admin-mobile.png) | ![Vista de corral en móvil](docs/screenshots/06-corrales-mobile.png) | ![Menú de navegación en móvil](docs/screenshots/22-menu-mobile.png) |

## Arquitectura

Monorepo con npm workspaces: una SPA en React consume una API REST en Express, que persiste en PostgreSQL mediante Prisma.

```mermaid
flowchart LR
    cliente["Cliente<br/>React + Vite"] -->|"HTTP + cookie JWT"| api["API<br/>Express"]
    api -->|Prisma| bd[("PostgreSQL")]
    cron["Tarea diaria<br/>node-cron, 06:00"] --> api
    api -->|Nodemailer| correo["Gmail<br/>recuperación de contraseña"]
```

En el servidor, cada petición recorre `routes` → `middlewares` → `controllers` → `services` → Prisma. Las reglas de negocio están en `services`.

```text
IncuBase/
├── client/src/
│   ├── components/     # UI por dominio y componentes comunes
│   ├── context/        # Sesión y rol del usuario
│   ├── feature/        # Configuración de tablas y formularios de gestión
│   ├── layouts/        # Estructura con barra lateral y superior
│   ├── pages/          # Vistas
│   ├── routes/         # Rutas y protección por rol
│   ├── services/       # Acceso a la API por recurso
│   └── utils/          # Fechas, validaciones y exportación
├── server/
│   ├── prisma/         # Esquema, migraciones y seed
│   └── src/
│       ├── controllers/  middlewares/  routes/
│       ├── services/   # Reglas de negocio por dominio
│       └── jobs/       # Tarea diaria de nidos próximos
└── docs/               # Capturas y script que las genera
```

| Área | Tecnologías |
|---|---|
| **Cliente** | React 19, Vite 8, React Router 7, Tailwind CSS 4, Axios, Recharts, SweetAlert2 |
| **Exportación** | jsPDF, ExcelJS |
| **Servidor** | Node.js, Express 5, Prisma 5, node-cron, Nodemailer |
| **Seguridad** | JWT en cookie `httpOnly`, contraseñas con bcrypt |
| **Base de datos** | PostgreSQL |

## Instalación

### Requisitos

- **Node.js** 20.19 o superior de la rama 20, o 22.12 en adelante.
- **PostgreSQL** 14 o superior.
- Una cuenta de Gmail con [contraseña de aplicación](https://support.google.com/accounts/answer/185833), solo para la recuperación de contraseña.

### 1. Clonar e instalar

```bash
git clone https://github.com/KarlaPocasangre/IncuBase.git
cd IncuBase
npm install
```

### 2. Configurar el entorno

```bash
cp server/.env.example server/.env
```

| Variable | Uso |
|---|---|
| `DATABASE_URL` | Conexión a PostgreSQL |
| `JWT_SECRET` | Clave con la que se firman las sesiones; usa un valor largo y aleatorio |
| `JWT_EXPIRES_IN` | Duración de la sesión, por ejemplo `1d` |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Credenciales del administrador que crea el seed |
| `EMAIL_USER`, `EMAIL_PASS` | Cuenta de Gmail para la recuperación de contraseña |
| `PORT` | Opcional; puerto de la API, `4000` por defecto |

El archivo `.env` está ignorado por git; no lo publiques.

### 3. Preparar la base de datos

Crea una base de datos vacía llamada `incubase` y ejecuta:

```bash
cd server
npx prisma generate
npx prisma migrate deploy
npx prisma db seed
cd ..
```

El seed carga los catálogos y el administrador inicial.

### 4. Iniciar

```bash
npm run dev
```

| Servicio | Dirección |
|---|---|
| Aplicación | http://localhost:5173 |
| API | http://localhost:4000 |

Entra con `ADMIN_EMAIL` y `ADMIN_PASSWORD`. Después crea un corral y da de alta a los técnicos para empezar a registrar nidos.

## API

Todas las rutas requieren la cookie de sesión, salvo las de acceso y recuperación de contraseña.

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

Los nidos, nacimientos y exhumaciones no se eliminan, para conservar el historial. Un nido registrado por error se anula.

<details>
<summary><strong>Ejemplos con curl</strong></summary>

**Iniciar sesión**

```bash
curl -i -c cookies.txt -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "admin@ejemplo.com", "password": "tu_contraseña"}'
```

```json
{
  "success": true,
  "mensaje": "Login correcto",
  "usuario": {
    "id_usuario": "1",
    "email": "admin@ejemplo.com",
    "nombre": "Administrador",
    "apellido": "IncuBase",
    "rol": "Administrador"
  }
}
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

La API comprueba que el corral esté activo, que la posición esté libre y que se respete el protocolo de llenado. Después asigna el código `NID-XXXX` y deja el nido en incubación.

</details>

## Despliegue

El repositorio no incluye configuración para una plataforma concreta. A grandes rasgos:

1. **Base de datos:** ejecuta `npx prisma migrate deploy` y `npx prisma db seed` contra la instancia de producción.
2. **API:** publica `server/` con sus variables de entorno e iníciala con `npm start --workspace server`.
3. **Cliente:** genera los archivos estáticos con `npm run build --workspace client` y publica `client/dist`.

> [!IMPORTANT]
> Algunos valores están fijados para desarrollo y deben cambiarse antes de publicar:
>
> - **URL de la API:** `http.js`, `alertas.service.js`, `catalogos.service.js` y `usuarios.service.js`, en `client/src/services/`.
> - **Origen permitido por CORS:** `server/src/app.js`.
> - **Cookie de sesión:** `server/src/controllers/auth.controller.js`. Con HTTPS necesita `secure: true` y, si la API está en otro sitio, `sameSite: "none"`.

## Equipo

- Josué Abraham Flores Sánchez
- Karla Estefany Hernández Pocasangre
- Karla Xiomara Jimenez Hernandez
- Erick Ulises Martínez Navas
- Mario Eliseo Rodríguez Vásquez

## Contribuciones

Este repositorio se publica como muestra de trabajo y no acepta contribuciones externas. Para comentarios sobre el proyecto, contacta al equipo a través de [GitHub](https://github.com/KarlaPocasangre).

## Licencia

Copyright © 2026 Equipo IncuBase. **Todos los derechos reservados.**

El código puede consultarse con fines de evaluación. No se permite copiarlo, modificarlo, distribuirlo ni utilizarlo sin autorización previa y por escrito. Consulta [LICENSE.md](LICENSE.md).
