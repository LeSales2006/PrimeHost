const API_URL = "http://localhost:8080/api";

let quartos = [];
let quartoSelecionado = null;

// Inicializar AOS
AOS.init({
    duration: 1000,
    once: true,
    offset: 100
});

// Header scroll
window.addEventListener("scroll", () => {
    const header = document.querySelector("header");

    if (window.scrollY > 50) {
        header.classList.add("scrolled");
    } else {
        header.classList.remove("scrolled");
    }
});

// =======================
// CARREGAR QUARTOS
// =======================

document.addEventListener("DOMContentLoaded", () => {
    carregarQuartosDisponiveis();
});

async function carregarQuartosDisponiveis() {

    try {

        const response = await fetch(
            `${API_URL}/quartos/disponiveis`
        );

        if (!response.ok) {
            throw new Error("Erro ao buscar quartos");
        }

        quartos = await response.json();

        renderTabela();

    } catch (erro) {

        console.error(erro);

        alert("Erro ao carregar quartos.");
    }
}

// =======================
// RENDER TABELA
// =======================

function renderTabela() {

    const tbody =
        document.getElementById("tabelaBody");

    tbody.innerHTML = "";

    if (quartos.length === 0) {

        tbody.innerHTML = `
            <tr>
                <td colspan="9">
                    Nenhum quarto disponível.
                </td>
            </tr>
        `;

        return;
    }

    quartos.forEach(quarto => {

        tbody.innerHTML += `
            <tr>

                <td>${quarto.numero}</td>

                <td>
                    ${quarto.tipo?.nome || quarto.tipo || "-"}
                </td>

                <td>-</td>
                <td>-</td>
                <td>-</td>
                <td>-</td>
                <td>-</td>

                <td>
                    <span class="status-badge status-disponivel">
                        Disponível
                    </span>
                </td>

                <td>

                    <button
                        class="btn-acao"
                        onclick="abrirModal(${quarto.id})">

                        Check-in

                    </button>

                </td>

            </tr>
        `;
    });
}

// =======================
// MODAL
// =======================

function abrirModal(id) {

    quartoSelecionado =
        quartos.find(q => q.id === id);

    const modal =
        document.getElementById("modalDetalhes");

    const modalBody =
        document.getElementById("modalBody");

    modalBody.innerHTML = `

        <div class="form-cadastro-locatario">

            <h4>
                Check-in Quarto
                ${quartoSelecionado.numero}
            </h4>

            <div class="form-group">
                <label>Nome</label>
                <input
                    type="text"
                    id="nomeHospede">
            </div>

            <div class="form-group">
                <label>CPF</label>
                <input
                    type="text"
                    id="cpf">
            </div>

            <div class="form-group">
                <label>Telefone</label>
                <input
                    type="text"
                    id="telefone">
            </div>

            <div class="form-group">
                <label>Email</label>
                <input
                    type="email"
                    id="email">
            </div>

            <div class="form-group">
                <label>Data Check-in</label>
                <input
                    type="date"
                    id="dataCheckin">
            </div>

            <div class="form-group">
                <label>Data Check-out</label>
                <input
                    type="date"
                    id="dataCheckout">
            </div>

        </div>

    `;

    modal.style.display = "flex";

    const btn =
        document.getElementById(
            "btnConfirmarCheckin"
        );

    btn.style.display = "block";

    btn.onclick = realizarCheckin;
}

// =======================
// CHECK-IN
// =======================

async function realizarCheckin() {

    if (!quartoSelecionado) {
        return;
    }

    const dados = {

        quartoId:
            quartoSelecionado.id,

        nomeHospede:
            document.getElementById(
                "nomeHospede"
            ).value,

        cpf:
            document.getElementById(
                "cpf"
            ).value,

        telefone:
            document.getElementById(
                "telefone"
            ).value,

        email:
            document.getElementById(
                "email"
            ).value,

        dataCheckin:
            document.getElementById(
                "dataCheckin"
            ).value,

        dataCheckout:
            document.getElementById(
                "dataCheckout"
            ).value
    };

    try {

        const response =
            await fetch(
                `${API_URL}/checkin`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type":
                            "application/json"
                    },
                    body:
                        JSON.stringify(dados)
                }
            );

        if (!response.ok) {

            const erro =
                await response.text();

            throw new Error(erro);
        }

        alert(
            "Check-in realizado com sucesso!"
        );

        fecharModal();

        carregarQuartosDisponiveis();

    } catch (erro) {

        console.error(erro);

        alert(
            "Erro ao realizar check-in."
        );
    }
}

// =======================
// FECHAR MODAL
// =======================

function fecharModal() {

    document
        .getElementById("modalDetalhes")
        .style.display = "none";
}

document
.querySelector(".modal-close")
?.addEventListener(
    "click",
    fecharModal
);

document
.getElementById("btnFecharModal")
?.addEventListener(
    "click",
    fecharModal
);

window.addEventListener("click", e => {

    const modal =
        document.getElementById(
            "modalDetalhes"
        );

    if (e.target === modal) {
        fecharModal();
    }
});

// =======================
// PESQUISA
// =======================

document
.getElementById("searchInput")
?.addEventListener(
    "input",
    function () {

        const termo =
            this.value.toLowerCase();

        const filtrados =
            quartos.filter(q =>
                q.numero
                    .toString()
                    .includes(termo)
            );

        const original = quartos;

        quartos = filtrados;

        renderTabela();

        quartos = original;
    }
);