#  IncuBase

![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?logo=node.js&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-000000?logo=express&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-5-2D3748?logo=prisma&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-14%2B-4169E1?logo=postgresql&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![License](https://img.shields.io/badge/licencia-todos_los_derechos_reservados-red)

> Sistema web para la gestión y el monitoreo de viveros de incubación de tortugas marinas: corrales, nidos, temperaturas, eclosiones y exhumaciones en un solo lugar.

---

##  Descripción general

Los viveros de conservación de tortugas marinas suelen llevar sus registros en papel u hojas de cálculo dispersas. Eso dificulta seguir cada nido desde la siembra hasta la liberación de los neonatos, detectar a tiempo temperaturas de riesgo y obtener estadísticas confiables de éxito de eclosión.

**IncuBase** centraliza todo el ciclo de incubación:

1. **Siembra** del nido en un sector concreto del corral (cuadrícula de 6 × 8).
2. **Monitoreo** de temperatura por profundidad, con alertas automáticas cuando el promedio sale del rango seguro.
3. **Seguimiento automático** del estado del nido (`En incubación` → `Próximo a eclosión` a los 40 días).
4. **Registro de eclosión** y liberación de neonatos según la condición de marea.
5. **Exhumación** para contabilizar huevos sin embrión, embriones muertos y evidencia de depredación.
6. **Reportes y dashboards** con métricas por especie, corral y periodo, exportables a PDF y Excel.

Incluye control de acceso por roles (**Administrador** y **Técnico**) y recuperación de contraseña por correo electrónico.

---

##  Características principales

-  **Autenticación segura** con JWT en cookie `httpOnly`, contraseñas cifradas con bcrypt y recuperación por código de 6 dígitos enviado por correo (válido 10 minutos).
-  **Roles y permisos**: Administrador (acceso total y módulos de gestión) y Técnico (registro y monitoreo de campo).
-  **Gestión de corrales**: alta, edición y cierre; visualización en cuadrícula de sectores con su ocupación.
-  **Registro de nidos**: especie, fechas de desove y siembra, cantidad de huevos, profundidad y medidas del caparazón; código autogenerado (`NID-0001`), validación del protocolo de llenado del corral y anulación lógica en lugar de borrado.
-  **Control de temperatura** por profundidad y sector, con niveles de alerta automáticos:

  | Promedio (°C) | Nivel |
  |---|---|
  | ≥ 35 o ≤ 24 | `critica` |
  | ≥ 33 o ≤ 26 | `alta` |
  | ≥ 32 o ≤ 27 | `media` |

-  **Nacimientos (eclosiones)**: neonatos vivos y muertos dentro y fuera de la arena, liberación, responsable y condición de marea.
-  **Exhumaciones**: huevos no eclosionados, cascarones, embriones muertos y tipo de depredador.
-  **Centro de alertas**: panel en la barra superior y vista dedicada con estados `pendiente`, `en_proceso`, `resuelta` y `cancelada`.
-  **Tarea programada** (`node-cron`, todos los días a las 06:00) que marca los nidos próximos a eclosión y genera su alerta.
-  **Dashboards por rol** con gráficos (Recharts): ocupación de corrales, estado de nidos, resultados por especie, temperatura promedio y tendencia mensual.
-  **Reportes** de resumen, corrales, eclosión y estadísticos, exportables a **PDF** (jsPDF) y **Excel** (ExcelJS).
-  **Guía de uso integrada** y páginas de error dedicadas (403, 404, 500, mantenimiento).

---

##  Tecnologías utilizadas

| Categoría | Tecnología |
|---|---|
| **Lenguaje** | JavaScript (ES2022+), JSX |
| **Frontend** | React 19, Vite 8, React Router 7, React Compiler |
| **Estilos y UI** | Tailwind CSS 4, Lucide React, SweetAlert2 |
| **Gráficos y exportación** | Recharts, jsPDF + jspdf-autotable, ExcelJS, date-fns |
| **Cliente HTTP** | Axios (`withCredentials`) |
| **Backend** | Node.js, Express 5 |
| **ORM y base de datos** | Prisma 5, PostgreSQL |
| **Seguridad** | jsonwebtoken, bcrypt / bcryptjs, cookie-parser, CORS |
| **Servicios** | Nodemailer (Gmail SMTP), node-cron |
| **Herramientas de desarrollo** | npm workspaces, concurrently, nodemon, ESLint 9 |

---

##  Arquitectura y estructura del proyecto

Monorepo con **npm workspaces**: una SPA en React (`client`) consume una API REST en Express (`server`), que persiste los datos en PostgreSQL mediante Prisma.

```
React SPA (Vite :5173)  ──HTTP + cookie JWT──▶  API Express (:4000)  ──Prisma──▶  PostgreSQL
                                                     │
                                                     ├── node-cron (job diario de nidos)
                                                     └── Nodemailer (recuperación de contraseña)
```

```text
IncuBase/
├── package.json              # Workspaces y script `dev` para ambos proyectos
├── client/                   # Frontend (React + Vite)
│   └── src/
│       ├── components/       # UI por dominio (nidos, corrales, temperatura, reportes…) y common/
│       ├── context/          # AuthContext: sesión y rol del usuario
│       ├── feature/          # Configuración de tablas y formularios por módulo
│       ├── layouts/          # AuthLayout y MainLayout (Sidebar + Topbar)
│       ├── pages/            # Vistas: dashboard, registro/, gestion/, reportes, alertas, errors/
│       ├── routes/           # AppRouter, PrivateRoute (protección por rol), RoleDashboard
│       ├── services/         # Clientes de la API (Axios) por recurso
│       └── utils/            # Helpers de fechas, validaciones y exportación PDF/Excel
└── server/                   # Backend (Express + Prisma)
    ├── prisma/
    │   ├── schema.prisma     # Modelo de datos
    │   ├── migrations/       # Migraciones SQL
    │   └── seed.js           # Catálogos y usuario administrador inicial
    └── src/
        ├── app.js            # Configuración de Express, CORS y montaje de rutas
        ├── server.js         # Arranque del servidor y del job programado
        ├── config/           # Cliente Prisma
        ├── routes/           # Definición de endpoints /api/*
        ├── controllers/      # Capa HTTP: lee la petición y arma la respuesta
        ├── services/         # Lógica de negocio dividida en queries, create, update, delete, validations
        ├── middlewares/      # verificarToken (JWT) y verificarRol
        ├── jobs/             # nidosProximos.job.js (cron diario)
        ├── constants/        # Estados de nido y niveles de alerta
        └── utils/            # Envío de correo y generación de códigos
```

**Flujo de una petición:** `routes` → `middlewares` (autenticación y rol) → `controllers` → `services` → `Prisma` → PostgreSQL.

**Entidades principales:** `usuario`, `corral` → `sector_corral` → `nido` → (`eclosion`, `exhumacion`), `registro_temperatura` → `detalle_temperatura`, `alertas`, más los catálogos (`especie`, `rol`, `tipo_alerta`, `tipo_depredador`, `condicion_marea`, estados…).

---

##  Requisitos previos

- **Node.js** v18 o superior (se recomienda v20 LTS) y **npm** v9 o superior.
- **PostgreSQL** v14 o superior, en local o en un servidor accesible.
- Una **cuenta de Gmail** con [contraseña de aplicación](https://support.google.com/accounts/answer/185833) para enviar los correos de recuperación de contraseña.
- **Git**.

---

##  Instalación y configuración

### 1. Clonar el repositorio

```bash
git clone https://github.com/KarlaPocasangre/IncuBase.git
cd IncuBase
```

### 2. Instalar dependencias

Desde la raíz, npm workspaces instala las dependencias de `client` y `server` en un solo paso:

```bash
npm install
```

### 3. Configurar variables de entorno

Copia la plantilla del backend y complétala:

```bash
cp server/.env.example server/.env
```

```dotenv
# Base de datos PostgreSQL
DATABASE_URL=postgresql://postgres:TU_PASSWORD@localhost:5432/incubase

# Correo usado para recuperación de contraseña o notificaciones
EMAIL_USER=tu_correo@gmail.com
EMAIL_PASS=tu_contraseña_de_aplicacion

# Autenticación JWT
JWT_SECRET=tu_clave_secreta_segura
JWT_EXPIRES_IN=1d

# Usuario administrador inicial (lo crea el seed)
ADMIN_EMAIL=tu_correo@gmail.com
ADMIN_PASSWORD=tu_contraseña
ADMIN_NOMBRE=Administrador
ADMIN_APELLIDO=IncuBase

# Opcional: puerto de la API (por defecto 4000)
# PORT=4000
```

### 4. Preparar la base de datos

Crea la base de datos `incubase` en PostgreSQL y ejecuta las migraciones y el seed, que carga los catálogos (especies, roles, estados, tipos de alerta…) y el usuario administrador:

```bash
cd server
npx prisma migrate deploy
npx prisma db seed
cd ..
```

### 5. Ejecutar en desarrollo

Desde la raíz, levanta frontend y backend al mismo tiempo:

```bash
npm run dev
```

| Servicio | URL |
|---|---|
| Frontend (Vite) | http://localhost:5173 |
| API (Express) | http://localhost:4000 |

Inicia sesión con las credenciales `ADMIN_EMAIL` / `ADMIN_PASSWORD` que definiste en `.env`.

> También puedes ejecutar cada proyecto por separado con `npm run dev --workspace client` o `npm run dev --workspace server`.

---

##  Uso y ejemplos

### Flujo típico en la aplicación

1. **Administrador:** crea los corrales en *Gestión de corrales* y da de alta a los técnicos en *Usuarios*.
2. **Técnico:** registra cada nido en *Registro de nidos* eligiendo el corral y la posición en la cuadrícula.
3. Registra temperaturas periódicas en *Temperatura*; las lecturas fuera de rango generan alertas.
4. Cuando el nido eclosiona, registra el *Nacimiento* y, después, la *Exhumación*.
5. Consulta los *Reportes* y expórtalos a PDF o Excel.

### Endpoints de la API

Todas las rutas, salvo `/api/auth/*`, requieren la cookie `token` que se obtiene al iniciar sesión.

| Recurso | Endpoints principales |
|---|---|
| Autenticación | `POST /api/auth/login`, `/logout`, `/forgot-password`, `/verify-code`, `/reset-password` · `GET /api/auth/perfil` |
| Corrales | `GET/POST /api/corrales` · `GET/PUT /api/corrales/:id` · `GET /:id/sectores` · `PATCH /:id/cerrar` |
| Nidos | `GET/POST /api/nidos` · `GET /buscar?codigo=` · `GET /corral/:idCorral` · `PATCH /:id` · `PATCH /:id/anular` |
| Temperaturas | `GET/POST /api/temperaturas` · `GET /resumen` · `PUT /grupo` · `GET /corral/:idCorral/latest` |
| Eclosiones | `GET/POST /api/eclosiones` · `GET /resumen` · `GET/PATCH/DELETE /:id` |
| Exhumaciones | `GET/POST /api/exhumaciones` · `GET /resumen` · `GET/PATCH/DELETE /:id` |
| Alertas | `GET/POST /api/alertas` · `GET /resumen` · `PATCH /:id/estado` · `PATCH /:id/resolver` |
| Usuarios | `GET/POST /api/usuarios` · `PATCH /:id` · `PATCH /:id/desactivar` |
| Dashboard | `GET /api/dashboard/admin` · `GET /api/dashboard/tecnico` |
| Reportes | `GET /api/reportes/resumen`, `/corrales` (ambos roles) · `/eclosion`, `/estadistico` (solo Administrador) |
| Catálogos | `GET /api/catalogos/{roles, especies, estados-nido, tipos-corral, tipos-alerta, tipos-depredador, condiciones-marea, …}` |

### Ejemplo: iniciar sesión

```bash
curl -i -c cookies.txt -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "admin@incubase.com", "password": "tu_contraseña"}'
```

```json
{
  "success": true,
  "mensaje": "Login correcto",
  "usuario": {
    "id_usuario": "1",
    "email": "admin@incubase.com",
    "nombre": "Administrador",
    "apellido": "IncuBase",
    "rol": "Administrador"
  }
}
```

### Ejemplo: registrar un nido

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

El backend valida que el corral esté activo, que el sector esté libre y que se respete el protocolo de llenado; luego genera el código `NID-XXXX` y deja el nido en estado `En incubación`.

---

##  Despliegue

1. **Base de datos:** aprovisiona PostgreSQL (por ejemplo, en Neon, Supabase, Railway o RDS) y ejecuta `npx prisma migrate deploy` y `npx prisma db seed` contra esa instancia.
2. **Backend:** despliega `server/` en un servicio Node (Render, Railway, Fly.io o una VPS con PM2), define las variables de entorno y usa:

   ```bash
   npm start --workspace server
   ```

3. **Frontend:** genera el build estático y publica `client/dist` en Vercel, Netlify o detrás de Nginx:

   ```bash
   npm run build --workspace client
   ```

>  **Antes de pasar a producción**, ajusta los valores que hoy están fijos para desarrollo:
> - `client/src/services/http.js` → `API_URL` (actualmente `http://localhost:4000`).
> - `server/src/app.js` → `origin` de CORS (actualmente `http://localhost:5173`).
> - `server/src/controllers/auth.controller.js` → cookie con `secure: true` (y `sameSite: "none"` si frontend y API están en dominios distintos), lo que exige HTTPS.
>
> Lo recomendable es leer estos valores desde variables de entorno (`VITE_API_URL`, `CLIENT_URL`, `NODE_ENV`).

---

##  Contribución

Este repositorio se publica como **muestra de trabajo** y no acepta contribuciones externas ni *pull requests*.

Si tienes comentarios sobre el proyecto o te interesa colaborar, puedes contactar al equipo a través de [GitHub](https://github.com/KarlaPocasangre).

---
## Equipo

Integrantes del equipo:
- Karla Estefany Hernandez Pocasangre
- Karla Xiomaa Jiménez Hernandez 
- Erick Ulises Martinez Navas
- Mario Eliseo Rodríguez Vásquez 
- Josue Abraham Flores Sanchez
---

##  Licencia
Copyright © 2026 Equipo IncuBase. **Todos los derechos reservados.**

- El código se puede consultar con fines de evaluación, pero no se concede permiso para copiarlo, modificarlo, distribuirlo ni utilizarlo, total o parcialmente, sin autorización previa y por escrito. Consulta el archivo [LICENSE](LICENSE) para más detalles.
---

<p align="center">Hecho con amor para la conservación de las tortugas marinas </p>
