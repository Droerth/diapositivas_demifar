// --- CONFIGURATION ---
const CONFIG = {
    itemCount: 24,
    starCount: 200,
    zGap: 900,
    loopSize: 0,
    camSpeed: 3.0,
};
CONFIG.loopSize = CONFIG.itemCount * CONFIG.zGap;

const TEXTS = [
    "DEMIFAR",
    "PROBLEMÁTICA",
    "ARQUITECTURA",
    "INVENTARIO",
    "VENTAS POS",
    "BASE DE DATOS",
    "SEGURIDAD",
    "RESULTADOS"
];

const CARDS_DATA = [
    { id: "SYS.01", title: "GESTIÓN FARMACÉUTICA", meta: "SISTEMA INTEGRAL DEMIFAR",
      example: "# .env\nDB_HOST=localhost\nDB_NAME=demifar\nDB_USER=root\n\n# Estructura\n├── backend/\n├── frontend/\n├── database/\n└── uploads/" },
    { id: "FE.02", title: "FRONTEND HTML5", meta: "LOGIN + BOOTSTRAP 5",
      example: "<form action=\"/login\" method=\"POST\">\n  <input type=\"email\"\n         name=\"email\"\n         required>\n  <input type=\"password\"\n         name=\"password\">\n  <button>Acceder</button>\n</form>" },
    { id: "BE.03", title: "PHP 8 + MVC", meta: "PRODUCTOCONTROLLER.PHP",
      example: "class ProductoController {\n  public function crear() {\n    $p = new Producto();\n    $p->nombre = $_POST['nombre'];\n    $p->precio = $_POST['precio'];\n    $p->guardar();\n  }\n}" },
    { id: "DB.04", title: "MARIADB", meta: "MODELO RELACIONAL",
      example: "SELECT p.nombre, p.stock\nFROM productos p\nWHERE p.stock < 5\n  AND p.vencimiento\n      > CURDATE()\nORDER BY p.vencimiento ASC;" },
    { id: "SEC.05", title: "SEGURIDAD", meta: "BCRYPT + PREPARED",
      example: "// Hash de contraseña\n$hash = password_hash(\n  $pass, PASSWORD_BCRYPT\n);\n\n// Anti SQL Injection\n$stmt = $pdo->prepare(\n  'SELECT * FROM usuarios\n   WHERE email = ?');\n$stmt->execute([$email]);" },
    { id: "INV.06", title: "CONTROL STOCK", meta: "ALERTAS EN TIEMPO REAL",
      example: "⚠ ALERTA CRÍTICA:\n> Paracetamol 500mg\n  Stock: 3 | Mín: 10\n\n⚠ POR VENCER:\n> Amoxicilina 500mg\n  Vence: 2026-07-15\n  Quedan: 28 unid." },
    { id: "POS.07", title: "PUNTO DE VENTA", meta: "TRANSACCIÓN #1042",
      example: "VENTA #1042 | 2026-06-02\n────────────────────\n1x Paracetamol    Bs.15.00\n2x Vitamina C     Bs.40.00\n1x Alcohol 500ml  Bs.30.50\n────────────────────\nTOTAL: Bs. 85.50\n✓ Stock actualizado" },
    { id: "REP.08", title: "REPORTES", meta: "ANÁLISIS AUTOMÁTICO",
      example: "REPORTE DIARIO 2026-06-02\n────────────────────\n> Ventas totales: Bs.1,240\n> Transacciones: 47\n> Ticket prom.: Bs.26.38\n> Top producto:\n  Paracetamol 500mg" }
];

// --- STATE ---
const state = {
    scroll: 0,
    velocity: 0,
    targetSpeed: 0,
    mouseX: 0,
    mouseY: 0,
    currentSlide: 0,
    totalSlides: TEXTS.length,
    isAnimating: false,
    hasInteracted: false // Para ocultar el hint después del primer click
};

const world = document.getElementById('world');
const viewport = document.getElementById('viewport');
const items = [];

