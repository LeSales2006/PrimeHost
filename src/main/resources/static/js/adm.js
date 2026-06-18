const API = "http://localhost:8080/api/admin";
const API_BASE = "http://localhost:8080/api";

let tiposQuartos = [];
let quartos = [];
let areasLazer = [];
let itemToDelete = null;

// INICIALIZAÇÃO
document.addEventListener("DOMContentLoaded", async () => {
    if (typeof AOS !== "undefined") {
        AOS.init({ duration: 1000, once: true, offset: 100 });
    }

    initHeaderScroll();
    initTabs();
    initFiltros();
    initConfirmDelete();
    initPromocaoCheckbox();

    await carregarTiposQuartos();
    await carregarQuartos();
    await carregarAreasLazer();
    await carregarDadosUsuario();
});

// Inicializar checkbox de promoção
function initPromocaoCheckbox() {
    const checkbox = document.getElementById("tipoTemPromocao");
    if (checkbox) {
        checkbox.addEventListener("change", function() {
            const promoFields = document.getElementById("promocaoFields");
            if (promoFields) {
                promoFields.style.display = this.checked ? "block" : "none";
            }
        });
    }
}

// HEADER
function initHeaderScroll() {
    window.addEventListener("scroll", () => {
        const header = document.querySelector("header");
        if (!header) return;

        if (window.scrollY > 50) header.classList.add("scrolled");
        else header.classList.remove("scrolled");
    });
}

// ABAS
function initTabs() {
    const tabBtns = document.querySelectorAll(".tab-btn");
    const sections = document.querySelectorAll(".admin-section");

    tabBtns.forEach(btn => {
        btn.addEventListener("click", () => {
            tabBtns.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");

            sections.forEach(section => section.classList.remove("active-section"));

            const tabId = btn.dataset.tab;
            const target = document.getElementById(tabId);

            if (target) target.classList.add("active-section");
        });
    });

    document.querySelector(".tab-btn.active")?.click();
}

// CONVERTER IMAGEM
function converterImagemBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();

        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;

        reader.readAsDataURL(file);
    });
}

// TIPOS DE QUARTO
async function carregarTiposQuartos() {
    try {
        const response = await fetch(`${API}/tipos`);
        if (!response.ok) throw new Error(await response.text());

        tiposQuartos = await response.json();

        renderTiposQuartos();
        atualizarFiltroTipos();

    } catch (erro) {
        console.error("Erro ao carregar tipos:", erro);
        alert("Erro ao carregar tipos de quarto.");
    }
}

function renderTiposQuartos() {
    const grid = document.getElementById("tiposQuartosGrid");
    if (!grid) return;

    if (tiposQuartos.length === 0) {
        grid.innerHTML = `<div style="text-align:center; padding:50px;">Nenhum tipo de quarto cadastrado.</div>`;
        return;
    }

    grid.innerHTML = tiposQuartos.map(tipo => {
        const temPromocao = tipo.temPromocao === true;
        const badgePromocao = temPromocao 
            ? `<div style="position: absolute; top: 10px; right: 10px; background: #ff4444; color: white; padding: 5px 10px; border-radius: 5px; font-size: 11px; font-weight: bold; z-index: 10;">
                  <i class="fas fa-tag"></i> ${tipo.descricaoPromocao || 'PROMOÇÃO'}
               </div>` 
            : '';
        
        return `
        <div class="tipo-card" style="position: relative;">
            ${badgePromocao}
            <div class="tipo-card-img">
                <img src="${tipo.foto}" alt="${tipo.nome}" onerror="this.src='img/quarto1.png'">
            </div>

            <div class="tipo-card-content">
                <h3>${tipo.nome}</h3>

                <div class="tipo-preco">
                    ${temPromocao && tipo.precoPromocional ? 
                        `<span style="text-decoration:line-through; font-size:14px; color:#999;">R$ ${Number(tipo.preco).toFixed(2)}</span><br>
                         <span style="color:#ff4444; font-size:20px;">R$ ${Number(tipo.precoPromocional).toFixed(2)}</span>` : 
                        `R$ ${Number(tipo.preco).toFixed(2)}`}
                    <span style="font-size:14px;">/diária</span>
                </div>

                <div class="tipo-info">
                    <span><i class="fas fa-users"></i> ${tipo.capacidade} pessoas</span>
                    <span><i class="fas fa-bed"></i> ${tipo.camas}</span>
                </div>

                <div class="tipo-descricao">
                    ${tipo.descricao?.length > 100 ? tipo.descricao.substring(0, 100) + "..." : tipo.descricao}
                </div>
                
                ${temPromocao ? 
                    `<div style="background: #fff3cd; padding: 8px; border-radius: 5px; margin: 10px 0; font-size: 12px; border-left: 3px solid #ff4444;">
                        <i class="fas fa-fire" style="color:#ff4444;"></i> 
                        <strong style="color:#ff4444;">PROMOÇÃO!</strong> 
                        ${tipo.descricaoPromocao || 'Aproveite este desconto especial!'}
                     </div>` : ''}

                <div class="card-actions">
                    <button class="btn-edit" onclick="editarTipoQuarto(${tipo.id})">
                        <i class="fas fa-edit"></i> Editar
                    </button>

                    <button class="btn-delete" onclick="confirmarExclusao('tipo', ${tipo.id}, '${tipo.nome}')">
                        <i class="fas fa-trash"></i> Excluir
                    </button>
                </div>
            </div>
        </div>
    `}).join("");
}

