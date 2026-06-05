// cadastro.js

document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("cadastroForm");
    
    if (form) {
        form.addEventListener("submit", function(e) {
            e.preventDefault();
            
            // Pegar os valores dos campos
            const nomeHotel = document.getElementById("nomeHotel").value;
            const cnpj = document.getElementById("cnpj").value;
            const nomeLocatario = document.getElementById("nomeLocatario").value;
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
            if (!nomeHotel || !cnpj || !nomeLocatario || !email || !telefone || !senha) {
                alert("Preencha todos os campos!");
                return;
            }
            
            // Salvar no localStorage (simulação)
            const usuario = {
                nomeHotel,
                cnpj,
                nomeLocatario,
                email,      // ← Email será usado como "usuário" no login
                telefone,
                senha
            };
            
            localStorage.setItem("usuario", JSON.stringify(usuario));
            
            alert("Cadastro realizado com sucesso! Faça login com seu e-mail.");
            
            // Redirecionar para o login (corrigido)
            window.location.href = "login.html";
        });
    }
});