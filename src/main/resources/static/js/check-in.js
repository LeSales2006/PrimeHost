// check-in.js - Versão completa com reservas futuras em quartos ocupados

const API_URL = "http://localhost:8080/api";

let quartos = [];
let quartosOriginal = [];
let reservasAtivas = [];
let reservasFuturas = [];
let quartoSelecionado = null;
let filtroStatusAtivo = "todos";
let termoBusca = "";
let tiposQuartos = [];
let todasReservas = [];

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
    carregarTiposQuartos();
    carregarTodosQuartos();
    carregarReservasAtivas();
    carregarReservasFuturas();
    carregarTodasReservas();
    initTabs();
    initSearch();
});

// ========== CARREGAR DADOS ==========

async function carregarTiposQuartos() {
    try {
        const response = await fetch(`${API_URL}/admin/tipos`);
        if (!response.ok) throw new Error("Erro ao buscar tipos");
        tiposQuartos = await response.json();
        console.log("✅ Tipos carregados:", tiposQuartos.length);
    } catch (erro) {
        console.error("Erro ao carregar tipos:", erro);
    }
}

async function carregarTodosQuartos() {
    try {
        const response = await fetch(`${API_URL}/quartos`);
        if (!response.ok) throw new Error("Erro ao buscar quartos");
        quartosOriginal = await response.json();
        console.log("✅ Quartos carregados:", quartosOriginal.length);
        aplicarFiltros();
    } catch (erro) {
        console.error(erro);
        alert("Erro ao carregar quartos.");
    }
}

async function carregarReservasAtivas() {
    try {
        const response = await fetch(`${API_URL}/ocupados`);
        if (!response.ok) throw new Error("Erro ao buscar reservas ativas");
        reservasAtivas = await response.json();
        console.log("🟢 Reservas ativas:", reservasAtivas.length);
        aplicarFiltros();
    } catch (erro) {
        console.error(erro);
        reservasAtivas = [];
    }
}

async function carregarReservasFuturas() {
    try {
        const response = await fetch(`${API_URL}/reservas/futuras`);
        if (!response.ok) throw new Error("Erro ao buscar reservas futuras");
        reservasFuturas = await response.json();
        console.log("📅 Reservas futuras:", reservasFuturas.length);
        aplicarFiltros();
    } catch (erro) {
        console.error(erro);
        reservasFuturas = [];
    }
}

async function carregarTodasReservas() {
    try {
        const response = await fetch(`${API_URL}/reservas/todas`);
        if (!response.ok) throw new Error("Erro ao buscar todas as reservas");
        todasReservas = await response.json();
        console.log("📋 Todas as reservas:", todasReservas.length);
    } catch (erro) {
        console.error("Erro ao carregar todas as reservas:", erro);
        todasReservas = [];
    }
}

// ========== FUNÇÕES DE PREÇO ==========

function getPrecoQuarto(quartoId) {
    const quarto = quartosOriginal.find(q => q.id === quartoId);
    if (!quarto || !quarto.tipo) return { preco: 0, temPromocao: false, precoPromocional: null, descricaoPromocao: null };
    
    const tipo = tiposQuartos.find(t => t.id === quarto.tipo.id);
    if (!tipo) return { preco: 0, temPromocao: false, precoPromocional: null, descricaoPromocao: null };
    
    return {
        preco: tipo.preco,
        temPromocao: tipo.temPromocao === true,
        precoPromocional: tipo.precoPromocional,
        descricaoPromocao: tipo.descricaoPromocao,
        nome: tipo.nome
    };
}

function calcularValorTotal(dataCheckin, dataCheckout, precoNormal, precoPromocional, temPromocao) {
    if (!dataCheckin || !dataCheckout) return 0;
    const inicio = new Date(dataCheckin);
    const fim = new Date(dataCheckout);
    const diffTime = Math.abs(fim - inicio);
    const diarias = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    if (diarias === 0) return 0;
    const precoDiaria = (temPromocao && precoPromocional) ? precoPromocional : precoNormal;
    return diarias * precoDiaria;
}

function calcularDiarias(dataCheckin, dataCheckout) {
    if (!dataCheckin || !dataCheckout) return 0;
    const inicio = new Date(dataCheckin);
    const fim = new Date(dataCheckout);
    const diffTime = Math.abs(fim - inicio);
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
}

// ========== VERIFICAR DISPONIBILIDADE PARA RESERVA FUTURA ==========

