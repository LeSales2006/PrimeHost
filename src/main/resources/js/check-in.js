// check-in.js - Versão com API

const API_BASE = "http://localhost:8080/api";

let quartos = [];
let quartosOriginal = [];
let reservasAtivas = [];
let quartoSelecionado = null;
let filtroStatusAtivo = "todos";
let termoBusca = "";

// Inicializar AOS
AOS.init({ duration: 1000, once: true, offset: 100 });

// Header scroll
window.addEventListener("scroll", () => {
    const header = document.querySelector("header");
    if (window.scrollY > 50) header.classList.add("scrolled");
    else header.classList.remove("scrolled");
});

// Inicializar
document.addEventListener("DOMContentLoaded", () => {
    carregarTodosQuartos();
    carregarReservasAtivas();
    initTabs();
    initSearch();
});

// Carregar todos os quartos
async function carregarTodosQuartos() {
    try {
        const response = await fetch(`${API_BASE}/quartos`);
        if (!response.ok) throw new Error("Erro ao buscar quartos");
        
        quartosOriginal = await response.json();
        aplicarFiltros();
    } catch (erro) {
        console.error(erro);
        alert("Erro ao carregar quartos.");
    }
}

// Carregar reservas ativas (para ocupados)
async function carregarReservasAtivas() {
    try {
        const response = await fetch(`${API_BASE}/ocupados`);
        if (!response.ok) throw new Error("Erro ao buscar reservas ativas");
        
        reservasAtivas = await response.json();
        aplicarFiltros();
    } catch (erro) {
        console.error(erro);
    }
}

// Aplicar filtros
function aplicarFiltros() {
    let filtrados = [...quartosOriginal];
    
    if (filtroStatusAtivo !== "todos") {
        filtrados = filtrados.filter(q => q.status === filtroStatusAtivo);
    }
    
    if (termoBusca) {
        filtrados = filtrados.filter(q => q.numero.toString().includes(termoBusca));
    }
    
    quartos = filtrados;
    renderTabela();
}

// Inicializar abas
function initTabs() {
    const tabs = document.querySelectorAll(".tab-btn");
    
    tabs.forEach(tab => {
        tab.addEventListener("click", () => {
            tabs.forEach(t => t.classList.remove("active"));
            tab.classList.add("active");
            
            const tabId = tab.dataset.tab;
            switch(tabId) {
                case "todos":
                    filtroStatusAtivo = "todos";
                    break;
                case "quartos":
                    filtroStatusAtivo = "disponivel";
                    break;
                case "reservados":
                    filtroStatusAtivo = "reservado";
                    break;
                case "ocupados":
                    filtroStatusAtivo = "ocupado";
                    break;
                case "limpeza":
                    filtroStatusAtivo = "limpeza";
                    break;
                default:
                    filtroStatusAtivo = "todos";
            }
            
            aplicarFiltros();
        });
    });
}

// Inicializar busca
function initSearch() {
    const searchInput = document.getElementById("searchInput");
    if (searchInput) {
        searchInput.addEventListener("input", (e) => {
            termoBusca = e.target.value.toLowerCase();
            aplicarFiltros();
        });
    }
}

// Renderizar tabela
function renderTabela() {
    const tbody = document.getElementById("tabelaBody");
    if (!tbody) return;
    
    tbody.innerHTML = "";
    
    if (quartos.length === 0) {
        tbody.innerHTML = `<tr><td colspan="9" style="text-align:center;">Nenhum quarto encontrado.</td></tr>`;
        return;
    }
    
    const statusMap = {
        disponivel: { label: "Disponível", class: "status-disponivel" },
        ocupado: { label: "Ocupado", class: "status-ocupado" },
        reservado: { label: "Reservado", class: "status-reservado" },
        limpeza: { label: "Em Limpeza", class: "status-limpeza" }
    };
    
    quartos.forEach(quarto => {
        const statusInfo = statusMap[quarto.status] || { label: quarto.status, class: "status-disponivel" };
        
        // Buscar dados da reserva se o quarto estiver ocupado
        const isOcupado = quarto.status === "ocupado";
        const reserva = reservasAtivas.find(r => r.quarto?.id === quarto.id);
        const hospede = reserva?.hospede;
        
        let botoes = "";
        if (quarto.status === "disponivel") {
            botoes = `<button class="btn-acao" onclick="abrirModal(${quarto.id})">Check-in</button>`;
        } else if (quarto.status === "limpeza") {
            botoes = `<button class="btn-acao btn-outline" onclick="marcarComoDisponivel(${quarto.id})">
                        <i class="fas fa-broom"></i> Marcar Disponível
                      </button>`;
        } else if (quarto.status === "ocupado") {
            botoes = `<button class="btn-acao" disabled style="opacity:0.5; cursor:not-allowed;">
                        Check-in não disponível
                      </button>`;
        } else {
            botoes = `<button class="btn-acao" disabled style="opacity:0.5; cursor:not-allowed;">Indisponível</button>`;
        }
        
        tbody.innerHTML += `
            <tr>
                <td>${quarto.numero}</td>
                <td>${quarto.tipo?.nome || "-"}</td>
                <td>${isOcupado ? (hospede?.nome || "-") : "-"}</td>
                <td>${isOcupado ? (hospede?.cpf || "-") : "-"}</td>
                <td>${isOcupado ? (hospede?.telefone || "-") : "-"}</td>
                <td>${isOcupado ? formatarData(reserva?.dataCheckin) : "-"}</td>
                <td>${isOcupado ? formatarData(reserva?.dataCheckout) : "-"}</td>
                <td><span class="status-badge ${statusInfo.class}">${statusInfo.label}</span></td>
                <td>${botoes}</td>
            </tr>
        `;
    });
}

