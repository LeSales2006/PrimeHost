// cadastro.js

const API_BASE = "http://localhost:8080/api";

document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("cadastroForm");
    
    if (form) {
        form.addEventListener("submit", async function(e) {
            e.preventDefault();
            
            const nome = document.getElementById("nome").value;
            const email = document.getElementById("email").value;
            const telefone = document.getElementById("telefone").value;
            const senha = document.getElementById("senha").value;
            const confirmarSenha = document.getElementById("confirmarSenha").value;
            
            // Validar senhas
            if (senha !== confirmarSenha) {
                alert("As senhas não coincidem!");
                return;
            }
            
            // Validar campos obrigatórios
            if (!nome || !email || !telefone || !senha) {
                alert("Preencha todos os campos!");
                return;
            }
            
            const dados = {
                nome: nome,
                email: email,
                telefone: telefone,
                senha: senha,
                papel: "RECEPCAO"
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
                
                alert("Cadastro realizado com sucesso! Faça login com seu e-mail.");
                window.location.href = "login.html";
                
            } catch (erro) {
                console.error("Erro ao cadastrar:", erro);
                alert("Erro ao cadastrar: " + erro.message);
            }
        });
    }
});