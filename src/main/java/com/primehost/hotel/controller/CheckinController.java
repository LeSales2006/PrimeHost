package com.primehost.hotel.controller;

import java.time.LocalDate;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.primehost.hotel.dto.CheckinRequestDTO;
import com.primehost.hotel.dto.ReservaRequestDTO;
import com.primehost.hotel.model.Quarto;
import com.primehost.hotel.model.Reserva;
import com.primehost.hotel.service.QuartoService;
import com.primehost.hotel.service.ReservaService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api")
public class CheckinController {

    private final QuartoService quartoService;
    private final ReservaService reservaService;

    public CheckinController(QuartoService quartoService, ReservaService reservaService) {
        this.quartoService = quartoService;
        this.reservaService = reservaService;
    }

    // Listar todos os quartos
    @GetMapping("/quartos")
    public ResponseEntity<List<Quarto>> listarQuartos() {
        List<Quarto> quartos = quartoService.listarTodos();
        return ResponseEntity.ok(quartos);
    }

    // Listar quartos disponíveis
    @GetMapping("/quartos/disponiveis")
    public ResponseEntity<List<Quarto>> listarQuartosDisponiveis() {
        List<Quarto> quartos = quartoService.listarDisponiveis();
        return ResponseEntity.ok(quartos);
    }

    // Buscar quarto por ID
    @GetMapping("/quartos/{id}")
    public ResponseEntity<Quarto> buscarQuartoPorId(@PathVariable Long id) {
        Quarto quarto = quartoService.buscarPorId(id);
        return ResponseEntity.ok(quarto);
    }

    // Realizar check-in
    @PostMapping("/checkin")
    public ResponseEntity<Reserva> realizarCheckin(@Valid @RequestBody CheckinRequestDTO request) {
        Reserva reserva = reservaService.realizarCheckin(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(reserva);
    }
    
 // Criar reserva antecipada
    @PostMapping("/reservas")
    public ResponseEntity<Reserva> criarReserva(@Valid @RequestBody ReservaRequestDTO request) {
        Reserva reserva = reservaService.criarReserva(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(reserva);
    }

    // Buscar todas as reservas
    @GetMapping("/reservas")
    public ResponseEntity<List<Reserva>> listarReservas() {
        List<Reserva> reservas = reservaService.buscarTodasReservas();
        return ResponseEntity.ok(reservas);
    }

    // Cancelar reserva
    @PostMapping("/reservas/{id}/cancelar")
    public ResponseEntity<Void> cancelarReserva(@PathVariable Long id) {
        reservaService.cancelarReserva(id);
        return ResponseEntity.ok().build();
    }

    // Verificar disponibilidade do quarto
    @GetMapping("/quartos/disponibilidade")
    public ResponseEntity<Boolean> verificarDisponibilidade(
            @RequestParam Long quartoId,
            @RequestParam LocalDate dataInicio,
            @RequestParam LocalDate dataFim) {
        
        boolean disponivel = reservaService.isQuartoDisponivel(quartoId, dataInicio, dataFim);
        return ResponseEntity.ok(disponivel);
    }

    // Listar reservas ativas
    @GetMapping("/reservas/ativas")
    public ResponseEntity<List<Reserva>> listarReservasAtivas() {
        List<Reserva> reservas = reservaService.buscarReservasAtivas();
        return ResponseEntity.ok(reservas);
    }

    // Buscar reservas futuras (status "reservado")
@GetMapping("/reservas/futuras")
public ResponseEntity<List<Reserva>> buscarReservasFuturas() {
    List<Reserva> reservas = reservaService.buscarReservasFuturas();
    return ResponseEntity.ok(reservas);
}

// Confirmar check-in de uma reserva existente
@PostMapping("/reservas/{reservaId}/confirmar-checkin")
public ResponseEntity<Void> confirmarCheckinReserva(@PathVariable Long reservaId) {
    reservaService.confirmarCheckinReserva(reservaId);
    return ResponseEntity.ok().build();
}

// Buscar todas as reservas (para a aba "Todas as Reservas")
@GetMapping("/reservas/todas")
public ResponseEntity<List<Reserva>> buscarTodasReservas() {
    List<Reserva> reservas = reservaService.buscarTodasReservas();
    return ResponseEntity.ok(reservas);
}

}