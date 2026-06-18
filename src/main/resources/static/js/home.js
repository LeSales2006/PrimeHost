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

// API URL
const API_URL = "http://localhost:8080/api/home";

// Carregar quartos da API com promoções
async function carregarQuartos() {
  console.log("🔍 Buscando quartos...");
  try {
    const response = await fetch(`${API_URL}/quartos`);
    const quartos = await response.json();
    console.log("✅ Quartos encontrados:", quartos.length);
    
    const container = document.getElementById('quartosContainer');
    if (!container) return;
    
    if (quartos.length === 0) {
      container.innerHTML = '<div class="loading">Nenhum quarto cadastrado. Acesse o Administrador.</div>';
      return;
    }
    
    container.innerHTML = quartos.map((quarto, index) => {
      const temPromocao = quarto.temPromocao === true;
      
      // Preço com ou sem promoção
      const precoHtml = temPromocao && quarto.precoPromocional
        ? `<span style="text-decoration: line-through; color: #999; font-size: 14px; margin-right: 10px;">R$ ${Number(quarto.preco).toFixed(2)}</span>
           <span style="color: #ff4444; font-size: 28px; font-weight: bold;">R$ ${Number(quarto.precoPromocional).toFixed(2)}<span style="font-size: 12px;">/diária</span></span>`
        : `<span style="color: #d4af37; font-size: 28px; font-weight: bold;">R$ ${Number(quarto.preco).toFixed(2)}<span style="font-size: 12px;">/diária</span></span>`;
      
      // Badge de promoção na imagem
      const badgePromocao = temPromocao && quarto.descricaoPromocao
        ? `<div style="position: absolute; top: 10px; right: 10px; background: #ff4444; color: white; padding: 5px 10px; border-radius: 5px; font-size: 11px; font-weight: bold; z-index: 10; box-shadow: 0 2px 5px rgba(0,0,0,0.2);">
             <i class="fas fa-tag"></i> ${quarto.descricaoPromocao}
           </div>`
        : '';
      
      // Observação de promoção no card
      const observacaoPromocao = temPromocao && quarto.descricaoPromocao
        ? `<div style="background: #fff3cd; padding: 8px; border-radius: 5px; margin-top: 10px; font-size: 12px; color: #856404; border-left: 3px solid #ff4444;">
             <i class="fas fa-fire" style="color:#ff4444;"></i> 
             <strong>OFERTA ESPECIAL!</strong> ${quarto.descricaoPromocao}
           </div>`
        : '';
      
      return `
        <div class="quarto-card" data-aos="flip-left" data-aos-delay="${(index + 1) * 100}" style="position: relative;">
          <div class="quarto-img" style="position: relative;">
            <img src="${quarto.foto || 'img/quarto1.png'}" alt="${quarto.nome}">
            ${badgePromocao}
            <div class="quarto-overlay"><span class="quarto-categoria">${quarto.capacidade} pessoas</span></div>
          </div>
          <div class="quarto-info">
            <h3>${quarto.nome}</h3>
            <p>${quarto.descricao || 'Descrição em breve...'}</p>
            <div class="quarto-preco">
              ${precoHtml}
            </div>
            ${observacaoPromocao}
            <button class="btn-reservar" data-quarto-id="${quarto.id}" style="margin-top: 15px; width: 100%; padding: 12px; background: ${temPromocao ? '#ff4444' : '#d4af37'}; color: ${temPromocao ? 'white' : 'black'}; border: none; border-radius: 5px; cursor: pointer; font-weight: bold; transition: all 0.3s;">
              ${temPromocao ? '🔥 RESERVAR AGORA COM DESCONTO →' : 'RESERVAR AGORA →'}
            </button>
          </div>
        </div>
      `;
    }).join('');
    
    // Adicionar eventos aos botões de reserva
    document.querySelectorAll('.btn-reservar').forEach(btn => {
      btn.addEventListener('click', function() {
        const quartoId = this.dataset.quartoId;
        if (quartoId) {
          localStorage.setItem('quartoSelecionado', quartoId);
        }
        window.location.href = "check-in.html";
      });
    });
    
  } catch (erro) {
    console.error("❌ Erro ao carregar quartos:", erro);
    const container = document.getElementById('quartosContainer');
    if (container) {
      container.innerHTML = '<div class="loading" style="color:red;">Erro ao carregar quartos. Verifique se o servidor está rodando.</div>';
    }
  }
}