async function verificarDisponibilidadeReserva(quartoId, dataCheckin, dataCheckout) {
    try {
        // Buscar reservas ativas (ocupadas) para este quarto
        const reservaAtiva = reservasAtivas.find(r => r.quarto?.id === quartoId);
        
        if (reservaAtiva) {
            // Se o quarto está ocupado, verificar se a nova reserva é após o check-out atual
            const dataCheckoutAtual = reservaAtiva.dataCheckout;
            if (dataCheckin <= dataCheckoutAtual) {
                return { disponivel: false, motivo: `Quarto ocupado até ${formatarData(dataCheckoutAtual)}` };
            }
        }
        
        // Verificar conflito com outras reservas futuras
        const reservaConflitante = reservasFuturas.find(r => 
            r.quarto?.id === quartoId && 
            ((dataCheckin >= r.dataCheckin && dataCheckin < r.dataCheckout) ||
             (dataCheckout > r.dataCheckin && dataCheckout <= r.dataCheckout) ||
             (dataCheckin <= r.dataCheckin && dataCheckout >= r.dataCheckout))
        );
        
        if (reservaConflitante) {
            return { disponivel: false, motivo: `Já existe reserva para este período (${formatarData(reservaConflitante.dataCheckin)} a ${formatarData(reservaConflitante.dataCheckout)})` };
        }
        
        return { disponivel: true, motivo: null };
        
    } catch (erro) {
        console.error("Erro ao verificar disponibilidade:", erro);
        return { disponivel: true, motivo: null };
    }
}

// ========== FILTROS ==========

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

function initTabs() {
    const tabs = document.querySelectorAll(".tab-btn");
    
    tabs.forEach(tab => {
        tab.addEventListener("click", () => {
            tabs.forEach(t => t.classList.remove("active"));
            tab.classList.add("active");
            
            const tabId = tab.dataset.tab;
            
            if (tabId === "todas-reservas") {
                renderTabelaReservas();
            } else {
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
            }
        });
    });
}

function initSearch() {
    const searchInput = document.getElementById("searchInput");
    if (searchInput) {
        searchInput.addEventListener("input", (e) => {
            termoBusca = e.target.value.toLowerCase();
            aplicarFiltros();
        });
    }
}

// ========== RENDERIZAÇÃO DA TABELA DE QUARTOS ==========

