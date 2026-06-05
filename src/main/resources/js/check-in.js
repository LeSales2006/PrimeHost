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

// Dados dos quartos (simulando banco de dados)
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

let reservasAtuais = [...quartosData];
let filtroStatus = "todos";
let filtroTipo = "todos";
let searchTerm = "";

// Obter tipos únicos de quartos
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

// Renderizar tabela
function renderTabela() {
  const tbody = document.getElementById("tabelaBody");
  if (!tbody) return;

  let filtered = [...reservasAtuais];

  if (filtroStatus !== "todos") {
    filtered = filtered.filter(q => q.status === filtroStatus);
  }

  if (filtroTipo !== "todos") {
    filtered = filtered.filter(q => q.tipo === filtroTipo);
  }

  if (searchTerm) {
    const term = searchTerm.toLowerCase();
    filtered = filtered.filter(q => 
      q.numero.toString().includes(term) ||
      q.tipo.toLowerCase().includes(term) ||
      q.locatario.toLowerCase().includes(term) ||
      q.cpf.includes(term) ||
      q.telefone.includes(term)
    );
  }

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="9" style="text-align: center;">Nenhum resultado encontrado</td></tr>`;
    return;
  }

  tbody.innerHTML = filtered.map(quarto => `
    <tr>
      <td>${quarto.numero}</td>
      <td>${quarto.tipo}</td>
      <td>${quarto.locatario || "-"}</td>
      <td>${quarto.cpf || "-"}</td>
      <td>${quarto.telefone || "-"}</td>
      <td>${quarto.dataCheckin || "-"}</td>
      <td>${quarto.dataCheckout || "-"}</td>
      <td><span class="status-badge ${quarto.statusClass}">${quarto.statusLabel}</span></td>
      <td>
        <button class="btn-acao" onclick="verDetalhes(${quarto.numero})">
          <i class="fas fa-eye"></i> Ver detalhes
        </button>
       </td>
     `
  ).join("");
}

// Função para salvar cadastro do locatário
function salvarCadastroLocatario(numero) {
  const quarto = reservasAtuais.find(q => q.numero === numero);
  if (!quarto) return;

  const nome = document.getElementById("modalNome")?.value;
  const cpf = document.getElementById("modalCpf")?.value;
  const telefone = document.getElementById("modalTelefone")?.value;
  const email = document.getElementById("modalEmail")?.value;
  const dataCheckin = document.getElementById("modalDataCheckin")?.value;
  const dataCheckout = document.getElementById("modalDataCheckout")?.value;

  if (!nome || !cpf || !telefone || !email || !dataCheckin || !dataCheckout) {
    alert("❌ Por favor, preencha todos os campos!");
    return;
  }

  const cpfLimpo = cpf.replace(/\D/g, '');
  if (cpfLimpo.length !== 11) {
    alert("❌ CPF inválido! Digite 11 números.");
    return;
  }

  // Validar datas
  const checkinDate = new Date(dataCheckin);
  const checkoutDate = new Date(dataCheckout);
  if (checkoutDate <= checkinDate) {
    alert("❌ A data de check-out deve ser posterior à data de check-in!");
    return;
  }

  // Formatar datas para exibição
  const formatarData = (data) => {
    const [ano, mes, dia] = data.split('-');
    return `${dia}/${mes}/${ano}`;
  };

  quarto.locatario = nome;
  quarto.cpf = cpf;
  quarto.telefone = telefone;
  quarto.email = email;
  quarto.dataCheckin = formatarData(dataCheckin);
  quarto.dataCheckout = formatarData(dataCheckout);
  quarto.status = "ocupado";
  quarto.statusLabel = "Ocupado";
  quarto.statusClass = "status-ocupado";

  renderTabela();
  document.getElementById("modalDetalhes").style.display = "none";
  alert(`✅ Check-in realizado com sucesso para ${nome}!\n📅 Check-in: ${quarto.dataCheckin}\n📅 Check-out: ${quarto.dataCheckout}`);
}

// Ver detalhes do quarto
function verDetalhes(numero) {
  const quarto = reservasAtuais.find(q => q.numero === numero);
  if (!quarto) return;

  const modal = document.getElementById("modalDetalhes");
  const modalBody = document.getElementById("modalBody");

  // Quarto disponível - Formulário completo
  if (quarto.status === "disponivel") {
    modalBody.innerHTML = `
      <div class="form-cadastro-locatario">
        <h4 style="color: #d4af37; margin-bottom: 20px;"><i class="fas fa-user-plus"></i> Cadastrar Locatário</h4>
        
        <div class="form-group">
          <label><i class="fas fa-user"></i> Nome Completo *</label>
          <input type="text" id="modalNome" placeholder="Digite o nome completo" required>
        </div>
        
        <div class="form-group">
          <label><i class="fas fa-id-card"></i> CPF *</label>
          <input type="text" id="modalCpf" placeholder="000.000.000-00" maxlength="14" required>
        </div>
        
        <div class="form-group">
          <label><i class="fas fa-phone"></i> Telefone *</label>
          <input type="tel" id="modalTelefone" placeholder="(00) 00000-0000" maxlength="15" required>
        </div>
        
        <div class="form-group">
          <label><i class="fas fa-envelope"></i> E-mail *</label>
          <input type="email" id="modalEmail" placeholder="exemplo@email.com" required>
        </div>
        
        <div class="form-row">
          <div class="form-group half">
            <label><i class="fas fa-calendar-check"></i> Data Check-in *</label>
            <input type="date" id="modalDataCheckin" required>
          </div>
          <div class="form-group half">
            <label><i class="fas fa-calendar-times"></i> Data Check-out *</label>
            <input type="date" id="modalDataCheckout" required>
          </div>
        </div>
        
        <div class="info-quarto" style="margin-top: 20px; padding: 15px; background: #f5f5f5; border-radius: 10px;">
          <p><strong><i class="fas fa-door-open"></i> Quarto:</strong> ${quarto.numero}</p>
          <p><strong><i class="fas fa-bed"></i> Tipo:</strong> ${quarto.tipo}</p>
          <p><strong><i class="fas fa-tag"></i> Status:</strong> <span style="color: #4fc58a;">Disponível para check-in</span></p>
        </div>
      </div>
    `;

    // Máscaras
    document.getElementById("modalCpf")?.addEventListener("input", function(e) {
      let value = e.target.value.replace(/\D/g, '');
      if (value.length <= 11) {
        value = value.replace(/^(\d{3})(\d)/, "$1.$2");
        value = value.replace(/^(\d{3})\.(\d{3})(\d)/, "$1.$2.$3");
        value = value.replace(/\.(\d{3})(\d)/, ".$1-$2");
        e.target.value = value;
      }
    });

    document.getElementById("modalTelefone")?.addEventListener("input", function(e) {
      let value = e.target.value.replace(/\D/g, '');
      if (value.length <= 11) {
        if (value.length === 11) {
          value = value.replace(/^(\d{2})(\d{5})(\d{4})/, "($1) $2-$3");
        } else if (value.length === 10) {
          value = value.replace(/^(\d{2})(\d{4})(\d{4})/, "($1) $2-$3");
        } else if (value.length >= 7) {
          value = value.replace(/^(\d{2})(\d{4,5})/, "($1) $2");
        }
        e.target.value = value;
      }
    });

    // Data mínima para check-in (hoje)
    const hoje = new Date().toISOString().split('T')[0];
    const checkinInput = document.getElementById("modalDataCheckin");
    const checkoutInput = document.getElementById("modalDataCheckout");
    
    if (checkinInput) {
      checkinInput.min = hoje;
      checkinInput.addEventListener("change", function() {
        if (checkoutInput) {
          checkoutInput.min = this.value;
          if (checkoutInput.value && checkoutInput.value <= this.value) {
            checkoutInput.value = "";
          }
        }
      });
    }
    
    if (checkoutInput) {
      checkoutInput.min = hoje;
    }

    const btnConfirmar = document.getElementById("btnConfirmarCheckin");
    if (btnConfirmar) {
      btnConfirmar.style.display = "block";
      btnConfirmar.textContent = "✅ Confirmar Check-in";
      btnConfirmar.onclick = () => salvarCadastroLocatario(quarto.numero);
    }

  } 
  // Quarto reservado
  else if (quarto.status === "reservado") {
    modalBody.innerHTML = `
      <div class="info-reserva">
        <h4 style="color: #d4af37; margin-bottom: 20px;"><i class="fas fa-hourglass-half"></i> Reserva Pendente</h4>
        
        <div class="info-quarto">
          <p><i class="fas fa-door-open"></i> <strong>Nº Quarto:</strong> ${quarto.numero}</p>
          <p><i class="fas fa-bed"></i> <strong>Tipo:</strong> ${quarto.tipo}</p>
          <p><i class="fas fa-user"></i> <strong>Locatário:</strong> ${quarto.locatario}</p>
          <p><i class="fas fa-id-card"></i> <strong>CPF:</strong> ${quarto.cpf}</p>
          <p><i class="fas fa-phone"></i> <strong>Telefone:</strong> ${quarto.telefone}</p>
          <p><i class="fas fa-envelope"></i> <strong>E-mail:</strong> ${quarto.email}</p>
          <p><i class="fas fa-calendar-check"></i> <strong>Data Check-in:</strong> ${quarto.dataCheckin}</p>
          <p><i class="fas fa-calendar-times"></i> <strong>Data Check-out:</strong> ${quarto.dataCheckout}</p>
        </div>
        
        <div class="status-info" style="margin-top: 20px; padding: 15px; background: #fff3cd; border-radius: 10px;">
          <p style="color: #856404;"><i class="fas fa-clock"></i> Status: Reservado - Aguardando check-in</p>
        </div>
      </div>
    `;
    
    const btnConfirmar = document.getElementById("btnConfirmarCheckin");
    if (btnConfirmar) {
      btnConfirmar.style.display = "block";
      btnConfirmar.textContent = "🏨 Confirmar Check-in";
      btnConfirmar.onclick = () => {
        if (confirm(`Confirmar check-in para ${quarto.locatario} no Quarto ${quarto.numero}?`)) {
          quarto.status = "ocupado";
          quarto.statusLabel = "Ocupado";
          quarto.statusClass = "status-ocupado";
          renderTabela();
          modal.style.display = "none";
          alert(`✅ Check-in de ${quarto.locatario} confirmado com sucesso!\n📅 Check-out: ${quarto.dataCheckout}`);
        }
      };
    }
  }
  // Quarto ocupado
  else if (quarto.status === "ocupado") {
    modalBody.innerHTML = `
      <div class="info-ocupado">
        <h4 style="color: #db3b4f; margin-bottom: 20px;"><i class="fas fa-user-check"></i> Check-in Realizado</h4>
        
        <div class="info-quarto">
          <p><i class="fas fa-door-open"></i> <strong>Nº Quarto:</strong> ${quarto.numero}</p>
          <p><i class="fas fa-bed"></i> <strong>Tipo:</strong> ${quarto.tipo}</p>
          <p><i class="fas fa-user"></i> <strong>Locatário:</strong> ${quarto.locatario}</p>
          <p><i class="fas fa-id-card"></i> <strong>CPF:</strong> ${quarto.cpf}</p>
          <p><i class="fas fa-phone"></i> <strong>Telefone:</strong> ${quarto.telefone}</p>
          <p><i class="fas fa-envelope"></i> <strong>E-mail:</strong> ${quarto.email}</p>
          <p><i class="fas fa-calendar-check"></i> <strong>Data Check-in:</strong> ${quarto.dataCheckin}</p>
          <p><i class="fas fa-calendar-times"></i> <strong>Data Check-out:</strong> ${quarto.dataCheckout}</p>
        </div>
        
        <div class="status-info" style="margin-top: 20px; padding: 15px; background: #f8d7da; border-radius: 10px;">
          <p style="color: #721c24;"><i class="fas fa-bed"></i> Status: Quarto ocupado até ${quarto.dataCheckout}</p>
        </div>
      </div>
    `;
    const btnConfirmar = document.getElementById("btnConfirmarCheckin");
    if (btnConfirmar) btnConfirmar.style.display = "none";
  }
  // Quarto em limpeza
  else if (quarto.status === "limpeza") {
    modalBody.innerHTML = `
      <div class="info-limpeza">
        <h4 style="color: #4078ce; margin-bottom: 20px;"><i class="fas fa-broom"></i> Em Manutenção/Limpeza</h4>
        
        <div class="info-quarto">
          <p><i class="fas fa-door-open"></i> <strong>Nº Quarto:</strong> ${quarto.numero}</p>
          <p><i class="fas fa-bed"></i> <strong>Tipo:</strong> ${quarto.tipo}</p>
        </div>
        
        <div class="status-info" style="margin-top: 20px; padding: 15px; background: #d1ecf1; border-radius: 10px;">
          <p style="color: #0c5460;"><i class="fas fa-clock"></i> Status: Quarto em limpeza/manutenção</p>
          <p style="font-size: 14px; margin-top: 10px;">Previsão de liberação em breve.</p>
        </div>
      </div>
    `;
    const btnConfirmar = document.getElementById("btnConfirmarCheckin");
    if (btnConfirmar) btnConfirmar.style.display = "none";
  }

  modal.style.display = "flex";
}

// Fechar modal
document.querySelector(".modal-close")?.addEventListener("click", () => {
  document.getElementById("modalDetalhes").style.display = "none";
});

document.getElementById("btnFecharModal")?.addEventListener("click", () => {
  document.getElementById("modalDetalhes").style.display = "none";
});

window.addEventListener("click", (e) => {
  const modal = document.getElementById("modalDetalhes");
  if (e.target === modal) {
    modal.style.display = "none";
  }
});

// Filtros por status
document.querySelectorAll(".tab-btn").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
    btn.classList.add("active");

    const tab = btn.dataset.tab;
    switch (tab) {
      case "quartos":
        filtroStatus = "todos";
        break;
      case "reservados":
        filtroStatus = "reservado";
        break;
      case "ocupados":
        filtroStatus = "ocupado";
        break;
      case "limpeza":
        filtroStatus = "limpeza";
        break;
    }
    renderTabela();
  });
});

// Busca
document.getElementById("searchInput")?.addEventListener("input", (e) => {
  searchTerm = e.target.value;
  renderTabela();
});

// Inicializar
renderFiltrosTipo();
renderTabela();