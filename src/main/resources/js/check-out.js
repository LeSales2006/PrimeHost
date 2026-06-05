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

// Dados dos quartos (sincronizados com o check-in)
let quartosData = [
  { numero: 101, tipo: "Prime 1", locatario: "", cpf: "", telefone: "", email: "", dataCheckin: "", dataCheckout: "", status: "disponivel", statusLabel: "Disponível", statusClass: "status-disponivel" },
  { numero: 102, tipo: "Prime 1", locatario: "", cpf: "", telefone: "", email: "", dataCheckin: "", dataCheckout: "", status: "disponivel", statusLabel: "Disponível", statusClass: "status-disponivel" },
  { numero: 103, tipo: "Prime 1", locatario: "Letícia Sales da Silva", cpf: "555.555.555-55", telefone: "(11) 98888-8888", email: "leticia@email.com", dataCheckin: "26/04/2026", dataCheckout: "28/04/2026", status: "ocupado", statusLabel: "Ocupado", statusClass: "status-ocupado" },
  { numero: 104, tipo: "Comum 1", locatario: "João Silva", cpf: "111.111.111-11", telefone: "(11) 97777-7777", email: "joao@email.com", dataCheckin: "26/04/2026", dataCheckout: "27/04/2026", status: "ocupado", statusLabel: "Ocupado", statusClass: "status-ocupado" },
  { numero: 105, tipo: "Comum 2", locatario: "", cpf: "", telefone: "", email: "", dataCheckin: "", dataCheckout: "", status: "disponivel", statusLabel: "Disponível", statusClass: "status-disponivel" },
  { numero: 106, tipo: "Comum 3", locatario: "", cpf: "", telefone: "", email: "", dataCheckin: "", dataCheckout: "", status: "disponivel", statusLabel: "Disponível", statusClass: "status-disponivel" },
  { numero: 201, tipo: "Prime 2", locatario: "Jadir Mendoça", cpf: "222.222.222-22", telefone: "(11) 96666-6666", email: "jadir@email.com", dataCheckin: "28/04/2026", dataCheckout: "30/04/2026", status: "reservado", statusLabel: "Reservado", statusClass: "status-reservado" },
  { numero: 202, tipo: "Prime 2", locatario: "", cpf: "", telefone: "", email: "", dataCheckin: "", dataCheckout: "", status: "limpeza", statusLabel: "Em Limpeza", statusClass: "status-limpeza" },
  { numero: 203, tipo: "Prime 3", locatario: "", cpf: "", telefone: "", email: "", dataCheckin: "", dataCheckout: "", status: "disponivel", statusLabel: "Disponível", statusClass: "status-disponivel" },
  { numero: 204, tipo: "Comum 4", locatario: "", cpf: "", telefone: "", email: "", dataCheckin: "", dataCheckout: "", status: "disponivel", statusLabel: "Disponível", statusClass: "status-disponivel" },
  { numero: 205, tipo: "Comum 5", locatario: "", cpf: "", telefone: "", email: "", dataCheckin: "", dataCheckout: "", status: "disponivel", statusLabel: "Disponível", statusClass: "status-disponivel" },
  { numero: 206, tipo: "Comum 6", locatario: "", cpf: "", telefone: "", email: "", dataCheckin: "", dataCheckout: "", status: "limpeza", statusLabel: "Em Limpeza", statusClass: "status-limpeza" }
];

let filtroTipo = "todos";
let searchTerm = "";
let quartoSelecionado = null;

// Obter tipos únicos
function getTiposUnicos() {
  const tipos = [...new Set(quartosData.map(q => q.tipo))];
  return tipos.sort();
}

// Renderizar filtros de tipo
function renderFiltrosTipo() {
  const tiposContainer = document.getElementById("filtrosTipo");
  if (!tiposContainer) return;

  const tipos = getTiposUnicos();
  tiposContainer.innerHTML = `
    <button class="tipo-btn active" data-tipo="todos">Todos os Tipos</button>
    ${tipos.map(tipo => `<button class="tipo-btn" data-tipo="${tipo}">${tipo}</button>`).join('')}
  `;

  document.querySelectorAll(".tipo-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tipo-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      filtroTipo = btn.dataset.tipo;
      renderTabela();
    });
  });
}