function renderTabela() {
    const tbody = document.getElementById("tabelaBody");
    if (!tbody) return;
    
    tbody.innerHTML = "";
    
    if (quartos.length === 0) {
        tbody.innerHTML = `<tr><td colspan="9" style="text-align:center;">Nenhum quarto encontrado.穷穷</tr>`;
        return;
    }
    
    quartos.forEach(quarto => {
        const reservaFutura = reservasFuturas.find(r => r.quarto?.id === quarto.id);
        const reservaAtiva = reservasAtivas.find(r => r.quarto?.id === quarto.id);
        
        let statusLabel = "";
        let statusClass = "";
        let dadosHospede = null;
        let dataCheckinExibir = "-";
        let dataCheckoutExibir = "-";
        let botoes = "";
        
        if (reservaAtiva) {
            statusLabel = "🟢 Ocupado";
            statusClass = "status-ocupado";
            dadosHospede = reservaAtiva.hospede;
            dataCheckinExibir = formatarData(reservaAtiva.dataCheckin);
            dataCheckoutExibir = formatarData(reservaAtiva.dataCheckout);
            // Permitir reserva futura mesmo em quarto ocupado
            botoes = `
                <button class="btn-acao" disabled style="opacity:0.5;">Ocupado até ${formatarData(reservaAtiva.dataCheckout)}</button>
                <button class="btn-acao" onclick="abrirModalReservaOcupado(${quarto.id}, ${quarto.numero}, '${reservaAtiva.dataCheckout}')" style="background:#d4af37; margin-top:5px;">
                    <i class="fas fa-calendar-plus"></i> Reservar (após check-out)
                </button>
            `;
        }
        else if (reservaFutura) {
            statusLabel = "📅 Possui reserva futura";
            statusClass = "status-reservado";
            dadosHospede = reservaFutura.hospede;
            dataCheckinExibir = formatarData(reservaFutura.dataCheckin);
            dataCheckoutExibir = formatarData(reservaFutura.dataCheckout);
            botoes = `
                <button class="btn-acao" onclick="abrirModal(${quarto.id})" style="background:#4fc58a; margin-right:5px;">
                    <i class="fas fa-sign-in-alt"></i> Check-in
                </button>
                <button class="btn-acao" onclick="abrirModalReserva(${quarto.id}, ${quarto.numero})" style="background:#d4af37;">
                    <i class="fas fa-calendar-plus"></i> Reservar (outra data)
                </button>
            `;
        }
        else {
            switch(quarto.status) {
                case "disponivel":
                    statusLabel = "🟢 Disponível";
                    statusClass = "status-disponivel";
                    botoes = `
                        <button class="btn-acao" onclick="abrirModal(${quarto.id})" style="background:#4fc58a; margin-right:5px;">
                            <i class="fas fa-sign-in-alt"></i> Check-in
                        </button>
                        <button class="btn-acao" onclick="abrirModalReserva(${quarto.id}, ${quarto.numero})" style="background:#d4af37;">
                            <i class="fas fa-calendar-plus"></i> Reservar
                        </button>
                    `;
                    break;
                case "limpeza":
                    statusLabel = "🧹 Em Limpeza";
                    statusClass = "status-limpeza";
                    botoes = `
                        <button class="btn-acao" onclick="marcarComoDisponivel(${quarto.id})" style="background:#4078ce; color:white;">
                            <i class="fas fa-broom"></i> Marcar Disponível
                        </button>
                        <button class="btn-acao" onclick="abrirModalReserva(${quarto.id}, ${quarto.numero})" style="background:#d4af37; margin-top:5px;">
                            <i class="fas fa-calendar-plus"></i> Reservar
                        </button>
                    `;
                    break;
                case "ocupado":
                    statusLabel = "🔴 Ocupado";
                    statusClass = "status-ocupado";
                    botoes = `<button class="btn-acao" disabled>Ocupado</button>`;
                    break;
                default:
                    statusLabel = quarto.status;
                    statusClass = "status-disponivel";
                    botoes = `<button class="btn-acao" disabled>Indisponível</button>`;
            }
        }
        
        tbody.innerHTML += `
            <tr>
                <td>${quarto.numero}
                <td>${quarto.tipo?.nome || "-"}
                <td>${dadosHospede?.nome || "-"}
                <td>${dadosHospede?.cpf || "-"}
                <td>${dadosHospede?.telefone || "-"}
                <td>${dataCheckinExibir}
                <td>${dataCheckoutExibir}
                <td><span class="status-badge ${statusClass}">${statusLabel}</span>
                <td>${botoes}
            </tr>
        `;
    });
}

// ========== RENDERIZAÇÃO DA TABELA DE RESERVAS ==========

// Renderizar tabela de TODAS as reservas
function renderTabelaReservas() {
    const tbody = document.getElementById("tabelaBody");
    if (!tbody) return;
    
    tbody.innerHTML = "";
    
    if (todasReservas.length === 0) {
        tbody.innerHTML = `<tr><td colspan="9" style="text-align:center;">Nenhuma reserva encontrada.穷穷</tr>`;
        return;
    }
    
    const statusMap = {
        "ativa": { label: "🟢 Ocupado", class: "status-ocupado" },
        "reservado": { label: "📅 Reservado", class: "status-reservado" },
        "cancelada": { label: "❌ Cancelada", class: "status-cancelada" }
    };
    
    // Filtrar apenas reservas (excluir qualquer outro status)
    const apenasReservas = todasReservas.filter(reserva => 
        reserva.status === "reservado" || 
        reserva.status === "ativa" || 
        reserva.status === "cancelada"
    );
    
    if (apenasReservas.length === 0) {
        tbody.innerHTML = `<tr><td colspan="9" style="text-align:center;">Nenhuma reserva cadastrada.穷穷</tr>`;
        return;
    }
    
    // Ordenar por data de check-in (mais recente primeiro)
    const reservasOrdenadas = [...apenasReservas].sort((a, b) => 
        new Date(b.dataCheckin) - new Date(a.dataCheckin)
    );
    
    reservasOrdenadas.forEach(reserva => {
        const statusInfo = statusMap[reserva.status] || { label: reserva.status, class: "status-disponivel" };
        const quarto = reserva.quarto;
        const hospede = reserva.hospede;
        
        let botoes = "";
        
        if (reserva.status === "reservado") {
            botoes = `
                <button class="btn-acao" onclick="confirmarCheckinDaReserva(${reserva.id}, ${quarto?.id})" style="background:#4fc58a; color:white; margin-right:5px;">
                    <i class="fas fa-check-circle"></i> Confirmar Check-in
                </button>
                <button class="btn-acao" onclick="excluirReserva(${reserva.id})" style="background:#db3b4f; color:white;">
                    <i class="fas fa-trash"></i> Excluir Reserva
                </button>
            `;
        } 
        else if (reserva.status === "ativa") {
            botoes = `<button class="btn-acao" disabled style="opacity:0.5;">🟢 Ocupado</button>`;
        } 
        else if (reserva.status === "cancelada") {
            botoes = `<button class="btn-acao" disabled style="opacity:0.5;">❌ Cancelada</button>`;
        }
        
        tbody.innerHTML += `
            <tr>
                <td>${quarto?.numero || "-"}
                <td>${quarto?.tipo?.nome || "-"}
                <td>${hospede?.nome || "-"}
                <td>${hospede?.cpf || "-"}
                <td>${hospede?.telefone || "-"}
                <td>${formatarData(reserva.dataCheckin)}
                <td>${formatarData(reserva.dataCheckout)}
                <td><span class="status-badge ${statusInfo.class}">${statusInfo.label}</span>
                <td>${botoes}
            </tr>
        `;
    });
}

