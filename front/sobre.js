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

// Formulário de contato
document.getElementById('contatoForm')?.addEventListener('submit', function(e) {
  e.preventDefault();
  alert('📨 Mensagem enviada com sucesso!\nEntraremos em contato em breve.');
  this.reset();
});

// Animação de contador para estatísticas
const estatisticas = document.querySelectorAll('.estatistica-numero');

const animateNumber = (element, target) => {
  let current = 0;
  const increment = target / 50;
  const timer = setInterval(() => {
    current += increment;
    if (current >= target) {
      element.textContent = target;
      clearInterval(timer);
    } else {
      element.textContent = Math.floor(current);
    }
  }, 30);
};

const observerOptions = {
  threshold: 0.5,
  rootMargin: '0px'
};

const statsObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const element = entry.target;
      const text = element.textContent;
      if (text.includes('+')) {
        const number = parseInt(text.replace('+', ''));
        animateNumber(element, number);
        element.textContent = number + '+';
      } else if (text.includes('k+')) {
        const number = parseInt(text.replace('k+', '')) * 1000;
        animateNumber(element, number);
        element.textContent = (number/1000) + 'k+';
      } else if (text.includes('%')) {
        const number = parseInt(text.replace('%', ''));
        animateNumber(element, number);
        element.textContent = number + '%';
      } else if (text === '24/7') {
        // Mantém como está
      }
      statsObserver.unobserve(element);
    }
  });
}, observerOptions);

estatisticas.forEach(stat => statsObserver.observe(stat));
