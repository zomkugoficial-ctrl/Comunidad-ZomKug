const CLAVE_SERVIDOR = "276846";
const SB_URL = "https://rhfyzvmiprsspgaeoujq.supabase.co";
const SB_KEY = "sb_publishable_GBEdGbn3LCnLrq5-NkWJWw_yZv8_Rb8";
const STORAGE_CORREOS = "zomkug_correos_pendientes_v2";

const SB_HEADERS = {
  apikey: SB_KEY,
  Authorization: `Bearer ${SB_KEY}`,
  "Content-Type": "application/json",
  Prefer: "resolution=merge-duplicates"
};

async function cargarDatosLocales() {
  try {
    const [resC, resE] = await Promise.all([
      fetch(`${SB_URL}/rest/v1/cuentas?select=*`, { headers: SB_HEADERS }),
      fetch(`${SB_URL}/rest/v1/eventos?select=*`, { headers: SB_HEADERS })
    ]);
    cuentas = resC.ok ? await resC.json() : [];
    eventos = resE.ok ? await resE.json() : [];
  } catch {
    cuentas = [];
    eventos = [];
  }
}

async function guardarCuentas() {
  if (!cuentas.length) return;
  await fetch(`${SB_URL}/rest/v1/cuentas?on_conflict=codigo`, {
    method: "POST",
    headers: SB_HEADERS,
    body: JSON.stringify(cuentas)
  });
}

async function eliminarCuentaRemota(codigo) {
  await fetch(`${SB_URL}/rest/v1/cuentas?codigo=eq.${encodeURIComponent(codigo)}`, {
    method: "DELETE",
    headers: {
      apikey: SB_KEY,
      Authorization: `Bearer ${SB_KEY}`
    }
  });
}

async function guardarEventos() {
  if (!eventos.length) return;
  await fetch(`${SB_URL}/rest/v1/eventos?on_conflict=id`, {
    method: "POST",
    headers: SB_HEADERS,
    body: JSON.stringify(eventos)
  });
}

async function eliminarEventoRemoto(id) {
  await fetch(`${SB_URL}/rest/v1/eventos?id=eq.${encodeURIComponent(id)}`, {
    method: "DELETE",
    headers: {
      apikey: SB_KEY,
      Authorization: `Bearer ${SB_KEY}`
    }
  });
}

const vistaBloqueo = document.getElementById("vista-bloqueo");
const vistaPanel = document.getElementById("vista-panel");
const formClave = document.getElementById("form-clave");
const inputClave = document.getElementById("input-clave");
const errorClave = document.getElementById("error-clave");
const btnCerrar = document.getElementById("btn-cerrar");

const navBtns = Array.from(document.querySelectorAll(".nav-btn"));
const seccionCuentas = document.getElementById("seccion-cuentas");
const seccionEventos = document.getElementById("seccion-eventos");

/* Cuentas DOM */
const buscarCuentaInput = document.getElementById("buscar-cuenta");
const montoInput = document.getElementById("monto");
const btnEnviar = document.getElementById("btn-enviar");
const btnRestar = document.getElementById("btn-restar");
const btnAbrirCrear = document.getElementById("btn-abrir-crear");
const btnEditarCuenta = document.getElementById("btn-editar-cuenta");
const btnSuspender = document.getElementById("btn-suspender");
const btnEliminar = document.getElementById("btn-eliminar");
const gridCuentas = document.getElementById("grid-cuentas");
const infoSeleccion = document.getElementById("info-seleccion");

const modalCrear = document.getElementById("modal-crear");
const tituloCrear = document.getElementById("titulo-crear");
const formCrearCuenta = document.getElementById("form-crear-cuenta");
const labelPassword = document.getElementById("label-password");
const crearUsuario = document.getElementById("crear-usuario");
const crearPassword = document.getElementById("crear-password");
const crearCodigo = document.getElementById("crear-codigo");
const crearGmail = document.getElementById("crear-gmail");
const crearAvatarArchivo = document.getElementById("crear-avatar-archivo");
const crearAvatarUrl = document.getElementById("crear-avatar-url");
const cancelarCrear = document.getElementById("cancelar-crear");

const modalSancion = document.getElementById("modal-sancion");
const tituloSancion = document.getElementById("titulo-sancion");
const confirmarSancion = document.getElementById("confirmar-sancion");
const formSancion = document.getElementById("form-sancion");
const sancionGmail = document.getElementById("sancion-gmail");
const sancionMotivo = document.getElementById("sancion-motivo");
const cancelarSancion = document.getElementById("cancelar-sancion");

