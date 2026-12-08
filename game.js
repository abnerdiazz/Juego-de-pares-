/* ══════════════════════════════════════════════════════
   JUEGO DE PARES 💗
   ──────────────────────────────────────────────────────
   Archivos que debe tener en la misma carpeta:
     · Imágenes de las cartas: 1, 2, 3 … 12  (jfif, gif, png, jpg, jpeg o webp)
     · GIF/imagen de besos para la carta final: besos (gif, png, jpg…)
     · Música: musica.mp3
   El código detecta solo la extensión de cada archivo.
══════════════════════════════════════════════════════ */
const TOTAL_PARES   = 12;                  /* 12 imágenes → 24 cartas */
const COLUMNAS      = 4;                   /* 4 columnas × 6 filas (vertical) */
const COLUMNAS_ANCHO = 4;                  /* 6 columnas × 4 filas (horizontal) */
const EXTENSIONES   = ["gif", "jfif", "png", "jpg", "jpeg", "webp"];   /* si existen 3.gif y 3.jfif, gana el GIF */
const NOMBRE_BESOS  = "besos";             /* besos.gif (o .png, .jpg…) */
const NOMBRE_PNG    = "Juego de pares 💗.png";   /* nombre fijo de la captura */

const pantallaIntro  = document.getElementById("intro-screen");
const pantallaJuego  = document.getElementById("game-screen");
const sonidoCoincidencia   = document.getElementById("matchSound");
const sonidoVictoria       = document.getElementById("winSound");
const sonidoVoltear        = document.getElementById("flipSound");
const sonidoNoCoincidencia = document.getElementById("noMatchSound");
const musica = document.getElementById("bgMusic");

let arregloImagenes = [];      /* se llena al detectar las extensiones */
let primeraCarta = null;
let segundaCarta = null;
let coincidencias = 0;
let paresTotales = 0;
let intentos = 0;
let puedeVoltear = true;
let esPrimerVolteo = true;
let temporizadorJuego = null;
let tiempoInicio = null;
let tiempoTranscurrido = 0;
let musicaActiva = true;

/* ── Detectar la extensión real de cada archivo ── */
function probarImagen(url) {
    return new Promise(res => {
        const im = new Image();
        im.onload  = () => res(true);
        im.onerror = () => res(false);
        im.src = url;
    });
}
async function resolverArchivo(base) {
    for (const ext of EXTENSIONES) {
        const url = base + "." + ext;
        if (await probarImagen(url)) return url;
    }
    return null;
}
function marcador(n) {
    const svg = "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><rect width='100' height='100' fill='#ffd3e8'/><text x='50' y='56' font-size='44' text-anchor='middle'>💗</text><text x='50' y='88' font-size='22' font-family='Arial' font-weight='bold' fill='#a0004f' text-anchor='middle'>" + n + "</text></svg>";
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}
async function prepararImagenes() {
    const lista = await Promise.all(
        Array.from({ length: TOTAL_PARES }, (_, i) => resolverArchivo(String(i + 1)))
    );
    /* si falta alguna imagen se muestra una carta provisional con su número, para conservar las 24 cartas */
    arregloImagenes = lista.map((u, i) => u || marcador(i + 1));
    const faltan = lista.map((u, i) => u ? null : (i + 1)).filter(Boolean);
    if (faltan.length) console.warn("Faltan las imágenes: " + faltan.join(", "));
    const besos = await resolverArchivo(NOMBRE_BESOS);
    const gif = document.getElementById("kiss-gif");
    if (besos) gif.src = besos; else gif.classList.add("missing");
}

/* ── Utilidades ── */
function mezclar(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
}
function formatearTiempo(s) {
    return Math.floor(s / 60).toString().padStart(2, "0") + ":" + (s % 60).toString().padStart(2, "0");
}
function reproducir(audio) {
    try { audio.currentTime = 0; const p = audio.play(); if (p && p.catch) p.catch(() => {}); } catch (e) {}
}

