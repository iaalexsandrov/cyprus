// ui.js
export function initCursor() {
    const cursorDot = document.getElementById('cursorDot');
    const cursorCircle = document.getElementById('cursorCircle');
    const body = document.body;

    if (!cursorDot || !cursorCircle) return;

    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
        document.addEventListener('mousemove', (e) => {
            const { clientX: x, clientY: y } = e;
            cursorDot.style.left = `${x}px`;
            cursorDot.style.top = `${y}px`;
            cursorCircle.style.left = `${x}px`;
            cursorCircle.style.top = `${y}px`;
        });

        document.querySelectorAll('a, button, .nav-link').forEach(el => {
            el.addEventListener('mouseenter', () => body.classList.add('hovering-link'));
            el.addEventListener('mouseleave', () => body.classList.remove('hovering-link'));
        });

        document.querySelectorAll('[data-cursor="view"]').forEach(el => {
            el.addEventListener('mouseenter', () => {
                body.classList.add('hovering-view');
                cursorCircle.innerText = "VIEW";
            });
            el.addEventListener('mouseleave', () => {
                body.classList.remove('hovering-view');
                cursorCircle.innerText = "";
            });
        });
    }
}

export function initUIInteractions() {
    // Smooth scroll для якорей
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });

    // Navbar scroll effect
    const navbar = document.querySelector('.navbar');
    if (navbar) {
        window.addEventListener('scroll', () => {
            if (window.scrollY > 50) {
                navbar.classList.add('bg-white', 'shadow-sm');
            } else {
                navbar.classList.remove('bg-white', 'shadow-sm');
            }
        });
    }

    // Tabs (Collections)
    const tabButtons = document.querySelectorAll('.custom-tabs .nav-link');
    const tabContents = document.querySelectorAll('.tab-pane');
    tabButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            tabButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const targetId = btn.dataset.bsTarget || btn.getAttribute('data-bs-target');
            tabContents.forEach(content => {
                if (`#${content.id}` === targetId) content.classList.add('show', 'active');
                else content.classList.remove('show', 'active');
            });
        });
    });
}
