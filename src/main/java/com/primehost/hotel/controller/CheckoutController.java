package com.primehost.hotel.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.primehost.hotel.dto.CheckoutResponseDTO;
import com.primehost.hotel.model.Reserva;
import com.primehost.hotel.service.ReservaService;

@RestController
@RequestMapping("/api")
public class CheckoutController {
	
	private final ReservaService reservaService;
	
	public CheckoutController(ReservaService reservaService) {
		this.reservaService = reservaService;
	}
	
	// Listar todas as reservas ativas (quartos ocupados)
	@GetMapping("/ocupados")
	public ResponseEntity<List<Reserva>> listarOcupados() {
		List<Reserva> ocupados = reservaService.buscarReservasAtivas();
		return ResponseEntity.ok(ocupados);
	}
	
	// Realizar check-out pelo ID da reserva
	 @PostMapping("/checkout/reserva/{reservaId}")
	 public ResponseEntity<CheckoutResponseDTO> realizarCheckoutPorReserva(@PathVariable Long reservaId) {
	     CheckoutResponseDTO response = reservaService.realizarCheckout(reservaId);
	     return ResponseEntity.ok(response);
	}
	 
	// Realizar check-out pelo ID do quarto
	 @PostMapping("/checkout/quarto/{quartoId}")
	 public ResponseEntity<CheckoutResponseDTO> realizarCheckoutPorQuarto(@PathVariable Long quartoId) {
		 CheckoutResponseDTO response = reservaService.realizarCheckoutPorQuarto(quartoId);
		 return ResponseEntity.ok(response);
	 }
}