// Renderizar tabela (apenas ocupados)
function renderTabela() {
  const tbody = document.getElementById("tabelaBody");
  const totalSpan = document.getElementById("totalOcupados");
  if (!tbody) return;

  let ocupados = quartosData.filter(q => q.status === "ocupado");

  if (filtroTipo !== "todos") {
    ocupados = ocupados.filter(q => q.tipo === filtroTipo);
  }

  if (searchTerm) {
    const term = searchTerm.toLowerCase();
    ocupados = ocupados.filter(q => 
      q.numero.toString().includes(term) ||
      q.tipo.toLowerCase().includes(term) ||
      q.locatario.toLowerCase().includes(term) ||
      q.cpf.includes(term) ||
      q.telefone.includes(term)
    );
  }

  if (totalSpan) totalSpan.textContent = `${ocupados.length} ocupados`;

  if (ocupados.length === 0) {
    tbody.innerHTML = `<tr><td colspan="9" style="text-align: center;">Nenhum quarto ocupado no momento</td></tr>`;
    return;
  }

  tbody.innerHTML = ocupados.map(quarto => `
    <tr>
      <td>${quarto.numero}</td>
      <td>${quarto.tipo}</td>
      <td>${quarto.locatario}</td>
      <td>${quarto.cpf}</td>
      <td>${quarto.telefone}</td>
      <td>${quarto.dataCheckin}</td>
      <td>${quarto.dataCheckout}</td>
      <td><span class="status-badge status-ocupado">Ocupado</span></td>
      <td>
        <button class="btn-acao" onclick="verDetalhes(${quarto.numero})">
          <i class="fas fa-user-circle"></i> Detalhes
        </button>
        <button class="btn-acao btn-outline" onclick="confirmarCheckout(${quarto.numero})">
          <i class="fas fa-sign-out-alt"></i> Check-out
        </button>
      </td>
     `
  ).join("");
}

// Calcular diárias e valor total
function calcularDiarias(dataCheckin, dataCheckout, tipoQuarto) {
  const [diaIni, mesIni, anoIni] = dataCheckin.split('/');
  const [diaFim, mesFim, anoFim] = dataCheckout.split('/');
  
  const inicio = new Date(anoIni, mesIni - 1, diaIni);
  const fim = new Date(anoFim, mesFim - 1, diaFim);
  
  const diffTime = Math.abs(fim - inicio);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  // Preços por tipo
  const precos = {
    "Prime 1": 350,
    "Prime 2": 290,
    "Prime 3": 420,
    "Comum 1": 200,
    "Comum 2": 180,
    "Comum 3": 160,
    "Comum 4": 150,
    "Comum 5": 140,
    "Comum 6": 130
  };
  
  const valorDiaria = precos[tipoQuarto] || 200;
  const valorTotal = diffDays * valorDiaria;
  
  return { dias: diffDays, valorDiaria, valorTotal };
}

// Confirmar check-out
function confirmarCheckout(numero) {
  const quarto = quartosData.find(q => q.numero === numero);
  if (!quarto || quarto.status !== "ocupado") return;
  
  quartoSelecionado = quarto;
  const { dias, valorDiaria, valorTotal } = calcularDiarias(quarto.dataCheckin, quarto.dataCheckout, quarto.tipo);
  
  const modal = document.getElementById("modalCheckout");
  const modalBody = document.getElementById("modalBody");
  
  modalBody.innerHTML = `
    <div class="confirmacao-checkout">
      <p><i class="fas fa-user"></i> <strong>Hóspede:</strong> ${quarto.locatario}</p>
      <p><i class="fas fa-door-open"></i> <strong>Quarto:</strong> ${quarto.numero} - ${quarto.tipo}</p>
      <p><i class="fas fa-calendar-check"></i> <strong>Check-in:</strong> ${quarto.dataCheckin}</p>
      <p><i class="fas fa-calendar-times"></i> <strong>Check-out:</strong> ${quarto.dataCheckout}</p>
      
      <div class="resumo-valores">
        <h4><i class="fas fa-receipt"></i> Resumo da Estadia</h4>
        <p><strong>Diárias:</strong> ${dias} ${dias === 1 ? 'diária' : 'diárias'}</p>
        <p><strong>Valor por diária:</strong> R$ ${valorDiaria.toFixed(2)}</p>
        <hr style="margin: 10px 0;">
        <p><strong>Valor Total:</strong> <span class="valor-total">R$ ${valorTotal.toFixed(2)}</span></p>
      </div>
      
      <p style="margin-top: 20px; color: #666;"><i class="fas fa-info-circle"></i> Após confirmar, o quarto será liberado para novas reservas.</p>
    </div>
  `;
  
  modal.style.display = "flex";
}