// --- INIT WORLD ---
function init() {
    for (let i = 0; i < CONFIG.itemCount; i++) {
        const el = document.createElement('div');
        el.className = 'item';
        const isHeading = i % 3 === 0;

        if (isHeading) {
            const txt = document.createElement('div');
            txt.className = 'big-text';
            txt.innerText = TEXTS[(i / 3) % TEXTS.length];
            el.appendChild(txt);
            items.push({ el, type: 'text', x: 0, y: 0, rot: 0, baseZ: -i * CONFIG.zGap });
        } else {
            const card = document.createElement('div');
            card.className = 'card';
            const cardData = CARDS_DATA[(i / 3 | 0) % CARDS_DATA.length];
            const cardNum = cardData.id.split('.')[1];

            card.innerHTML = `
                <div class="card-header">
                    <span class="card-id">${cardData.id}</span>
                    <div style="width: 10px; height: 10px; background: var(--accent); box-shadow: 0 0 10px var(--accent);"></div>
                </div>
                <h2>${cardData.title}</h2>
                <div class="card-subtitle">${cardData.meta}</div>
                <div class="card-example">
                    <code>${cardData.example}</code>
                </div>
                <div class="card-footer">
                    <span>MODULE: ${cardData.id.split('.')[0]}</span>
                    <span style="color: var(--accent-2);">● OPERATIONAL</span>
                </div>
                <div style="position:absolute; bottom:2.5rem; right:2rem; font-size:5rem; opacity:0.08; font-weight:900; font-family: var(--font-code);">${cardNum}</div>
            `;
            el.appendChild(card);

            const angle = (i / CONFIG.itemCount) * Math.PI * 8;
            const x = Math.cos(angle) * (window.innerWidth * 0.35);
            const y = Math.sin(angle) * (window.innerHeight * 0.35);
            const rot = (Math.random() - 0.5) * 30;

            items.push({ el, type: 'card', x, y, rot, baseZ: -i * CONFIG.zGap });
        }
        world.appendChild(el);
    }

    for (let i = 0; i < CONFIG.starCount; i++) {
        const el = document.createElement('div');
        el.className = 'star';
        world.appendChild(el);
        items.push({
            el, type: 'star',
            x: (Math.random() - 0.5) * 4000,
            y: (Math.random() - 0.5) * 4000,
            baseZ: -Math.random() * CONFIG.loopSize
        });
    }

    window.addEventListener('mousemove', (e) => {
        state.mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
        state.mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
    });
}
init();

// --- LENIS ---
const lenis = new Lenis({
    smooth: true,
    lerp: 0.08,
    direction: 'vertical',
    gestureDirection: 'vertical',
    smoothTouch: true
});

lenis.on('scroll', ({ scroll, velocity }) => {
    state.scroll = scroll;
    state.targetSpeed = velocity;
    updateCurrentSlide();
});

// --- NAVEGACIÓN FANTASMA ---
const SLIDE_DISTANCE = (3 * CONFIG.zGap) / CONFIG.camSpeed;

const navCounter = document.getElementById('navCounter');
const navTitle = document.getElementById('navTitle');
const navTotal = document.getElementById('navTotal');
const navProgressBar = document.getElementById('navProgressBar');
const navProgressDots = document.getElementById('navProgressDots');
const navHint = document.getElementById('navHint');

const flash = document.createElement('div');
flash.className = 'nav-flash';
document.body.appendChild(flash);

// Crear dots
navTotal.innerText = state.totalSlides.toString().padStart(2, '0');
for (let i = 0; i < state.totalSlides; i++) {
    const dot = document.createElement('div');
    dot.className = 'nav-dot';
    dot.dataset.index = i;
    dot.title = TEXTS[i]; // Tooltip al pasar el mouse
    dot.addEventListener('click', (e) => {
        e.stopPropagation();
        goToSlide(i);
    });
    navProgressDots.appendChild(dot);
}

function updateNavUI() {
    navCounter.innerText = (state.currentSlide + 1).toString().padStart(2, '0');
    navTitle.innerText = TEXTS[state.currentSlide];

    const progress = (state.currentSlide + 1) / state.totalSlides;
    
    // Actualizar barra
    navProgressBar.innerHTML = '';
    const fill = document.createElement('div');
    fill.style.cssText = `
        position:absolute; top:0; left:0; height:100%;
        width:${progress * 100}%;
        background: linear-gradient(90deg, var(--accent-2), var(--accent));
        box-shadow: 0 0 10px var(--accent);
        transition: width 0.8s cubic-bezier(0.25, 0.46, 0.45, 0.94);
    `;
    navProgressBar.appendChild(fill);

    // Actualizar dots
    document.querySelectorAll('.nav-dot').forEach((dot, i) => {
        dot.classList.remove('active', 'completed');
        if (i === state.currentSlide) dot.classList.add('active');
        else if (i < state.currentSlide) dot.classList.add('completed');
    });
}

function updateCurrentSlide() {
    const newSlide = Math.round(state.scroll / SLIDE_DISTANCE);
    const clamped = Math.max(0, Math.min(newSlide, state.totalSlides - 1));
    if (clamped !== state.currentSlide) {
        state.currentSlide = clamped;
        updateNavUI();
    }
}