// ========== FUNÇÕES DE RESERVA E CHECK-IN ==========

// Função para abrir modal de reserva em quarto ocupado (após check-out)
function abrirModalReservaOcupado(quartoId, quartoNumero, dataCheckoutAtual) {
    quartoSelecionado = quartosOriginal.find(q => q.id === quartoId);
    if (!quartoSelecionado) return;
    
    const precoInfo = getPrecoQuarto(quartoSelecionado.id);
    const temPromocao = precoInfo.temPromocao && precoInfo.precoPromocional;
    
    // Data mínima = dia após o check-out atual
    const dataMinima = new Date(dataCheckoutAtual);
    dataMinima.setDate(dataMinima.getDate() + 1);
    const dataMinimaStr = dataMinima.toISOString().split("T")[0];
    const dataSugerida = dataMinimaStr;
    const dataSugeridaSaida = new Date(dataMinima);
    dataSugeridaSaida.setDate(dataSugeridaSaida.getDate() + 1);
    const dataSugeridaSaidaStr = dataSugeridaSaida.toISOString().split("T")[0];
    
    const modal = document.getElementById("modalDetalhes");
    const modalBody = document.getElementById("modalBody");
    
    modalBody.innerHTML = `
        <div class="form-cadastro-locatario">
            <h4 style="color: #d4af37;">📅 Reserva Futura - Quarto ${quartoNumero}</h4>
            <div style="background:#fff3cd; padding:10px; margin-bottom:15px; border-left:4px solid #ff4444;">
                ⚠️ Este quarto está ocupado até <strong>${formatarData(dataCheckoutAtual)}</strong><br>
                Reservas permitidas apenas a partir de <strong>${formatarData(dataMinimaStr)}</strong>
            </div>
            ${temPromocao ? `<div style="background:#fff3cd; padding:10px; margin-bottom:15px; border-left:4px solid #ff4444;">
                <strong style="color:#ff4444;">🔥 PROMOÇÃO!</strong> ${precoInfo.descricaoPromocao || 'Aproveite o desconto!'}<br>
                <span style="text-decoration:line-through;">R$ ${precoInfo.preco.toFixed(2)}</span> → 
                <strong style="color:#ff4444;">R$ ${precoInfo.precoPromocional.toFixed(2)}</strong>/diária
            </div>` : `<div style="background:#e8f5e9; padding:10px; margin-bottom:15px;">💰 Preço: R$ ${precoInfo.preco.toFixed(2)}/diária</div>`}
            
            <div class="form-group"><label>Nome *</label><input type="text" id="nomeHospede" required></div>
            <div class="form-group"><label>CPF *</label><input type="text" id="cpf" maxlength="14" required></div>
            <div class="form-group"><label>Telefone *</label><input type="text" id="telefone" maxlength="15" required></div>
            <div class="form-group"><label>E-mail</label><input type="email" id="email"></div>
            <div class="form-row">
                <div class="form-group half">
                    <label>Data Check-in *</label>
                    <input type="date" id="dataCheckin" required min="${dataMinimaStr}">
                </div>
                <div class="form-group half">
                    <label>Data Check-out *</label>
                    <input type="date" id="dataCheckout" required>
                </div>
            </div>
            <div id="resumoValores"></div>
            <div id="avisoDisponibilidade" style="display:none;" class="aviso"></div>
        </div>
    `;
    
    const dataCheckin = document.getElementById("dataCheckin");
    const dataCheckout = document.getElementById("dataCheckout");
    
    dataCheckin.value = dataSugerida;
    dataCheckin.min = dataMinimaStr;
    
    dataCheckin.addEventListener("change", async () => {
        dataCheckout.min = dataCheckin.value;
        const disponibilidade = await verificarDisponibilidadeReserva(quartoId, dataCheckin.value, dataCheckout.value);
        if (!disponibilidade.disponivel) {
            const aviso = document.getElementById("avisoDisponibilidade");
            aviso.style.display = "block";
            aviso.innerHTML = `<div style="background:#f8d7da; padding:10px; border-radius:5px; margin-top:10px; color:#721c24;">
                <i class="fas fa-exclamation-triangle"></i> ${disponibilidade.motivo}
            </div>`;
        } else {
            document.getElementById("avisoDisponibilidade").style.display = "none";
        }
        atualizarResumoValores();
    });
    
    dataCheckout.addEventListener("change", async () => {
        const disponibilidade = await verificarDisponibilidadeReserva(quartoId, dataCheckin.value, dataCheckout.value);
        if (!disponibilidade.disponivel) {
            const aviso = document.getElementById("avisoDisponibilidade");
            aviso.style.display = "block";
            aviso.innerHTML = `<div style="background:#f8d7da; padding:10px; border-radius:5px; margin-top:10px; color:#721c24;">
                <i class="fas fa-exclamation-triangle"></i> ${disponibilidade.motivo}
            </div>`;
        } else {
            document.getElementById("avisoDisponibilidade").style.display = "none";
        }
        atualizarResumoValores();
    });
    
    dataCheckout.min = dataSugerida;
    dataCheckout.value = dataSugeridaSaidaStr;
    
    atualizarResumoValores();
    
    modal.style.display = "flex";
    const btn = document.getElementById("btnConfirmarCheckin");
    btn.style.display = "block";
    btn.textContent = "✅ Confirmar Reserva Futura";
    btn.onclick = () => confirmarReserva(quartoId, quartoNumero);
}