// Carregar áreas de lazer da API
async function carregarAreas() {
  console.log("🔍 Buscando áreas de lazer...");
  try {
    const response = await fetch(`${API_URL}/areas`);
    const areas = await response.json();
    console.log("✅ Áreas encontradas:", areas.length);
    
    const container = document.getElementById('areasContainer');
    if (!container) return;
    
    if (areas.length === 0) {
      container.innerHTML = '<div class="loading">Nenhuma área de lazer cadastrada. Acesse o Administrador.</div>';
      return;
    }
    
    container.innerHTML = areas.map((area, index) => `
      <div class="area-card" data-aos="zoom-in" data-aos-delay="${(index + 1) * 100}">
        <div class="area-card-img" style="overflow: hidden; border-radius: 15px 15px 0 0;">
          <img src="${area.foto || 'https://via.placeholder.com/400x300?text=Area+de+Lazer'}" alt="${area.nome}" style="width:100%; height:180px; object-fit:cover; transition: transform 0.5s;">
        </div>
        <div class="area-icon" style="font-size: 40px; margin-top: 15px;">${area.icone || '🎯'}</div>
        <h3 style="color: #d4af37; font-size: 20px; margin: 10px 0;">${area.nome}</h3>
        <p style="color: #ccc; font-size: 14px; line-height: 1.5; padding: 0 15px;">${area.descricao || 'Descrição em breve...'}</p>
        ${area.horario ? `<div style="margin-top:10px; margin-bottom:15px; font-size:12px; color:#d4af37;">🕐 ${area.horario}</div>` : ''}
      </div>
    `).join('');
    
    // Adicionar hover effect nas imagens
    document.querySelectorAll('.area-card-img img').forEach(img => {
      img.addEventListener('mouseenter', function() {
        this.style.transform = 'scale(1.1)';
      });
      img.addEventListener('mouseleave', function() {
        this.style.transform = 'scale(1)';
      });
    });
    
  } catch (erro) {
    console.error("❌ Erro ao carregar áreas:", erro);
    const container = document.getElementById('areasContainer');
    if (container) {
      container.innerHTML = '<div class="loading" style="color:red;">Erro ao carregar áreas de lazer.</div>';
    }
  }
}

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

// API URL
const API_URL = "http://localhost:8080/api/home";

// Carregar quartos da API com promoções
async function carregarQuartos() {
  console.log("🔍 Buscando quartos...");
  try {
    const response = await fetch(`${API_URL}/quartos`);
    const quartos = await response.json();
    console.log("✅ Quartos encontrados:", quartos.length);
    
    const container = document.getElementById('quartosContainer');
    if (!container) return;
    
    if (quartos.length === 0) {
      container.innerHTML = '<div class="loading">Nenhum quarto cadastrado. Acesse o Administrador.</div>';
      return;
    }
    
    container.innerHTML = quartos.map((quarto, index) => {
      const temPromocao = quarto.temPromocao === true;
      
      const precoHtml = temPromocao && quarto.precoPromocional
        ? `<span style="text-decoration: line-through; color: #999; font-size: 14px; margin-right: 10px;">R$ ${Number(quarto.preco).toFixed(2)}</span>
           <span style="color: #ff4444; font-size: 28px; font-weight: bold;">R$ ${Number(quarto.precoPromocional).toFixed(2)}<span style="font-size: 12px;">/diária</span></span>`
        : `<span style="color: #d4af37; font-size: 28px; font-weight: bold;">R$ ${Number(quarto.preco).toFixed(2)}<span style="font-size: 12px;">/diária</span></span>`;
      
      const badgePromocao = temPromocao && quarto.descricaoPromocao
        ? `<div style="position: absolute; top: 10px; right: 10px; background: #ff4444; color: white; padding: 5px 10px; border-radius: 5px; font-size: 11px; font-weight: bold; z-index: 10; box-shadow: 0 2px 5px rgba(0,0,0,0.2);">
             <i class="fas fa-tag"></i> ${quarto.descricaoPromocao}
           </div>`
        : '';
      
      const observacaoPromocao = temPromocao && quarto.descricaoPromocao
        ? `<div style="background: #fff3cd; padding: 8px; border-radius: 5px; margin-top: 10px; font-size: 12px; color: #856404; border-left: 3px solid #ff4444;">
             <i class="fas fa-fire" style="color:#ff4444;"></i> 
             <strong>OFERTA ESPECIAL!</strong> ${quarto.descricaoPromocao}
           </div>`
        : '';
      
      return `
        <div class="quarto-card" data-aos="flip-left" data-aos-delay="${(index + 1) * 100}" style="position: relative;">
          <div class="quarto-img" style="position: relative;">
            <img src="${quarto.foto || 'img/quarto1.png'}" alt="${quarto.nome}">
            ${badgePromocao}
            <div class="quarto-overlay"><span class="quarto-categoria">${quarto.capacidade} pessoas</span></div>
          </div>
          <div class="quarto-info">
            <h3>${quarto.nome}</h3>
            <p>${quarto.descricao || 'Descrição em breve...'}</p>
            <div class="quarto-preco">
              ${precoHtml}
            </div>
            ${observacaoPromocao}
            <button class="btn-reservar" data-quarto-id="${quarto.id}" style="margin-top: 15px; width: 100%; padding: 12px; background: ${temPromocao ? '#ff4444' : '#d4af37'}; color: ${temPromocao ? 'white' : 'black'}; border: none; border-radius: 5px; cursor: pointer; font-weight: bold; transition: all 0.3s;">
              ${temPromocao ? '🔥 RESERVAR AGORA COM DESCONTO →' : 'RESERVAR AGORA →'}
            </button>
          </div>
        </div>
      `;
    }).join('');
    
    document.querySelectorAll('.btn-reservar').forEach(btn => {
      btn.addEventListener('click', function() {
        const quartoId = this.dataset.quartoId;
        if (quartoId) {
          localStorage.setItem('quartoSelecionado', quartoId);
        }
        window.location.href = "check-in.html";
      });
    });
    
  } catch (erro) {
    console.error("❌ Erro ao carregar quartos:", erro);
    const container = document.getElementById('quartosContainer');
    if (container) {
      container.innerHTML = '<div class="loading" style="color:red;">Erro ao carregar quartos. Verifique se o servidor está rodando.</div>';
    }
  }
}

