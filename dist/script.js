const menu = document.querySelector('.menu');
const nav = document.querySelector('nav');
menu.addEventListener('click', () => { const open = menu.getAttribute('aria-expanded') !== 'true'; menu.setAttribute('aria-expanded', String(open)); nav.classList.toggle('open', open); });
nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {menu.setAttribute('aria-expanded', 'false'); nav.classList.remove('open');}));
document.querySelectorAll('[data-wa]').forEach(link => { link.href = 'https://wa.me/5528999617266?text=' + encodeURIComponent('Olá! Gostaria de conhecer as soluções de servidores da Donato Cloud para minha empresa.'); link.target='_blank'; link.rel='noopener noreferrer'; });
document.getElementById('year').textContent = new Date().getFullYear();