// Função para confirmar check-in de uma reserva (data SEMPRE HOJE)
async function confirmarCheckinDaReserva(reservaId, quartoId) {
    const hoje = new Date().toISOString().split("T")[0];
    
    if (!confirm(`✅ Confirmar check-in do hóspede?\n📅 Data de entrada: ${formatarData(hoje)}`)) {
        return;
    }
    
    try {
        const responseReserva = await fetch(`${API_URL}/reservas/${reservaId}/confirmar-checkin`, {
            method: "POST",
            headers: { "Content-Type": "application/json" }
        });
        
        if (!responseReserva.ok) {
            const erro = await responseReserva.text();
            throw new Error(erro);
        }
        
        await fetch(`${API_URL}/admin/quartos/${quartoId}/status?status=ocupado`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" }
        });
        
        alert(`✅ Check-in confirmado com sucesso!\n📅 Data de entrada: ${formatarData(hoje)}`);
        
        await carregarTodosQuartos();
        await carregarReservasAtivas();
        await carregarReservasFuturas();
        await carregarTodasReservas();
        
        const activeTab = document.querySelector(".tab-btn.active");
        if (activeTab && activeTab.dataset.tab === "todas-reservas") {
            renderTabelaReservas();
        } else {
            aplicarFiltros();
        }
        
    } catch (erro) {
        console.error(erro);
        alert("Erro ao confirmar check-in: " + erro.message);
    }
}

// Função para excluir/cancelar uma reserva
async function excluirReserva(reservaId) {
    if (!confirm("⚠️ ATENÇÃO: Excluir esta reserva? Esta ação não pode ser desfeita.")) {
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/reservas/${reservaId}/cancelar`, {
            method: "POST",
            headers: { "Content-Type": "application/json" }
        });
        
        if (!response.ok) {
            const erro = await response.text();
            throw new Error(erro);
        }
        
        alert("✅ Reserva excluída com sucesso!");
        
        await carregarTodosQuartos();
        await carregarReservasAtivas();
        await carregarReservasFuturas();
        await carregarTodasReservas();
        
        const activeTab = document.querySelector(".tab-btn.active");
        if (activeTab && activeTab.dataset.tab === "todas-reservas") {
            renderTabelaReservas();
        } else {
            aplicarFiltros();
        }
        
    } catch (erro) {
        console.error(erro);
        alert("Erro ao excluir reserva: " + erro.message);
    }
}

async function marcarComoDisponivel(quartoId) {
    if (!confirm("Confirmar que a limpeza foi concluída?")) {
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/admin/quartos/${quartoId}/status?status=disponivel`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" }
        });
        
        if (!response.ok) {
            const erro = await response.text();
            throw new Error(erro);
        }
        
        alert("Quarto marcado como disponível!");
        await carregarTodosQuartos();
        await carregarReservasAtivas();
        await carregarReservasFuturas();
        
    } catch (erro) {
        console.error(erro);
        alert("Erro: " + erro.message);
    }
}

