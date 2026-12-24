# Capturas de pantalla

Imágenes reales de la aplicación, generadas con [`docs/scripts/capturar-pantallas.mjs`](../scripts/capturar-pantallas.mjs) sobre un entorno local con datos ficticios. Los correos, el teléfono y el alias de contacto se sustituyen en el navegador antes de cada captura.

## Convenciones

- **Nombre:** `NN-vista-formato.png`, donde `NN` sigue el orden del flujo.
- **`desktop`:** 1440 × 900, escala 1. **`mobile`:** 390 × 844, escala 2.
- Idioma `es-SV`, zona horaria `America/El_Salvador` y movimiento reducido.
- La aplicación solo tiene tema claro e idioma español, por lo que no hay variantes.

## Índice

| Captura | Rol | Formatos | Sección del README |
|---|---|---|---|
| `01-login` | Público | desktop, mobile | Acceso y roles · Diseño adaptable |
| `02-login-error` | Público | desktop | Estados controlados |
| `03-dashboard-admin` | Administrador | desktop, mobile | Portada · Diseño adaptable |
| `04-dashboard-admin-graficos` | Administrador | desktop | Acceso y roles |
| `05-dashboard-tecnico` | Técnico | desktop, mobile | Acceso y roles |
| `06-corrales` | Técnico | desktop, mobile | Corrales y nidos · Diseño adaptable |
| `07-nido-detalle` | Técnico | desktop | Corrales y nidos |
| `08-corral-mantenimiento` | Técnico | desktop | Estados controlados |
| `09-registro-nido` | Técnico | desktop, mobile | Corrales y nidos |
| `10-temperatura-registro` | Técnico | desktop | Temperatura y alertas |
| `11-temperatura-historial` | Técnico | desktop | Temperatura y alertas |
| `12-alertas` | Técnico | desktop, mobile | Temperatura y alertas |
| `13-alertas-vacio` | Técnico | desktop | Estados controlados |
| `14-registro-nacimiento` | Técnico | desktop | Nacimientos y exhumaciones |
| `15-registro-exhumacion` | Técnico | desktop | Nacimientos y exhumaciones |
| `16-gestion-nidos` | Administrador | desktop, mobile | Gestión y reportes |
| `17-usuarios` | Administrador | desktop | Gestión y reportes |
| `18-reportes` | Administrador | desktop, mobile | Gestión y reportes |
| `19-guia` | Técnico | desktop | Solo en este índice |
| `20-acceso-denegado` | Técnico | desktop | Estados controlados |
| `21-no-encontrada` | Público | desktop | Solo en este índice |
| `22-menu` | Administrador | mobile | Diseño adaptable |

## Regenerar las capturas

Requisitos:

- La aplicación en marcha en local (`npm run dev`). El script rechaza cualquier host que no sea local.
- En `server/.env`, además de `ADMIN_EMAIL` y `ADMIN_PASSWORD`, las variables `TECNICO_PRUEBA_EMAIL` y `TECNICO_PRUEBA_PASSWORD` de un usuario técnico existente.
- Datos ficticios con, al menos, los corrales `COR-0001` y `COR-0002` activos y con nidos, `COR-0003` en mantenimiento y ninguna alerta cancelada.

Desde la raíz del repositorio:

```bash
npm install --no-save playwright@1
npx playwright install --only-shell chromium
node --env-file=server/.env docs/scripts/capturar-pantallas.mjs
```

Para repetir solo algunas, pasa parte del nombre:

```bash
node --env-file=server/.env docs/scripts/capturar-pantallas.mjs 06-corrales
```

`BASE_URL` y `API_URL` cambian las direcciones por defecto (`http://localhost:5173` y `http://localhost:4000`).

El script bloquea toda petición de escritura a la API excepto el inicio de sesión, y falla si queda un correo o teléfono visible. Revisa siempre las imágenes antes de publicarlas.
