document.getElementById('contactForm').addEventListener('submit', function(e) {
    e.preventDefault();
    alert('Заявка отправлена!');
});
const header = document.querySelector('.header-nav');

window.addEventListener('scroll', () => {
    if (window.scrollY > 80) {
        header.classList.add('scrolled');
    } else {
        header.classList.remove('scrolled');
    }
});
