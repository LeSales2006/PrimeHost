// check-out.js - Versão com API

const API_BASE = "http://localhost:8080/api";

let ocupados = [];
let reservaSelecionada = null;

// Inicializar
document.addEventListener("DOMContentLoaded", () => {
    AOS.init({ duration: 1000, once: true, offset: 100 });
    
    window.addEventListener("scroll", () => {
        const header = document.querySelector("header");
        if (window.scrollY > 50) header.classList.add("scrolled");
        else header.classList.remove("scrolled");
    });
    
    carregarOcupados();
    initFiltros();
    initModais();
});

// Carregar quartos ocupados da API
async function carregarOcupados() {
    try {
        const response = await fetch(`${API_BASE}/ocupados`);
        
        if (!response.ok) {
            throw new Error("Erro ao carregar ocupados");
        }
        
        ocupados = await response.json();
        renderTabela();
        
    } catch (erro) {
        console.error(erro);
        const tbody = document.getElementById("tabelaBody");
        if (tbody) {
            tbody.innerHTML = `
                <tr><td colspan="9" style="text-align:center; color:red;">
                    Erro ao carregar quartos ocupados. Verifique se o backend está rodando.
                </td></tr>
            `;
        }
    }
}

// Renderizar tabela
function renderTabela() {
    const tbody = document.getElementById("tabelaBody");
    const totalSpan = document.getElementById("totalOcupados");
    
    if (!tbody) return;
    
    if (ocupados.length === 0) {
        tbody.innerHTML = `<tr><td colspan="9" style="text-align:center;">Nenhum quarto ocupado no momento</td></tr>`;
        if (totalSpan) totalSpan.textContent = "0 ocupados";
        return;
    }
    
    if (totalSpan) totalSpan.textContent = `${ocupados.length} ocupados`;
    
    tbody.innerHTML = ocupados.map(reserva => `
        <tr>
            <td>${reserva.quarto?.numero || "-"}</td>
            <td>${reserva.quarto?.tipo?.nome || "-"}</td>
            <td>${reserva.hospede?.nome || "-"}</td>
            <td>${reserva.hospede?.cpf || "-"}</td>
            <td>${reserva.hospede?.telefone || "-"}</td>
            <td>${formatarData(reserva.dataCheckin)}</td>
            <td>${formatarData(reserva.dataCheckout)}</td>
            <td><span class="status-badge status-ocupado">Ocupado</span></td>
            <td>
                <button class="btn-acao" onclick="verDetalhes(${reserva.id})">
                    <i class="fas fa-user-circle"></i> Detalhes
                </button>
                <button class="btn-acao btn-outline" onclick="confirmarCheckout(${reserva.id})">
                    <i class="fas fa-sign-out-alt"></i> Check-out
                </button>
            </td>
        </tr>
    `).join("");
}

// Formatar data (yyyy-MM-dd para dd/MM/yyyy)
function formatarData(dataISO) {
    if (!dataISO) return "-";
    const partes = dataISO.split("-");
    if (partes.length !== 3) return dataISO;
    return `${partes[2]}/${partes[1]}/${partes[0]}`;
}

// Ver detalhes do hóspede
function verDetalhes(reservaId) {
    const reserva = ocupados.find(r => r.id === reservaId);
    if (!reserva) return;
    
    const modal = document.getElementById("modalDetalhes");
    const modalBody = document.getElementById("modalDetalhesBody");
    
    modalBody.innerHTML = `
        <div class="detalhes-hospede">
            <p><i class="fas fa-user"></i> <strong>Nome:</strong> ${reserva.hospede?.nome || "-"}</p>
            <p><i class="fas fa-id-card"></i> <strong>CPF:</strong> ${reserva.hospede?.cpf || "-"}</p>
            <p><i class="fas fa-phone"></i> <strong>Telefone:</strong> ${reserva.hospede?.telefone || "-"}</p>
            <p><i class="fas fa-envelope"></i> <strong>E-mail:</strong> ${reserva.hospede?.email || "-"}</p>
            <p><i class="fas fa-door-open"></i> <strong>Quarto:</strong> ${reserva.quarto?.numero || "-"} - ${reserva.quarto?.tipo?.nome || "-"}</p>
            <p><i class="fas fa-calendar-check"></i> <strong>Check-in:</strong> ${formatarData(reserva.dataCheckin)}</p>
            <p><i class="fas fa-calendar-times"></i> <strong>Check-out:</strong> ${formatarData(reserva.dataCheckout)}</p>
        </div>
    `;
    
    modal.style.display = "flex";
}