function goToSlide(index) {
    if (state.isAnimating) return;
    const target = Math.max(0, Math.min(index, state.totalSlides - 1));
    if (target === state.currentSlide && target !== 0) return;
    
    state.isAnimating = true;

    // Flash effect
    flash.classList.remove('active');
    void flash.offsetWidth; // reset animation
    flash.classList.add('active');

    // Ocultar hint después del primer click
    if (!state.hasInteracted) {
        state.hasInteracted = true;
        navHint.classList.add('hidden');
    }

    lenis.scrollTo(target * SLIDE_DISTANCE, {
        duration: 1.2,
        easing: (t) => 1 - Math.pow(1 - t, 3),
        onComplete: () => {
            state.currentSlide = target;
            state.isAnimating = false;
            updateNavUI();
        }
    });
}

function nextSlide() {
    if (state.currentSlide < state.totalSlides - 1) {
        goToSlide(state.currentSlide + 1);
    } else {
        goToSlide(0); // Loop
    }
}

function prevSlide() {
    if (state.currentSlide > 0) {
        goToSlide(state.currentSlide - 1);
    }
}

// --- CLICK EN CUALQUIER PARTE = SIGUIENTE SLIDE ---
document.addEventListener('click', (e) => {
    // No activar si hizo click en los dots
    if (e.target.closest('.nav-dot')) return;

    // Crear efecto ripple en la posición del click
    const ripple = document.createElement('div');
    ripple.className = 'click-ripple';
    ripple.style.left = e.clientX + 'px';
    ripple.style.top = e.clientY + 'px';
    document.body.appendChild(ripple);
    setTimeout(() => ripple.remove(), 600);

    // Click izquierdo = siguiente, click derecho = anterior
    if (e.button === 0) {
        nextSlide();
    }
});

// Click derecho = slide anterior
document.addEventListener('contextmenu', (e) => {
    e.preventDefault();
    prevSlide();
});

// Teclado
window.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        nextSlide();
    } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        prevSlide();
    } else if (e.key === 'Home') {
        e.preventDefault();
        goToSlide(0);
    } else if (e.key === 'End') {
        e.preventDefault();
        goToSlide(state.totalSlides - 1);
    }
});

updateNavUI();

// --- RAF LOOP ---
const feedbackVel = document.getElementById('vel-readout');
const feedbackFPS = document.getElementById('fps');
let lastTime = 0;

function raf(time) {
    lenis.raf(time);

    const delta = time - lastTime;
    lastTime = time;
    if (time % 10 < 1) feedbackFPS.innerText = Math.round(1000 / (delta || 16));

    state.velocity += (state.targetSpeed - state.velocity) * 0.1;

    feedbackVel.innerText = Math.abs(state.velocity).toFixed(2);
    document.getElementById('coord').innerText = `${state.scroll.toFixed(0).padStart(6, '0')}`;

    const tiltX = state.mouseY * 5 - state.velocity * 0.3;
    const tiltY = state.mouseX * 5;
    world.style.transform = `rotateX(${tiltX}deg) rotateY(${tiltY}deg)`;

    const baseFov = 1000;
    const fov = baseFov - Math.min(Math.abs(state.velocity) * 15, 700);
    viewport.style.perspective = `${fov}px`;

    const cameraZ = state.scroll * CONFIG.camSpeed;

    items.forEach(item => {
        let relZ = item.baseZ + cameraZ;
        const modC = CONFIG.loopSize;
        let vizZ = ((relZ % modC) + modC) % modC;
        if (vizZ > 500) vizZ -= modC;

        let alpha = 1;
        if (vizZ < -3000) alpha = 0;
        else if (vizZ < -2000) alpha = (vizZ + 3000) / 1000;
        if (vizZ > 100 && item.type !== 'star') alpha = 1 - ((vizZ - 100) / 400);
        if (alpha < 0) alpha = 0;

        item.el.style.opacity = alpha;

        if (alpha > 0.01) {
            let trans = `translate3d(${item.x}px, ${item.y}px, ${vizZ}px)`;

            if (item.type === 'star') {
                const stretch = Math.max(1, Math.min(1 + Math.abs(state.velocity) * 0.15, 15));
                trans += ` scale3d(1, 1, ${stretch})`;
            } else if (item.type === 'text') {
                trans += ` rotateZ(${item.rot}deg)`;
                if (Math.abs(state.velocity) > 1.5) {
                    const offset = state.velocity * 3;
                    item.el.style.textShadow = `${offset}px 0 var(--accent), ${-offset}px 0 var(--accent-2)`;
                } else {
                    item.el.style.textShadow = 'none';
                }
            } else {
                const t = time * 0.001;
                const float = Math.sin(t + item.x) * 8;
                trans += ` rotateZ(${item.rot}deg) rotateY(${float}deg)`;
            }

            item.el.style.transform = trans;
        }
    });

    requestAnimationFrame(raf);
}
requestAnimationFrame(raf);