function abrirModalTipoQuarto(editar = false, dados = null) {
    const modal = document.getElementById("modalTipoQuarto");
    const title = document.getElementById("modalTipoTitle");

    if (!modal) return;

    if (editar && dados) {
        if (title) title.innerHTML = '<i class="fas fa-edit"></i> Editar Tipo de Quarto';

        document.getElementById("tipoQuartoId").value = dados.id;
        document.getElementById("tipoNome").value = dados.nome;
        document.getElementById("tipoPreco").value = dados.preco;
        document.getElementById("tipoDescricao").value = dados.descricao;
        document.getElementById("tipoCapacidade").value = dados.capacidade;
        document.getElementById("tipoCamas").value = dados.camas;
        document.getElementById("tipoFoto").value = "";
        
        // Promoção
        const temPromocao = dados.temPromocao === true;
        document.getElementById("tipoTemPromocao").checked = temPromocao;
        document.getElementById("tipoPrecoPromocional").value = dados.precoPromocional || "";
        document.getElementById("tipoDescricaoPromocao").value = dados.descricaoPromocao || "";
        
        const promoFields = document.getElementById("promocaoFields");
        if (promoFields) {
            promoFields.style.display = temPromocao ? "block" : "none";
        }

    } else {
        if (title) title.innerHTML = '<i class="fas fa-bed"></i> Cadastrar Tipo de Quarto';

        document.getElementById("formTipoQuarto").reset();
        document.getElementById("tipoQuartoId").value = "";
        document.getElementById("tipoCapacidade").value = 2;
        document.getElementById("tipoTemPromocao").checked = false;
        document.getElementById("tipoPrecoPromocional").value = "";
        document.getElementById("tipoDescricaoPromocao").value = "";
        
        const promoFields = document.getElementById("promocaoFields");
        if (promoFields) {
            promoFields.style.display = "none";
        }
    }

    modal.style.display = "flex";
}

function editarTipoQuarto(id) {
    const tipo = tiposQuartos.find(t => t.id === id);

    if (!tipo) {
        alert("Tipo de quarto não encontrado.");
        return;
    }

    abrirModalTipoQuarto(true, tipo);
}

