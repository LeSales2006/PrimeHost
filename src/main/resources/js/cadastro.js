// cadastro.js - Versão final

const API_BASE = "http://localhost:8080/api";

document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("cadastroForm");
    
    // Verificar se o usuário já está logado
    if (sessionStorage.getItem("usuarioId")) {
        window.location.href = "home.html";
        return;
    }
    
    if (form) {
        form.addEventListener("submit", async function(e) {
            e.preventDefault();
            
            const nome = document.getElementById("nome").value.trim();
            const email = document.getElementById("email").value.trim();
            const telefone = document.getElementById("telefone").value.trim();
            const senha = document.getElementById("senha").value;
            const confirmarSenha = document.getElementById("confirmarSenha").value;
            
            // Validar senhas
            if (senha !== confirmarSenha) {
                alert("❌ As senhas não coincidem!");
                return;
            }
            
            // Validar campos obrigatórios
            if (!nome || !email || !telefone || !senha) {
                alert("❌ Preencha todos os campos!");
                return;
            }
            
            // Validar email
            if (!email.includes('@') || !email.includes('.')) {
                alert("❌ E-mail inválido!");
                return;
            }
            
            // Validar senha (mínimo 4 caracteres)
            if (senha.length < 4) {
                alert("❌ A senha deve ter pelo menos 4 caracteres!");
                return;
            }
            
            const dados = {
                nome: nome,
                email: email,
                telefone: telefone,
                senha: senha,
                papel: "RECEPCAO"  // Por padrão, novos usuários são recepcionistas
            };
            
            try {
                const response = await fetch(`${API_BASE}/admin/usuarios`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(dados)
                });
                
                if (!response.ok) {
                    const erro = await response.text();
                    throw new Error(erro);
                }
                
                alert("✅ Cadastro realizado com sucesso! Faça login com seu e-mail.");
                window.location.href = "login.html";
                
            } catch (erro) {
                console.error("Erro ao cadastrar:", erro);
                alert("❌ Erro ao cadastrar: " + erro.message);
            }
        });
    }
});