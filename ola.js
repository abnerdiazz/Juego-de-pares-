const pantallaBienvenida = document.getElementById("welcome-screen");
const pantallaJuego = document.getElementById("game-screen");
const botonJugar = document.getElementById("play-button");
const animacionCarta = document.getElementById("card-animation");
const arregloImagenes = (window.dataMatchLoveLoom && window.dataMatchLoveLoom.data && window.dataMatchLoveLoom.data.image && window.dataMatchLoveLoom.data.image.length > 0)
  ? window.dataMatchLoveLoom.data.image
  : "";
const sonidoCoincidencia = document.getElementById("matchSound");
const sonidoVictoria = document.getElementById("winSound");
const sonidoVoltear = document.getElementById("flipSound");
const sonidoNoCoincidencia = document.getElementById('noMatchSound');
let primeraCarta = null;
let segundaCarta = null;
let coincidencias = 0x0;
let paresTotales = 0x0;
let puedeVoltear = true;
let esPrimerVolteo = true;
let temporizadorJuego = null;
let tiempoInicio = null;
let tiempoTranscurrido = 0x0;
let musicaReproduciendo = false;
const toggleMusica = document.getElementById("music-toggle");

function mezclar(_0x339fb2) {
    for (let _0xddcca9 = _0x339fb2.length - 0x1; _0xddcca9 > 0x0; _0xddcca9--) {
        const _0xb03b68 = Math.floor(Math.random() * (_0xddcca9 + 0x1));
        [_0x339fb2[_0xddcca9], _0x339fb2[_0xb03b68]] = [_0x339fb2[_0xb03b68], _0x339fb2[_0xddcca9]];
    }
}

function crearCarta(_0x45eebc) {
    const _0x3d105d = document.createElement("div");
    _0x3d105d.classList.add('card');
    const _0x16abe4 = document.createElement("div");
    _0x16abe4.classList.add('card-inner');
    const _0x1ab708 = document.createElement("div");
    _0x1ab708.classList.add("card-front");
    _0x1ab708.style.background = "url('https://love.tsonit.com/assets/heart_pattern.png')";
    const _0x5b6b96 = document.createElement("div");
    _0x5b6b96.classList.add("card-back");
    const _0x4c4aa5 = document.createElement("img");
    _0x4c4aa5.src = _0x45eebc;
    _0x5b6b96.appendChild(_0x4c4aa5);
    _0x16abe4.appendChild(_0x1ab708);
    _0x16abe4.appendChild(_0x5b6b96);
    _0x3d105d.appendChild(_0x16abe4);
    _0x3d105d.addEventListener("click", alHacerClicEnCarta);
    _0x3d105d.addEventListener('touchstart', function (_0x508835) {
        _0x508835.preventDefault();
    }, {
        'passive': false
    });
    _0x3d105d.addEventListener("touchend", alHacerClicEnCarta);
    return _0x3d105d;
}

function alHacerClicEnCarta(_0x1a6838) {
    _0x1a6838.preventDefault();
    const _0x4e6979 = _0x1a6838.target.closest(".card");
    if (!(!puedeVoltear || !_0x4e6979 || _0x4e6979.classList.contains("flipped") || _0x4e6979.classList.contains("matched") || primeraCarta && segundaCarta)) {
        if (!tiempoInicio) {
            iniciarTemporizador();
        }
        _0x4e6979.style.opacity = "0.8";
        setTimeout(() => {
            _0x4e6979.style.opacity = '1';
        }, 0x64);
        if (esPrimerVolteo) {
            sonidoVoltear.play();
        }
        _0x4e6979.classList.add("flipped");
        if (primeraCarta) {
            segundaCarta = _0x4e6979;
            esPrimerVolteo = true;
            verificarCoincidencia();
        } else {
            primeraCarta = _0x4e6979;
            esPrimerVolteo = false;
        }
    }
}

function actualizarEstadisticas() {
    document.getElementById("matches-count").textContent = coincidencias;
    document.getElementById("pairs-left").textContent = paresTotales - coincidencias;
}

function verificarCoincidencia() {
    puedeVoltear = false;
    if (primeraCarta.querySelector("img").src === segundaCarta.querySelector('img').src) {
        coincidencias++;
        actualizarEstadisticas();
        primeraCarta.classList.add("matched");
        segundaCarta.classList.add("matched");
        celebrarCoincidencia();
        sonidoCoincidencia.play();
        reiniciarSeleccion();
        if (coincidencias === paresTotales) {
            setTimeout(mostrarVentanaEmergente, 0x1f4);
        }
    } else {
        sonidoNoCoincidencia.play();
        primeraCarta.classList.add("no-match");
        segundaCarta.classList.add("no-match");
        setTimeout(() => {
            primeraCarta.classList.remove("flipped", 'no-match');
            segundaCarta.classList.remove("flipped", "no-match");
            reiniciarSeleccion();
        }, 0x3e8);
    }
    setTimeout(() => {
        puedeVoltear = true;
    }, 0x3e8);
}