/* Eventos DOM */
const buscarEventoInput = document.getElementById("buscar-evento");
const btnAbrirEvento = document.getElementById("btn-abrir-evento");
const gridEventos = document.getElementById("grid-eventos");
const infoEventos = document.getElementById("info-eventos");

const modalEvento = document.getElementById("modal-evento");
const tituloEvento = document.getElementById("titulo-evento");
const formEvento = document.getElementById("form-evento");
const eventoNombre = document.getElementById("evento-nombre");
const eventoFecha = document.getElementById("evento-fecha");
const eventoPortadaArchivo = document.getElementById("evento-portada-archivo");
const eventoPortadaUrl = document.getElementById("evento-portada-url");
const eventoRecompensas = document.getElementById("evento-recompensas");
const cancelarEvento = document.getElementById("cancelar-evento");

let cuentas = [];
let eventos = [];
let codigoSeleccionado = null;
let codigoEditando = null;
let accionSancionPendiente = null; // "suspender" | "eliminar"
let eventoEditandoId = null;

function escapeHtml(texto) {
  return String(texto ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function leerArchivoComoDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function cambiarSeccion(seccion) {
  const esCuentas = seccion === "cuentas";
  seccionCuentas.classList.toggle("oculto", !esCuentas);
  seccionEventos.classList.toggle("oculto", esCuentas);
  navBtns.forEach((btn) => btn.classList.toggle("activa", btn.dataset.seccion === seccion));
}

/* ---------- CUENTAS ---------- */
function obtenerCuentaSeleccionada() {
  if (!codigoSeleccionado) return null;
  return cuentas.find((c) => String(c.codigo) === String(codigoSeleccionado)) || null;
}

function renderTarjetasCuentas() {
  const filtro = buscarCuentaInput.value.trim().toLowerCase();
  const filtradas = cuentas.filter(
    (c) =>
      String(c.usuario).toLowerCase().includes(filtro) ||
      String(c.codigo).toLowerCase().includes(filtro)
  );

  if (filtradas.length === 0) {
    gridCuentas.innerHTML = `<p class="info-seleccion">No hay cuentas. Usa "Crear cuenta" arriba.</p>`;
    return;
  }

  const fragment = document.createDocumentFragment();
  filtradas.forEach((cuenta) => {
    const card = document.createElement("article");
    const esActiva = String(cuenta.codigo) === String(codigoSeleccionado);
    const esSuspendida = cuenta.estado === "suspendida";
    card.className = `tarjeta-evento ${esActiva ? "activa" : ""} ${esSuspendida ? "suspendida" : ""}`;
    card.dataset.codigo = String(cuenta.codigo);

    const portadaHtml = cuenta.avatar
      ? `<img class="evento-portada" src="${escapeHtml(cuenta.avatar)}" alt="Foto de perfil de ${escapeHtml(cuenta.usuario)}" />`
      : `<div class="evento-portada-vacia">Sin foto de perfil</div>`;

    card.innerHTML = `
      ${portadaHtml}
      <div class="evento-cuerpo">
        <div class="evento-cabecera">
          <div>
            <h3 class="evento-titulo">${escapeHtml(cuenta.usuario)}</h3>
            <p class="evento-fecha">Código: ${escapeHtml(cuenta.codigo)}${esSuspendida ? " · Suspendida" : ""}</p>
          </div>
          <span class="cuenta-saldo">${Number(cuenta.saldo) || 0}</span>
        </div>
        <div class="evento-recompensas">
          <span class="chip-recompensa">${esSuspendida ? "Suspendida" : "Activa"}</span>
          ${cuenta.gmail ? `<span class="chip-recompensa">${escapeHtml(cuenta.gmail)}</span>` : ""}
        </div>
      </div>
    `;
    fragment.appendChild(card);
  });

  gridCuentas.innerHTML = "";
  gridCuentas.appendChild(fragment);
}

gridCuentas.addEventListener("click", (e) => {
  const card = e.target.closest(".tarjeta-evento");
  if (!card) return;
  codigoSeleccionado = card.dataset.codigo;
  const cuenta = obtenerCuentaSeleccionada();
  if (!cuenta) return;
  const extra = cuenta.estado === "suspendida" ? " · Suspendida" : "";
  infoSeleccion.textContent = `Seleccionado: ${cuenta.usuario} (${cuenta.codigo}) · Saldo: ${cuenta.saldo}${extra}`;
  renderTarjetasCuentas();
});

async function ajustarSaldo(signo) {
  const cuenta = obtenerCuentaSeleccionada();
  if (!cuenta) {
    infoSeleccion.textContent = "Primero haz clic en una tarjeta de jugador.";
    return;
  }
  const monto = Number(montoInput.value);
  if (!Number.isFinite(monto) || monto <= 0) {
    infoSeleccion.textContent = "Ingresa un monto mayor a 0.";
    return;
  }

  cuenta.saldo = Math.max(0, (Number(cuenta.saldo) || 0) + signo * monto);
  await guardarCuentas();
  renderTarjetasCuentas();
  infoSeleccion.textContent = `Actualizado ${cuenta.usuario} (${cuenta.codigo}) -> Saldo: ${cuenta.saldo}`;
}

function abrirModalCuenta(cuenta = null) {
  formCrearCuenta.reset();
  if (cuenta) {
    codigoEditando = String(cuenta.codigo);
    tituloCrear.textContent = "Editar cuenta";
    labelPassword.classList.add("oculto");
    crearPassword.required = false;
    crearUsuario.value = cuenta.usuario || "";
    crearCodigo.value = cuenta.codigo || "";
    crearGmail.value = cuenta.gmail || "";
    crearAvatarUrl.value = cuenta.avatar && !String(cuenta.avatar).startsWith("data:") ? cuenta.avatar : "";
  } else {
    codigoEditando = null;
    tituloCrear.textContent = "Crear cuenta";
    labelPassword.classList.remove("oculto");
    crearPassword.required = true;
  }
  modalCrear.classList.remove("oculto");
  crearUsuario.focus();
}

function abrirModalSancion(tipo) {
  const cuenta = obtenerCuentaSeleccionada();
  if (!cuenta) {
    infoSeleccion.textContent = "Primero selecciona una tarjeta de jugador.";
    return;
  }
  accionSancionPendiente = tipo;
  tituloSancion.textContent =
    tipo === "eliminar"
      ? `Eliminar cuenta (${cuenta.usuario})`
      : `Suspender temporalmente (${cuenta.usuario})`;
  confirmarSancion.textContent = tipo === "eliminar" ? "Eliminar" : "Suspender";
  sancionGmail.value = cuenta.gmail || "";
  sancionMotivo.value = "";
  modalSancion.classList.remove("oculto");
  sancionGmail.focus();
}

/* ---------- EVENTOS ---------- */
function parsearRecompensas(texto) {
  return String(texto || "")
    .split(/\r?\n|,/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function renderTarjetasEventos() {
  const filtro = buscarEventoInput.value.trim().toLowerCase();
  const filtrados = eventos.filter((ev) => {
    const textoRecompensas = (ev.recompensas || []).join(" ").toLowerCase();
    return (
      String(ev.nombre).toLowerCase().includes(filtro) ||
      String(ev.fecha).toLowerCase().includes(filtro) ||
      textoRecompensas.includes(filtro)
    );
  });

  if (filtrados.length === 0) {
    gridEventos.innerHTML = `<p class="info-seleccion">No hay eventos. Usa "Crear evento" arriba.</p>`;
    return;
  }

  const fragment = document.createDocumentFragment();
  filtrados.forEach((ev) => {
    const card = document.createElement("article");
    card.className = "tarjeta-evento";
    card.dataset.id = ev.id;

    const portadaHtml = ev.portada
      ? `<img class="evento-portada" src="${escapeHtml(ev.portada)}" alt="${escapeHtml(ev.nombre)}" />`
      : `<div class="evento-portada-vacia">Sin portada</div>`;

    const chips = (ev.recompensas || [])
      .map((r) => `<span class="chip-recompensa">${escapeHtml(r)}</span>`)
      .join("");

    card.innerHTML = `
      ${portadaHtml}
      <div class="evento-cuerpo">
        <h3 class="evento-titulo">${escapeHtml(ev.nombre)}</h3>
        <p class="evento-fecha">Fecha: ${escapeHtml(ev.fecha)}</p>
        <div class="evento-recompensas">${chips || `<span class="evento-fecha">Sin recompensas</span>`}</div>
        <div class="evento-acciones">
          <button type="button" class="btn-oscuro btn-editar-evento">Editar</button>
          <button type="button" class="btn-peligro btn-borrar-evento">Eliminar</button>
        </div>
      </div>
    `;
    fragment.appendChild(card);
  });

  gridEventos.innerHTML = "";
  gridEventos.appendChild(fragment);
}

function abrirModalEvento(evento = null) {
  eventoEditandoId = evento ? evento.id : null;
  tituloEvento.textContent = evento ? "Editar evento" : "Crear evento";
  formEvento.reset();
  eventoNombre.value = evento ? evento.nombre : "";
  eventoFecha.value = evento ? evento.fecha : "";
  eventoPortadaUrl.value = evento && !String(evento.portada || "").startsWith("data:") ? evento.portada : "";
  eventoRecompensas.value = evento ? (evento.recompensas || []).join("\n") : "";
  modalEvento.classList.remove("oculto");
  eventoNombre.focus();
}

gridEventos.addEventListener("click", async (e) => {
  const card = e.target.closest(".tarjeta-evento");
  if (!card) return;
  const id = card.dataset.id;
  const evento = eventos.find((ev) => ev.id === id);
  if (!evento) return;

  if (e.target.closest(".btn-editar-evento")) {
    abrirModalEvento(evento);
  } else if (e.target.closest(".btn-borrar-evento")) {
    eventos = eventos.filter((ev) => ev.id !== id);
    await eliminarEventoRemoto(id);
    renderTarjetasEventos();
    infoEventos.textContent = `Evento eliminado: ${evento.nombre}.`;
  }
});

formEvento.addEventListener("submit", async (e) => {
  e.preventDefault();
  const nombre = eventoNombre.value.trim();
  const fecha = eventoFecha.value;
  const recompensas = parsearRecompensas(eventoRecompensas.value);
  if (!nombre || !fecha) return;

  const existente = eventoEditandoId ? eventos.find((ev) => ev.id === eventoEditandoId) : null;
  let portada = existente ? existente.portada : "";

  const archivo = eventoPortadaArchivo.files?.[0];
  if (archivo) {
    portada = await leerArchivoComoDataUrl(archivo);
  } else if (eventoPortadaUrl.value.trim()) {
    portada = eventoPortadaUrl.value.trim();
  }

  if (existente) {
    existente.nombre = nombre;
    existente.fecha = fecha;
    existente.portada = portada;
    existente.recompensas = recompensas;
    infoEventos.textContent = `Evento actualizado: ${nombre}.`;
  } else {
    eventos.push({
      id: `ev_${Date.now()}`,
      nombre,
      fecha,
      portada,
      recompensas
    });
    infoEventos.textContent = `Evento creado: ${nombre}.`;
  }

  await guardarEventos();
  renderTarjetasEventos();
  cerrarModales();
});

/* ---------- MODALES Y SESIÓN ---------- */
function cerrarModales() {
  modalCrear.classList.add("oculto");
  modalSancion.classList.add("oculto");
  modalEvento.classList.add("oculto");
  accionSancionPendiente = null;
  eventoEditandoId = null;
  codigoEditando = null;
}

navBtns.forEach((btn) => {
  btn.addEventListener("click", () => cambiarSeccion(btn.dataset.seccion));
});

formClave.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (inputClave.value.trim() === CLAVE_SERVIDOR) {
    errorClave.textContent = "";
    inputClave.value = "";
    await cargarDatosLocales();
    codigoSeleccionado = null;
    cambiarSeccion("cuentas");
    vistaBloqueo.classList.add("oculto");
    vistaPanel.classList.remove("oculto");
    renderTarjetasCuentas();
    renderTarjetasEventos();
  } else {
    errorClave.textContent = "Clave incorrecta.";
  }
});

btnCerrar.addEventListener("click", () => {
  cerrarModales();
  codigoSeleccionado = null;
  vistaPanel.classList.add("oculto");
  vistaBloqueo.classList.remove("oculto");
});

buscarCuentaInput.addEventListener("input", renderTarjetasCuentas);
buscarEventoInput.addEventListener("input", renderTarjetasEventos);
btnEnviar.addEventListener("click", () => ajustarSaldo(1));
btnRestar.addEventListener("click", () => ajustarSaldo(-1));

btnAbrirCrear.addEventListener("click", () => abrirModalCuenta(null));
btnEditarCuenta.addEventListener("click", () => {
  const cuenta = obtenerCuentaSeleccionada();
  if (!cuenta) {
    infoSeleccion.textContent = "Primero selecciona una tarjeta de jugador para editar.";
    return;
  }
  abrirModalCuenta(cuenta);
});
cancelarCrear.addEventListener("click", cerrarModales);

formCrearCuenta.addEventListener("submit", async (e) => {
  e.preventDefault();
  const usuario = crearUsuario.value.trim();
  const password = crearPassword.value;
  const codigo = crearCodigo.value.trim();
  const gmail = crearGmail.value.trim();
  if (!usuario || !codigo) return;

  const existente = codigoEditando
    ? cuentas.find((c) => String(c.codigo) === String(codigoEditando))
    : null;

  if (!existente && cuentas.some((c) => String(c.codigo) === codigo)) {
    infoSeleccion.textContent = `El código ${codigo} ya existe.`;
    cerrarModales();
    return;
  }
  if (existente && String(existente.codigo) !== codigo && cuentas.some((c) => String(c.codigo) === codigo)) {
    infoSeleccion.textContent = `El código ${codigo} ya existe.`;
    cerrarModales();
    return;
  }

  let avatar = existente ? existente.avatar || "" : "";
  const archivoAvatar = crearAvatarArchivo.files?.[0];
  if (archivoAvatar) {
    avatar = await leerArchivoComoDataUrl(archivoAvatar);
  } else if (crearAvatarUrl.value.trim()) {
    avatar = crearAvatarUrl.value.trim();
  }

  if (existente) {
    existente.usuario = usuario;
    existente.codigo = codigo;
    existente.gmail = gmail;
    existente.avatar = avatar;
    codigoSeleccionado = codigo;
    infoSeleccion.textContent = `Cuenta actualizada: ${usuario} (${codigo}).`;
  } else {
    cuentas.push({ usuario, password, codigo, gmail, avatar, saldo: 0, estado: "activa" });
    codigoSeleccionado = codigo;
    infoSeleccion.textContent = `Cuenta creada: ${usuario} (código ${codigo}, saldo 0).`;
  }

  await guardarCuentas();
  renderTarjetasCuentas();
  cerrarModales();
});

btnSuspender.addEventListener("click", () => abrirModalSancion("suspender"));
btnEliminar.addEventListener("click", () => abrirModalSancion("eliminar"));
cancelarSancion.addEventListener("click", cerrarModales);

formSancion.addEventListener("submit", async (e) => {
  e.preventDefault();
  const cuenta = obtenerCuentaSeleccionada();
  const tipo = accionSancionPendiente;
  if (!cuenta || !tipo) {
    cerrarModales();
    return;
  }

  const gmail = sancionGmail.value.trim();
  const motivo = sancionMotivo.value.trim();
  const codigoObjetivo = String(cuenta.codigo);
  const usuarioObjetivo = cuenta.usuario;

  const cola = JSON.parse(localStorage.getItem(STORAGE_CORREOS) || "[]");
  cola.push({ fecha: new Date().toISOString(), tipo, para: gmail, motivo, codigo: codigoObjetivo, usuario: usuarioObjetivo });
  localStorage.setItem(STORAGE_CORREOS, JSON.stringify(cola));

  if (tipo === "suspender") {
    cuenta.gmail = gmail;
    cuenta.estado = "suspendida";
    cuenta.motivoSuspension = motivo;
    await guardarCuentas();
    infoSeleccion.textContent = `Cuenta suspendida: ${usuarioObjetivo}. Motivo guardado en registro local.`;
  } else {
    cuentas = cuentas.filter((c) => String(c.codigo) !== codigoObjetivo);
    codigoSeleccionado = null;
    await eliminarCuentaRemota(codigoObjetivo);
    infoSeleccion.textContent = `Cuenta eliminada: ${usuarioObjetivo}. Motivo guardado en registro local.`;
  }

  renderTarjetasCuentas();
  cerrarModales();
});

btnAbrirEvento.addEventListener("click", () => abrirModalEvento(null));
cancelarEvento.addEventListener("click", cerrarModales);

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") cerrarModales();
});

[modalCrear, modalSancion, modalEvento].forEach((modal) => {
  modal.addEventListener("click", (e) => {
    if (e.target === modal) cerrarModales();
  });
});