// Carregar APENAS quartos em promoção
async function carregarPromocoes() {
  console.log("🔍 Buscando promoções...");
  try {
    const response = await fetch(`${API_URL}/quartos`);
    const quartos = await response.json();
    // Filtrar apenas os quartos com promoção ativa
    const quartosPromocao = quartos.filter(quarto => quarto.temPromocao === true);
    console.log("✅ Promoções encontradas:", quartosPromocao.length);
    
    const container = document.getElementById('promocoesContainer');
    if (!container) return;
    
    if (quartosPromocao.length === 0) {
      container.innerHTML = '<div class="loading">Nenhuma promoção ativa no momento. Acesse o Administrador para cadastrar promoções.</div>';
      return;
    }
    
    container.innerHTML = quartosPromocao.map((quarto, index) => {
      const desconto = quarto.precoPromocional ? Math.round(((quarto.preco - quarto.precoPromocional) / quarto.preco) * 100) : 0;
      
      return `
        <div class="promo-card" data-aos="flip-up" data-aos-delay="${(index + 1) * 100}" style="position: relative; background: linear-gradient(135deg, rgba(255,68,68,0.15), rgba(212,175,55,0.05)); border: 2px solid #ff4444;">
          <div class="promo-badge" style="background: #ff4444; color: white;">-${desconto}%</div>
          <div style="width: 100%; height: 150px; overflow: hidden; border-radius: 10px; margin-bottom: 15px;">
            <img src="${quarto.foto || 'img/quarto1.png'}" alt="${quarto.nome}" style="width: 100%; height: 100%; object-fit: cover;">
          </div>
          <h3 style="color: #d4af37; font-size: 22px;">${quarto.nome}</h3>
          <p style="color: #ccc; font-size: 13px; margin: 10px 0;">${quarto.descricao ? quarto.descricao.substring(0, 80) + '...' : 'Descrição em breve'}</p>
          <div class="promo-code" style="margin: 15px 0;">
            <div style="font-size: 12px; color: #999; text-decoration: line-through;">De: R$ ${Number(quarto.preco).toFixed(2)}</div>
            <div style="font-size: 24px; color: #ff4444; font-weight: bold;">Por: R$ ${Number(quarto.precoPromocional).toFixed(2)}</div>
            <div style="font-size: 11px; color: #4fc58a;">/diária</div>
          </div>
          <div style="background: rgba(255,68,68,0.2); padding: 8px; border-radius: 5px; margin: 10px 0;">
            <i class="fas fa-gift" style="color:#ff4444;"></i>
            <span style="font-size: 12px; color: #ff4444;">${quarto.descricaoPromocao || 'Oferta por tempo limitado!'}</span>
          </div>
          <div class="promo-valid" style="margin-top: 10px;">🔥 Válido por tempo limitado</div>
          <button class="btn-reservar-promocao" data-quarto-id="${quarto.id}" style="margin-top: 15px; width: 100%; padding: 12px; background: #ff4444; color: white; border: none; border-radius: 5px; cursor: pointer; font-weight: bold; transition: all 0.3s; animation: pulse 1.5s infinite;">
            🔥 GARANTIR ESTA OFERTA →
          </button>
        </div>
      `;
    }).join('');
    
    // Adicionar eventos aos botões de promoção
    document.querySelectorAll('.btn-reservar-promocao').forEach(btn => {
      btn.addEventListener('click', function() {
        const quartoId = this.dataset.quartoId;
        if (quartoId) {
          localStorage.setItem('quartoSelecionado', quartoId);
        }
        window.location.href = "check-in.html";
      });
    });
    
  } catch (erro) {
    console.error("❌ Erro ao carregar promoções:", erro);
    const container = document.getElementById('promocoesContainer');
    if (container) {
      container.innerHTML = '<div class="loading" style="color:red;">Erro ao carregar promoções.</div>';
    }
  }
}