function abrirModalReserva(quartoId, quartoNumero) {
    quartoSelecionado = quartosOriginal.find(q => q.id === quartoId);
    if (!quartoSelecionado) return;
    
    const precoInfo = getPrecoQuarto(quartoSelecionado.id);
    const temPromocao = precoInfo.temPromocao && precoInfo.precoPromocional;
    
    const modal = document.getElementById("modalDetalhes");
    const modalBody = document.getElementById("modalBody");
    
    modalBody.innerHTML = `
        <div class="form-cadastro-locatario">
            <h4 style="color: #d4af37;">📅 Reserva - Quarto ${quartoNumero}</h4>
            ${temPromocao ? `<div style="background:#fff3cd; padding:10px; margin-bottom:15px; border-left:4px solid #ff4444;">
                <strong style="color:#ff4444;">🔥 PROMOÇÃO!</strong> ${precoInfo.descricaoPromocao || 'Aproveite o desconto!'}<br>
                <span style="text-decoration:line-through;">R$ ${precoInfo.preco.toFixed(2)}</span> → 
                <strong style="color:#ff4444;">R$ ${precoInfo.precoPromocional.toFixed(2)}</strong>/diária
            </div>` : `<div style="background:#e8f5e9; padding:10px; margin-bottom:15px;">💰 Preço: R$ ${precoInfo.preco.toFixed(2)}/diária</div>`}
            
            <div class="form-group"><label>Nome *</label><input type="text" id="nomeHospede" required></div>
            <div class="form-group"><label>CPF *</label><input type="text" id="cpf" maxlength="14" required></div>
            <div class="form-group"><label>Telefone *</label><input type="text" id="telefone" maxlength="15" required></div>
            <div class="form-group"><label>E-mail</label><input type="email" id="email"></div>
            <div class="form-row">
                <div class="form-group half"><label>Data Check-in *</label><input type="date" id="dataCheckin" required></div>
                <div class="form-group half"><label>Data Check-out *</label><input type="date" id="dataCheckout" required></div>
            </div>
            <div id="resumoValores"></div>
            <div id="avisoDisponibilidade" style="display:none;" class="aviso"></div>
        </div>
    `;
    
    const hoje = new Date().toISOString().split("T")[0];
    const dataCheckin = document.getElementById("dataCheckin");
    const dataCheckout = document.getElementById("dataCheckout");
    
    dataCheckin.min = hoje;
    dataCheckout.min = hoje;
    
    dataCheckin.addEventListener("change", async () => {
        dataCheckout.min = dataCheckin.value;
        const disponibilidade = await verificarDisponibilidadeReserva(quartoId, dataCheckin.value, dataCheckout.value);
        if (!disponibilidade.disponivel) {
            const aviso = document.getElementById("avisoDisponibilidade");
            aviso.style.display = "block";
            aviso.innerHTML = `<div style="background:#f8d7da; padding:10px; border-radius:5px; margin-top:10px; color:#721c24;">
                <i class="fas fa-exclamation-triangle"></i> ${disponibilidade.motivo}
            </div>`;
        } else {
            document.getElementById("avisoDisponibilidade").style.display = "none";
        }
        atualizarResumoValores();
    });
    
    dataCheckout.addEventListener("change", async () => {
        const disponibilidade = await verificarDisponibilidadeReserva(quartoId, dataCheckin.value, dataCheckout.value);
        if (!disponibilidade.disponivel) {
            const aviso = document.getElementById("avisoDisponibilidade");
            aviso.style.display = "block";
            aviso.innerHTML = `<div style="background:#f8d7da; padding:10px; border-radius:5px; margin-top:10px; color:#721c24;">
                <i class="fas fa-exclamation-triangle"></i> ${disponibilidade.motivo}
            </div>`;
        } else {
            document.getElementById("avisoDisponibilidade").style.display = "none";
        }
        atualizarResumoValores();
    });
    
    modal.style.display = "flex";
    const btn = document.getElementById("btnConfirmarCheckin");
    btn.style.display = "block";
    btn.textContent = "✅ Confirmar Reserva";
    btn.onclick = () => confirmarReserva(quartoId, quartoNumero);
}