async function salvarTipoQuarto() {
    const id = document.getElementById("tipoQuartoId").value;

    const nome = document.getElementById("tipoNome").value.trim();
    const preco = parseFloat(document.getElementById("tipoPreco").value);
    const descricao = document.getElementById("tipoDescricao").value.trim();
    const capacidade = parseInt(document.getElementById("tipoCapacidade").value);
    const camas = document.getElementById("tipoCamas").value.trim();
    const file = document.getElementById("tipoFoto").files[0];
    
    // Promoção
    const temPromocao = document.getElementById("tipoTemPromocao").checked;
    const precoPromocional = temPromocao ? parseFloat(document.getElementById("tipoPrecoPromocional").value) : null;
    const descricaoPromocao = temPromocao ? document.getElementById("tipoDescricaoPromocao").value.trim() : null;

    if (!nome || isNaN(preco) || !descricao || isNaN(capacidade) || !camas) {
        alert("Preencha todos os campos obrigatórios.");
        return;
    }
    
    if (temPromocao && (!precoPromocional || precoPromocional >= preco)) {
        alert("Preço promocional deve ser menor que o preço original!");
        return;
    }

    let fotoBase64 = "";

    if (file) {
        fotoBase64 = await converterImagemBase64(file);
    } else if (id) {
        const tipoAntigo = tiposQuartos.find(t => t.id === parseInt(id));
        fotoBase64 = tipoAntigo?.foto || "";
    } else {
        alert("Selecione uma imagem.");
        return;
    }

    const dados = { 
        nome, 
        foto: fotoBase64, 
        preco, 
        descricao, 
        capacidade, 
        camas,
        temPromocao,
        precoPromocional,
        descricaoPromocao
    };

    const metodo = id ? "PUT" : "POST";
    const url = id ? `${API}/tipos/${id}` : `${API}/tipos`;

    try {
        const response = await fetch(url, {
            method: metodo,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(dados)
        });

        if (!response.ok) {
            alert(await response.text());
            return;
        }

        alert(id ? "Tipo atualizado com sucesso!" : "Tipo cadastrado com sucesso!");

        document.getElementById("formTipoQuarto").reset();
        fecharModal("modalTipoQuarto");

        await carregarTiposQuartos();
        await carregarQuartos();

    } catch (erro) {
        console.error("Erro ao salvar tipo:", erro);
        alert("Erro ao salvar tipo de quarto.");
    }
}

// QUARTOS
async function carregarQuartos() {
    try {
        const response = await fetch(`${API}/quartos`);
        if (!response.ok) throw new Error(await response.text());

        quartos = await response.json();
        renderQuartos();

    } catch (erro) {
        console.error("Erro ao carregar quartos:", erro);
        alert("Erro ao carregar quartos.");
    }
}

function renderQuartos() {
    const tbody = document.getElementById("quartosTableBody");
    if (!tbody) return;

    const filtroTipo = document.getElementById("filtroTipoQuarto")?.value || "todos";
    const filtroStatus = document.getElementById("filtroStatusQuarto")?.value || "todos";
    const searchTerm = document.getElementById("searchQuarto")?.value.toLowerCase() || "";

    let filtrados = [...quartos];

    if (filtroTipo !== "todos") {
        filtrados = filtrados.filter(q => q.tipo?.id === parseInt(filtroTipo));
    }

    if (filtroStatus !== "todos") {
        filtrados = filtrados.filter(q => q.status === filtroStatus);
    }

    if (searchTerm) {
        filtrados = filtrados.filter(q => q.numero?.toString().includes(searchTerm));
    }

    if (filtrados.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" style="text-align:center;">Nenhum quarto encontrado.</td></tr>`;
        return;
    }

    const statusMap = {
        disponivel: { label: "Disponível", class: "status-disponivel" },
        ocupado: { label: "Ocupado", class: "status-ocupado" },
        reservado: { label: "Reservado", class: "status-reservado" },
        limpeza: { label: "Em Limpeza", class: "status-limpeza" }
    };

    tbody.innerHTML = filtrados.map(quarto => {
        const statusInfo = statusMap[quarto.status] || {
            label: quarto.status,
            class: "status-disponivel"
        };

        return `
            <tr>
                <td>${quarto.numero}</td>
                <td>${quarto.tipo?.nome ?? "Sem tipo"}</td>
                <td>
                    <span class="status-badge ${statusInfo.class}">
                        ${statusInfo.label}
                    </span>
                </td>
                <td>${quarto.locatarioAtual ?? "-"}</td>
                <td>
                    <button class="btn-icon btn-edit-icon" onclick="editarQuarto(${quarto.id})" title="Editar">
                        <i class="fas fa-edit"></i>
                    </button>

                    <button class="btn-icon btn-delete-icon" onclick="confirmarExclusao('quarto', ${quarto.id}, 'Quarto ${quarto.numero}')" title="Excluir">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `;
    }).join("");
}

function abrirModalQuarto(editar = false, dados = null) {
    const modal = document.getElementById("modalQuarto");
    if (!modal) return;

    atualizarFiltroTipos();

    if (editar && dados) {
        document.getElementById("quartoId").value = dados.id;
        document.getElementById("quartoNumero").value = dados.numero;
        document.getElementById("quartoTipo").value = dados.tipo?.id ?? "";
        document.getElementById("quartoStatus").value = dados.status;
    } else {
        document.getElementById("formQuarto").reset();
        document.getElementById("quartoId").value = "";
    }

    modal.style.display = "flex";
}