function celebrarCoincidencia() {
    confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.6 },
        shapes: ['heart'],
        colors: ['#ff4d4d', '#ff9999', '#ffffff']
    });
}

function reiniciarSeleccion() {
    primeraCarta = null;
    segundaCarta = null;
    esPrimerVolteo = true;
}

function formatearTiempo(_0xd2b155) {
    const _0x3a8b71 = _0xd2b155 % 0x3c;
    return Math.floor(_0xd2b155 / 0x3c).toString().padStart(0x2, '0') + ':' + _0x3a8b71.toString().padStart(0x2, '0');
}

function actualizarTemporizador() {
    if (!tiempoInicio) {
        return;
    }
    const _0x29a858 = Date.now();
    tiempoTranscurrido = Math.floor((_0x29a858 - tiempoInicio) / 0x3e8);
    document.getElementById("timer").textContent = formatearTiempo(tiempoTranscurrido);
}

function iniciarTemporizador() {
    tiempoInicio = Date.now();
    if (temporizadorJuego) {
        clearInterval(temporizadorJuego);
    }
    temporizadorJuego = setInterval(actualizarTemporizador, 0x3e8);
}

function detenerTemporizador() {
    if (temporizadorJuego) {
        clearInterval(temporizadorJuego);
        temporizadorJuego = null;
    }
}

function inicializarJuego(_0x317419, _0x5358c2) {
    paresTotales = _0x317419 * _0x5358c2 / 0x2;
    coincidencias = 0x0;
    esPrimerVolteo = true;
    tiempoInicio = null;
    tiempoTranscurrido = 0x0;
    document.getElementById("timer").textContent = "00:00";
    const _0x197444 = document.getElementById("game-container");
    _0x197444.classList.remove("easy", "medium", 'hard');
    if (0x4 === _0x317419) {
        _0x197444.classList.add('easy');
    } else if (0x6 === _0x317419) {
        _0x197444.classList.add("medium");
    } else if (0xa === _0x317419) {
        _0x197444.classList.add('hard');
    }
    _0x197444.style.gridTemplateColumns = "repeat(" + _0x5358c2 + ", 1fr)";
    _0x197444.innerHTML = '';
    mezclar(arregloImagenes);
    const _0x9f7e3a = arregloImagenes.slice(0x0, paresTotales);
    const _0x3e22fe = [..._0x9f7e3a, ..._0x9f7e3a];
    mezclar(_0x3e22fe);
    _0x3e22fe.forEach(_0x49473f => {
        const _0x98052d = crearCarta(_0x49473f);
        _0x197444.appendChild(_0x98052d);
    });
    actualizarEstadisticas();
    puedeVoltear = true;
    primeraCarta = null;
    segundaCarta = null;
}

function establecerDificultad() {
    detenerTemporizador();
    inicializarJuego(0x4, 0x4);
}

function alternarMusica() {
    if (!window.musicManager || !window.musicManager.audio) {
        console.warn("El administrador de música no está listo.");
        return;
    }
    const iconoMusicaOn = document.querySelector('.music-on');
    const iconoMusicaOff = document.querySelector('.music-off');
    if (window.musicManager.audio.paused) {
        window.musicManager.play();
        musicaReproduciendo = true;
        iconoMusicaOn.style.display = 'block';
        iconoMusicaOff.style.display = 'none';
    } else {
        window.musicManager.audio.pause();
        musicaReproduciendo = false;
        iconoMusicaOn.style.display = 'none';
        iconoMusicaOff.style.display = 'block';
    }
}

function mostrarVentanaEmergente() {
    detenerTemporizador();
    sonidoVictoria.play();
    if (window.musicManager && window.musicManager.audio) {
        window.musicManager.audio.pause();
    }
    document.getElementById("completion-time").textContent = formatearTiempo(tiempoTranscurrido);
    document.getElementById("popup").style.display = "block";
    if (window.confetti) {
        const _0x28460a = Date.now() + 0xbb8;
        !function _0x3899b4() {
            confetti({
                particleCount: 5,
                angle: 0x3c,
                spread: 0x37,
                origin: { x: 0x0 },
                shapes: ['heart'],
                colors: ['#ff4d4d', '#ff9999', '#ffffff']
            });
            confetti({
                particleCount: 5,
                angle: 0x78,
                spread: 0x37,
                origin: { x: 0x1 },
                shapes: ['heart'],
                colors: ['#ff4d4d', '#ff9999', '#ffffff']
            });
            if (Date.now() < _0x28460a) {
                requestAnimationFrame(_0x3899b4);
            }
        }();
    }
}

