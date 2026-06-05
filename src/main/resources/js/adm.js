// adm.js - COMPLETO E CORRIGIDO

// Inicializar AOS
AOS.init({ duration: 1000, once: true, offset: 100 });

// Header scroll effect
window.addEventListener('scroll', function() {
  const header = document.querySelector('header');
  if (window.scrollY > 50) header.classList.add('scrolled');
  else header.classList.remove('scrolled');
});

// ==================== CONTROLE DE ABAS ====================
function initTabs() {
  const tabBtns = document.querySelectorAll('.tab-btn');
  const sections = document.querySelectorAll('.admin-section');
  
  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      // Remove active de todos os botões
      tabBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      
      // Esconde todas as seções
      sections.forEach(section => section.classList.remove('active-section'));
      
      // Mostra a seção correspondente
      const tabId = btn.dataset.tab;
      const targetSection = document.getElementById(tabId);
      if (targetSection) {
        targetSection.classList.add('active-section');
      }
    });
  });
}

// ==================== DADOS (localStorage) ====================
let tiposQuartos = [];
let quartos = [];
let areasLazer = [];
let nextTipoId = 4;
let nextQuartoId = 8;
let nextAreaId = 4;
let itemToDelete = null;
let deleteType = null;

// Carregar dados do localStorage
function carregarDados() {
  const savedTipos = localStorage.getItem('tiposQuartos');
  const savedQuartos = localStorage.getItem('quartos');
  const savedAreas = localStorage.getItem('areasLazer');

  if (savedTipos) {
    tiposQuartos = JSON.parse(savedTipos);
    nextTipoId = Math.max(...tiposQuartos.map(t => t.id), 0) + 1;
  } else {
    tiposQuartos = [
      { id: 1, nome: "Prime 1", foto: "img/quarto1.png", preco: 350, descricao: "Suíte luxuosa com vista panorâmica, cama king size, hidromassagem, ar condicionado, frigobar gourmet e Wi-Fi de alta velocidade.", capacidade: 2, camas: "1 King" },
      { id: 2, nome: "Prime 2", foto: "img/quarto2.png", preco: 290, descricao: "Espaço amplo com varanda, ar condicionado, frigobar gourmet, TV 50', e vista para o jardim.", capacidade: 3, camas: "1 Queen + 1 Solteiro" },
      { id: 3, nome: "Prime 3", foto: "img/quarto3.png", preco: 420, descricao: "Duas camas queen size, piscina privativa, área de lazer infantil, home theater e cozinha compacta.", capacidade: 4, camas: "2 Queen" }
    ];
    nextTipoId = 4;
  }

  if (savedQuartos) {
    quartos = JSON.parse(savedQuartos);
    nextQuartoId = Math.max(...quartos.map(q => q.id), 0) + 1;
  } else {
    quartos = [
      { id: 1, numero: 101, tipoId: 1, status: "disponivel" },
      { id: 2, numero: 102, tipoId: 1, status: "disponivel" },
      { id: 3, numero: 103, tipoId: 1, status: "ocupado" },
      { id: 4, numero: 104, tipoId: 2, status: "ocupado" },
      { id: 5, numero: 105, tipoId: 2, status: "disponivel" },
      { id: 6, numero: 201, tipoId: 3, status: "reservado" },
      { id: 7, numero: 202, tipoId: 3, status: "limpeza" }
    ];
    nextQuartoId = 8;
  }

  if (savedAreas) {
    areasLazer = JSON.parse(savedAreas);
    nextAreaId = Math.max(...areasLazer.map(a => a.id), 0) + 1;
  } else {
    areasLazer = [
      { id: 1, nome: "Piscina Infinity", foto: "https://images.unsplash.com/photo-1575429198097-0414ec08e8cd?w=400", descricao: "Piscina aquecida com borda infinita e bar molhado, vista deslumbrante para o mar.", horario: "08h às 22h", icone: "🏊‍♂️" },
      { id: 2, nome: "Spa Zen", foto: "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=400", descricao: "Massagens relaxantes, sauna seca, ofurô e tratamentos exclusivos com profissionais qualificados.", horario: "09h às 21h", icone: "💆‍♀️" },
      { id: 3, nome: "Academia Premium", foto: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=400", descricao: "Equipamentos de última geração com personal trainer disponível.", horario: "06h às 23h", icone: "🏋️‍♂️" }
    ];
    nextAreaId = 4;
  }

  salvarDados();
}

function salvarDados() {
  localStorage.setItem('tiposQuartos', JSON.stringify(tiposQuartos));
  localStorage.setItem('quartos', JSON.stringify(quartos));
  localStorage.setItem('areasLazer', JSON.stringify(areasLazer));
}

// ==================== RENDERIZAÇÃO ====================

// Renderizar Tipos de Quartos
function renderTiposQuartos() {
  const grid = document.getElementById('tiposQuartosGrid');
  if (!grid) return;

  if (tiposQuartos.length === 0) {
    grid.innerHTML = '<div style="text-align: center; padding: 50px;">Nenhum tipo de quarto cadastrado. Clique em "Novo Tipo de Quarto" para adicionar.</div>';
    return;
  }

  grid.innerHTML = tiposQuartos.map(tipo => `
    <div class="tipo-card">
      <div class="tipo-card-img">
        <img src="${tipo.foto}" alt="${tipo.nome}" onerror="this.src='img/quarto1.png'">
      </div>
      <div class="tipo-card-content">
        <h3>${tipo.nome}</h3>
        <div class="tipo-preco">R$ ${tipo.preco.toFixed(2)}<span style="font-size: 14px;">/diária</span></div>
        <div class="tipo-info">
          <span><i class="fas fa-users"></i> ${tipo.capacidade} pessoas</span>
          <span><i class="fas fa-bed"></i> ${tipo.camas}</span>
        </div>
        <div class="tipo-descricao">${tipo.descricao.substring(0, 100)}${tipo.descricao.length > 100 ? '...' : ''}</div>
        <div class="card-actions">
          <button class="btn-edit" onclick="editarTipoQuarto(${tipo.id})"><i class="fas fa-edit"></i> Editar</button>
          <button class="btn-delete" onclick="confirmarExclusao('tipo', ${tipo.id}, '${tipo.nome}')"><i class="fas fa-trash"></i> Excluir</button>
        </div>
      </div>
    </div>
  `).join('');
}

// Renderizar Quartos na Tabela
function renderQuartos() {
  const tbody = document.getElementById('quartosTableBody');
  const filtroTipo = document.getElementById('filtroTipoQuarto')?.value || 'todos';
  const filtroStatus = document.getElementById('filtroStatusQuarto')?.value || 'todos';
  const searchTerm = document.getElementById('searchQuarto')?.value.toLowerCase() || '';

  let filtered = [...quartos];

  if (filtroTipo !== 'todos') {
    filtered = filtered.filter(q => q.tipoId === parseInt(filtroTipo));
  }
  if (filtroStatus !== 'todos') {
    filtered = filtered.filter(q => q.status === filtroStatus);
  }
  if (searchTerm) {
    filtered = filtered.filter(q => q.numero.toString().includes(searchTerm));
  }

  if (filtered.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5" style="text-align: center;">Nenhum quarto encontrado</td></tr>';
    return;
  }

  const statusMap = {
    disponivel: { label: 'Disponível', class: 'status-disponivel' },
    ocupado: { label: 'Ocupado', class: 'status-ocupado' },
    reservado: { label: 'Reservado', class: 'status-reservado' },
    limpeza: { label: 'Em Limpeza', class: 'status-limpeza' }
  };

  tbody.innerHTML = filtered.map(quarto => {
    const tipo = tiposQuartos.find(t => t.id === quarto.tipoId);
    return `
      <tr>
        <td>${quarto.numero}</td>
        <td>${tipo ? tipo.nome : 'Desconhecido'}</td>
        <td><span class="status-badge ${statusMap[quarto.status]?.class || 'status-disponivel'}">${statusMap[quarto.status]?.label || quarto.status}</span></td>
        <td>${quarto.locatarioAtual || '-'}</td>
        <td>
          <button class="btn-icon btn-edit-icon" onclick="editarQuarto(${quarto.id})" title="Editar"><i class="fas fa-edit"></i></button>
          <button class="btn-icon btn-delete-icon" onclick="confirmarExclusao('quarto', ${quarto.id}, 'Quarto ${quarto.numero}')" title="Excluir"><i class="fas fa-trash"></i></button>
        </td>
      </tr>
    `;
  }).join('');
}

// Atualizar filtro de tipos nos selects
function atualizarFiltroTipos() {
  const filtroSelect = document.getElementById('filtroTipoQuarto');
  const quartoTipoSelect = document.getElementById('quartoTipo');
  
  if (filtroSelect) {
    filtroSelect.innerHTML = '<option value="todos">Todos os tipos</option>' + 
      tiposQuartos.map(t => `<option value="${t.id}">${t.nome}</option>`).join('');
  }
  
  if (quartoTipoSelect) {
    quartoTipoSelect.innerHTML = tiposQuartos.map(t => `<option value="${t.id}">${t.nome}</option>`).join('');
  }
}

// Renderizar Áreas de Lazer
function renderAreasLazer() {
  const grid = document.getElementById('areasLazerGrid');
  if (!grid) return;

  if (areasLazer.length === 0) {
    grid.innerHTML = '<div style="text-align: center; padding: 50px;">Nenhuma área de lazer cadastrada. Clique em "Nova Área" para adicionar.</div>';
    return;
  }

  grid.innerHTML = areasLazer.map(area => `
    <div class="area-card">
      <div class="area-card-img">
        <img src="${area.foto}" alt="${area.nome}" onerror="this.src='https://via.placeholder.com/400x200?text=Area+Lazer'">
      </div>
      <div class="area-card-content">
        <h3><span style="font-size: 24px;">${area.icone || '🎯'}</span> ${area.nome}</h3>
        <div class="tipo-info">
          <span><i class="fas fa-clock"></i> ${area.horario || 'Consultar'}</span>
        </div>
        <div class="area-descricao">${area.descricao.substring(0, 100)}${area.descricao.length > 100 ? '...' : ''}</div>
        <div class="card-actions">
          <button class="btn-edit" onclick="editarAreaLazer(${area.id})"><i class="fas fa-edit"></i> Editar</button>
          <button class="btn-delete" onclick="confirmarExclusao('area', ${area.id}, '${area.nome}')"><i class="fas fa-trash"></i> Excluir</button>
        </div>
      </div>
    </div>
  `).join('');
}

// ==================== CRUD TIPOS DE QUARTOS ====================
function abrirModalTipoQuarto(editar = false, dados = null) {
  const modal = document.getElementById('modalTipoQuarto');
  const title = document.getElementById('modalTipoTitle');
  
  if (editar && dados) {
    title.innerHTML = '<i class="fas fa-edit"></i> Editar Tipo de Quarto';
    document.getElementById('tipoQuartoId').value = dados.id;
    document.getElementById('tipoNome').value = dados.nome;
    document.getElementById('tipoFoto').value = dados.foto;
    document.getElementById('tipoPreco').value = dados.preco;
    document.getElementById('tipoDescricao').value = dados.descricao;
    document.getElementById('tipoCapacidade').value = dados.capacidade;
    document.getElementById('tipoCamas').value = dados.camas;
  } else {
    title.innerHTML = '<i class="fas fa-bed"></i> Cadastrar Tipo de Quarto';
    document.getElementById('formTipoQuarto').reset();
    document.getElementById('tipoQuartoId').value = '';
    document.getElementById('tipoCapacidade').value = 2;
  }
  
  modal.style.display = 'flex';
}

function editarTipoQuarto(id) {
  const tipo = tiposQuartos.find(t => t.id === id);
  if (tipo) abrirModalTipoQuarto(true, tipo);
}

function salvarTipoQuarto() {
  const id = document.getElementById('tipoQuartoId').value;
  const nome = document.getElementById('tipoNome').value;
  const foto = document.getElementById('tipoFoto').value;
  const preco = parseFloat(document.getElementById('tipoPreco').value);
  const descricao = document.getElementById('tipoDescricao').value;
  const capacidade = parseInt(document.getElementById('tipoCapacidade').value);
  const camas = document.getElementById('tipoCamas').value;

  if (!nome || !foto || isNaN(preco) || !descricao) {
    alert('❌ Por favor, preencha todos os campos obrigatórios!');
    return;
  }

  if (id) {
    // Editar
    const index = tiposQuartos.findIndex(t => t.id === parseInt(id));
    if (index !== -1) {
      tiposQuartos[index] = { ...tiposQuartos[index], nome, foto, preco, descricao, capacidade, camas };
      alert('✅ Tipo de quarto atualizado com sucesso!');
    }
  } else {
    // Criar novo
    const novoTipo = {
      id: nextTipoId++,
      nome,
      foto,
      preco,
      descricao,
      capacidade,
      camas
    };
    tiposQuartos.push(novoTipo);
    alert('✅ Tipo de quarto cadastrado com sucesso!');
  }

  salvarDados();
  renderTiposQuartos();
  atualizarFiltroTipos();
  renderQuartos();
  fecharModal('modalTipoQuarto');
}

// ==================== CRUD QUARTOS ====================
function abrirModalQuarto(editar = false, dados = null) {
  atualizarFiltroTipos();
  const modal = document.getElementById('modalQuarto');
  
  if (editar && dados) {
    document.getElementById('quartoId').value = dados.id;
    document.getElementById('quartoNumero').value = dados.numero;
    document.getElementById('quartoTipo').value = dados.tipoId;
    document.getElementById('quartoStatus').value = dados.status;
  } else {
    document.getElementById('formQuarto').reset();
    document.getElementById('quartoId').value = '';
  }
  
  modal.style.display = 'flex';
}

function editarQuarto(id) {
  const quarto = quartos.find(q => q.id === id);
  if (quarto) abrirModalQuarto(true, quarto);
}

function salvarQuarto() {
  const id = document.getElementById('quartoId').value;
  const numero = parseInt(document.getElementById('quartoNumero').value);
  const tipoId = parseInt(document.getElementById('quartoTipo').value);
  const status = document.getElementById('quartoStatus').value;

  if (!numero || !tipoId) {
    alert('❌ Preencha o número do quarto e selecione um tipo!');
    return;
  }

  // Verificar se número já existe (exceto ao editar)
  const existe = quartos.some(q => q.numero === numero && q.id !== parseInt(id));
  if (existe) {
    alert('❌ Já existe um quarto com este número!');
    return;
  }

  if (id) {
    // Editar
    const index = quartos.findIndex(q => q.id === parseInt(id));
    if (index !== -1) {
      quartos[index] = { ...quartos[index], numero, tipoId, status };
      alert('✅ Quarto atualizado com sucesso!');
    }
  } else {
    // Criar novo
    const novoQuarto = {
      id: nextQuartoId++,
      numero,
      tipoId,
      status,
      locatarioAtual: ''
    };
    quartos.push(novoQuarto);
    alert('✅ Quarto cadastrado com sucesso!');
  }

  salvarDados();
  renderQuartos();
  fecharModal('modalQuarto');
}

// ==================== CRUD ÁREAS DE LAZER ====================
function abrirModalAreaLazer(editar = false, dados = null) {
  const modal = document.getElementById('modalAreaLazer');
  const title = document.getElementById('modalAreaTitle');
  
  if (editar && dados) {
    title.innerHTML = '<i class="fas fa-edit"></i> Editar Área de Lazer';
    document.getElementById('areaId').value = dados.id;
    document.getElementById('areaNome').value = dados.nome;
    document.getElementById('areaFoto').value = dados.foto;
    document.getElementById('areaDescricao').value = dados.descricao;
    document.getElementById('areaHorario').value = dados.horario || '';
    document.getElementById('areaIcone').value = dados.icone || '';
  } else {
    title.innerHTML = '<i class="fas fa-swimmer"></i> Cadastrar Área de Lazer';
    document.getElementById('formAreaLazer').reset();
    document.getElementById('areaId').value = '';
  }
  
  modal.style.display = 'flex';
}

function editarAreaLazer(id) {
  const area = areasLazer.find(a => a.id === id);
  if (area) abrirModalAreaLazer(true, area);
}

function salvarAreaLazer() {
  const id = document.getElementById('areaId').value;
  const nome = document.getElementById('areaNome').value;
  const foto = document.getElementById('areaFoto').value;
  const descricao = document.getElementById('areaDescricao').value;
  const horario = document.getElementById('areaHorario').value;
  const icone = document.getElementById('areaIcone').value;

  if (!nome || !foto || !descricao) {
    alert('❌ Preencha nome, foto e descrição!');
    return;
  }

  if (id) {
    const index = areasLazer.findIndex(a => a.id === parseInt(id));
    if (index !== -1) {
      areasLazer[index] = { ...areasLazer[index], nome, foto, descricao, horario, icone };
      alert('✅ Área de lazer atualizada com sucesso!');
    }
  } else {
    const novaArea = {
      id: nextAreaId++,
      nome,
      foto,
      descricao,
      horario,
      icone: icone || '🎯'
    };
    areasLazer.push(novaArea);
    alert('✅ Área de lazer cadastrada com sucesso!');
  }

  salvarDados();
  renderAreasLazer();
  fecharModal('modalAreaLazer');
}

// ==================== EXCLUSÃO ====================
function confirmarExclusao(tipo, id, nome) {
  itemToDelete = { tipo, id };
  const modal = document.getElementById('modalConfirmDelete');
  const message = document.getElementById('deleteMessage');
  message.textContent = `${nome}`;
  modal.style.display = 'flex';
}

document.getElementById('confirmDeleteBtn')?.addEventListener('click', () => {
  if (!itemToDelete) return;
  
  const { tipo, id } = itemToDelete;
  
  if (tipo === 'tipo') {
    // Verificar se existem quartos usando este tipo
    const quartosUsando = quartos.filter(q => q.tipoId === id);
    if (quartosUsando.length > 0) {
      alert(`❌ Não é possível excluir este tipo de quarto pois existem ${quartosUsando.length} quarto(s) associados a ele.`);
      fecharModal('modalConfirmDelete');
      itemToDelete = null;
      return;
    }
    tiposQuartos = tiposQuartos.filter(t => t.id !== id);
    renderTiposQuartos();
    atualizarFiltroTipos();
    renderQuartos();
    alert('✅ Tipo de quarto excluído com sucesso!');
  } 
  else if (tipo === 'quarto') {
    quartos = quartos.filter(q => q.id !== id);
    renderQuartos();
    alert('✅ Quarto excluído com sucesso!');
  } 
  else if (tipo === 'area') {
    areasLazer = areasLazer.filter(a => a.id !== id);
    renderAreasLazer();
    alert('✅ Área de lazer excluída com sucesso!');
  }
  
  salvarDados();
  fecharModal('modalConfirmDelete');
  itemToDelete = null;
});

// ==================== UTILITÁRIOS ====================
function fecharModal(modalId) {
  document.getElementById(modalId).style.display = 'none';
}

// Fechar modais ao clicar fora
window.addEventListener('click', (e) => {
  const modais = ['modalTipoQuarto', 'modalQuarto', 'modalAreaLazer', 'modalConfirmDelete'];
  modais.forEach(modalId => {
    const modal = document.getElementById(modalId);
    if (e.target === modal) modal.style.display = 'none';
  });
});

// Event listeners dos filtros
document.getElementById('filtroTipoQuarto')?.addEventListener('change', () => renderQuartos());
document.getElementById('filtroStatusQuarto')?.addEventListener('change', () => renderQuartos());
document.getElementById('searchQuarto')?.addEventListener('input', () => renderQuartos());

// ==================== INICIALIZAÇÃO ====================
function init() {
  carregarDados();
  initTabs();
  renderTiposQuartos();
  renderQuartos();
  renderAreasLazer();
  atualizarFiltroTipos();
  
  // Forçar a primeira aba como ativa
  document.querySelector('.tab-btn.active')?.click();
}

init();