package com.primehost.hotel.service;

import com.primehost.hotel.dto.UsuarioRequestDTO;
import com.primehost.hotel.model.Usuario;
import com.primehost.hotel.repository.UsuarioRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Optional;

@Service
public class UsuarioService {

    private final UsuarioRepository usuarioRepository;

    public UsuarioService(UsuarioRepository usuarioRepository) {
        this.usuarioRepository = usuarioRepository;
    }

    public Optional<Usuario> buscarPorEmail(String email) {
        return usuarioRepository.findByEmail(email);
    }

    public boolean emailJaCadastrado(String email) {
        return usuarioRepository.existsByEmail(email);
    }

    @Transactional
    public Usuario cadastrarFuncionario(UsuarioRequestDTO request) {
        if (emailJaCadastrado(request.getEmail())) {
            throw new RuntimeException("E-mail já cadastrado: " + request.getEmail());
        }
        
        Usuario usuario = new Usuario();
        usuario.setNome(request.getNome());
        usuario.setEmail(request.getEmail());
        usuario.setTelefone(request.getTelefone());
        usuario.setSenha(request.getSenha());
        usuario.setPapel(request.getPapel() != null ? request.getPapel() : "RECEPCAO");
        
        return usuarioRepository.save(usuario);
    }
    
    @Transactional
    public Usuario atualizar(Long id, UsuarioRequestDTO request) {
        Usuario usuario = buscarPorId(id);
        
        if (request.getNome() != null) {
            usuario.setNome(request.getNome());
        }
        if (request.getTelefone() != null) {
            usuario.setTelefone(request.getTelefone());
        }
        if (request.getEmail() != null && !request.getEmail().equals(usuario.getEmail())) {
            if (emailJaCadastrado(request.getEmail())) {
                throw new RuntimeException("E-mail já cadastrado: " + request.getEmail());
            }
            usuario.setEmail(request.getEmail());
        }
        if (request.getSenha() != null && !request.getSenha().isEmpty()) {
            usuario.setSenha(request.getSenha());
        }
        
        return usuarioRepository.save(usuario);
    }

    public Usuario buscarPorId(Long id) {
        return usuarioRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Usuário não encontrado com ID: " + id));
    }
}