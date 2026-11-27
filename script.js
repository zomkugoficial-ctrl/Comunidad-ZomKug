// 1. SLIDER DE PORTADA (Los 3 puntos de arriba)
const slides = [
    {
        title: "Modern Landing Page",
        desc: "Explora nuestra colección deslizando las tarjetas de abajo y haz clic en cualquiera para abrir su sección completa.",
        bg: "https://images.unsplash.com/photo-1614850523459-c2f4c699c52e?auto=format&fit=crop&w=1920&q=80"
    },
    {
        title: "Diseño & Creatividad",
        desc: "Desliza de izquierda a derecha para ver todas las tarjetas disponibles.",
        bg: "https://images.unsplash.com/photo-1557682250-33bd709cbe85?auto=format&fit=crop&w=1920&q=80"
    },
    {
        title: "Información Detallada",
        desc: "Cada tarjeta despliega su propia sección exclusiva al darle clic.",
        bg: "https://images.unsplash.com/photo-1579546929518-9e396f3cc809?auto=format&fit=crop&w=1920&q=80"
    }
];

const dots = document.querySelectorAll('.dot');
const heroSection = document.querySelector('.hero');
const heroTitle = document.getElementById('hero-title');
const heroDesc = document.getElementById('hero-desc');

dots.forEach(dot => {
    dot.addEventListener('click', () => {
        dots.forEach(d => d.classList.remove('active'));
        dot.classList.add('active');
        const index = dot.getAttribute('data-slide');
        heroTitle.textContent = slides[index].title;
        heroDesc.textContent = slides[index].desc;
        heroSection.style.backgroundImage = `url('${slides[index].bg}')`;
    });
});

// 2. DESLIZAMIENTO DE TARJETAS CON FLECHAS (IZQUIERDA / DERECHA)
const cardsTrack = document.getElementById('cardsTrack');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');

nextBtn.addEventListener('click', () => {
    // Desliza hacia la derecha el ancho de una tarjeta + espacio
    cardsTrack.scrollBy({ left: 345, behavior: 'smooth' });
});

prevBtn.addEventListener('click', () => {
    // Desliza hacia la izquierda
    cardsTrack.scrollBy({ left: -345, behavior: 'smooth' });
});

// 3. ABRIR SECCIÓN INDIVIDUAL AL HACER CLIC EN UNA TARJETA
const cards = document.querySelectorAll('.card');
const detailSections = document.querySelectorAll('.detail-section');
const closeButtons = document.querySelectorAll('.close-section');

cards.forEach(card => {
    card.addEventListener('click', () => {
        const targetId = card.getAttribute('data-target');
        const targetSection = document.getElementById(targetId);

        // Quitar selección visual de todas las tarjetas y marcar la actual
        cards.forEach(c => c.classList.remove('selected'));
        card.classList.add('selected');

        // Ocultar todas las secciones y mostrar solo la elegida
        detailSections.forEach(sec => sec.classList.remove('active'));
        
        if (targetSection) {
            targetSection.classList.add('active');
            // Baja suavemente hasta la sección abierta
            targetSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
    });
});

// Botón "X" para cerrar la sección abierta
closeButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        detailSections.forEach(sec => sec.classList.remove('active'));
        cards.forEach(c => c.classList.remove('selected'));
    });
});