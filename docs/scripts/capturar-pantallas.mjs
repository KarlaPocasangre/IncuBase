/**
 * Genera las capturas de docs/screenshots a partir de la aplicación en ejecución.
 *
 * - Solo lectura: bloquea toda petición de escritura a la API, salvo el login.
 * - Anonimiza en el navegador los correos y teléfonos antes de cada captura, y
 *   se detiene si queda alguno visible.
 * - Viewport fijo, movimiento reducido, y espera a fuentes, imágenes y a que
 *   dos capturas consecutivas sean idénticas.
 *
 * Uso: ver docs/screenshots/README.md
 */
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const BASE_URL = process.env.BASE_URL ?? "http://localhost:5173";
const API_URL = process.env.API_URL ?? "http://localhost:4000";
const SALIDA = resolve(
  dirname(fileURLToPath(import.meta.url)),
  "../screenshots",
);
const FILTRO = process.argv[2]; // opcional: captura solo los nombres que lo contengan

const HOSTS_LOCALES = ["localhost", "127.0.0.1", "[::1]"];
for (const url of [BASE_URL, API_URL]) {
  if (!HOSTS_LOCALES.includes(new URL(url).hostname)) {
    throw new Error(`Solo se permite capturar un entorno local: ${url}`);
  }
}

const CREDENCIALES = {
  admin: [process.env.ADMIN_EMAIL, process.env.ADMIN_PASSWORD],
  tecnico: [
    process.env.TECNICO_PRUEBA_EMAIL,
    process.env.TECNICO_PRUEBA_PASSWORD,
  ],
};

const COMUN = {
  locale: "es-SV",
  timezoneId: "America/El_Salvador",
  colorScheme: "light",
  reducedMotion: "reduce",
};

const VIEWPORTS = {
  desktop: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 },
  mobile: {
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  },
};

const AMBOS = ["desktop", "mobile"];

const verDesdeArriba = (locator) =>
  locator.first().evaluate((el) => {
    el.style.scrollMarginTop = "48px";
    el.scrollIntoView({ block: "start" });
  });

const elegirCorral = (page, codigo) =>
  page
    .locator("select", { has: page.locator("option", { hasText: codigo }) })
    .first()
    .evaluate((select, texto) => {
      const opcion = [...select.options].find((o) => o.text.includes(texto));
      return opcion.value;
    }, codigo)
    .then((valor) =>
      page
        .locator("select", { has: page.locator("option", { hasText: codigo }) })
        .first()
        .selectOption(valor),
    );

const tituloCorral = (page) =>
  page.getByRole("heading", { name: "Vista del corral" });