// Marcar quarto como disponível
async function marcarComoDisponivel(quartoId) {
    if (!confirm("Confirmar que a limpeza foi concluída? O quarto voltará a ficar disponível para novos check-ins.")) {
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE}/admin/quartos/${quartoId}/status?status=disponivel`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" }
        });
        
        if (!response.ok) {
            const erro = await response.text();
            throw new Error(erro);
        }
        
        alert("Quarto marcado como disponível com sucesso!");
        await carregarTodosQuartos();
        await carregarReservasAtivas();
        
    } catch (erro) {
        console.error(erro);
        alert("Erro ao marcar quarto como disponível: " + erro.message);
    }
}

// Abrir modal de check-in
function abrirModal(id) {
    quartoSelecionado = quartos.find(q => q.id === id);
    if (!quartoSelecionado) return;
    
    const modal = document.getElementById("modalDetalhes");
    const modalBody = document.getElementById("modalBody");
    
    modalBody.innerHTML = `
        <div class="form-cadastro-locatario">
            <h4>Check-in Quarto ${quartoSelecionado.numero}</h4>
            
            <div class="form-group">
                <label>Nome *</label>
                <input type="text" id="nomeHospede" required>
            </div>
            
            <div class="form-group">
                <label>CPF *</label>
                <input type="text" id="cpf" required>
            </div>
            
            <div class="form-group">
                <label>Telefone *</label>
                <input type="text" id="telefone" required>
            </div>
            
            <div class="form-group">
                <label>Email</label>
                <input type="email" id="email">
            </div>
            
            <div class="form-group">
                <label>Data Check-in *</label>
                <input type="date" id="dataCheckin" required>
            </div>
            
            <div class="form-group">
                <label>Data Check-out *</label>
                <input type="date" id="dataCheckout" required>
            </div>
        </div>
    `;
    
    const hoje = new Date().toISOString().split("T")[0];
    const dataCheckin = document.getElementById("dataCheckin");
    const dataCheckout = document.getElementById("dataCheckout");
    
    dataCheckin.min = hoje;
    dataCheckin.addEventListener("change", function() {
        dataCheckout.min = this.value;
    });
    
    modal.style.display = "flex";
    
    const btn = document.getElementById("btnConfirmarCheckin");
    btn.style.display = "block";
    btn.onclick = realizarCheckin;
}

// Realizar check-in
async function realizarCheckin() {
    if (!quartoSelecionado) return;
    
    const dataCheckin = document.getElementById("dataCheckin").value;
    const dataCheckout = document.getElementById("dataCheckout").value;
    
    if (!dataCheckin || !dataCheckout) {
        alert("Preencha as datas de check-in e check-out!");
        return;
    }
    
    if (dataCheckout <= dataCheckin) {
        alert("A data de check-out deve ser posterior à data de check-in!");
        return;
    }
    
    const dados = {
        quartoId: quartoSelecionado.id,
        nomeHospede: document.getElementById("nomeHospede").value,
        cpf: document.getElementById("cpf").value,
        telefone: document.getElementById("telefone").value,
        email: document.getElementById("email").value,
        dataCheckin: dataCheckin,
        dataCheckout: dataCheckout
    };
    
    if (!dados.nomeHospede || !dados.cpf || !dados.telefone) {
        alert("Preencha nome, CPF e telefone do hóspede!");
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE}/checkin`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(dados)
        });
        
        if (!response.ok) {
            const erro = await response.text();
            throw new Error(erro);
        }
        
        alert("Check-in realizado com sucesso!");
        fecharModal();
        
        await carregarTodosQuartos();
        await carregarReservasAtivas();
        
    } catch (erro) {
        console.error(erro);
        alert("Erro ao realizar check-in: " + erro.message);
    }
}

// Fechar modal
function fecharModal() {
    const modal = document.getElementById("modalDetalhes");
    if (modal) modal.style.display = "none";
    quartoSelecionado = null;
}

document.querySelector(".modal-close")?.addEventListener("click", fecharModal);
document.getElementById("btnFecharModal")?.addEventListener("click", fecharModal);

window.addEventListener("click", e => {
    const modal = document.getElementById("modalDetalhes");
    if (e.target === modal) fecharModal();
});

// Formatar data
function formatarData(dataISO) {
    if (!dataISO) return "-";
    const partes = dataISO.split("-");
    if (partes.length !== 3) return dataISO;
    return `${partes[2]}/${partes[1]}/${partes[0]}`;
}