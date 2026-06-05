// login.js

document.getElementById("loginForm").addEventListener("submit", function(e) {
    e.preventDefault();

    const email = document.getElementById("user").value;      // Campo agora espera email
    const password = document.getElementById("password").value;
    
    // Buscar usuário cadastrado no localStorage
    const usuarioSalvo = localStorage.getItem("usuario");
    
    if (usuarioSalvo) {
        const usuario = JSON.parse(usuarioSalvo);
        
        // Verificar se email e senha correspondem
        if (usuario.email === email && usuario.senha === password) {
            alert("Login realizado com sucesso!");
            window.location.href = "home.html";
        } else {
            alert("E-mail ou senha incorretos!");
        }
    } else {
        // Fallback para credenciais padrão (para testes sem cadastro)
        if (email === "admin@primehost.com" && password === "1234") {
            alert("Login realizado com sucesso!");
            window.location.href = "home.html";
        } else {
            alert("E-mail ou senha incorretos! Faça o cadastro primeiro.");
        }
    }
});