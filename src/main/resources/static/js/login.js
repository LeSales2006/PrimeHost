// login.js
const API_BASE = "http://localhost:8080/api";

document.getElementById("loginForm").addEventListener("submit", async function(e) {
    e.preventDefault();

    const email = document.getElementById("user").value;
    const password = document.getElementById("password").value;
    
    try {
        const response = await fetch(`${API_BASE}/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email: email, senha: password })
        });
        
        if (response.ok) {
            // Buscar dados completos do usuário
            const userResponse = await fetch(`${API_BASE}/usuario/logado?email=${email}`);
            const usuario = await userResponse.json();
            
            // Salvar no sessionStorage (não localStorage, mais seguro)
            sessionStorage.setItem("usuarioId", usuario.id);
            sessionStorage.setItem("usuarioNome", usuario.nome);
            sessionStorage.setItem("usuarioEmail", usuario.email);
            sessionStorage.setItem("usuarioTelefone", usuario.telefone);
            
            alert("Login realizado com sucesso!");
            window.location.href = "home.html";
        } else {
            alert("E-mail ou senha incorretos!");
        }
        
    } catch (erro) {
        console.error("Erro ao fazer login:", erro);
        alert("Erro ao conectar com o servidor!");
    }
});