// Confirmar check-out
function confirmarCheckout(reservaId) {
    const reserva = ocupados.find(r => r.id === reservaId);
    if (!reserva) return;
    
    reservaSelecionada = reserva;
    
    const modal = document.getElementById("modalCheckout");
    const modalBody = document.getElementById("modalBody");
    
    modalBody.innerHTML = `
        <div class="confirmacao-checkout">
            <p><i class="fas fa-user"></i> <strong>Hóspede:</strong> ${reserva.hospede?.nome || "-"}</p>
            <p><i class="fas fa-door-open"></i> <strong>Quarto:</strong> ${reserva.quarto?.numero || "-"} - ${reserva.quarto?.tipo?.nome || "-"}</p>
            <p><i class="fas fa-calendar-check"></i> <strong>Check-in:</strong> ${formatarData(reserva.dataCheckin)}</p>
            <p><i class="fas fa-calendar-times"></i> <strong>Check-out previsto:</strong> ${formatarData(reserva.dataCheckout)}</p>
            
            <div class="resumo-valores">
                <h4><i class="fas fa-receipt"></i> Resumo da Estadia</h4>
                <p><strong>Status:</strong> ${reserva.status === "ativa" ? "Em andamento" : reserva.status}</p>
            </div>
            
            <p style="margin-top: 20px; color: #666;">
                <i class="fas fa-info-circle"></i> 
                Após confirmar, o quarto será liberado para novas reservas.
            </p>
        </div>
    `;
    
    modal.style.display = "flex";
}

// Realizar check-out
async function realizarCheckout() {
    if (!reservaSelecionada) return;
    
    try {
        const response = await fetch(`${API_BASE}/checkout/reserva/${reservaSelecionada.id}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" }
        });
        
        if (!response.ok) {
            const erro = await response.text();
            throw new Error(erro);
        }
        
        const resultado = await response.json();
        
        alert(`✅ Check-out realizado com sucesso!\n\nHóspede: ${resultado.nomeHospede}\nQuarto: ${resultado.quartoNumero}\nDiárias: ${resultado.dias}\nValor total: R$ ${resultado.valorTotal.toFixed(2)}\n\nO quarto agora está disponível para novas reservas.`);
        
        fecharModalCheckout();
        await carregarOcupados();
        
    } catch (erro) {
        console.error(erro);
        alert("Erro ao realizar check-out: " + erro.message);
    }
}

// Fechar modais
function fecharModalCheckout() {
    const modal = document.getElementById("modalCheckout");
    if (modal) modal.style.display = "none";
    reservaSelecionada = null;
}

function fecharModalDetalhes() {
    const modal = document.getElementById("modalDetalhes");
    if (modal) modal.style.display = "none";
}

function initModais() {
    document.querySelectorAll(".modal-close, .modal-close-detalhes").forEach(btn => {
        btn?.addEventListener("click", () => {
            fecharModalCheckout();
            fecharModalDetalhes();
        });
    });
    
    document.getElementById("btnFecharModal")?.addEventListener("click", fecharModalCheckout);
    document.getElementById("btnFecharDetalhes")?.addEventListener("click", fecharModalDetalhes);
    document.getElementById("btnConfirmarCheckout")?.addEventListener("click", realizarCheckout);
    
    window.addEventListener("click", (e) => {
        if (e.target === document.getElementById("modalCheckout")) fecharModalCheckout();
        if (e.target === document.getElementById("modalDetalhes")) fecharModalDetalhes();
    });
}

// Filtros (busca)
function initFiltros() {
    const searchInput = document.getElementById("searchInput");
    if (searchInput) {
        searchInput.addEventListener("input", (e) => {
            const termo = e.target.value.toLowerCase();
            if (termo === "") {
                carregarOcupados();
                return;
            }
            
            const filtrados = ocupados.filter(reserva => 
                reserva.hospede?.nome?.toLowerCase().includes(termo) ||
                reserva.hospede?.cpf?.includes(termo) ||
                reserva.quarto?.numero?.toString().includes(termo)
            );
            
            const tbody = document.getElementById("tabelaBody");
            if (!tbody) return;
            
            if (filtrados.length === 0) {
                tbody.innerHTML = `<tr><td colspan="9" style="text-align:center;">Nenhum resultado encontrado</td></tr>`;
                return;
            }
            
            tbody.innerHTML = filtrados.map(reserva => `
                <tr>
                    <td>${reserva.quarto?.numero || "-"}</td>
                    <td>${reserva.quarto?.tipo?.nome || "-"}</td>
                    <td>${reserva.hospede?.nome || "-"}</td>
                    <td>${reserva.hospede?.cpf || "-"}</td>
                    <td>${reserva.hospede?.telefone || "-"}</td>
                    <td>${formatarData(reserva.dataCheckin)}</td>
                    <td>${formatarData(reserva.dataCheckout)}</td>
                    <td><span class="status-badge status-ocupado">Ocupado</span></td>
                    <td>
                        <button class="btn-acao" onclick="verDetalhes(${reserva.id})">
                            <i class="fas fa-user-circle"></i> Detalhes
                        </button>
                        <button class="btn-acao btn-outline" onclick="confirmarCheckout(${reserva.id})">
                            <i class="fas fa-sign-out-alt"></i> Check-out
                        </button>
                    </td>
                </tr>
            `).join("");
        });
    }
}