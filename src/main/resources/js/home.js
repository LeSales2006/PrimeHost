// Inicializar AOS
AOS.init({
  duration: 1000,
  once: true,
  offset: 100
});

// Header scroll effect
window.addEventListener('scroll', function() {
  const header = document.querySelector('header');
  if (window.scrollY > 50) {
    header.classList.add('scrolled');
  } else {
    header.classList.remove('scrolled');
  }
});

// Botões de reserva
document.querySelectorAll('.btn-reservar').forEach(btn => {
  btn.addEventListener('click', function() {
    const quarto = this.closest('.quarto-card').querySelector('h3').textContent;
    alert(`✨ Reserva iniciada para ${quarto}! ✨\nRedirecionando para o check-in...`);
    // window.location.href = "check-in.html";
  });
});

// Smooth scroll para links internos
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  });
});

// Efeito de fade nas seções ao scroll
const sections = document.querySelectorAll('.full-section');
const observerOptions = {
  threshold: 0.3,
  rootMargin: '0px'
};

const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.opacity = '1';
      entry.target.style.transform = 'translateY(0)';
    }
  });
}, observerOptions);

sections.forEach(section => {
  section.style.opacity = '0';
  section.style.transform = 'translateY(50px)';
  section.style.transition = 'all 0.8s ease';
  sectionObserver.observe(section);
});