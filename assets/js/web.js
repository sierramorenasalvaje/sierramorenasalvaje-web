/* Sierra Morena Salvaje – lógica común de la web */

// Dirección de Formspree (u otro servicio) para el formulario de contacto.
// Mientras esté vacía, el formulario se muestra desactivado.
const FORMULARIO_ENDPOINT = "https://formspree.io/f/xgayrpep";

// Redes sociales: añade la dirección cuando exista la cuenta y aparecerá en la web.
const REDES = [
  { nombre: "Facebook", url: "https://www.facebook.com/era.grande.sierra.morena.salvaje/", icono: '<path d="M14 8h3V4h-3c-2.8 0-4.5 1.8-4.5 4.6V11H7v4h2.5v9h4v-9h3l.5-4h-3.5V8.8c0-.5.3-.8.5-.8z" fill="currentColor"/>' },
  { nombre: "Instagram", url: "https://www.instagram.com/sierramorenasalvaje/", icono: '<rect x="3.5" y="3.5" width="17" height="17" rx="5" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="17.2" cy="6.8" r="1.1" fill="currentColor"/>' },
  { nombre: "YouTube", url: "https://www.youtube.com/@sierramorenasalvaje", icono: '<path d="M21.6 7.2a2.6 2.6 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4a2.6 2.6 0 0 0-1.8 1.8C2 8.8 2 12 2 12s0 3.2.4 4.8a2.6 2.6 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.6 2.6 0 0 0 1.8-1.8c.4-1.6.4-4.8.4-4.8s0-3.2-.4-4.8z" fill="currentColor"/><path d="M10 15V9l5.2 3z" fill="#2f4528"/>' }
];

const GRUPOS = {
  hongos: "Hongos",
  plantas: "Plantas",
  liquenes: "Líquenes y musgos",
  invertebrados: "Invertebrados",
  anfibios: "Anfibios",
  reptiles: "Reptiles",
  aves: "Aves",
  mamiferos: "Mamíferos"
};
const IDENTIFICACION = {
  confirmada: "Identificación confirmada",
  probable: "Identificación probable",
  genero: "Identificado hasta género"
};
const DETECCION = {
  foto: "Observación directa",
  rastro: "Por rastros",
  fototrampeo: "Fototrampeo",
  canto: "Por canto o sonido"
};
const ETIQUETAS = { proyecto: "Proyecto", curiosidades: "Curiosidades", fauna: "Fauna", flora: "Flora", hongos: "Hongos", aves: "Aves" };
const imgEntrada = (e, tam = 640) => e.imagen ? img("diario", e.imagen, tam) : `assets/img/marca/dehesa-${tam > 640 ? 2400 : 1200}.webp`;
const altEntrada = e => e.pie || "Dehesa de encinas de Era Grande";
const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];