async function confirmarReserva(quartoId, quartoNumero) {
    const nomeHospede = document.getElementById("nomeHospede").value;
    const cpf = document.getElementById("cpf").value.replace(/\D/g, '');
    const telefone = document.getElementById("telefone").value;
    const email = document.getElementById("email").value;
    const dataCheckin = document.getElementById("dataCheckin").value;
    const dataCheckout = document.getElementById("dataCheckout").value;
    
    if (!nomeHospede || !cpf || !telefone) return alert("Preencha todos os campos!");
    if (cpf.length !== 11) return alert("CPF inválido!");
    if (!dataCheckin || !dataCheckout) return alert("Preencha as datas!");
    if (dataCheckout <= dataCheckin) return alert("Check-out deve ser após check-in!");
    
    // Verificar disponibilidade antes de reservar
    const disponibilidade = await verificarDisponibilidadeReserva(quartoId, dataCheckin, dataCheckout);
    if (!disponibilidade.disponivel) {
        alert(`❌ Não é possível reservar: ${disponibilidade.motivo}`);
        return;
    }
    
    const dados = { quartoId, nomeHospede, cpf, telefone, email: email || null, dataCheckin, dataCheckout };
    
    try {
        const response = await fetch(`${API_URL}/reservas`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(dados)
        });
        if (!response.ok) throw new Error(await response.text());
        
        alert(`✅ Reserva realizada! Quarto ${quartoNumero} - ${formatarData(dataCheckin)} a ${formatarData(dataCheckout)}`);
        fecharModal();
        await carregarTodosQuartos();
        await carregarReservasAtivas();
        await carregarReservasFuturas();
        await carregarTodasReservas();
        
    } catch (erro) {
        alert("Erro: " + erro.message);
    }
}

// ========== CHECK-IN (DATA SEMPRE HOJE) ==========

function abrirModal(id) {
    quartoSelecionado = quartos.find(q => q.id === id);
    if (!quartoSelecionado) return;
    
    const precoInfo = getPrecoQuarto(quartoSelecionado.id);
    const temPromocao = precoInfo.temPromocao && precoInfo.precoPromocional;
    
    const hoje = new Date().toISOString().split("T")[0];
    const amanha = new Date(new Date().setDate(new Date().getDate() + 1)).toISOString().split("T")[0];
    
    const modal = document.getElementById("modalDetalhes");
    const modalBody = document.getElementById("modalBody");
    
    modalBody.innerHTML = `
        <div class="form-cadastro-locatario">
            <h4 style="color: #d4af37;">Check-in Quarto ${quartoSelecionado.numero}</h4>
            <div style="background:#e8f5e9; padding:10px; margin-bottom:15px; border-radius:8px;">
                📅 <strong>Data de Check-in:</strong> ${formatarData(hoje)} (hoje)
            </div>
            ${temPromocao ? `<div style="background:#fff3cd; padding:10px; margin-bottom:15px; border-left:4px solid #ff4444;">
                <strong style="color:#ff4444;">🔥 PROMOÇÃO!</strong> ${precoInfo.descricaoPromocao || 'Aproveite o desconto!'}<br>
                <span style="text-decoration:line-through;">R$ ${precoInfo.preco.toFixed(2)}</span> → 
                <strong style="color:#ff4444;">R$ ${precoInfo.precoPromocional.toFixed(2)}</strong>/diária
            </div>` : `<div style="background:#e8f5e9; padding:10px; margin-bottom:15px;">💰 Preço: R$ ${precoInfo.preco.toFixed(2)}/diária</div>`}
            
            <div class="form-group"><label>Nome *</label><input type="text" id="nomeHospede" required></div>
            <div class="form-group"><label>CPF *</label><input type="text" id="cpf" maxlength="14" required></div>
            <div class="form-group"><label>Telefone *</label><input type="text" id="telefone" maxlength="15" required></div>
            <div class="form-group"><label>E-mail</label><input type="email" id="email"></div>
            <div class="form-group">
                <label>Data Check-out *</label>
                <input type="date" id="dataCheckout" required min="${amanha}">
            </div>
            <div id="resumoValoresCheckin"></div>
        </div>
    `;
    
    const dataCheckout = document.getElementById("dataCheckout");
    dataCheckout.value = amanha;
    
    dataCheckout.addEventListener("change", () => {
        atualizarResumoValoresCheckin();
    });
    
    atualizarResumoValoresCheckin();
    
    modal.style.display = "flex";
    const btn = document.getElementById("btnConfirmarCheckin");
    btn.style.display = "block";
    btn.textContent = "✅ Confirmar Check-in";
    btn.onclick = realizarCheckin;
}