function truncarTexto(texto, longitudMaxima = 35) {
    if (texto.length <= longitudMaxima) return texto;
    const recortado = texto.slice(0, longitudMaxima);
    return recortado.slice(0, recortado.lastIndexOf(" ")) + "...";
}

async function compartirResultado() {
    const botonCompartir = document.getElementById('share-button');
    botonCompartir.disabled = true;
    botonCompartir.textContent = 'Preparando...';
    const lienzoConfeti = document.getElementById('confetti');
    if (lienzoConfeti) lienzoConfeti.style.display = 'none';

    const superposicionTexto = document.createElement('div');
    superposicionTexto.id = 'share-overlay-text';
    Object.assign(superposicionTexto.style, {
        position: 'fixed',
        top: '25px',
        left: '10px',
        right: '10px',
        padding: '12px 20px',
        backgroundColor: 'rgba(255, 182, 193, 0.9)',
        color: 'white',
        borderRadius: '12px',
        textAlign: 'center',
        zIndex: '99999',
        boxShadow: '0 4px 15px rgba(0,0,0,0.2)',
        border: '2px solid #ff4d4d',
        boxSizing: 'border-box'
    });

    const tituloCrudo = window?.dataMatchLoveLoom?.data?.title || window?.dataMatchLoveLoom?.messages?.welcome_title;
    const tituloCorto = truncarTexto(tituloCrudo);
    const htmlTituloSuperposicion = (window?.dataMatchLoveLoom?.messages?.share_overlay_title || ':title - Muchos Besitossss 😘').replace(':title', tituloCorto);
    const htmlTextoSuperposicion = (window?.dataMatchLoveLoom?.messages?.share_overlay_text || '¡Celebré su record en 🥰 <strong>:time</strong>!').replace(':time', formatearTiempo(tiempoTranscurrido));
    superposicionTexto.innerHTML = `
        <h3 style="margin: 0; font-size: 1.2em; font-weight: bold; text-shadow: 1px 1px 2px #000;">
            ${htmlTituloSuperposicion}
        </h3>
        <p style="margin: 5px 0 0 0; font-size: 1em;">
            ${htmlTextoSuperposicion}
        </p>
    `;
    document.body.appendChild(superposicionTexto);

    const titulo = window.dataMatchLoveLoom.data.title + " - Muchos besitossss 😘";
    const texto = (window?.dataMatchLoveLoom?.messages?.share_fallback_text || '¡Celebré su record en 🥰 :time!').replace(':time', formatearTiempo(tiempoTranscurrido));
    const url = window.dataMatchLoveLoom.data.home ?? "https://love.tsonit.com/4ayxn9pga6k0jyhv";

    const respaldoCompartirEnlace = async () => {
        console.warn('La API de Web Share (Archivos) no es compatible. Volviendo a compartir enlace.');
        const datosCompartirEnlace = { title: titulo, text: texto, url: url };
        if (navigator.share) {
            try {
                await navigator.share(datosCompartirEnlace);
            } catch (err) {
                console.error("Error al compartir enlace:", err);
            }
        } else {
            const urlFb = 'https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(url) + '&quote=' + encodeURIComponent(texto);
            window.open(urlFb, 'sharer', 'width=600,height=400');
        }
    };

    try {
        const elementoCaptura = document.body;
        const lienzo = await html2canvas(elementoCaptura, {
            useCORS: true,
            scale: 2,
            backgroundColor: null,
            ignoreElements: (element) => element.id === 'share-button' || element.id === 'confetti'
        });

        // Generar el blob de la imagen
        const blob = await new Promise((resolve, reject) => {
            const timeout = setTimeout(() => reject(new Error("toBlob timed out.")), 5000);
            lienzo.toBlob(blob => {
                clearTimeout(timeout);
                if (blob) {
                    resolve(blob);
                } else {
                    reject(new Error("toBlob returned null. Canvas might be empty."));
                }
            }, 'image/jpeg', 0.9);
        });

        // Crear enlace de descarga automática
        const enlaceDescarga = document.createElement('a');
        enlaceDescarga.href = URL.createObjectURL(blob);
        enlaceDescarga.download = 'juegodepares.jpeg';
        document.body.appendChild(enlaceDescarga);
        enlaceDescarga.click();
        document.body.removeChild(enlaceDescarga);
        URL.revokeObjectURL(enlaceDescarga.href); // Liberar memoria

        // Intentar compartir usando Web Share API
        const archivo = new File([blob], 'juego-de-pares💗.jpeg', { type: 'image/jpeg' });
        const datosCompartir = { files: [archivo], title: titulo, text: texto, url: url };
        if (navigator.canShare && navigator.canShare({ files: [archivo] })) {
            await navigator.share(datosCompartir);
        } else {
            respaldoCompartirEnlace();
        }
    } catch (err) {
        console.error('Fallo al crear o compartir imagen:', err.message);
        respaldoCompartirEnlace();
    } finally {
        const superposicionExistente = document.getElementById('share-overlay-text');
        if (superposicionExistente) {
            document.body.removeChild(superposicionExistente);
        }
        botonCompartir.disabled = false;
        botonCompartir.textContent = window?.dataMatchLoveLoom?.messages?.popup_share || 'Compartir Nuestro Amor';
        if (lienzoConfeti) lienzoConfeti.style.display = 'block';
    }
}