const CAPTURAS = [
  { nombre: "01-login", ruta: "/login", en: AMBOS },
  {
    nombre: "02-login-error",
    ruta: "/login",
    preparar: async (page) => {
      await page.locator('input[type="email"]').fill("usuario@ejemplo.com");
      await page.locator('input[type="password"]').fill("ClaveIncorrecta1");
      await page.getByRole("button", { name: /ingresar/i }).click();
      await page.getByText(/credenciales|incorrect/i).first().waitFor();
    },
  },
  { nombre: "03-dashboard-admin", ruta: "/", rol: "admin", en: AMBOS },
  {
    nombre: "04-dashboard-admin-graficos",
    ruta: "/",
    rol: "admin",
    preparar: (page) =>
      verDesdeArriba(
        page.getByRole("heading", { name: "Resultados por especie" }),
      ),
  },
  { nombre: "05-dashboard-tecnico", ruta: "/", rol: "tecnico", en: AMBOS },
  {
    nombre: "06-corrales",
    ruta: "/corrales-nidos",
    rol: "tecnico",
    en: AMBOS,
    preparar: async (page) => {
      await elegirCorral(page, "COR-0001");
      await verDesdeArriba(tituloCorral(page));
    },
  },
  {
    nombre: "07-nido-detalle",
    ruta: "/corrales-nidos",
    rol: "tecnico",
    preparar: async (page) => {
      await elegirCorral(page, "COR-0001");
      await page.getByTitle("Ver detalles de la posición").first().click();
      await verDesdeArriba(
        page.getByRole("heading", { name: "Detalles del nido" }),
      );
    },
  },
  {
    nombre: "08-corral-mantenimiento",
    ruta: "/corrales-nidos",
    rol: "tecnico",
    preparar: async (page) => {
      await elegirCorral(page, "COR-0003");
      await page.getByText("Corral en mantenimiento").waitFor();
      await verDesdeArriba(tituloCorral(page));
    },
  },
  {
    nombre: "09-registro-nido",
    ruta: "/registro-nidos",
    rol: "tecnico",
    en: AMBOS,
    preparar: (page) => elegirCorral(page, "COR-0002"),
  },
  {
    nombre: "10-temperatura-registro",
    ruta: "/temperatura",
    rol: "tecnico",
  },
  {
    nombre: "11-temperatura-historial",
    ruta: "/temperatura",
    rol: "tecnico",
    preparar: async (page) => {
      const pestana = page.getByRole("button", { name: "Historial" });
      await pestana.click();
      await verDesdeArriba(pestana);
    },
  },
  { nombre: "12-alertas", ruta: "/alertas", rol: "tecnico", en: AMBOS },
  {
    nombre: "13-alertas-vacio",
    ruta: "/alertas",
    rol: "tecnico",
    preparar: async (page) => {
      await page
        .locator("select", { has: page.locator('option:text-is("Cancelada")') })
        .selectOption({ label: "Cancelada" });
      await page.getByText("No se encontraron alertas").waitFor();
    },
  },
  { nombre: "14-registro-nacimiento", ruta: "/nacimientos", rol: "tecnico" },
  { nombre: "15-registro-exhumacion", ruta: "/exhumacion", rol: "tecnico" },
  { nombre: "16-gestion-nidos", ruta: "/gestion-nidos", rol: "admin", en: AMBOS },
  { nombre: "17-usuarios", ruta: "/usuarios", rol: "admin" },
  {
    nombre: "18-reportes",
    ruta: "/reportes",
    rol: "admin",
    en: AMBOS,
    preparar: (page) =>
      verDesdeArriba(page.getByRole("heading", { name: "Centro de reportes" })),
  },
  { nombre: "19-guia", ruta: "/guia-incubase", rol: "tecnico" },
  // El técnico intenta abrir un módulo exclusivo del administrador.
  { nombre: "20-acceso-denegado", ruta: "/usuarios", rol: "tecnico" },
  { nombre: "21-no-encontrada", ruta: "/ruta-inexistente" },
  {
    nombre: "22-menu",
    ruta: "/",
    rol: "admin",
    en: ["mobile"],
    preparar: (page) => page.getByLabel("Abrir menú").click(),
  },
];

const anonimizar = (page) =>
  page.evaluate(() => {
    const EMAIL = /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g;
    const TELEFONO = /(?<![\w-])\d{4}[- ]?\d{4}(?![\w-])/g;
    // El alias del correo de soporte también aparece suelto en el pie de página.
    const alias = [...document.querySelectorAll('a[href^="mailto:"]')]
      .map((a) => a.getAttribute("href").slice(7).split("@")[0])
      .filter((a) => /^\w+$/.test(a));
    const ALIAS = new RegExp(`\\b(?:${alias.join("|") || "(?!)"})\\b`, "gi");
    const limpiar = (texto) =>
      texto
        .replace(EMAIL, "usuario@ejemplo.com")
        .replace(TELEFONO, "0000-0000")
        .replace(ALIAS, "Equipo IncuBase");

    const nodos = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (nodos.nextNode()) {
      const { nodeValue } = nodos.currentNode;
      const limpio = limpiar(nodeValue);
      if (limpio !== nodeValue) nodos.currentNode.nodeValue = limpio;
    }
    for (const campo of document.querySelectorAll("input, textarea")) {
      const limpio = limpiar(campo.value);
      if (limpio !== campo.value) campo.value = limpio;
    }

    const visible = [
      document.body.innerText,
      ...[...document.querySelectorAll("input, textarea")].map((c) => c.value),
    ].join("\n");
    return [
      ...(visible.match(EMAIL) ?? []).filter((v) => v !== "usuario@ejemplo.com"),
      ...(visible.match(TELEFONO) ?? []).filter((v) => v !== "0000-0000"),
      ...(visible.match(ALIAS) ?? []),
    ].length;
  });