// Carregar áreas de lazer da API
async function carregarAreas() {
  console.log("🔍 Buscando áreas de lazer...");
  try {
    const response = await fetch(`${API_URL}/areas`);
    const areas = await response.json();
    console.log("✅ Áreas encontradas:", areas.length);
    
    const container = document.getElementById('areasContainer');
    if (!container) return;
    
    if (areas.length === 0) {
      container.innerHTML = '<div class="loading">Nenhuma área de lazer cadastrada. Acesse o Administrador.</div>';
      return;
    }
    
    container.innerHTML = areas.map((area, index) => `
      <div class="area-card" data-aos="zoom-in" data-aos-delay="${(index + 1) * 100}">
        <div class="area-card-img" style="overflow: hidden; border-radius: 15px 15px 0 0;">
          <img src="${area.foto || 'https://via.placeholder.com/400x300?text=Area+de+Lazer'}" alt="${area.nome}" style="width:100%; height:180px; object-fit:cover; transition: transform 0.5s;">
        </div>
        <div class="area-icon" style="font-size: 40px; margin-top: 15px;">${area.icone || '🎯'}</div>
        <h3 style="color: #d4af37; font-size: 20px; margin: 10px 0;">${area.nome}</h3>
        <p style="color: #ccc; font-size: 14px; line-height: 1.5; padding: 0 15px;">${area.descricao || 'Descrição em breve...'}</p>
        ${area.horario ? `<div style="margin-top:10px; margin-bottom:15px; font-size:12px; color:#d4af37;">🕐 ${area.horario}</div>` : ''}
      </div>
    `).join('');
    
    document.querySelectorAll('.area-card-img img').forEach(img => {
      img.addEventListener('mouseenter', function() {
        this.style.transform = 'scale(1.1)';
      });
      img.addEventListener('mouseleave', function() {
        this.style.transform = 'scale(1)';
      });
    });
    
  } catch (erro) {
    console.error("❌ Erro ao carregar áreas:", erro);
    const container = document.getElementById('areasContainer');
    if (container) {
      container.innerHTML = '<div class="loading" style="color:red;">Erro ao carregar áreas de lazer.</div>';
    }
  }
}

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

// Adicionar animação de pulso no CSS
const style = document.createElement('style');
style.textContent = `
  @keyframes pulse {
    0% { transform: scale(1); box-shadow: 0 0 0 0 rgba(255, 68, 68, 0.7); }
    70% { transform: scale(1.02); box-shadow: 0 0 0 10px rgba(255, 68, 68, 0); }
    100% { transform: scale(1); box-shadow: 0 0 0 0 rgba(255, 68, 68, 0); }
  }
`;
document.head.appendChild(style);

// Carregar todos os dados
carregarQuartos();
carregarPromocoes();
carregarAreas();

// Carregar dados ao iniciar
carregarQuartos();
carregarAreas();