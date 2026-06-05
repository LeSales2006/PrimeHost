package com.primehost.hotel.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.primehost.hotel.dto.CheckinRequestDTO;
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

    // Listar reservas ativas
    @GetMapping("/reservas/ativas")
    public ResponseEntity<List<Reserva>> listarReservasAtivas() {
        List<Reserva> reservas = reservaService.buscarReservasAtivas();
        return ResponseEntity.ok(reservas);
    }
}