// Realizar check-out
function realizarCheckout() {
  if (!quartoSelecionado) return;
  
  const nome = quartoSelecionado.locatario;
  const numero = quartoSelecionado.numero;
  
  // Resetar dados do quarto
  quartoSelecionado.locatario = "";
  quartoSelecionado.cpf = "";
  quartoSelecionado.telefone = "";
  quartoSelecionado.email = "";
  quartoSelecionado.dataCheckin = "";
  quartoSelecionado.dataCheckout = "";
  quartoSelecionado.status = "disponivel";
  quartoSelecionado.statusLabel = "Disponível";
  quartoSelecionado.statusClass = "status-disponivel";
  
  renderTabela();
  document.getElementById("modalCheckout").style.display = "none";
  alert(`✅ Check-out realizado com sucesso!\n\nHóspede: ${nome}\nQuarto: ${numero}\nO quarto agora está disponível para novas reservas.`);
  quartoSelecionado = null;
}

// Ver detalhes do hóspede
function verDetalhes(numero) {
  const quarto = quartosData.find(q => q.numero === numero);
  if (!quarto) return;
  
  const modal = document.getElementById("modalDetalhes");
  const modalBody = document.getElementById("modalDetalhesBody");
  
  modalBody.innerHTML = `
    <div class="detalhes-hospede">
      <p><i class="fas fa-user"></i> <strong>Nome:</strong> ${quarto.locatario}</p>
      <p><i class="fas fa-id-card"></i> <strong>CPF:</strong> ${quarto.cpf}</p>
      <p><i class="fas fa-phone"></i> <strong>Telefone:</strong> ${quarto.telefone}</p>
      <p><i class="fas fa-envelope"></i> <strong>E-mail:</strong> ${quarto.email}</p>
      <p><i class="fas fa-door-open"></i> <strong>Quarto:</strong> ${quarto.numero} - ${quarto.tipo}</p>
      <p><i class="fas fa-calendar-check"></i> <strong>Check-in:</strong> ${quarto.dataCheckin}</p>
      <p><i class="fas fa-calendar-times"></i> <strong>Check-out:</strong> ${quarto.dataCheckout}</p>
    </div>
  `;
  
  modal.style.display = "flex";
}

// Fechar modais
document.querySelectorAll(".modal-close, .modal-close-detalhes").forEach(btn => {
  btn?.addEventListener("click", () => {
    document.getElementById("modalCheckout")?.style.display = "none";
    document.getElementById("modalDetalhes")?.style.display = "none";
    quartoSelecionado = null;
  });
});

document.getElementById("btnFecharModal")?.addEventListener("click", () => {
  document.getElementById("modalCheckout").style.display = "none";
  quartoSelecionado = null;
});

document.getElementById("btnFecharDetalhes")?.addEventListener("click", () => {
  document.getElementById("modalDetalhes").style.display = "none";
});

document.getElementById("btnConfirmarCheckout")?.addEventListener("click", () => {
  realizarCheckout();
});

window.addEventListener("click", (e) => {
  if (e.target === document.getElementById("modalCheckout")) {
    document.getElementById("modalCheckout").style.display = "none";
    quartoSelecionado = null;
  }
  if (e.target === document.getElementById("modalDetalhes")) {
    document.getElementById("modalDetalhes").style.display = "none";
  }
});

// Busca
document.getElementById("searchInput")?.addEventListener("input", (e) => {
  searchTerm = e.target.value;
  renderTabela();
});

// Inicializar
renderFiltrosTipo();
renderTabela();