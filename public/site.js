document.addEventListener('DOMContentLoaded', () => {
    const b = document.querySelector('.menu-toggle'),
        n = document.querySelector('#primary-nav');
    if (!b || !n) return;
    b.addEventListener('click', () => {
        const open = b.getAttribute('aria-expanded') !== 'true';
        b.setAttribute('aria-expanded', String(open));
        n.classList.toggle('open', open)
    });
    n.addEventListener('click', e => {
        if (e.target.closest('a')) {
            b.setAttribute('aria-expanded', 'false');
            n.classList.remove('open')
        }
    });
    document.addEventListener('keydown', e => {
        if (e.key === 'Escape') {
            b.setAttribute('aria-expanded', 'false');
            n.classList.remove('open')
        }
    })
});