function editarQuarto(id) {
    const quarto = quartos.find(q => q.id === id);

    if (!quarto) {
        alert("Quarto não encontrado.");
        return;
    }

    abrirModalQuarto(true, quarto);
}

async function salvarQuarto() {
    const id = document.getElementById("quartoId").value;

    const numero = parseInt(document.getElementById("quartoNumero").value);
    const tipoId = parseInt(document.getElementById("quartoTipo").value);
    const status = document.getElementById("quartoStatus").value;

    if (isNaN(numero) || isNaN(tipoId) || !status) {
        alert("Preencha número, tipo e status do quarto.");
        return;
    }

    const dados = {
        numero,
        status,
        tipo: { id: tipoId }
    };

    const metodo = id ? "PUT" : "POST";
    const url = id ? `${API}/quartos/${id}` : `${API}/quartos`;

    try {
        const response = await fetch(url, {
            method: metodo,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(dados)
        });

        if (!response.ok) {
            alert(await response.text());
            return;
        }

        alert(id ? "Quarto atualizado com sucesso!" : "Quarto cadastrado com sucesso!");

        document.getElementById("formQuarto").reset();
        fecharModal("modalQuarto");

        await carregarQuartos();

    } catch (erro) {
        console.error("Erro ao salvar quarto:", erro);
        alert("Erro ao salvar quarto.");
    }
}

// ÁREAS DE LAZER
async function carregarAreasLazer() {
    try {
        const response = await fetch(`${API}/areas`);
        if (!response.ok) throw new Error(await response.text());

        areasLazer = await response.json();
        renderAreasLazer();

    } catch (erro) {
        console.error("Erro ao carregar áreas de lazer:", erro);
        alert("Erro ao carregar áreas de lazer.");
    }
}

function renderAreasLazer() {
    const grid = document.getElementById("areasLazerGrid");
    if (!grid) return;

    if (areasLazer.length === 0) {
        grid.innerHTML = `<div style="text-align:center; padding:50px;">Nenhuma área de lazer cadastrada.</div>`;
        return;
    }

    grid.innerHTML = areasLazer.map(area => `
        <div class="area-card">
            <div class="area-card-img">
                <img src="${area.foto}" alt="${area.nome}" onerror="this.src='img/quarto1.png'">
            </div>

            <div class="area-card-content">
                <h3><span style="font-size:24px;">${area.icone || "🎯"}</span> ${area.nome}</h3>

                <div class="tipo-info">
                    <span><i class="fas fa-clock"></i> ${area.horario || "Consultar"}</span>
                </div>

                <div class="area-descricao">
                    ${area.descricao?.length > 100 ? area.descricao.substring(0, 100) + "..." : area.descricao}
                </div>

                <div class="card-actions">
                    <button class="btn-edit" onclick="editarAreaLazer(${area.id})">
                        <i class="fas fa-edit"></i> Editar
                    </button>

                    <button class="btn-delete" onclick="confirmarExclusao('area', ${area.id}, '${area.nome}')">
                        <i class="fas fa-trash"></i> Excluir
                    </button>
                </div>
            </div>
        </div>
    `).join("");
}

function abrirModalAreaLazer(editar = false, dados = null) {
    const modal = document.getElementById("modalAreaLazer");
    const title = document.getElementById("modalAreaTitle");

    if (!modal) return;

    if (editar && dados) {
        if (title) title.innerHTML = '<i class="fas fa-edit"></i> Editar Área de Lazer';

        document.getElementById("areaId").value = dados.id;
        document.getElementById("areaNome").value = dados.nome;
        document.getElementById("areaDescricao").value = dados.descricao;
        document.getElementById("areaHorario").value = dados.horario || "";
        document.getElementById("areaIcone").value = dados.icone || "";

        document.getElementById("areaFoto").value = "";

    } else {
        if (title) title.innerHTML = '<i class="fas fa-swimmer"></i> Cadastrar Área de Lazer';

        document.getElementById("formAreaLazer").reset();
        document.getElementById("areaId").value = "";
    }

    modal.style.display = "flex";
}

