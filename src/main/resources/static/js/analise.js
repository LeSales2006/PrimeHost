// analise.js - Versão completa com API

const API_URL = "http://localhost:8080/api";

let anoSelecionado = 2026;
let graficoFaturamento = null;
let graficoOcupacao = null;
let graficoQuartos = null;
let graficoAvaliacoes = null;

// Meses para os gráficos
const meses = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];

// Meses completos para tabela
const mesesCompletos = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];

// Inicializar
document.addEventListener("DOMContentLoaded", () => {
    AOS.init({ duration: 1000, once: true, offset: 100 });
    
    // Header scroll
    window.addEventListener("scroll", () => {
        const header = document.querySelector("header");
        if (window.scrollY > 50) header.classList.add("scrolled");
        else header.classList.remove("scrolled");
    });
    
    // Carregar dados iniciais
    carregarResumo(anoSelecionado);
    carregarFaturamento(anoSelecionado);
    carregarOcupacao(anoSelecionado);
    carregarRankingQuartos();
    carregarAvaliacoes();
    carregarReservasParaAvaliar();
    carregarTabelaFaturamento(anoSelecionado);
    
    // Configurar filtro de ano
    document.getElementById("anoSelect").value = anoSelecionado;
    
    // Configurar estrelas no modal
    const stars = document.querySelectorAll(".star");
    stars.forEach(star => {
        star.addEventListener("click", () => {
            const nota = parseInt(star.dataset.value);
            atualizarEstrelas(nota);
        });
    });
});

// =====================
// CARDS DE RESUMO
// =====================

async function carregarResumo(ano) {
    try {
        const response = await fetch(`${API_URL}/analise/resumo?ano=${ano}`);
        
        if (!response.ok) throw new Error("Erro ao carregar resumo");
        
        const dados = await response.json();
        
        document.getElementById("faturamentoTotal").innerHTML = `R$ ${formatarMoeda(dados.faturamentoTotal)}`;
        document.getElementById("taxaOcupacao").innerHTML = `${dados.taxaOcupacao}%`;
        document.getElementById("avaliacaoMedia").innerHTML = dados.avaliacaoMedia.toFixed(1);
        document.getElementById("totalHospedes").innerHTML = dados.totalHospedes;
        
    } catch (erro) {
        console.error("Erro ao carregar resumo:", erro);
        // Dados mockados para fallback
        document.getElementById("faturamentoTotal").innerHTML = "R$ 0";
        document.getElementById("taxaOcupacao").innerHTML = "0%";
        document.getElementById("avaliacaoMedia").innerHTML = "0.0";
        document.getElementById("totalHospedes").innerHTML = "0";
    }
}

// =====================
// GRÁFICO FATURAMENTO
// =====================

async function carregarFaturamento(ano) {
    try {
        const response = await fetch(`${API_URL}/analise/faturamento?ano=${ano}`);
        
        if (!response.ok) throw new Error("Erro ao carregar faturamento");
        
        const dados = await response.json();
        const valores = dados.valores;
        
        const ctx = document.getElementById("graficoFaturamento").getContext("2d");
        
        if (graficoFaturamento) graficoFaturamento.destroy();
        
        graficoFaturamento = new Chart(ctx, {
            type: "bar",
            data: {
                labels: meses,
                datasets: [{
                    label: `Faturamento ${ano} (R$)`,
                    data: valores,
                    backgroundColor: "rgba(212, 175, 55, 0.7)",
                    borderColor: "#d4af37",
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return `R$ ${formatarMoeda(context.raw)}`;
                            }
                        }
                    }
                }
            }
        });
        
    } catch (erro) {
        console.error("Erro ao carregar faturamento:", erro);
    }
}

// =====================
// GRÁFICO OCUPAÇÃO
// =====================

async function carregarOcupacao(ano) {
    try {
        const response = await fetch(`${API_URL}/analise/ocupacao?ano=${ano}`);
        
        if (!response.ok) throw new Error("Erro ao carregar ocupação");
        
        const dados = await response.json();
        const valores = dados.ocupacao;
        
        const ctx = document.getElementById("graficoOcupacao").getContext("2d");
        
        if (graficoOcupacao) graficoOcupacao.destroy();
        
        graficoOcupacao = new Chart(ctx, {
            type: "line",
            data: {
                labels: meses,
                datasets: [{
                    label: `Taxa de Ocupação ${ano} (%)`,
                    data: valores,
                    backgroundColor: "rgba(79, 197, 138, 0.2)",
                    borderColor: "#4fc58a",
                    borderWidth: 2,
                    fill: true,
                    tension: 0.3
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return `${context.raw.toFixed(1)}%`;
                            }
                        }
                    }
                }
            }
        });
        
    } catch (erro) {
        console.error("Erro ao carregar ocupação:", erro);
    }
}

// =====================
// RANKING QUARTOS
// =====================