function jugarDeNuevo() {
    document.getElementById("popup").style.display = "none";
    if (musicaReproduciendo && window.musicManager) {
        window.musicManager.play();
    }
    establecerDificultad();
}

function precargarSonidos() {
    [sonidoCoincidencia, sonidoVictoria, sonidoVoltear, sonidoNoCoincidencia].forEach(_0x5e4584 => {
        _0x5e4584.load();
        _0x5e4584.volume = 0.5;
    });
}

function crearCartasFlotantes() {
    if (animacionCarta) {
        for (let _0x9d45c3 = 0x0; _0x9d45c3 < 0xf; _0x9d45c3++) {
            const _0x5ba517 = document.createElement("div");
            _0x5ba517.className = "floating-card";
            _0x5ba517.style.background = "url('https://love.tsonit.com/assets/heart_icon.png')";
            const _0x169f81 = 0x64 * Math.random();
            const _0x2ff658 = 0xa * Math.random();
            const _0x54b746 = 0xf + 0x14 * Math.random();
            const _0x20c8b8 = 0x168 * Math.random();
            _0x5ba517.style.left = _0x169f81 + '%';
            _0x5ba517.style.animationDelay = _0x2ff658 + 's';
            _0x5ba517.style.animationDuration = _0x54b746 + 's';
            _0x5ba517.style.transform = "scale(0.5) rotate(" + _0x20c8b8 + "deg)";
            animacionCarta.appendChild(_0x5ba517);
        }
    }
}

document.addEventListener("DOMContentLoaded", () => {
    // Crear cartas flotantes (opcional)
    crearCartasFlotantes();
    
    // Precargar sonidos
    precargarSonidos();
    
    // Configurar música de fondo
    bgMusic.volume = 0.4;
    
    // Configurar el administrador de música
    window.musicManager = musicManager;
    musicManager.init();
    
    // Mostrar pantalla de juego
    pantallaJuego.style.display = "block";
    
    // Iniciar el juego automáticamente
    establecerDificultad();
    
    // Iniciar la música
    if (window.musicManager) {
        window.musicManager.play();
    }
    
    // Configurar el botón de compartir
    const botonCompartir = document.getElementById('share-button');
    if (botonCompartir) {
        botonCompartir.addEventListener('click', compartirResultado);
    }
    
    // Configurar el botón de música
    if (toggleMusica) {
        toggleMusica.addEventListener("click", function (_0x2a959e) {
            _0x2a959e.preventDefault();
            alternarMusica();
        });
        toggleMusica.addEventListener("touchstart", function (_0x57133e) {
            _0x57133e.preventDefault();
            alternarMusica();
        }, {
            'passive': false
        });
    }
    
    // Manejar el cambio de orientación
    window.addEventListener("resize", function () {
        if (window.innerHeight < 0x1f4 && window.innerWidth > window.innerHeight) {
            document.body.classList.add("landscape-mode");
        } else {
            document.body.classList.remove("landscape-mode");
        }
    });
});

window.addEventListener("beforeunload", detenerTemporizador);