function editarAreaLazer(id) {
    const area = areasLazer.find(a => a.id === id);

    if (!area) {
        alert("Área de lazer não encontrada.");
        return;
    }

    abrirModalAreaLazer(true, area);
}

async function salvarAreaLazer() {
    const id = document.getElementById("areaId").value;

    const nome = document.getElementById("areaNome").value.trim();
    const descricao = document.getElementById("areaDescricao").value.trim();
    const horario = document.getElementById("areaHorario").value.trim();
    const icone = document.getElementById("areaIcone").value.trim();

    const file = document.getElementById("areaFoto").files[0];

    if (!nome || !descricao) {
        alert("Preencha nome e descrição da área de lazer.");
        return;
    }

    let fotoBase64 = "";

    if (file) {
        fotoBase64 = await converterImagemBase64(file);
    } else if (id) {
        const areaAntiga = areasLazer.find(a => a.id === parseInt(id));
        fotoBase64 = areaAntiga?.foto || "";
    } else {
        alert("Selecione uma imagem.");
        return;
    }

    const dados = {
        nome,
        foto: fotoBase64,
        descricao,
        horario,
        icone
    };

    const metodo = id ? "PUT" : "POST";
    const url = id ? `${API}/areas/${id}` : `${API}/areas`;

    try {
        const response = await fetch(url, {
            method: metodo,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(dados)
        });

        if (!response.ok) {
            alert(await response.text());
            return;
        }

        alert(id ? "Área atualizada com sucesso!" : "Área cadastrada com sucesso!");

        document.getElementById("formAreaLazer").reset();
        fecharModal("modalAreaLazer");

        await carregarAreasLazer();

    } catch (erro) {
        console.error("Erro ao salvar área:", erro);
        alert("Erro ao salvar área de lazer.");
    }
}

// SELECTS E FILTROS
function atualizarFiltroTipos() {
    const filtroSelect = document.getElementById("filtroTipoQuarto");
    const quartoTipoSelect = document.getElementById("quartoTipo");

    if (filtroSelect) {
        filtroSelect.innerHTML = `
            <option value="todos">Todos os tipos</option>
            ${tiposQuartos.map(tipo => `<option value="${tipo.id}">${tipo.nome}</option>`).join("")}
        `;
    }

    if (quartoTipoSelect) {
        quartoTipoSelect.innerHTML = `
            <option value="">Selecione um tipo</option>
            ${tiposQuartos.map(tipo => `<option value="${tipo.id}">${tipo.nome}</option>`).join("")}
        `;
    }
}

function initFiltros() {
    document.getElementById("filtroTipoQuarto")?.addEventListener("change", renderQuartos);
    document.getElementById("filtroStatusQuarto")?.addEventListener("change", renderQuartos);
    document.getElementById("searchQuarto")?.addEventListener("input", renderQuartos);
}

// EXCLUSÃO
function confirmarExclusao(tipo, id, nome) {
    itemToDelete = { tipo, id };

    const modal = document.getElementById("modalConfirmDelete");
    const message = document.getElementById("deleteMessage");

    if (message) message.textContent = nome;

    if (modal) {
        modal.style.display = "flex";
    } else {
        excluirDireto();
    }
}

function initConfirmDelete() {
    document.getElementById("confirmDeleteBtn")?.addEventListener("click", excluirDireto);
}

async function excluirDireto() {
    if (!itemToDelete) return;

    const { tipo, id } = itemToDelete;

    let url = "";

    if (tipo === "tipo") {
        url = `${API}/tipos/${id}`;
    } else if (tipo === "quarto") {
        url = `${API}/quartos/${id}`;
    } else if (tipo === "area") {
        url = `${API}/areas/${id}`;
    } else {
        alert("Tipo de exclusão inválido.");
        return;
    }

    try {
        const response = await fetch(url, {
            method: "DELETE"
        });

        if (!response.ok) {
            alert(await response.text());
            return;
        }

        alert("Excluído com sucesso!");

        fecharModal("modalConfirmDelete");
        itemToDelete = null;

        await carregarTiposQuartos();
        await carregarQuartos();
        await carregarAreasLazer();

    } catch (erro) {
        console.error("Erro ao excluir:", erro);
        alert("Erro ao excluir.");
    }
}