async function esperarEstable(page) {
  await page.waitForLoadState("networkidle");
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all(
      [...document.images]
        .filter((img) => img.loading !== "lazy" || img.complete)
        .map((img) => img.decode().catch(() => {})),
    );
  });

  let anterior;
  for (let intento = 0; intento < 20; intento += 1) {
    if ((await anonimizar(page)) > 0) {
      throw new Error("Quedaron correos o teléfonos sin anonimizar");
    }
    const actual = await page.screenshot({ animations: "disabled" });
    if (anterior?.equals(actual)) return actual;
    anterior = actual;
    await page.waitForTimeout(400);
  }
  throw new Error("La vista no llegó a estabilizarse");
}

async function crearContexto(browser, formato, rol) {
  const context = await browser.newContext({ ...COMUN, ...VIEWPORTS[formato] });

  await context.route(`${API_URL}/**`, (route) => {
    const peticion = route.request();
    const esLectura = ["GET", "OPTIONS"].includes(peticion.method());
    const esLogin = new URL(peticion.url()).pathname === "/api/auth/login";
    if (esLectura || esLogin) return route.continue();
    console.error(`Escritura bloqueada: ${peticion.method()} ${peticion.url()}`);
    process.exitCode = 1;
    return route.abort();
  });

  if (rol) {
    const [email, password] = CREDENCIALES[rol];
    if (!email || !password) throw new Error(`Faltan credenciales de ${rol}`);
    const respuesta = await context.request.post(`${API_URL}/api/auth/login`, {
      data: { email, password },
    });
    if (!respuesta.ok()) {
      throw new Error(`Login de ${rol} rechazado: ${respuesta.status()}`);
    }
  }
  return context;
}

async function capturar(context, archivo, { ruta, preparar }) {
  const page = await context.newPage();
  page.on("pageerror", (error) => {
    console.error(`${archivo}: error en la página: ${error.message}`);
    process.exitCode = 1;
  });
  page.on("response", (respuesta) => {
    if (respuesta.status() >= 500) {
      console.error(`${archivo}: ${respuesta.status()} ${respuesta.url()}`);
      process.exitCode = 1;
    }
  });

  try {
    await page.goto(new URL(ruta, BASE_URL).href, { waitUntil: "networkidle" });
    await preparar?.(page);
    await writeFile(join(SALIDA, archivo), await esperarEstable(page));
    console.log(`✓ ${archivo}`);
  } catch (error) {
    console.error(`✗ ${archivo}: ${error.message.split("\n")[0]}`);
    process.exitCode = 1;
  } finally {
    await page.close();
  }
}

// Una sesión por combinación de formato y rol; cada una captura en serie.
const grupos = new Map();
for (const captura of CAPTURAS) {
  for (const formato of captura.en ?? ["desktop"]) {
    const archivo = `${captura.nombre}-${formato}.png`;
    if (FILTRO && !archivo.includes(FILTRO)) continue;
    const clave = `${formato}:${captura.rol ?? ""}`;
    grupos.set(clave, [...(grupos.get(clave) ?? []), { archivo, captura }]);
  }
}

await mkdir(SALIDA, { recursive: true });
const browser = await chromium.launch();
try {
  await Promise.all(
    [...grupos].map(async ([clave, tareas]) => {
      const [formato, rol] = clave.split(":");
      const context = await crearContexto(browser, formato, rol);
      for (const { archivo, captura } of tareas) {
        await capturar(context, archivo, captura);
      }
    }),
  );
} finally {
  await browser.close();
}