/* ── Cartas ── */
function crearCarta(src) {
    const carta = document.createElement("div");
    carta.classList.add("card");
    carta.dataset.id = src;
    const inner = document.createElement("div");
    inner.classList.add("card-inner");
    const front = document.createElement("div");
    front.classList.add("card-front");
    const back = document.createElement("div");
    back.classList.add("card-back");
    const img = document.createElement("img");
    img.src = src;
    img.draggable = false;
    back.appendChild(img);
    inner.appendChild(front);
    inner.appendChild(back);
    carta.appendChild(inner);
    carta.addEventListener("click", alHacerClicEnCarta);
    carta.addEventListener("touchstart", e => e.preventDefault(), { passive: false });
    carta.addEventListener("touchend", alHacerClicEnCarta);
    return carta;
}

function alHacerClicEnCarta(e) {
    e.preventDefault();
    const carta = e.target.closest(".card");
    if (!puedeVoltear || !carta || carta.classList.contains("flipped") ||
        carta.classList.contains("matched") || (primeraCarta && segundaCarta)) return;

    if (!tiempoInicio) iniciarTemporizador();
    carta.style.opacity = "0.8";
    setTimeout(() => { carta.style.opacity = "1"; }, 100);
    if (esPrimerVolteo) reproducir(sonidoVoltear);
    carta.classList.add("flipped");

    if (primeraCarta) {
        segundaCarta = carta;
        esPrimerVolteo = true;
        verificarCoincidencia();
    } else {
        primeraCarta = carta;
        esPrimerVolteo = false;
    }
}

function actualizarEstadisticas() {
    document.getElementById("matches-count").textContent = coincidencias;
    document.getElementById("pairs-left").textContent = paresTotales - coincidencias;
}

function verificarCoincidencia() {
    puedeVoltear = false;
    intentos++;
    const a = primeraCarta, b = segundaCarta;
    if (a.dataset.id === b.dataset.id) {
        coincidencias++;
        actualizarEstadisticas();
        a.classList.add("matched");
        b.classList.add("matched");
        celebrarCoincidencia();
        reproducir(sonidoCoincidencia);
        reiniciarSeleccion();
        if (coincidencias === paresTotales) setTimeout(mostrarVentanaEmergente, 500);
    } else {
        reproducir(sonidoNoCoincidencia);
        a.classList.add("no-match");
        b.classList.add("no-match");
        setTimeout(() => {
            a.classList.remove("flipped", "no-match");
            b.classList.remove("flipped", "no-match");
            reiniciarSeleccion();
        }, 1000);
    }
    setTimeout(() => { puedeVoltear = true; }, 1000);
}

function celebrarCoincidencia() {
    if (typeof confetti !== "function") return;
    confetti({ particleCount: 50, spread: 60, origin: { y: 0.6 }, shapes: ["heart"], colors: ["#ff4d4d", "#ff9999", "#ffffff"] });
}
function reiniciarSeleccion() {
    primeraCarta = null; segundaCarta = null; esPrimerVolteo = true;
}

/* ── Temporizador ── */
function actualizarTemporizador() {
    if (!tiempoInicio) return;
    tiempoTranscurrido = Math.floor((Date.now() - tiempoInicio) / 1000);
    document.getElementById("timer").textContent = formatearTiempo(tiempoTranscurrido);
}
function iniciarTemporizador() {
    tiempoInicio = Date.now();
    if (temporizadorJuego) clearInterval(temporizadorJuego);
    temporizadorJuego = setInterval(actualizarTemporizador, 1000);
}
function detenerTemporizador() {
    if (temporizadorJuego) { clearInterval(temporizadorJuego); temporizadorJuego = null; }
}