async function carregarRankingQuartos() {
    try {
        const response = await fetch(`${API_URL}/analise/ranking-quartos`);
        
        if (!response.ok) throw new Error("Erro ao carregar ranking");
        
        const ranking = await response.json();
        
        const labels = ranking.map(item => item.nome);
        const dados = ranking.map(item => item.quantidade);
        
        const ctx = document.getElementById("graficoQuartos").getContext("2d");
        
        if (graficoQuartos) graficoQuartos.destroy();
        
        graficoQuartos = new Chart(ctx, {
            type: "bar",
            data: {
                labels: labels,
                datasets: [{
                    label: "Quantidade de reservas",
                    data: dados,
                    backgroundColor: "rgba(212, 175, 55, 0.7)",
                    borderColor: "#d4af37",
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                indexAxis: "y"
            }
        });
        
    } catch (erro) {
        console.error("Erro ao carregar ranking:", erro);
    }
}

// =====================
// TABELA FATURAMENTO DETALHADO
// =====================

async function carregarTabelaFaturamento(ano) {
    try {
        const response = await fetch(`${API_URL}/analise/faturamento/detalhado?ano=${ano}`);
        if (!response.ok) throw new Error("Erro ao carregar detalhamento");
        
        const dados = await response.json();
        const tbody = document.getElementById("tabelaFaturamentoBody");
        
        if (!tbody) return;
        
        if (dados.length === 0) {
            tbody.innerHTML = `</td><td colspan="5" style="text-align:center;">Nenhum dado disponível</td><tr>`;
            return;
        }
        
        tbody.innerHTML = dados.map(item => `
            <tr>
                <td>${item.mes}</td>
                <td>${item.diarias}</td>
                <td>R$ ${formatarMoeda(item.faturamento)}</td>
                <td>${item.ocupacao}%</td>
                <td>${item.avaliacao} ★</td>
            </tr>
        `).join("");
        
    } catch (erro) {
        console.error("Erro ao carregar tabela:", erro);
        const tbody = document.getElementById("tabelaFaturamentoBody");
        if (tbody) {
            tbody.innerHTML = `<tr><td colspan="5" style="text-align:center; color:red;">Erro ao carregar dados</td></tr>`;
        }
    }
}

// =====================
// AVALIAÇÕES
// =====================

// Carregar reservas disponíveis para avaliação
async function carregarReservasParaAvaliar() {
    try {
        const response = await fetch(`${API_URL}/analise/reservas/para-avaliar`);
        
        if (!response.ok) throw new Error("Erro ao carregar reservas");
        
        const reservas = await response.json();
        const select = document.getElementById("reservaSelect");
        
        if (!select) return;
        
        select.innerHTML = '<option value="">Selecione uma estadia finalizada</option>';
        
        reservas.forEach(reserva => {
            const option = document.createElement("option");
            option.value = reserva.id;
            option.textContent = `${reserva.quarto?.numero} - ${reserva.hospede?.nome} (${formatarData(reserva.dataCheckin)} a ${formatarData(reserva.dataCheckout)})`;
            select.appendChild(option);
        });
        
        // Mostrar informações ao selecionar
        select.addEventListener("change", () => {
            const reservaId = parseInt(select.value);
            const reserva = reservas.find(r => r.id === reservaId);
            
            if (reserva) {
                document.getElementById("infoEstadia").style.display = "block";
                document.getElementById("infoHospede").textContent = reserva.hospede?.nome || "-";
                document.getElementById("infoPeriodo").textContent = `${formatarData(reserva.dataCheckin)} a ${formatarData(reserva.dataCheckout)}`;
                document.getElementById("infoQuarto").textContent = `${reserva.quarto?.numero} - ${reserva.quarto?.tipo?.nome}`;
            } else {
                document.getElementById("infoEstadia").style.display = "none";
            }
        });
        
    } catch (erro) {
        console.error("Erro ao carregar reservas:", erro);
    }
}

// Carregar lista de avaliações
async function carregarAvaliacoes() {
    try {
        const response = await fetch(`${API_URL}/analise/avaliacoes`);
        
        if (!response.ok) throw new Error("Erro ao carregar avaliações");
        
        const avaliacoes = await response.json();
        
        // Atualizar média das estrelas
        if (avaliacoes.length > 0) {
            const soma = avaliacoes.reduce((acc, av) => acc + av.nota, 0);
            const media = soma / avaliacoes.length;
            document.getElementById("mediaEstrelas").innerHTML = media.toFixed(1);
        }
        
        // Renderizar lista de avaliações
        const grid = document.getElementById("avaliacoesGrid");
        if (!grid) return;
        
        if (avaliacoes.length === 0) {
            grid.innerHTML = `<div style="text-align:center; padding:50px;">Nenhuma avaliação cadastrada.</div>`;
            return;
        }
        
        grid.innerHTML = avaliacoes.map(av => `
            <div class="avaliacao-card">
                <div class="avaliacao-header">
                    <span class="avaliacao-nome">${av.nomeHospede}</span>
                    <span class="avaliacao-estrelas">${"★".repeat(av.nota)}${"☆".repeat(5 - av.nota)}</span>
                </div>
                <div class="avaliacao-data">${formatarData(av.data)}</div>
                <div class="avaliacao-comentario">${av.comentario || "Sem comentário"}</div>
            </div>
        `).join("");
        
        // Configurar gráfico de distribuição das avaliações
        const distribuicao = [0, 0, 0, 0, 0];
        avaliacoes.forEach(av => {
            if (av.nota >= 1 && av.nota <= 5) {
                distribuicao[av.nota - 1]++;
            }
        });
        
        const ctx = document.getElementById("graficoAvaliacoes").getContext("2d");
        
        if (graficoAvaliacoes) graficoAvaliacoes.destroy();
        
        graficoAvaliacoes = new Chart(ctx, {
            type: "bar",
            data: {
                labels: ["1 ★", "2 ★", "3 ★", "4 ★", "5 ★"],
                datasets: [{
                    label: "Quantidade de avaliações",
                    data: distribuicao,
                    backgroundColor: "rgba(212, 175, 55, 0.7)",
                    borderColor: "#d4af37",
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true
            }
        });
        
    } catch (erro) {
        console.error("Erro ao carregar avaliações:", erro);
    }
}

// Salvar avaliação vinculada à reserva
async function salvarAvaliacao() {
    const reservaId = document.getElementById("reservaSelect").value;
    const nota = parseInt(document.getElementById("avaliacaoNota").value);
    const comentario = document.getElementById("avaliacaoComentario").value.trim();
    
    if (!reservaId) {
        alert("Selecione uma estadia para avaliar!");
        return;
    }
    
    if (nota === 0) {
        alert("Selecione uma avaliação (1 a 5 estrelas)!");
        return;
    }
    
    const avaliacao = {
        nota: nota,
        comentario: comentario,
        data: new Date().toISOString().split("T")[0]
    };
    
    try {
        const response = await fetch(`${API_URL}/analise/avaliacoes?reservaId=${reservaId}`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(avaliacao)
        });
        
        if (!response.ok) {
            const erro = await response.text();
            throw new Error(erro);
        }
        
        alert("Avaliação salva com sucesso!");
        fecharModal("modalAvaliacao");
        carregarAvaliacoes();
        carregarReservasParaAvaliar();
        
    } catch (erro) {
        console.error("Erro ao salvar avaliação:", erro);
        alert("Erro ao salvar avaliação: " + erro.message);
    }
}

// =====================
// MODAL DE AVALIAÇÃO
// =====================

let estrelasSelecionadas = 0;

function abrirModalAvaliacao() {
    carregarReservasParaAvaliar();  // Recarregar lista
    const modal = document.getElementById("modalAvaliacao");
    if (modal) {
        document.getElementById("reservaSelect").value = "";
        document.getElementById("infoEstadia").style.display = "none";
        document.getElementById("avaliacaoComentario").value = "";
        estrelasSelecionadas = 0;
        atualizarEstrelas(0);
        modal.style.display = "flex";
    }
}

function fecharModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) modal.style.display = "none";
}

function atualizarEstrelas(nota) {
    const stars = document.querySelectorAll(".star");
    stars.forEach((star, index) => {
        if (index < nota) {
            star.innerHTML = "★";
            star.classList.add("active");
        } else {
            star.innerHTML = "☆";
            star.classList.remove("active");
        }
    });
    document.getElementById("avaliacaoNota").value = nota;
    estrelasSelecionadas = nota;
}

// =====================
// FILTRAR POR ANO
// =====================

function filtrarAno() {
    const select = document.getElementById("anoSelect");
    anoSelecionado = parseInt(select.value);
    
    carregarResumo(anoSelecionado);
    carregarFaturamento(anoSelecionado);
    carregarOcupacao(anoSelecionado);
    carregarTabelaFaturamento(anoSelecionado);
    // Ranking e avaliações não dependem do ano
}

// =====================
// EXPORTAR CSV
// =====================

async function exportarCSV() {
    try {
        const response = await fetch(`${API_URL}/analise/faturamento?ano=${anoSelecionado}`);
        
        if (!response.ok) throw new Error("Erro ao gerar CSV");
        
        const dados = await response.json();
        const valores = dados.valores;
        
        let csv = "Mês,Faturamento (R$)\n";
        meses.forEach((mes, index) => {
            csv += `${mes},${valores[index].toFixed(2)}\n`;
        });
        
        const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
        const link = document.createElement("a");
        const url = URL.createObjectURL(blob);
        
        link.href = url;
        link.setAttribute("download", `faturamento_${anoSelecionado}.csv`);
        link.style.display = "none";
        
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        
    } catch (erro) {
        console.error("Erro ao exportar CSV:", erro);
        alert("Erro ao gerar arquivo CSV");
    }
}

// =====================
// FUNÇÕES AUXILIARES
// =====================

function formatarMoeda(valor) {
    return valor.toLocaleString("pt-BR", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}

function formatarData(dataISO) {
    if (!dataISO) return "-";
    const partes = dataISO.split("-");
    if (partes.length !== 3) return dataISO;
    return `${partes[2]}/${partes[1]}/${partes[0]}`;
}