// =====================
// FUNCOES AUXILIARES
// =====================

function formatarData(dataISO) {
    if (!dataISO) return "-";
    const partes = dataISO.split("-");
    if (partes.length !== 3) return dataISO;
    return `${partes[2]}/${partes[1]}/${partes[0]}`;
}

// =====================
// DADOS DO USUÁRIO (MINHA CONTA)
// =====================

// Carregar dados do usuário logado do banco
async function carregarDadosUsuario() {
    try {
        const usuarioId = sessionStorage.getItem("usuarioId");
        if (!usuarioId) {
            // Se não tiver usuário logado, redirecionar para login
            window.location.href = "login.html";
            return;
        }
        
        const response = await fetch(`${API_BASE}/usuario/${usuarioId}`);
        if (!response.ok) throw new Error("Erro ao buscar usuário");
        
        const usuario = await response.json();
        
        document.getElementById("dadosPessoais").innerHTML = `
            <div class="info-row">
                <div class="info-label"><i class="fas fa-user"></i> Nome:</div>
                <div class="info-value">${usuario.nome || "-"}</div>
            </div>
            <div class="info-row">
                <div class="info-label"><i class="fas fa-envelope"></i> E-mail:</div>
                <div class="info-value">${usuario.email || "-"}</div>
            </div>
            <div class="info-row">
                <div class="info-label"><i class="fas fa-phone"></i> Telefone:</div>
                <div class="info-value">${usuario.telefone || "-"}</div>
            </div>
        `;
        
        // Salvar dados atuais no sessionStorage para uso no modal
        sessionStorage.setItem("usuarioNome", usuario.nome);
        sessionStorage.setItem("usuarioEmail", usuario.email);
        sessionStorage.setItem("usuarioTelefone", usuario.telefone);
        
    } catch (erro) {
        console.error("Erro ao carregar dados do usuário:", erro);
        document.getElementById("dadosPessoais").innerHTML = `
            <div class="info-row">
                <div class="info-label">Status:</div>
                <div class="info-value" style="color:red;">Erro ao carregar dados. Faça login novamente.</div>
            </div>
        `;
    }
}

// Abrir modal de editar perfil
function abrirModalEditarPerfil() {
    const modal = document.getElementById("modalEditarPerfil");
    if (modal) {
        document.getElementById("perfilNome").value = sessionStorage.getItem("usuarioNome") || "";
        document.getElementById("perfilEmail").value = sessionStorage.getItem("usuarioEmail") || "";
        document.getElementById("perfilTelefone").value = sessionStorage.getItem("usuarioTelefone") || "";
        modal.style.display = "flex";
    }
}

// Salvar edição de perfil no banco
async function salvarPerfil() {
    const nome = document.getElementById("perfilNome").value.trim();
    const email = document.getElementById("perfilEmail").value.trim();
    const telefone = document.getElementById("perfilTelefone").value.trim();
    
    if (!nome || !email || !telefone) {
        alert("Preencha todos os campos!");
        return;
    }
    
    const usuarioId = sessionStorage.getItem("usuarioId");
    
    try {
        const response = await fetch(`${API_BASE}/usuario/${usuarioId}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ nome, email, telefone })
        });
        
        if (!response.ok) {
            const erro = await response.text();
            throw new Error(erro);
        }
        
        alert("Perfil atualizado com sucesso!");
        
        // Atualizar sessionStorage
        sessionStorage.setItem("usuarioNome", nome);
        sessionStorage.setItem("usuarioEmail", email);
        sessionStorage.setItem("usuarioTelefone", telefone);
        
        fecharModal("modalEditarPerfil");
        carregarDadosUsuario();
        
    } catch (erro) {
        console.error("Erro ao atualizar perfil:", erro);
        alert("Erro ao atualizar perfil: " + erro.message);
    }
}

// =====================
// MODAIS
// =====================

function fecharModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) modal.style.display = "none";
}

window.addEventListener("click", (e) => {
    const modais = [
        "modalTipoQuarto",
        "modalQuarto",
        "modalAreaLazer",
        "modalConfirmDelete",
        "modalReserva"
    ];

    modais.forEach(modalId => {
        const modal = document.getElementById(modalId);
        if (modal && e.target === modal) {
            modal.style.display = "none";
        }
    });
});