/* ── Tablero ── */
function inicializarJuego() {
    const cont = document.getElementById("game-container");
    const usadas = arregloImagenes.slice(0, TOTAL_PARES);
    paresTotales = usadas.length;
    coincidencias = 0;
    intentos = 0;
    esPrimerVolteo = true;
    tiempoInicio = null;
    tiempoTranscurrido = 0;
    document.getElementById("timer").textContent = "00:00";
    ajustarColumnas();
    cont.innerHTML = "";
    const mazo = [...usadas, ...usadas];
    mezclar(mazo);
    mazo.forEach(src => cont.appendChild(crearCarta(src)));
    actualizarEstadisticas();
    puedeVoltear = true;
    primeraCarta = null;
    segundaCarta = null;
}
/* pantalla ancha (PC / celular horizontal): 6 columnas × 4 filas; pantalla alta: 4 × 6 */
function ajustarColumnas() {
    const cont = document.getElementById("game-container");
    const ancho = window.innerWidth > window.innerHeight * 1.1;
    cont.classList.toggle("wide", ancho);
    cont.style.gridTemplateColumns = "repeat(" + (ancho ? TOTAL_PARES * 2 / COLUMNAS_ANCHO : COLUMNAS) + ", var(--size))";
}
function establecerDificultad() {
    detenerTemporizador();
    inicializarJuego();
}

/* ── Música ── */
function iniciarMusica() {
    musica.volume = 0.4;
    musica.loop = true;
    if (musicaActiva) { const p = musica.play(); if (p && p.catch) p.catch(() => {}); }
}
function actualizarIconoMusica() {
    document.getElementById("music-toggle").textContent = (musicaActiva && !musica.paused) ? "🔊" : "🔇";
}
function alternarMusica() {
    musicaActiva = !musicaActiva;
    if (musicaActiva) musica.play().catch(() => {}); else musica.pause();
    actualizarIconoMusica();
}

/* ── Destello + carta final ── */
function lanzarChispitas() {
    const cont = document.getElementById("sparkles");
    cont.innerHTML = "";
    const simbolos = ["✦", "✧", "✨", "💖", "⋆", "❤"];
    for (let i = 0; i < 46; i++) {
        const s = document.createElement("span");
        s.className = "spark";
        s.textContent = simbolos[Math.floor(Math.random() * simbolos.length)];
        const ang = Math.random() * Math.PI * 2;
        const dist = 90 + Math.random() * Math.min(window.innerWidth, window.innerHeight) * 0.55;
        s.style.setProperty("--dx", Math.cos(ang) * dist + "px");
        s.style.setProperty("--dy", Math.sin(ang) * dist + "px");
        s.style.setProperty("--rot", (Math.random() * 360 - 180) + "deg");
        s.style.setProperty("--dur", (0.9 + Math.random() * 0.9) + "s");
        s.style.setProperty("--delay", (Math.random() * 0.5) + "s");
        s.style.fontSize = (14 + Math.random() * 22) + "px";
        cont.appendChild(s);
    }
}

function armarMarcoCorazones(letter, w, h) {
    const poner = (sel, largo) => {
        const tira = letter.querySelector(sel);
        tira.innerHTML = "";
        const n = Math.max(3, Math.floor((largo - 8) / 28));
        for (let i = 0; i < n; i++) { const h = document.createElement("b"); h.textContent = "💗"; tira.appendChild(h); }
    };
    poner(".hf-t", w); poner(".hf-b", w); poner(".hf-l", h - 56); poner(".hf-r", h - 56);
}

function mostrarVentanaEmergente() {
    detenerTemporizador();
    reproducir(sonidoVictoria);
    musica.pause();
    document.getElementById("completion-time").textContent = formatearTiempo(tiempoTranscurrido);
    const overlay = document.getElementById("win-overlay");
    overlay.classList.remove("show");
    void overlay.offsetWidth;
    lanzarChispitas();
    overlay.classList.add("show");
    overlay.setAttribute("aria-hidden", "false");
    const L = document.getElementById("letter");
    armarMarcoCorazones(L, L.clientWidth, L.clientHeight);
    document.getElementById("letter-body").scrollTop = 0;

    if (typeof confetti === "function") {
        const fin = Date.now() + 3000;
        (function lluvia() {
            confetti({ particleCount: 5, angle: 60, spread: 55, origin: { x: 0 }, shapes: ["heart"], colors: ["#ff4d4d", "#ff9999", "#ffffff"] });
            confetti({ particleCount: 5, angle: 120, spread: 55, origin: { x: 1 }, shapes: ["heart"], colors: ["#ff4d4d", "#ff9999", "#ffffff"] });
            if (Date.now() < fin) requestAnimationFrame(lluvia);
        })();
    }
}
function ocultarCarta() {
    const overlay = document.getElementById("win-overlay");
    overlay.classList.remove("show");
    overlay.setAttribute("aria-hidden", "true");
}

