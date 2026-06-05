package com.primehost.hotel.service;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;

import org.springframework.stereotype.Service;

import com.primehost.hotel.dto.CheckinRequestDTO;
import com.primehost.hotel.dto.CheckoutResponseDTO;
import com.primehost.hotel.model.Hospede;
import com.primehost.hotel.model.Quarto;
import com.primehost.hotel.model.Reserva;
import com.primehost.hotel.repository.ReservaRepository;

import jakarta.transaction.Transactional;

@Service
public class ReservaService {
	
	private final ReservaRepository reservaRepository;
	private final QuartoService quartoService;
	private final HospedeService hospedeService;
	
	//Construtor manual
	public ReservaService(ReservaRepository reservaRepository, QuartoService quartoService, 
			HospedeService hospedeService) {
		this.reservaRepository = reservaRepository;
		this.quartoService = quartoService;
		this.hospedeService = hospedeService;
	}
	
	// Calcular o número de diárias entre duas datas
	public long calcularDiarias(LocalDate checkIn, LocalDate checkOut) {
		return ChronoUnit.DAYS.between(checkIn, checkOut);
	}
	
	// Calcular valor total de estadia
	public double calcularValorTotal(LocalDate checkIn, LocalDate checkOut, double precoDiaria) {
		long diarias = calcularDiarias(checkIn, checkOut);
		return diarias * precoDiaria;
	}
	
	// Realizar check-in
	@Transactional
	public Reserva realizarCheckin(CheckinRequestDTO request) {
		
	// Buscar o quarto
	Quarto quarto = quartoService.buscarPorId(request.getQuartoId());
		
	// Verifica se o quarto está disponível
	if (!quarto.getStatus().equals("disponivel")) {
		throw new RuntimeException("Quarto" + quarto.getNumero() + "não está disponível. "
				+ "Status atual: " + quarto.getStatus());
	}
		
	// Validar datas
	if (request.getDataCheckout().isBefore(request.getDataCheckin())) {
		   throw new RuntimeException("Data de check-out não pode ser anterior à data de check-in");
	}

	if (request.getDataCheckin().isBefore(LocalDate.now())) {
		   throw new RuntimeException("Data de check-in não pode ser no passado");
	}
		
	// Buscar ou criar hóspede
	Hospede hospede = hospedeService.buscarOuCriar(
			request.getNomeHospede(),
			request.getCpf(),
			request.getTelefone(),
			request.getEmail()
		);
		
	// Calcular valor total
	double precoDiaria = quarto.getTipo().getPreco();
	double valorTotal = calcularValorTotal(request.getDataCheckin(), request.getDataCheckout(),
			precoDiaria);
		
	// Criar a reserva
	Reserva reserva = new Reserva();
	reserva.setQuarto(quarto);
	reserva.setHospede(hospede);
	reserva.setDataCheckin(request.getDataCheckin());
	reserva.setDataCheckout(request.getDataCheckout());
	reserva.setValorTotal(valorTotal);
	reserva.setStatus("ativa"); // "ativa", "finalizada", "cancelada"
	
	// Atualizar status do quarto para "ocupado"
	quartoService.atualizarStatus(quarto.getId(), "ocupado");
		
	// Salvar reserva
	return reservaRepository.save(reserva);
	}
	
	// Buscar reservas finalizadas
	public List<Reserva> buscarReservasFinalizadas() {
	    return reservaRepository.findByStatus("finalizada");
	}
	
	// Realizar check-out
	@Transactional
	public CheckoutResponseDTO realizarCheckout(Long reservaId) {
		
		// Buscar a reserva
		Reserva reserva = reservaRepository.findById(reservaId)
				.orElseThrow(() -> new RuntimeException("Reserva não encontrada com ID: "
						+ reservaId));
		
		// Verificar se a reserva está ativa
		if (!reserva.getStatus().equals("ativa")) {
				throw new RuntimeException("Esta reserva não está ativa. Status atual? "
						+ reserva.getStatus());
		}
		
		// Recalcular Valor Total (até o dia atual)
		double precoDiaria = reserva.getQuarto().getTipo().getPreco();
		long diarias = calcularDiarias(reserva.getDataCheckin(), LocalDate.now());
		double valorTotal = diarias * precoDiaria;
		
		// Atualizar a reserva
		reserva.setStatus("finalizada");
		reserva.setValorTotal(valorTotal);
		
		// Atualizar status do quarto para "limpeza"
		quartoService.atualizarStatus(reserva.getQuarto().getId(), "limpeza");
		
		// Salvar reserva atualizada
		reservaRepository.save(reserva);
		
		// Retornar DTO com resumo
		CheckoutResponseDTO response = new CheckoutResponseDTO();
        response.setQuartoNumero(reserva.getQuarto().getNumero());
        response.setNomeHospede(reserva.getHospede().getNome());
        response.setDias(diarias);
        response.setValorDiaria(precoDiaria);
        response.setValorTotal(valorTotal);
        response.setMensagem("Check-out realizado com sucesso!");
        
        return response;
	}
	
	// Realizar Check-out passando o ID do quarto (alternativa)
	@Transactional
	public CheckoutResponseDTO realizarCheckoutPorQuarto(Long quartoId) {
		
		// Buscar reserva ativa para este quarto
		Reserva reserva = reservaRepository.findByQuartoIdAndStatus(quartoId, "ativa")
				.orElseThrow(() -> new RuntimeException("Não há reserva ativa para o quarto ID: "
						+ quartoId));
		
		return realizarCheckout(reserva.getId());
	}
	
	// Buscar todas as reservas ativas
	public List<Reserva> buscarReservasAtivas() {
		return reservaRepository.findByStatus("ativa");
	}
	
	// Buscar reserva ativa por quarto
	public Reserva buscarReservaAtivaPorQuarto(Long quartoId) {
		return reservaRepository.findByQuartoIdAndStatus(quartoId, "ativa")
				.orElse(null);
	}
	
	// Buscar reservas finalizadas por hóspede
	public List<Reserva> buscarReservasPorHospede(Long hospedeId) {
        return reservaRepository.findByHospedeIdAndStatus(hospedeId, "finalizada");
    }
	
	// Buscar reservas do ano (para relatórios)
	public List<Reserva> buscarReservasPorAno(int ano) {
        return reservaRepository.findByAno(ano);
    }
	
	// Buscar todas as reservas (para relatórios)
	public List<Reserva> buscarTodasReservas() {
        return reservaRepository.findAll();
    }
	
	// Cancelar uma reserva (antes do check-in)
	@Transactional
    public void cancelarReserva(Long reservaId) {
        
        Reserva reserva = reservaRepository.findById(reservaId)
            .orElseThrow(() -> new RuntimeException("Reserva não encontrada com ID: " + reservaId));
        
        if (!reserva.getStatus().equals("ativa")) {
            throw new RuntimeException("Apenas reservas ativas podem ser canceladas");
        }
        
        // Se a reserva ainda não foi feita (check-in não realizado), devolver quarto para disponível
        if (!reserva.getDataCheckin().isBefore(LocalDate.now())) {
            quartoService.atualizarStatus(reserva.getQuarto().getId(), "disponivel");
        }
        
        reserva.setStatus("cancelada");
        reservaRepository.save(reserva);
    }
}