const musicManager = {
    audio: null,
    isUnlocked: false,
    state: 'idle',
    tokenData: null,

    _setupAudio(sourceUrl = null) {
        let audioSrc = sourceUrl || window.dataMatchLoveLoom?.data?.backgroundMusic;
        if (!audioSrc) {
            audioSrc = '/assets/match/sound/romantic_background.mp3';
            console.warn("No se encontró configuración de música, utilizando música romántica predeterminada.");
        }
        this.audio = new Audio(audioSrc);
        this.audio.loop = true;
        this.audio.volume = 0.7;
        this.attachEventListeners();
        this.updateState('ready');
    },

    async init() {
        const musicConfig = window.dataMatchLoveLoom?.data;
        this.updateState('loading');
        if (!musicConfig) {
            console.warn("No se encontró dataMatchLoveLoom. Utilizando música romántica de respaldo.");
            this._setupAudio();
            return;
        }
        if (musicConfig.type_music === 'system') {
            this._setupAudio(musicConfig.backgroundMusic);
        } else if (musicConfig.type_music === 'zing' && musicConfig.music_id) {
            try {
                const res = await this.fetchWithAuth(`/get-song?id=${musicConfig.music_id}`);
                if (!res.ok) throw new Error(`Respuesta no OK: ${res.status}`);
                const songInfo = await res.json();
                const mp3Url = songInfo.stream?.['128'];
                if (mp3Url) {
                    this._setupAudio(mp3Url);
                } else {
                    console.error('No se encontró enlace MP3 128kbps, usando música romántica de respaldo.');
                    this._setupAudio();
                }
            } catch (error) {
                console.error('Error al obtener música de Zing:', error);
                this.updateState('error');
                this._setupAudio();
            }
        } else {
            this._setupAudio();
        }
    },

    play() {
        if (!this.audio || this.state === 'loading') {
            return Promise.reject(new Error("El audio no está listo."));
        }
        if (!this.audio.paused) {
            return Promise.resolve();
        }
        const playPromise = this.audio.play();
        playPromise.then(() => {
            this.isUnlocked = true;
            this.updateState('playing');
        }).catch(error => {
            if (error.name === 'NotAllowedError') {
                console.warn("Reproducción automática bloqueada. Se requiere interacción del usuario.");
                this.updateState('paused');
            } else {
                console.error("Error al reproducir música:", error);
                this.updateState('error');
            }
        });
        return playPromise;
    },

    togglePlayback() {
        if (!this.audio || this.state === 'loading') {
            console.warn("La música no está lista.");
            return;
        }
        if (this.audio.paused) {
            this.play();
        } else {
            this.audio.pause();
        }
    },

    updateState(newState) {
        this.state = newState;
        this.updateUI();
    },

    updateUI() {
        const audioIcon = document.getElementById('audio-icon');
        if (!audioIcon) return;
        if (!this.audio || this.audio.paused) {
            audioIcon.classList.remove("fa-volume-high");
            audioIcon.classList.add("fa-volume-xmark");
        } else {
            audioIcon.classList.remove("fa-volume-xmark");
            audioIcon.classList.add("fa-volume-high");
        }
    },

    attachEventListeners() {
        if (!this.audio) return;
        this.audio.onplay = () => this.updateState('playing');
        this.audio.onpause = () => this.updateState('paused');
        this.audio.onvolumechange = () => this.updateUI();
    },

    async getToken() {
        try {
            const res = await fetch('/token-api-mp3');
            if (!res.ok) throw new Error('No se pudo obtener el token');
            const data = await res.json();
            this.tokenData = data;
            return this.tokenData;
        } catch (err) {
            console.error('Error al obtener token:', err);
            return null;
        }
    },

    async fetchWithAuth(url) {
        await this.getToken();
        if (!this.tokenData) throw new Error('No hay token de autenticación');
        const headers = {
            'X-Auth-Token': this.tokenData.token,
            'X-Auth-Timestamp': this.tokenData.timestamp,
            'X-Client-Key': this.tokenData.clientKey,
            'X-Auth-Nonce': this.tokenData.nonce,
        };
        let res = await fetch(url, { headers });
        if (!res.ok) {
            const errorText = await res.text();
            console.error(`Error de respuesta (${res.status}):`, errorText);
            if (res.status === 403) {
                await this.getToken();
                if (!this.tokenData) throw new Error('No hay token de autenticación');
                const newHeaders = {
                    'X-Auth-Token': this.tokenData.token,
                    'X-Auth-Timestamp': this.tokenData.timestamp,
                    'X-Client-Key': this.tokenData.clientKey,
                    'X-Auth-Nonce': this.tokenData.nonce,
                };
                res = await fetch(url, { headers: newHeaders });
                if (!res.ok) {
                    const errText = await res.text();
                    throw new Error(`Error en la solicitud después de actualizar el token: ${res.status}`);
                }
            } else {
                throw new Error(`Error en la solicitud: ${res.status}`);
            }
        }
        return res;
    }
};

document.addEventListener('DOMContentLoaded', () => {
    window.musicManager = musicManager;
    musicManager.init();
});