function jugarDeNuevo() {
    ocultarCarta();
    establecerDificultad();
    if (musicaActiva) { musica.currentTime = 0; iniciarMusica(); }
    actualizarIconoMusica();
}
function cerrarCarta() {
    /* vuelve a la pantalla de instrucciones */
    ocultarCarta();
    musica.pause();
    musica.currentTime = 0;
    detenerTemporizador();
    pantallaJuego.style.display = "none";
    pantallaIntro.classList.remove("hide");
}

/* ── Guardar prueba: PNG con el resultado (sin GIF) ── */
async function compartirResultado() {
    const boton = document.getElementById("share-button");
    const textoOriginal = boton.textContent;
    boton.disabled = true;
    boton.textContent = "Preparando...";
    const tarjeta = document.getElementById("capture-card");
    try {
        document.getElementById("cap-time").textContent  = formatearTiempo(tiempoTranscurrido);
        document.getElementById("cap-pairs").textContent = coincidencias + " de " + paresTotales;
        document.getElementById("cap-tries").textContent = intentos;
        tarjeta.style.display = "block";
        armarMarcoCorazones(tarjeta, 360, 430);
        const lienzo = await html2canvas(tarjeta, { useCORS: true, scale: 2, backgroundColor: null });
        tarjeta.style.display = "none";
        const blob = await new Promise((resolve, reject) => {
            const t = setTimeout(() => reject(new Error("toBlob tardó demasiado")), 8000);
            lienzo.toBlob(b => { clearTimeout(t); b ? resolve(b) : reject(new Error("Lienzo vacío")); }, "image/png");
        });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = NOMBRE_PNG;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 2000);
    } catch (err) {
        console.error("No se pudo crear la imagen:", err);
        alert("No se pudo guardar la imagen. Intente de nuevo, por favor.");
    } finally {
        tarjeta.style.display = "none";
        boton.disabled = false;
        boton.textContent = textoOriginal;
    }
}

/* ── Sonidos ── */
function precargarSonidos() {
    [sonidoCoincidencia, sonidoVictoria, sonidoVoltear, sonidoNoCoincidencia].forEach(s => {
        s.load();
        s.volume = 0.5;
    });
}

/* ── Inicio ── */
document.addEventListener("DOMContentLoaded", () => {
    precargarSonidos();
    prepararImagenes();   /* detecta extensiones en segundo plano */

    const iniciar = async () => {
        /* la música se inicia aquí, dentro del clic (política de autoplay) */
        iniciarMusica();
        await prepararImagenes();
        pantallaIntro.classList.add("hide");
        pantallaJuego.style.display = "flex";
        establecerDificultad();
        actualizarIconoMusica();
    };
    const btn = document.getElementById("start-button");
    btn.addEventListener("click", iniciar);

    document.getElementById("replay-button").addEventListener("click", jugarDeNuevo);
    document.getElementById("close-button").addEventListener("click", cerrarCarta);
    document.getElementById("share-button").addEventListener("click", compartirResultado);
    document.getElementById("music-toggle").addEventListener("click", alternarMusica);
    window.addEventListener("resize", ajustarColumnas);
    musica.addEventListener("play", actualizarIconoMusica);
    musica.addEventListener("pause", actualizarIconoMusica);

    /* bloquear zoom por doble toque */
    let ultimo = 0;
    document.addEventListener("touchend", e => {
        const ahora = Date.now();
        if (ahora - ultimo < 300 && !e.target.closest("button")) e.preventDefault();
        ultimo = ahora;
    }, { passive: false });
});

window.addEventListener("beforeunload", detenerTemporizador);