function atualizarResumoValoresCheckin() {
    const dataCheckout = document.getElementById("dataCheckout")?.value;
    if (!quartoSelecionado || !dataCheckout) return;
    
    const hoje = new Date().toISOString().split("T")[0];
    const precoInfo = getPrecoQuarto(quartoSelecionado.id);
    const diarias = calcularDiarias(hoje, dataCheckout);
    const valorTotal = calcularValorTotal(hoje, dataCheckout, precoInfo.preco, precoInfo.precoPromocional, precoInfo.temPromocao);
    
    const resumoDiv = document.getElementById("resumoValoresCheckin");
    if (resumoDiv) {
        resumoDiv.innerHTML = `<div style="background:#f5f5f5; padding:15px; border-radius:10px; margin-top:15px;">
            <div>📅 Check-in: ${formatarData(hoje)}</div>
            <div>📅 Check-out: ${formatarData(dataCheckout)}</div>
            <div>📅 Total de diárias: ${diarias}</div>
            <div><strong>💰 TOTAL: R$ ${valorTotal.toFixed(2)}</strong></div>
        </div>`;
    }
}

function atualizarResumoValores() {
    const dataCheckin = document.getElementById("dataCheckin")?.value;
    const dataCheckout = document.getElementById("dataCheckout")?.value;
    if (!quartoSelecionado || !dataCheckin || !dataCheckout) return;
    
    const precoInfo = getPrecoQuarto(quartoSelecionado.id);
    const diarias = calcularDiarias(dataCheckin, dataCheckout);
    const valorTotal = calcularValorTotal(dataCheckin, dataCheckout, precoInfo.preco, precoInfo.precoPromocional, precoInfo.temPromocao);
    
    const resumoDiv = document.getElementById("resumoValores");
    if (resumoDiv) {
        resumoDiv.innerHTML = `<div style="background:#f5f5f5; padding:15px; border-radius:10px; margin-top:15px;">
            <div>📅 Check-in: ${formatarData(dataCheckin)}</div>
            <div>📅 Check-out: ${formatarData(dataCheckout)}</div>
            <div>📅 Diárias: ${diarias}</div>
            <div><strong>💰 TOTAL: R$ ${valorTotal.toFixed(2)}</strong></div>
        </div>`;
    }
}

async function realizarCheckin() {
    if (!quartoSelecionado) return;
    
    const hoje = new Date().toISOString().split("T")[0];
    const dataCheckout = document.getElementById("dataCheckout").value;
    
    if (!dataCheckout) return alert("Preencha a data de check-out!");
    if (dataCheckout <= hoje) return alert("Check-out deve ser após a data de hoje!");
    
    const dados = {
        quartoId: quartoSelecionado.id,
        nomeHospede: document.getElementById("nomeHospede").value,
        cpf: document.getElementById("cpf").value.replace(/\D/g, ''),
        telefone: document.getElementById("telefone").value,
        email: document.getElementById("email").value,
        dataCheckin: hoje,
        dataCheckout: dataCheckout
    };
    
    if (!dados.nomeHospede || !dados.cpf || !dados.telefone) return alert("Preencha todos os campos!");
    
    if (!confirm(`✅ Confirmar check-in?\n📅 Data de entrada: ${formatarData(hoje)}\n📅 Data de saída: ${formatarData(dataCheckout)}`)) return;
    
    try {
        const response = await fetch(`${API_URL}/checkin`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(dados)
        });
        if (!response.ok) throw new Error(await response.text());
        
        alert("✅ Check-in realizado!");
        fecharModal();
        await carregarTodosQuartos();
        await carregarReservasAtivas();
        await carregarReservasFuturas();
        await carregarTodasReservas();
        
    } catch (erro) {
        alert("Erro: " + erro.message);
    }
}

function fecharModal() {
    const modal = document.getElementById("modalDetalhes");
    if (modal) modal.style.display = "none";
    quartoSelecionado = null;
}

function formatarData(dataISO) {
    if (!dataISO) return "-";
    const partes = dataISO.split("-");
    return `${partes[2]}/${partes[1]}/${partes[0]}`;
}

// Eventos dos modais
document.querySelector(".modal-close")?.addEventListener("click", fecharModal);
document.getElementById("btnFecharModal")?.addEventListener("click", fecharModal);
window.addEventListener("click", e => {
    const modal = document.getElementById("modalDetalhes");
    if (e.target === modal) fecharModal();
});
