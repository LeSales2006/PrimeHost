// home.js - Versão corrigida (sem duplicação de API_URL)

AOS.init({ duration: 1000, once: true, offset: 100 });

// ========== CONFIGURAÇÕES ==========
const API_URL = "http://localhost:8080/api/home";

// Header scroll effect
window.addEventListener('scroll', function() {
  const header = document.querySelector('header');
  if (window.scrollY > 50) {
    header.classList.add('scrolled');
  } else {
    header.classList.remove('scrolled');
  }
});

// ========== CARREGAR QUARTOS ==========
async function carregarQuartos() {
  console.log("🔍 Buscando quartos...");
  try {
    const response = await fetch(`${API_URL}/quartos`);
    const quartos = await response.json();
    console.log("✅ Quartos recebidos:", quartos);
    
    const container = document.getElementById('quartosContainer');
    if (!container) return;
    
    if (!quartos || quartos.length === 0) {
      container.innerHTML = '<div class="loading">Nenhum quarto cadastrado. Acesse o Administrador.</div>';
      return;
    }
    
	const quartosFormatados = quartos.map(q => ({
	  id: q.id,
	  nome: q.nome || `Quarto`,
	  foto: q.foto || "img/quarto1.png",
	  preco: q.preco || 0,
	  precoPromocional: q.precoPromocional || null,
	  temPromocao: q.temPromocao || false,
	  descricaoPromocao: q.descricaoPromocao || null,
	  descricao: q.descricao || "Descrição em breve...",
	  capacidade: q.capacidade || 2,
	}));
    
    container.innerHTML = quartosFormatados.map((quarto, index) => {
      const temPromocao = quarto.temPromocao === true;
      
      const precoHtml = temPromocao && quarto.precoPromocional
        ? `<span class="preco-antigo-home">R$ ${Number(quarto.preco).toFixed(2)}</span>
           <span class="preco-promocional-home">R$ ${Number(quarto.precoPromocional).toFixed(2)}<span style="font-size: 12px;">/diária</span></span>`
        : `<span style="color: #d4af37; font-size: 28px; font-weight: bold;">R$ ${Number(quarto.preco).toFixed(2)}<span style="font-size: 12px;">/diária</span></span>`;
      
      const badgePromocao = temPromocao && quarto.descricaoPromocao
        ? `<div class="badge-promocao-home"><i class="fas fa-tag"></i> ${quarto.descricaoPromocao}</div>`
        : '';
      
      const observacaoPromocao = temPromocao && quarto.descricaoPromocao
        ? `<div class="observacao-promocao">
             <i class="fas fa-fire" style="color:#ff4444;"></i> 
             <strong>OFERTA ESPECIAL!</strong> ${quarto.descricaoPromocao}
           </div>`
        : '';
      
      return `
        <div class="quarto-card" data-aos="flip-left" data-aos-delay="${(index + 1) * 100}" style="position: relative;">
          <div class="quarto-img" style="position: relative;">
            <img src="${quarto.foto || 'img/quarto1.png'}" alt="${quarto.nome}" onerror="this.src='img/quarto1.png'">
            ${badgePromocao}
            <div class="quarto-overlay"><span class="quarto-categoria">${quarto.capacidade} pessoas</span></div>
          </div>
          <div class="quarto-info">
            <h3>${quarto.nome}</h3>
            <p>${quarto.descricao}</p>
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
        localStorage.setItem('quartoSelecionado', this.dataset.quartoId);
        window.location.href = "check-in.html";
      });
    });
    
  } catch (erro) {
    console.error("❌ Erro ao carregar quartos:", erro);
    const container = document.getElementById('quartosContainer');
    if (container) {
      container.innerHTML = '<div class="loading" style="color:red;">Erro ao carregar quartos. Verifique o servidor.</div>';
    }
  }
}

// ========== CARREGAR PROMOÇÕES ==========
async function carregarPromocoes() {
  console.log("🔥 BUSCANDO PROMOÇÕES...");
  try {
    const response = await fetch(`${API_URL}/quartos`);
    const quartos = await response.json();
    
    const quartosPromocao = quartos.filter(q => q.tipo?.temPromocao === true);
    
    console.log("📊 Total de quartos:", quartos.length);
    console.log("🔥 Quartos em promoção:", quartosPromocao.length);
    
    const container = document.getElementById('promocoesContainer');
    if (!container) return;
    
    if (quartosPromocao.length === 0) {
      container.innerHTML = '<div class="loading" style="color:#d4af37;">Nenhuma promoção ativa no momento.</div>';
      return;
    }
    
    const promocoesFormatadas = quartosPromocao.map(q => ({
      id: q.id,
      nome: q.tipo?.nome || `Quarto ${q.numero}`,
      foto: q.tipo?.foto || "img/quarto1.png",
      preco: q.tipo?.preco || 0,
      precoPromocional: q.tipo?.precoPromocional || q.tipo?.preco || 0,
      descricao: q.tipo?.descricao || "Descrição em breve",
      descricaoPromocao: q.tipo?.descricaoPromocao || "Oferta especial!",
      desconto: q.tipo?.preco && q.tipo?.precoPromocional ? 
        Math.round(((q.tipo.preco - q.tipo.precoPromocional) / q.tipo.preco) * 100) : 0
    }));
    
    container.innerHTML = promocoesFormatadas.map((quarto, index) => `
      <div class="promo-card" style="background: linear-gradient(135deg, rgba(255,68,68,0.15), rgba(212,175,55,0.05)); border: 2px solid #ff4444; border-radius: 15px; padding: 20px; text-align: center; width: 320px; position: relative; transition: all 0.3s;">
        <div class="promo-badge" style="position: absolute; top: -10px; right: 20px; background: #ff4444; color: white; padding: 5px 15px; border-radius: 20px; font-weight: bold; font-size: 14px;">-${quarto.desconto}%</div>
        <div style="width: 100%; height: 160px; overflow: hidden; border-radius: 10px; margin-bottom: 15px;">
          <img src="${quarto.foto}" alt="${quarto.nome}" style="width: 100%; height: 100%; object-fit: cover; transition: transform 0.5s;">
        </div>
        <h3 style="color: #d4af37; font-size: 22px; margin-bottom: 10px;">${quarto.nome}</h3>
        <p style="color: #ccc; font-size: 13px; margin: 10px 0; line-height: 1.4;">${quarto.descricao.substring(0, 80)}...</p>
        <div style="margin: 15px 0;">
          <div style="font-size: 14px; color: #999; text-decoration: line-through;">De: R$ ${Number(quarto.preco).toFixed(2)}</div>
          <div style="font-size: 28px; color: #ff4444; font-weight: bold;">Por: R$ ${Number(quarto.precoPromocional).toFixed(2)}</div>
          <div style="font-size: 12px; color: #4fc58a;">/diária</div>
        </div>
        <div style="background: rgba(255,68,68,0.2); padding: 8px; border-radius: 5px; margin: 10px 0;">
          <i class="fas fa-gift" style="color:#ff4444;"></i>
          <span style="font-size: 12px; color: #ff4444;">${quarto.descricaoPromocao}</span>
        </div>
        <div class="promo-valid" style="margin-top: 10px; font-size: 11px; color: #ff4444;">🔥 Válido por tempo limitado</div>
        <button class="btn-reservar-promocao" data-quarto-id="${quarto.id}" style="margin-top: 15px; width: 100%; padding: 12px; background: #ff4444; color: white; border: none; border-radius: 5px; cursor: pointer; font-weight: bold; transition: all 0.3s;">
          🔥 GARANTIR ESTA OFERTA →
        </button>
      </div>
    `).join('');
    
    document.querySelectorAll('.btn-reservar-promocao').forEach(btn => {
      btn.addEventListener('click', function() {
        localStorage.setItem('quartoSelecionado', this.dataset.quartoId);
        window.location.href = "check-in.html";
      });
    });
    
    console.log("✅ Promoções carregadas com sucesso!");
    
  } catch (erro) {
    console.error("❌ Erro ao carregar promoções:", erro);
    const container = document.getElementById('promocoesContainer');
    if (container) {
      container.innerHTML = '<div class="loading" style="color:red;">Erro ao carregar promoções.</div>';
    }
  }
}

// ========== CARREGAR ÁREAS ==========
async function carregarAreas() {
  console.log("🔍 Buscando áreas de lazer...");
  try {
    const response = await fetch(`${API_URL}/areas`);
    const areas = await response.json();
    console.log("✅ Áreas encontradas:", areas);
    
    const container = document.getElementById('areasContainer');
    if (!container) return;
    
    if (!areas || areas.length === 0) {
      container.innerHTML = '<div class="loading">Nenhuma área de lazer cadastrada.</div>';
      return;
    }
    
    container.innerHTML = areas.map((area, index) => `
      <div class="area-card" data-aos="zoom-in" data-aos-delay="${(index + 1) * 100}" style="background: rgba(255,255,255,0.05); backdrop-filter: blur(10px); border-radius: 15px; overflow: hidden; text-align: center; transition: all 0.4s; border: 1px solid rgba(212, 175, 55, 0.2);">
        <div class="area-card-img" style="overflow: hidden; height: 180px;">
          <img src="${area.foto || 'https://via.placeholder.com/400x300?text=Area+de+Lazer'}" alt="${area.nome}" style="width:100%; height:100%; object-fit:cover; transition: transform 0.5s;">
        </div>
        <div class="area-icon" style="font-size: 40px; margin-top: 15px;">${area.icone || '🎯'}</div>
        <h3 style="color: #d4af37; font-size: 20px; margin: 10px 0;">${area.nome}</h3>
        <p style="color: #ccc; font-size: 14px; line-height: 1.5; padding: 0 15px;">${area.descricao || 'Descrição em breve...'}</p>
        ${area.horario ? `<div style="margin-top:10px; margin-bottom:15px; font-size:12px; color:#d4af37;">🕐 ${area.horario}</div>` : ''}
      </div>
    `).join('');
    
  } catch (erro) {
    console.error("❌ Erro ao carregar áreas:", erro);
    const container = document.getElementById('areasContainer');
    if (container) {
      container.innerHTML = '<div class="loading" style="color:red;">Erro ao carregar áreas de lazer.</div>';
    }
  }
}

// ========== SMOOTH SCROLL ==========
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  });
});

// ========== EFEITO DE FADE NAS SEÇÕES ==========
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

// ========== INICIALIZAR ==========
console.log("🚀 Inicializando home.js...");
carregarQuartos();
carregarPromocoes();
carregarAreas();

// Forçar recarregamento das promoções após 2 segundos
setTimeout(() => {
  console.log("🔄 Forçando recarregamento das promoções...");
  carregarPromocoes();
}, 2000); 