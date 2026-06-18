package com.primehost.hotel.controller;

import java.util.Map;
import java.util.Optional;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.primehost.hotel.dto.UsuarioRequestDTO;
import com.primehost.hotel.model.Usuario;
import com.primehost.hotel.service.UsuarioService;

@RestController
@RequestMapping("/api")
public class AuthController {

    private final UsuarioService usuarioService;

    public AuthController(UsuarioService usuarioService) {
        this.usuarioService = usuarioService;
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> credenciais) {
        String email = credenciais.get("email");
        String senha = credenciais.get("senha");
        
        Optional<Usuario> usuario = usuarioService.buscarPorEmail(email);
        
        if (usuario.isPresent() && usuario.get().getSenha().equals(senha)) {
            return ResponseEntity.ok().build();
        }
        
        return ResponseEntity.status(401).body("E-mail ou senha inválidos");
    }
    
 // Buscar dados do usuário logado (usando e-mail da sessão)
    @GetMapping("/usuario/logado")
    public ResponseEntity<Usuario> getUsuarioLogado(@RequestParam String email) {
        Optional<Usuario> usuario = usuarioService.buscarPorEmail(email);
        if (usuario.isPresent()) {
            return ResponseEntity.ok(usuario.get());
        }
        return ResponseEntity.status(404).body(null);
    }
    
 // Buscar usuário por ID
    @GetMapping("/usuario/{id}")
    public ResponseEntity<Usuario> buscarUsuarioPorId(@PathVariable Long id) {
        Usuario usuario = usuarioService.buscarPorId(id);
        return ResponseEntity.ok(usuario);
    }

 // Atualizar dados do usuário
    @PutMapping("/usuario/{id}")
    public ResponseEntity<Usuario> atualizarUsuario(@PathVariable Long id, @RequestBody UsuarioRequestDTO request) {
        Usuario usuarioAtualizado = usuarioService.atualizar(id, request);
        return ResponseEntity.ok(usuarioAtualizado);
    }
}