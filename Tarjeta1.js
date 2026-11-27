// Animación suave de entrada al abrir la publicación
document.addEventListener('DOMContentLoaded', () => {
    const card = document.querySelector('.post-card');
    if (card) {
        card.style.opacity = '0';
        card.style.transform = 'translateY(12px)';
        card.style.transition = 'opacity 0.4s ease, transform 0.4s ease';

        requestAnimationFrame(() => {
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
        });
    }
});