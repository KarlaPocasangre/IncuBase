# Capturas de pantalla

Imágenes reales de la aplicación, generadas con [`docs/scripts/capturar-pantallas.mjs`](../scripts/capturar-pantallas.mjs) sobre un entorno local con datos ficticios. Los correos, el teléfono y el alias de contacto se sustituyen en el navegador antes de cada captura.

## Convenciones

- **Nombre:** `NN-vista-formato.png`, donde `NN` sigue el orden del flujo.
- **`desktop`:** 1440 × 900, escala 1. **`mobile`:** 390 × 844, escala 2.
- Idioma `es-SV`, zona horaria `America/El_Salvador` y movimiento reducido.
- La aplicación solo tiene tema claro e idioma español, por lo que no hay variantes.

## Índice

| Captura | Rol | Formatos | Sección en `README.es.md` |
|---|---|---|---|
| `01-login` | Público | desktop, mobile | Presentación · En un teléfono |
| `02-login-error` | Público | desktop | Presentación · Más |
| `03-dashboard-admin` | Administrador | desktop, mobile | Portada · En un teléfono |
| `04-dashboard-admin-graficos` | Administrador | desktop | Solo en este índice |
| `05-dashboard-tecnico` | Técnico | desktop, mobile | Presentación |
| `06-corrales` | Técnico | desktop, mobile | Presentación · En un teléfono |
| `07-nido-detalle` | Técnico | desktop | Presentación · Más |
| `08-corral-mantenimiento` | Técnico | desktop | Presentación · Más |
| `09-registro-nido` | Técnico | desktop, mobile | Presentación · Más |
| `10-temperatura-registro` | Técnico | desktop | Presentación · Más |
| `11-temperatura-historial` | Técnico | desktop | Presentación · Más |
| `12-alertas` | Técnico | desktop, mobile | Presentación |
| `13-alertas-vacio` | Técnico | desktop | Presentación · Más |
| `14-registro-nacimiento` | Técnico | desktop | Presentación · Más |
| `15-registro-exhumacion` | Técnico | desktop | Presentación · Más |
| `16-gestion-nidos` | Administrador | desktop, mobile | Presentación · Más |
| `17-usuarios` | Administrador | desktop | Presentación · Más |
| `18-reportes` | Administrador | desktop, mobile | Presentación |
| `19-guia` | Técnico | desktop | Solo en este índice |
| `20-acceso-denegado` | Técnico | desktop | Presentación · Más |
| `21-no-encontrada` | Público | desktop | Solo en este índice |
| `22-menu` | Administrador | mobile | En un teléfono |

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