const $ = (s, c = document) => c.querySelector(s);
const esc = (t = "") => String(t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const fechaLarga = iso => { const [a, m, d] = iso.split("-").map(Number); return `${d} de ${MESES[m - 1]} de ${a}`; };
const img = (carpeta, archivo, tam = 640) => esc(`assets/img/${carpeta}/${archivo}-${tam}.webp`);
// Solo deja pasar enlaces https, correo, teléfono o rutas internas (nunca javascript: ni data:).
const urlSegura = u => { const s = String(u || "").trim(); return /^(https:\/\/|mailto:|tel:)/i.test(s) || !/^[a-z][a-z0-9+.-]*:/i.test(s) ? s : "#"; };
const datos = async nombre => (await fetch(`data/${nombre}.json`, { cache: "no-cache" })).json();

/* Menú móvil y año */
document.addEventListener("DOMContentLoaded", () => {
  const boton = $(".boton-menu"), menu = $(".menu");
  if (boton) boton.addEventListener("click", () => {
    const abierto = menu.classList.toggle("abierto");
    boton.setAttribute("aria-expanded", abierto);
  });
  document.querySelectorAll(".menu a").forEach(a => a.addEventListener("click", () => menu.classList.remove("abierto")));
  const anyo = $("#anyo"); if (anyo) anyo.textContent = new Date().getFullYear();
  pintarRedes();
  iniciarFormulario();
  if ($("#ultimas-entradas")) ultimasEntradas();
  if ($("#muestra-especies")) muestraEspecies();
  else if ($("#total-especies")) datos("especies").then(e => { $("#total-especies").textContent = e.length; });
  if ($("#diario")) paginaDiario();
  if ($("#catalogo")) paginaCatalogo();
  if ($("#dudas")) paginaDudas();
  if ($("#lugares")) paginaLugares();
  if ($("#alojamientos")) paginaAlojamientos();
});

/* Redes sociales */
function pintarRedes() {
  const activas = REDES.filter(r => r.url);
  document.querySelectorAll(".redes").forEach(c => {
    if (!activas.length) { c.hidden = true; return; }
    c.innerHTML = c.classList.contains("con-nombre")
      ? activas.map(r => `<a class="boton boton-claro" href="${esc(urlSegura(r.url))}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true">${r.icono}</svg>${r.nombre}</a>`).join("")
      : activas.map(r => `<a href="${esc(urlSegura(r.url))}" target="_blank" rel="noopener" aria-label="${esc(r.nombre)}" title="${esc(r.nombre)}"><svg viewBox="0 0 24 24" aria-hidden="true">${r.icono}</svg></a>`).join("");
  });
}

/* Formulario */
function iniciarFormulario() {
  const f = $("#formulario-contacto"); if (!f) return;
  const aviso = $("#aviso-formulario"), boton = f.querySelector("button[type=submit]");
  if (!FORMULARIO_ENDPOINT) {
    boton.disabled = true;
    aviso.hidden = false;
    return;
  }
  // Si marca WhatsApp, el teléfono pasa a ser obligatorio.
  const tel = $("#telefono"), wa = $("#acepta-whatsapp");
  const revisarTel = () => {
    tel.required = wa.checked;
    tel.setCustomValidity(wa.checked && !tel.value.trim() ? "Para escribirte por WhatsApp necesitamos tu teléfono." : "");
  };
  if (tel && wa) { wa.addEventListener("change", revisarTel); tel.addEventListener("input", revisarTel); }
  f.addEventListener("submit", async e => {
    e.preventDefault();
    boton.disabled = true; boton.textContent = "Enviando…";
    try {
      const d = new FormData(f);
      // Une las casillas de interés en un solo campo y deja el aviso legible.
      const intereses = [...f.querySelectorAll('input[name="interes"]:checked')].map(i => i.parentElement.textContent.trim()); d.delete("interes");
      d.append("intereses", intereses.length ? intereses.join(", ") : "Ninguno marcado");
      d.set("telefono", (d.get("telefono") || "").trim() || "No indicado");
      d.set("whatsapp", wa && wa.checked ? "Sí, acepta que le escribamos por WhatsApp" : "No");
      d.set("consentimiento", "Sí, acepta la política de privacidad");
      d.append("_subject", `Mensaje de la web de ${d.get("nombre") || "un visitante"}`);
      const r = await fetch(FORMULARIO_ENDPOINT, { method: "POST", body: d, headers: { Accept: "application/json" } });
      if (!r.ok) throw new Error();
      f.innerHTML = '<p class="aviso-form">¡Gracias! Hemos recibido tu mensaje y te responderemos pronto.</p>';
    } catch {
      boton.disabled = false; boton.textContent = "Enviar";
      aviso.hidden = false; aviso.innerHTML = 'No se ha podido enviar. Inténtalo de nuevo en unos minutos o escríbenos a <a href="mailto:contacto@sierramorenasalvaje.es">contacto@sierramorenasalvaje.es</a>.';
    }
  });
}

/* Inicio: últimas entradas del diario */
async function ultimasEntradas() {
  const cont = $("#ultimas-entradas");
  const entradas = (await datos("diario")).sort((a, b) => b.fecha.localeCompare(a.fecha)).slice(0, 3);
  cont.innerHTML = entradas.map(e => `
    <article class="tarjeta">
      <a class="imagen" href="diario.html?entrada=${esc(e.id)}"><img src="${imgEntrada(e)}" alt="${esc(altEntrada(e))}" loading="lazy" width="640" height="480"></a>
      <div class="cuerpo">
        ${e.etiquetas.includes("curiosidades") ? '<span class="estado">¿Sabías que…?</span>' : ""}
        <span class="fecha">${fechaLarga(e.fecha)}</span>
        <h3><a href="diario.html?entrada=${esc(e.id)}" style="color:inherit;text-decoration:none">${esc(e.titulo)}</a></h3>
        <p>${esc(e.resumen)}</p>
      </div>
    </article>`).join("");
}

/* Inicio: muestra del catálogo */
async function muestraEspecies() {
  const cont = $("#muestra-especies");
  const especies = await datos("especies");
  const n = $("#total-especies"); if (n) n.textContent = especies.length;
  cont.innerHTML = especies.slice(0, 4).map(tarjetaEspecie).join("");
  cont.querySelectorAll(".especie").forEach(b => b.addEventListener("click", () => location.href = `fauna-y-flora.html#${b.dataset.id}`));
}

function tarjetaEspecie(e) {
  const titulo = e.nombre || e.cientifico;
  return `
    <button class="tarjeta especie" data-id="${esc(e.id)}" aria-label="Ver ficha de ${esc(titulo)}">
      <span class="imagen"><img src="${img("especies", e.fotos[0].archivo)}" alt="${esc(e.fotos[0].pie)}" loading="lazy" width="640" height="480"></span>
      <span class="cuerpo">
        <h3>${esc(titulo)}</h3>
        ${e.nombre ? `<p class="cientifico">${esc(e.cientifico)}</p>` : `<p class="cientifico">${esc(e.familia)}</p>`}
        <span class="etiquetas">
          <span class="etiqueta grupo">${esc(GRUPOS[e.grupo] || e.grupo)}</span>
          <span class="etiqueta">${DETECCION[e.deteccion] || ""}</span>
        </span>
      </span>
    </button>`;
}

/* Diario */
async function paginaDiario() {
  const cont = $("#diario");
  const entradas = (await datos("diario")).sort((a, b) => b.fecha.localeCompare(a.fecha));
  const id = new URLSearchParams(location.search).get("entrada");
  const e = id && entradas.find(x => x.id === id);
  if (e) {
    document.title = `${e.titulo} · Diario · Sierra Morena Salvaje`;
    $("#titulo-pagina").textContent = e.titulo;
    $("#subtitulo-pagina").textContent = fechaLarga(e.fecha);
    if ($("#filtros-diario")) $("#filtros-diario").hidden = true;
    cont.innerHTML = `
      <article class="articulo">
        ${e.imagen ? `<figure><img src="${imgEntrada(e, 1600)}" alt="${esc(e.pie)}"><figcaption>${esc(e.pie)}</figcaption></figure>` : ""}
        ${e.etiquetas.includes("curiosidades") ? '<p><span class="estado">¿Sabías que…?</span></p>' : ""}
        ${e.cuerpo.map(p => `<p>${esc(p)}</p>`).join("")}
        <p style="margin-top:2.5rem"><a class="boton boton-oscuro" href="diario.html">← Volver al diario</a></p>
      </article>`;
    return;
  }
  const filtros = $("#filtros-diario");
  let etiqueta = new URLSearchParams(location.search).get("categoria") || "todas";
  const categorias = ["proyecto", "curiosidades"].filter(c => entradas.some(x => x.etiquetas.includes(c)));
  filtros.innerHTML = [["todas", "Todas", entradas.length], ...categorias.map(c => [c, ETIQUETAS[c], entradas.filter(x => x.etiquetas.includes(c)).length])]
    .map(([c, t, n]) => `<button class="filtro" data-c="${c}" aria-pressed="${c === etiqueta}">${t}<span class="n">${n}</span></button>`).join("");
  filtros.addEventListener("click", ev => {
    const b = ev.target.closest(".filtro"); if (!b) return;
    etiqueta = b.dataset.c;
    filtros.querySelectorAll(".filtro").forEach(x => x.setAttribute("aria-pressed", x === b));
    pintar();
  });
  function pintar() {
    const lista = entradas.filter(x => etiqueta === "todas" || x.etiquetas.includes(etiqueta));
    cont.innerHTML = lista.map(e => `
    <article class="entrada-lista">
      <a class="imagen" href="diario.html?entrada=${esc(e.id)}"><img src="${imgEntrada(e)}" alt="${esc(altEntrada(e))}" loading="lazy" width="640" height="480"></a>
      <div>
        <span class="fecha">${fechaLarga(e.fecha)}</span>
        <h2><a href="diario.html?entrada=${esc(e.id)}">${esc(e.titulo)}</a></h2>
        <p>${esc(e.resumen)}</p>
        <div class="etiquetas" style="margin-bottom:.8rem">${e.etiquetas.map(t => `<span class="etiqueta${t === "curiosidades" ? " grupo" : ""}">${esc(ETIQUETAS[t] || t)}</span>`).join("")}</div>
        <a href="diario.html?entrada=${esc(e.id)}">Leer la entrada →</a>
      </div>
    </article>`).join("");
  }
  pintar();
}

/* Catálogo de fauna y flora */
async function paginaCatalogo() {
  const especies = (await datos("especies")).sort((a, b) => (a.nombre || a.cientifico).localeCompare(b.nombre || b.cientifico, "es"));
  const cont = $("#catalogo"), filtros = $("#filtros"), busca = $("#buscar"), contador = $("#contador");
  let grupo = "todos";

  const presentes = Object.keys(GRUPOS).filter(g => especies.some(e => e.grupo === g));
  filtros.innerHTML = [["todos", "Todas", especies.length], ...presentes.map(g => [g, GRUPOS[g], especies.filter(e => e.grupo === g).length])]
    .map(([g, t, n]) => `<button class="filtro" data-grupo="${g}" aria-pressed="${g === "todos"}">${t}<span class="n">${n}</span></button>`).join("");
  filtros.addEventListener("click", ev => {
    const b = ev.target.closest(".filtro"); if (!b) return;
    grupo = b.dataset.grupo;
    filtros.querySelectorAll(".filtro").forEach(x => x.setAttribute("aria-pressed", x === b));
    pintar();
  });
  busca.addEventListener("input", pintar);

  function pintar() {
    const q = busca.value.trim().toLowerCase();
    const lista = especies.filter(e => (grupo === "todos" || e.grupo === grupo) &&
      (!q || [e.nombre, e.cientifico, e.familia].join(" ").toLowerCase().includes(q)));
    contador.textContent = `${lista.length} ${lista.length === 1 ? "especie" : "especies"}`;
    cont.innerHTML = lista.length ? lista.map(tarjetaEspecie).join("") : '<p class="vacio">No hay especies que coincidan con la búsqueda.</p>';
    cont.querySelectorAll(".especie").forEach(b => b.addEventListener("click", () => abrirFicha(especies.find(e => e.id === b.dataset.id))));
  }
  pintar();

  const dialogo = $("#ficha");
  dialogo.addEventListener("click", ev => { if (ev.target === dialogo) dialogo.close(); });
  dialogo.addEventListener("close", () => history.replaceState(null, "", location.pathname));
  const inicial = especies.find(e => e.id === location.hash.slice(1));
  if (inicial) abrirFicha(inicial);
}

function abrirFicha(e) {
  const d = $("#ficha"), titulo = e.nombre || e.cientifico;
  const [a, m] = e.primera_observacion.split("-").map(Number);
  d.innerHTML = `
    <button class="cerrar" aria-label="Cerrar ficha">×</button>
    <div class="ficha-interior">
      <div class="ficha-fotos">
        <img id="ficha-foto" src="${img("especies", e.fotos[0].archivo, 1600)}" alt="${esc(e.fotos[0].pie)}">
        <span class="pie" id="ficha-pie">${esc(e.fotos[0].pie)}</span>
        ${e.fotos.length > 1 ? `<div class="ficha-miniaturas">${e.fotos.map((f, i) => `<button data-i="${i}" aria-current="${i === 0}" aria-label="${esc(f.pie)}"><img src="${img("especies", f.archivo)}" alt=""></button>`).join("")}</div>` : ""}
      </div>
      <div class="ficha-texto">
        <h2>${esc(titulo)}</h2>
        <p class="cientifico">${e.nombre ? esc(e.cientifico) : ""}</p>
        <span class="etiqueta grupo">${esc(GRUPOS[e.grupo] || "")}</span>
        <h3>Cómo es</h3><p>${esc(e.descripcion)}</p>
        <h3>En Era Grande</h3><p>${esc(e.en_la_finca)}</p>
        ${e.curiosidad ? `<div class="sabias"><strong>¿Sabías que…?</strong><p>${esc(e.curiosidad)}</p></div>` : ""}
        <dl>
          <dt>Familia</dt><dd>${esc(e.familia)}</dd>
          <dt>Detección</dt><dd>${DETECCION[e.deteccion] || ""}</dd>
          <dt>Identificación</dt><dd>${IDENTIFICACION[e.identificacion] || ""}</dd>
          <dt>Primer registro</dt><dd>${MESES[m - 1]} de ${a}</dd>
          <dt>Meses observada</dt><dd>${e.meses.map(x => MESES[x - 1]).join(", ")}</dd>
        </dl>
      </div>
    </div>`;
  d.querySelector(".cerrar").addEventListener("click", () => d.close());
  d.querySelectorAll(".ficha-miniaturas button").forEach(b => b.addEventListener("click", () => {
    const f = e.fotos[b.dataset.i];
    $("#ficha-foto").src = img("especies", f.archivo, 1600); $("#ficha-foto").alt = f.pie; $("#ficha-pie").textContent = f.pie;
    d.querySelectorAll(".ficha-miniaturas button").forEach(x => x.setAttribute("aria-current", x === b));
  }));
  history.replaceState(null, "", `#${e.id}`);
  d.showModal();
}

/* Fauna y flora: especies sin identificar */
async function paginaDudas() {
  const dudas = await datos("sin-identificar");
  const cont = $("#dudas");
  if (!dudas.length) { $("#sin-identificar").hidden = true; const a = $(".aviso-dudas"); if (a) a.hidden = true; return; }
  cont.innerHTML = dudas.map(e => `
    <button class="tarjeta especie duda" data-id="${esc(e.id)}" aria-label="Ver ${esc(e.apodo)} y proponer una identificación">
      <span class="imagen"><img src="${img("sin-identificar", e.fotos[0].archivo)}" alt="${esc(e.fotos[0].pie)}" loading="lazy"></span>
      <span class="cuerpo">
        <h3>${esc(e.apodo)}</h3>
        <p class="sospecha">${esc(e.sospecha)}</p>
        <span class="etiquetas">
          <span class="etiqueta grupo">${esc(GRUPOS[e.grupo] || e.grupo)}</span>
          <span class="etiqueta interrogante">¿Sabes qué es?</span>
        </span>
      </span>
    </button>`).join("");
  cont.querySelectorAll(".duda").forEach(b => b.addEventListener("click", () => abrirDuda(dudas.find(e => e.id === b.dataset.id))));
  const inicial = dudas.find(e => `duda-${e.id}` === location.hash.slice(1));
  if (inicial) abrirDuda(inicial);
}

function abrirDuda(e) {
  const d = $("#ficha");
  const [a, m] = e.fecha.split("-").map(Number);
  d.innerHTML = `
    <button class="cerrar" aria-label="Cerrar">×</button>
    <div class="ficha-interior">
      <div class="ficha-fotos">
        <img id="ficha-foto" src="${img("sin-identificar", e.fotos[0].archivo, 1600)}" alt="${esc(e.fotos[0].pie)}">
        <span class="pie" id="ficha-pie">${esc(e.fotos[0].pie)}</span>
        ${e.fotos.length > 1 ? `<div class="ficha-miniaturas">${e.fotos.map((f, i) => `<button data-i="${i}" aria-current="${i === 0}" aria-label="${esc(f.pie)}"><img src="${img("sin-identificar", f.archivo)}" alt=""></button>`).join("")}</div>` : ""}
      </div>
      <div class="ficha-texto">
        <span class="etiqueta interrogante">Sin identificar</span>
        <h2>${esc(e.apodo)}</h2>
        <span class="etiqueta grupo">${esc(GRUPOS[e.grupo] || e.grupo)}</span>
        <h3>Lo que sabemos</h3><p>${esc(e.lo_que_sabemos)}</p>
        <h3>Lo que sospechamos</h3><p>${esc(e.sospecha)}</p>
        ${e.nos_falta ? `<h3>Lo que nos falta</h3><p>${esc(e.nos_falta)}</p>` : ""}
        <p class="dato-fecha">Fotografiada en ${MESES[m - 1]} de ${a}.</p>
        <form class="form-identificar" novalidate>
          <h3>¿Sabes qué es?</h3>
          <div><label for="propuesta">Tu propuesta</label><textarea id="propuesta" name="propuesta" required placeholder="Nombre de la especie y, si puedes, en qué te fijas"></textarea></div>
          <div class="dos-campos">
            <div><label for="id-nombre">Nombre <span class="opcional">(opcional)</span></label><input type="text" id="id-nombre" name="nombre" autocomplete="name"></div>
            <div><label for="id-email">Correo <span class="opcional">(opcional, para responderte)</span></label><input type="email" id="id-email" name="email" autocomplete="email"></div>
          </div>
          <label class="consentimiento"><input type="checkbox" name="citar"> <span>Si se confirma, podéis poner mi nombre en la ficha</span></label>
          <p class="trampa" aria-hidden="true"><label>No rellenar este campo <input type="text" name="_gotcha" tabindex="-1" autocomplete="off"></label></p>
          <label class="consentimiento"><input type="checkbox" name="consentimiento" required> <span>Acepto que mis datos se usen solo para revisar mi propuesta y responderme, según la <a href="privacidad.html">política de privacidad</a>.</span></label>
          <p class="aviso-form" role="status" hidden></p>
          <div><button class="boton boton-primario" type="submit">Enviar propuesta</button></div>
        </form>
      </div>
    </div>`;
  d.querySelector(".cerrar").addEventListener("click", () => d.close());
  d.querySelectorAll(".ficha-miniaturas button").forEach(b => b.addEventListener("click", () => {
    const f = e.fotos[b.dataset.i];
    $("#ficha-foto").src = img("sin-identificar", f.archivo, 1600); $("#ficha-foto").alt = f.pie; $("#ficha-pie").textContent = f.pie;
    d.querySelectorAll(".ficha-miniaturas button").forEach(x => x.setAttribute("aria-current", x === b));
  }));
  const f = d.querySelector(".form-identificar"), aviso = f.querySelector(".aviso-form"), boton = f.querySelector("button[type=submit]");
  f.addEventListener("submit", async ev => {
    ev.preventDefault();
    const avisar = t => { aviso.hidden = false; aviso.innerHTML = t; };
    if (!f.propuesta.value.trim()) { avisar("Escribe tu propuesta antes de enviarla."); f.propuesta.focus(); return; }
    if (f.email.value && !f.email.checkValidity()) { avisar("Revisa el correo: no parece una dirección válida."); f.email.focus(); return; }
    if (!f.consentimiento.checked) { avisar("Para enviarla, marca la casilla de la política de privacidad."); return; }
    boton.disabled = true; boton.textContent = "Enviando…"; aviso.hidden = true;
    try {
      const datosForm = new FormData(f);
      datosForm.set("especie", `${e.apodo} (${e.id})`);
      datosForm.set("nombre", f.nombre.value.trim() || "No indicado");
      datosForm.set("email", f.email.value.trim() || "No indicado");
      datosForm.set("citar", f.citar.checked ? "Sí, se puede citar su nombre" : "No");
      datosForm.set("consentimiento", "Sí, acepta la política de privacidad");
      datosForm.append("_subject", `Propuesta de identificación: ${e.apodo}`);
      if (!f.email.value.trim()) datosForm.delete("email");
      const r = await fetch(FORMULARIO_ENDPOINT, { method: "POST", body: datosForm, headers: { Accept: "application/json" } });
      if (!r.ok) throw new Error();
      f.innerHTML = '<h3>¡Gracias!</h3><p class="aviso-form">Hemos recibido tu propuesta. La revisaremos y, si se confirma, la pasaremos al catálogo.</p>';
    } catch {
      boton.disabled = false; boton.textContent = "Enviar propuesta";
      avisar('No se ha podido enviar. Inténtalo de nuevo en unos minutos o escríbenos a <a href="mailto:contacto@sierramorenasalvaje.es">contacto@sierramorenasalvaje.es</a>.');
    }
  });
  history.replaceState(null, "", `#duda-${e.id}`);
  d.showModal();
}

/* Conoce Villaviciosa: alojamientos */
const TIPOS_ALOJAMIENTO = { hostal: "Hostal", hotel: "Hotel", "casa-rural": "Casa rural", camping: "Camping", albergue: "Albergue" };
const ICONO_CASA = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-5h4v5"/></svg>';

async function paginaAlojamientos() {
  const borrador = new URLSearchParams(location.search).has("borrador");
  const todos = (await datos("alojamientos")).sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
  const lista = todos.filter(a => a.verificado || borrador);
  const cont = $("#alojamientos"), filtros = $("#filtros-alojamiento");
  if (borrador) $("#aviso-borrador").hidden = false;
  if (!lista.length) {
    filtros.hidden = true;
    cont.outerHTML = '<p class="aviso-alojamientos">Estamos visitando uno a uno los alojamientos del pueblo para darte información fiable y actualizada. Muy pronto los encontrarás aquí.</p>';
    return;
  }
  let tipo = "todos";
  const presentes = Object.keys(TIPOS_ALOJAMIENTO).filter(t => lista.some(a => a.tipo === t));
  if (presentes.length > 1) {
    filtros.innerHTML = [["todos", "Todos", lista.length], ...presentes.map(t => [t, TIPOS_ALOJAMIENTO[t], lista.filter(a => a.tipo === t).length])]
      .map(([t, n, c]) => `<button class="filtro" data-tipo="${t}" aria-pressed="${t === "todos"}">${n}<span class="n">${c}</span></button>`).join("");
    filtros.addEventListener("click", ev => {
      const b = ev.target.closest(".filtro"); if (!b) return;
      tipo = b.dataset.tipo;
      filtros.querySelectorAll(".filtro").forEach(x => x.setAttribute("aria-pressed", x === b));
      pintar();
    });
  } else filtros.hidden = true;

  function pintar() {
    cont.innerHTML = lista.filter(a => tipo === "todos" || a.tipo === tipo).map(tarjetaAlojamiento).join("");
  }
  pintar();
}

function tarjetaAlojamiento(a) {
  const maps = a.maps || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(a.nombre + ", Villaviciosa de Córdoba")}`;
  const tel = a.telefono.replace(/\s+/g, "");
  const botones = [
    tel ? `<a class="boton boton-primario boton-peq" href="tel:+34${esc(tel)}">Llamar · ${esc(a.telefono)}</a>` : "",
    a.web ? `<a class="boton boton-oscuro boton-peq" href="${esc(urlSegura(a.web))}" target="_blank" rel="noopener">Web</a>` : "",
    `<a class="boton boton-oscuro boton-peq" href="${esc(urlSegura(maps))}" target="_blank" rel="noopener">Cómo llegar</a>`
  ].join("");
  return `
    <article class="tarjeta alojamiento">
      <div class="imagen">${a.foto ? `<img src="${img("alojamientos", a.foto)}" alt="${esc(a.nombre)}" loading="lazy" width="640" height="480">` : `<span class="sin-foto">${ICONO_CASA}<small>Foto próximamente</small></span>`}</div>
      <div class="cuerpo">
        ${a.verificado ? "" : '<span class="estado preparacion">Pendiente de verificar</span>'}
        <h3>${esc(a.nombre)}</h3>
        <div class="etiquetas" style="margin-bottom:.7rem"><span class="etiqueta grupo">${esc(TIPOS_ALOJAMIENTO[a.tipo] || a.tipo)}</span>${a.ubicacion ? `<span class="etiqueta">${esc(a.ubicacion)}</span>` : ""}${a.capacidad ? `<span class="etiqueta">${esc(a.capacidad)}</span>` : ""}</div>
        ${a.descripcion ? `<p>${esc(a.descripcion)}</p>` : ""}
        ${a.email ? `<p style="margin:0 0 .8rem"><a href="mailto:${esc(a.email)}">${esc(a.email)}</a></p>` : ""}
        <div class="acciones">${botones}</div>
        ${a.registro ? `<p class="registro">Registro de Turismo de Andalucía: ${esc(a.registro)}</p>` : ""}
        ${!a.verificado && a.pendiente && a.pendiente.length ? `<div class="sabias" style="margin-top:.8rem"><p style="margin:0 0 .4rem"><strong>Pendiente de verificar</strong></p><ul style="margin:0">${a.pendiente.map(t => `<li>${esc(t)}</li>`).join("")}</ul></div>` : ""}
      </div>
    </article>`;
}

/* Conoce Villaviciosa: qué ver (solo se publican los lugares con "publicado": true) */
const CATEGORIAS_LUGAR = { agua: "Fuentes y agua", historia: "Historia", memoria: "Memoria histórica", cielo: "Cielo y paisaje", naturaleza: "Naturaleza", parque: "Parques", ruta: "Ruta" };
const ACCESO_LUGAR = { libre: "Acceso libre", exterior: "Solo por fuera", privado: "Finca privada, sin acceso", pie: "Solo a pie", temporada: "De temporada" };
const ICONOS_LUGAR = {
  agua: '<path d="M12 3.5c3.4 4 5.5 7 5.5 10a5.5 5.5 0 0 1-11 0c0-3 2.1-6 5.5-10z"/><path d="M9.5 14a2.5 2.5 0 0 0 2.5 2.5"/>',
  historia: '<path d="M4 20V8h3v2h3V8h4v2h3V8h3v12z"/><path d="M10 20v-4a2 2 0 0 1 4 0v4"/>',
  memoria: '<path d="M12 21V9"/><path d="M12 9c-3 0-5-2-5-5 3 0 5 2 5 5zM12 13c3 0 5-2 5-5-3 0-5 2-5 5z"/>',
  ruta: '<path d="M6 20c6 0 12-2 12-5s-10-2-10-6 5-5 8-5"/><circle cx="6" cy="20" r="1"/>',
  cielo: '<path d="M3 19l6-9 4 6 2-3 6 6z"/><path d="M17 4v4M15 6h4"/>',
  naturaleza: '<path d="M4 11a8 8 0 0 1 16 0z"/><path d="M10 11v7a2 2 0 0 0 4 0v-7"/>',
  parque: '<path d="M12 21v-6"/><path d="M12 3c-3 0-5 2.5-5 5.5 0 2.8 2.2 5 5 5s5-2.2 5-5C17 5.5 15 3 12 3z"/><path d="M4 21h16"/>'
};
const iconoLugar = c => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONOS_LUGAR[c] || ""}</svg>`;

async function paginaLugares() {
  const borrador = new URLSearchParams(location.search).has("borrador");
  const visibles = (await datos("que-ver")).filter(l => l.publicado || borrador);
  if (borrador) $("#aviso-borrador").hidden = false;
  const d = $("#ficha");
  d.addEventListener("click", ev => { if (ev.target === d) d.close(); });
  d.addEventListener("close", () => history.replaceState(null, "", location.pathname + location.search));
  const alAbrir = ev => { const b = ev.target.closest(".especie"); if (b) abrirLugar(visibles.find(l => l.id === b.dataset.id)); };
  const inicial = visibles.find(l => l.id === location.hash.slice(1));
  if (inicial) abrirLugar(inicial);
  const rutas = visibles.filter(l => l.categoria === "ruta");
  if (rutas.length) {
    $("#rutas").hidden = false;
    $("#enlace-rutas").outerHTML = '<a class="filtro" href="#rutas">Rutas</a>';
    $("#lista-rutas").innerHTML = rutas.map(tarjetaLugar).join("");
    $("#lista-rutas").addEventListener("click", alAbrir);
  }
  const lista = visibles.filter(l => l.categoria !== "ruta");
  if (!lista.length) return;
  $("#que-ver").hidden = false;
  $("#enlace-que-ver").outerHTML = '<a class="filtro" href="#que-ver">Qué ver</a>';
  const cont = $("#lugares"), filtros = $("#filtros-que-ver");
  const presentes = Object.keys(CATEGORIAS_LUGAR).filter(c => lista.some(l => l.categoria === c));
  filtros.innerHTML = [["todos", "Todos", lista.length], ...presentes.map(c => [c, CATEGORIAS_LUGAR[c], lista.filter(l => l.categoria === c).length])]
    .map(([c, t, n]) => `<button class="filtro" data-c="${c}" aria-pressed="${c === "todos"}">${t}<span class="n">${n}</span></button>`).join("");
  const pintar = cat => {
    cont.innerHTML = lista.filter(l => cat === "todos" || l.categoria === cat).map(tarjetaLugar).join("");
  };
  filtros.addEventListener("click", ev => {
    const b = ev.target.closest(".filtro"); if (!b) return;
    filtros.querySelectorAll(".filtro").forEach(x => x.setAttribute("aria-pressed", x === b));
    pintar(b.dataset.c);
  });
  cont.addEventListener("click", alAbrir);
  pintar("todos");
}

function tarjetaLugar(l) {
  return `
    <button class="tarjeta especie lugar" data-id="${esc(l.id)}" aria-label="Ver ficha de ${esc(l.nombre)}">
      <span class="imagen">${l.fotos.length ? `<img src="${img("lugares", l.fotos[0].archivo)}" alt="${esc(l.fotos[0].pie)}" loading="lazy" width="640" height="480">` : `<span class="sin-foto">${iconoLugar(l.categoria)}<small>Foto próximamente</small></span>`}</span>
      <span class="cuerpo">
        <h3>${esc(l.nombre)}</h3>
        <p>${esc(l.resumen)}</p>
        <span class="etiquetas">
          <span class="etiqueta grupo">${esc(CATEGORIAS_LUGAR[l.categoria] || "")}</span>
          <span class="etiqueta acceso-${esc(l.acceso)}">${esc(ACCESO_LUGAR[l.acceso] || "")}</span>
        </span>
      </span>
    </button>`;
}

function abrirLugar(l) {
  const d = $("#ficha"), f0 = l.fotos[0];
  d.innerHTML = `
    <button class="cerrar" aria-label="Cerrar ficha">×</button>
    <div class="ficha-interior${f0 ? "" : " sin-fotos"}">
      ${f0 ? `<div class="ficha-fotos">
        <img id="ficha-foto" src="${img("lugares", f0.archivo, 1600)}" alt="${esc(f0.pie)}">
        <span class="pie" id="ficha-pie">${esc(f0.pie)}</span>
        ${l.fotos.length > 1 ? `<div class="ficha-miniaturas">${l.fotos.map((f, i) => `<button data-i="${i}" aria-current="${i === 0}" aria-label="${esc(f.pie)}"><img src="${img("lugares", f.archivo)}" alt=""></button>`).join("")}</div>` : ""}
      </div>` : ""}
      <div class="ficha-texto">
        <h2>${esc(l.nombre)}</h2>
        ${l.lugar ? `<p class="cientifico">${esc(l.lugar)}</p>` : ""}
        <span class="etiquetas"><span class="etiqueta grupo">${esc(CATEGORIAS_LUGAR[l.categoria] || "")}</span> <span class="etiqueta acceso-${esc(l.acceso)}">${esc(ACCESO_LUGAR[l.acceso] || "")}</span></span>
        ${l.nota ? `<div class="sabias"><p style="margin:0">${esc(l.nota)}</p></div>` : ""}
        ${l.datos ? `<dl>${l.datos.map(([t, v]) => `<dt>${esc(t)}</dt><dd>${esc(v)}</dd>`).join("")}</dl>` : ""}
        ${l.secciones.map(s => `<h3>${esc(s.titulo)}</h3>${s.texto.map(t => `<p>${esc(t)}</p>`).join("")}`).join("")}
        <div class="acciones" style="margin-top:1.2rem">${l.maps ? `<a class="boton boton-oscuro boton-peq" href="${esc(urlSegura(l.maps))}" target="_blank" rel="noopener">${l.acceso === "privado" ? "Ver en Google Maps" : "Cómo llegar"}</a>` : ""}${(l.enlaces || []).map(e => `<a class="boton boton-oscuro boton-peq" href="${esc(urlSegura(e.url))}"${/^https?:/.test(e.url) ? ' target="_blank" rel="noopener"' : ""}${e.descarga ? " download" : ""}>${esc(e.texto)}</a>`).join("")}</div>
        ${l.fuentes ? `<p class="registro">Fuentes: ${esc(l.fuentes)}</p>` : ""}
        ${!l.publicado && l.pendiente ? `<div class="sabias"><p style="margin:0 0 .4rem"><strong>Pendiente de la visita</strong></p><ul style="margin:0">${l.pendiente.map(t => `<li>${esc(t)}</li>`).join("")}</ul></div>` : ""}
      </div>
    </div>`;
  d.querySelector(".cerrar").addEventListener("click", () => d.close());
  d.querySelectorAll(".ficha-miniaturas button").forEach(b => b.addEventListener("click", () => {
    const f = l.fotos[b.dataset.i];
    $("#ficha-foto").src = img("lugares", f.archivo, 1600); $("#ficha-foto").alt = f.pie; $("#ficha-pie").textContent = f.pie;
    d.querySelectorAll(".ficha-miniaturas button").forEach(x => x.setAttribute("aria-current", x === b));
  }));
  history.replaceState(null, "", `${location.search}#${l.id}`);
  d.showModal();
}
