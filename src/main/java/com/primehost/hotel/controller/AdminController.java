package com.primehost.hotel.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.primehost.hotel.dto.UsuarioRequestDTO;
import com.primehost.hotel.model.AreaLazer;
import com.primehost.hotel.model.Hospede;
import com.primehost.hotel.model.Quarto;
import com.primehost.hotel.model.QuartoTipo;
import com.primehost.hotel.model.Usuario;
import com.primehost.hotel.service.AreaLazerService;
import com.primehost.hotel.service.HospedeService;
import com.primehost.hotel.service.QuartoService;
import com.primehost.hotel.service.QuartoTipoService;
import com.primehost.hotel.service.UsuarioService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

	private final QuartoService quartoService;
	private final QuartoTipoService quartoTipoService;
	private final AreaLazerService areaLazerService;
	private final UsuarioService usuarioService;

	public AdminController(QuartoService quartoService, 
	                       QuartoTipoService quartoTipoService,
	                       AreaLazerService areaLazerService,
	                       UsuarioService usuarioService) {
	    this.quartoService = quartoService;
	    this.quartoTipoService = quartoTipoService;
	    this.areaLazerService = areaLazerService;
	    this.usuarioService = usuarioService;
	}

    // ========== CRUD TIPOS DE QUARTO ==========

    @GetMapping("/tipos")
    public ResponseEntity<List<QuartoTipo>> listarTipos() {
        List<QuartoTipo> tipos = quartoTipoService.listarTodos();
        return ResponseEntity.ok(tipos);
    }

    @GetMapping("/tipos/{id}")
    public ResponseEntity<QuartoTipo> buscarTipoPorId(@PathVariable Long id) {
        QuartoTipo tipo = quartoTipoService.buscarPorId(id);
        return ResponseEntity.ok(tipo);
    }

    @PostMapping("/tipos")
    public ResponseEntity<QuartoTipo> criarTipo(@Valid @RequestBody QuartoTipo tipo) {
        QuartoTipo novoTipo = quartoTipoService.salvar(tipo);
        return ResponseEntity.status(HttpStatus.CREATED).body(novoTipo);
    }

    @PutMapping("/tipos/{id}")
    public ResponseEntity<QuartoTipo> atualizarTipo(@PathVariable Long id, 
                                                     @Valid @RequestBody QuartoTipo tipo) {
        tipo.setId(id);
        QuartoTipo tipoAtualizado = quartoTipoService.salvar(tipo);
        return ResponseEntity.ok(tipoAtualizado);
    }

    @DeleteMapping("/tipos/{id}")
    public ResponseEntity<Void> excluirTipo(@PathVariable Long id) {
        quartoTipoService.excluir(id);
        return ResponseEntity.noContent().build();
    }

    // ========== CRUD QUARTOS ==========

    @GetMapping("/quartos")
    public ResponseEntity<List<Quarto>> listarQuartos() {
        List<Quarto> quartos = quartoService.listarTodos();
        return ResponseEntity.ok(quartos);
    }

    @GetMapping("/quartos/{id}")
    public ResponseEntity<Quarto> buscarQuartoPorId(@PathVariable Long id) {
        Quarto quarto = quartoService.buscarPorId(id);
        return ResponseEntity.ok(quarto);
    }

    @PostMapping("/quartos")
    public ResponseEntity<Quarto> criarQuarto(@Valid @RequestBody Quarto quarto) {
        Quarto novoQuarto = quartoService.salvar(quarto);
        return ResponseEntity.status(HttpStatus.CREATED).body(novoQuarto);
    }

    @PutMapping("/quartos/{id}")
    public ResponseEntity<Quarto> atualizarQuarto(@PathVariable Long id, 
                                                   @Valid @RequestBody Quarto quarto) {
        quarto.setId(id);
        Quarto quartoAtualizado = quartoService.salvar(quarto);
        return ResponseEntity.ok(quartoAtualizado);
    }

    @DeleteMapping("/quartos/{id}")
    public ResponseEntity<Void> excluirQuarto(@PathVariable Long id) {
        quartoService.excluir(id);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/quartos/{id}/status")
    public ResponseEntity<Quarto> atualizarStatusQuarto(@PathVariable Long id, 
                                                         @RequestParam String status) {
        Quarto quarto = quartoService.atualizarStatus(id, status);
        return ResponseEntity.ok(quarto);
    }
    
    // ========== CRUD USUÁRIOS ==========
    
    @PostMapping("/usuarios")
    public ResponseEntity<Usuario> cadastrarUsuario(@Valid @RequestBody UsuarioRequestDTO request) {
        Usuario novoUsuario = usuarioService.cadastrarFuncionario(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(novoUsuario);
    }
    
    // ========== CRUD ÁREAS DE LAZER ==========

    @GetMapping("/areas")
    public ResponseEntity<List<AreaLazer>> listarAreas() {
        List<AreaLazer> areas = areaLazerService.listarTodos();
        return ResponseEntity.ok(areas);
    }

    @GetMapping("/areas/{id}")
    public ResponseEntity<AreaLazer> buscarAreaPorId(@PathVariable Long id) {
        AreaLazer area = areaLazerService.buscarPorId(id);
        return ResponseEntity.ok(area);
    }

    @PostMapping("/areas")
    public ResponseEntity<AreaLazer> criarArea(@Valid @RequestBody AreaLazer area) {
        AreaLazer novaArea = areaLazerService.salvar(area);
        return ResponseEntity.status(HttpStatus.CREATED).body(novaArea);
    }

    @PutMapping("/areas/{id}")
    public ResponseEntity<AreaLazer> atualizarArea(@PathVariable Long id, 
                                                    @Valid @RequestBody AreaLazer area) {
        area.setId(id);
        AreaLazer areaAtualizada = areaLazerService.salvar(area);
        return ResponseEntity.ok(areaAtualizada);
    }

    @DeleteMapping("/areas/{id}")
    public ResponseEntity<Void> excluirArea(@PathVariable Long id) {
        areaLazerService.excluir(id);
        return ResponseEntity.noContent().build();
    }
}