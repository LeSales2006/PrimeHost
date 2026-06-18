package com.primehost.hotel.service;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;

import org.springframework.stereotype.Service;

import com.primehost.hotel.dto.CheckinRequestDTO;
import com.primehost.hotel.dto.CheckoutResponseDTO;
import com.primehost.hotel.dto.ReservaRequestDTO;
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
	
	// Construtor manual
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
	
	// Calcular valor total de estadia (considerando promoção)
	public double calcularValorTotalComPromocao(LocalDate checkIn, LocalDate checkOut, Quarto quarto) {
		long diarias = calcularDiarias(checkIn, checkOut);
		double precoDiaria = quarto.getTipo().getPreco();
		
		if (quarto.getTipo().getTemPromocao() != null && quarto.getTipo().getTemPromocao()) {
			precoDiaria = quarto.getTipo().getPrecoPromocional();
		}
		
		return diarias * precoDiaria;
	}
	
	// Calcular valor total de estadia
	public double calcularValorTotal(LocalDate checkIn, LocalDate checkOut, double precoDiaria) {
		long diarias = calcularDiarias(checkIn, checkOut);
		return diarias * precoDiaria;
	}
	
	// Realizar check-in
	@Transactional
	public Reserva realizarCheckin(CheckinRequestDTO request) {
	    
	    Quarto quarto = quartoService.buscarPorId(request.getQuartoId());
	    
	    // Verificar se o quarto está disponível
	    if (!quarto.getStatus().equals("disponivel")) {
	        throw new RuntimeException("Quarto " + quarto.getNumero() + " não está disponível. "
	                + "Status atual: " + quarto.getStatus());
	    }
	    
	    // ========== NOVA VALIDAÇÃO: Verificar se existe reserva futura ==========
	    // Buscar reservas conflitantes no período
	    List<Reserva> reservasConflitantes = reservaRepository.findByQuartoIdAndPeriodo(
	        quarto.getId(),
	        request.getDataCheckin(),
	        request.getDataCheckout()
	    );
	    
	    // Verificar se alguma reserva conflitante está com status "reservado" (futura)
	    boolean temReservaConflitante = reservasConflitantes.stream()
	        .anyMatch(r -> r.getStatus().equals("reservado"));
	    
	    if (temReservaConflitante) {
	        throw new RuntimeException("Este quarto já possui uma reserva para o período solicitado. "
	                + "Período: " + request.getDataCheckin() + " a " + request.getDataCheckout());
	    }
	    // ========== FIM DA NOVA VALIDAÇÃO ==========
	    
	    // Verificar se já existe uma reserva para hoje (check-in pendente)
	    List<Reserva> reservasHoje = reservaRepository.findByQuartoIdAndPeriodo(
	        quarto.getId(), 
	        LocalDate.now(), 
	        LocalDate.now()
	    );
	    
	    Reserva reservaExistente = reservasHoje.stream()
	        .filter(r -> r.getStatus().equals("reservado") && r.getDataCheckin().equals(LocalDate.now()))
	        .findFirst()
	        .orElse(null);
	    
	    if (reservaExistente != null) {
	        reservaExistente.setStatus("ativa");
	        quartoService.atualizarStatus(quarto.getId(), "ocupado");
	        return reservaRepository.save(reservaExistente);
	    }
	    
	    // Validações de data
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
	    
	    double valorTotal = calcularValorTotalComPromocao(request.getDataCheckin(), request.getDataCheckout(), quarto);
	    
	    Reserva reserva = new Reserva();
	    reserva.setQuarto(quarto);
	    reserva.setHospede(hospede);
	    reserva.setDataCheckin(request.getDataCheckin());
	    reserva.setDataCheckout(request.getDataCheckout());
	    reserva.setValorTotal(valorTotal);
	    reserva.setStatus("ativa");
	    
	    quartoService.atualizarStatus(quarto.getId(), "ocupado");
	    
	    return reservaRepository.save(reserva);
	}
	
	// Realizar check-out
	@Transactional
	public CheckoutResponseDTO realizarCheckout(Long reservaId) {
		
		Reserva reserva = reservaRepository.findById(reservaId)
				.orElseThrow(() -> new RuntimeException("Reserva não encontrada com ID: "
						+ reservaId));
		
		if (!reserva.getStatus().equals("ativa")) {
				throw new RuntimeException("Esta reserva não está ativa. Status atual: "
						+ reserva.getStatus());
		}
		
		double precoDiaria = reserva.getQuarto().getTipo().getPreco();
		
		if (reserva.getQuarto().getTipo().getTemPromocao() != null && 
		    reserva.getQuarto().getTipo().getTemPromocao()) {
			precoDiaria = reserva.getQuarto().getTipo().getPrecoPromocional();
		}
		
		long diarias = calcularDiarias(reserva.getDataCheckin(), LocalDate.now());
		if (diarias < 1) {
		    diarias = 1;
		}
		double valorTotal = diarias * precoDiaria;
		
		// Mudança: ao invés de "finalizada", agora é "cancelada" ou apenas remove?
		// Vou manter como "cancelada" pois você não quer "finalizada"
		reserva.setStatus("finalizada");
		reserva.setValorTotal(valorTotal);
		
		quartoService.atualizarStatus(reserva.getQuarto().getId(), "limpeza");
		
		reservaRepository.save(reserva);
		
		CheckoutResponseDTO response = new CheckoutResponseDTO();
        response.setQuartoNumero(reserva.getQuarto().getNumero());
        response.setNomeHospede(reserva.getHospede().getNome());
        response.setDias(diarias);
        response.setValorDiaria(precoDiaria);
        response.setValorTotal(valorTotal);
        response.setMensagem("Check-out realizado com sucesso!");
        
        return response;
	}
	
	// Verificar se quarto está disponível no período
	public boolean isQuartoDisponivel(Long quartoId, LocalDate dataInicio, LocalDate dataFim) {
	    List<Reserva> conflitos = reservaRepository.findByQuartoIdAndPeriodo(quartoId, dataInicio, dataFim);
	    
	    boolean temReservaAtiva = conflitos.stream()
	        .anyMatch(r -> r.getStatus().equals("ativa"));
	    
	    Quarto quarto = quartoService.buscarPorId(quartoId);
	    if (quarto.getStatus().equals("ocupado")) {
	        return false;
	    }
	    
	    if (temReservaAtiva) {
	        return false;
	    }
	    
	    return true;
	}
	
	// Verificar se quarto está disponível para reserva
	public boolean isQuartoDisponivelParaReserva(Long quartoId, LocalDate dataInicio, LocalDate dataFim) {
	    
	    List<Reserva> reservasAtivas = reservaRepository.findByStatus("ativa");
	    Reserva reservaAtiva = reservasAtivas.stream()
	        .filter(r -> r.getQuarto().getId().equals(quartoId))
	        .findFirst()
	        .orElse(null);
	    
	    if (reservaAtiva != null) {
	        LocalDate dataCheckoutAtual = reservaAtiva.getDataCheckout();
	        
	        if (!dataInicio.isAfter(dataCheckoutAtual)) {
	            return false;
	        }
	    }
	    
	    List<Reserva> conflitos = reservaRepository.findByQuartoIdAndPeriodo(quartoId, dataInicio, dataFim);
	    
	    boolean temConflito = conflitos.stream()
	        .filter(r -> reservaAtiva == null || !r.getId().equals(reservaAtiva.getId()))
	        .anyMatch(r -> r.getStatus().equals("reservado"));
	    
	    return !temConflito;
	}

	// Criar reserva antecipada
	@Transactional
	public Reserva criarReserva(ReservaRequestDTO request) {
	    
	    Quarto quarto = quartoService.buscarPorId(request.getQuartoId());
	    
	    if (request.getDataCheckout().isBefore(request.getDataCheckin())) {
	        throw new RuntimeException("Data de check-out não pode ser anterior à data de check-in");
	    }
	    
	    if (request.getDataCheckin().isBefore(LocalDate.now())) {
	        throw new RuntimeException("Data de check-in não pode ser no passado");
	    }
	    
	    List<Reserva> reservasAtivas = reservaRepository.findByStatus("ativa");
	    Reserva reservaAtiva = reservasAtivas.stream()
	        .filter(r -> r.getQuarto().getId().equals(quarto.getId()))
	        .findFirst()
	        .orElse(null);
	    
	    if (reservaAtiva != null) {
	        LocalDate dataCheckoutAtual = reservaAtiva.getDataCheckout();
	        
	        if (!request.getDataCheckin().isAfter(dataCheckoutAtual)) {
	            throw new RuntimeException("Quarto está ocupado até " + dataCheckoutAtual + 
	                                     ". Reservas permitidas apenas a partir de " + dataCheckoutAtual.plusDays(1));
	        }
	    }
	    
	    List<Reserva> conflitos = reservaRepository.findByQuartoIdAndPeriodo(
	    	    quarto.getId(), 
	    	    request.getDataCheckin(), 
	    	    request.getDataCheckout()
	    	);

	    	boolean temConflito = conflitos.stream()
	    	    .filter(r -> reservaAtiva == null || !r.getId().equals(reservaAtiva.getId()))
	    	    .anyMatch(r -> r.getStatus().equals("reservado") || r.getStatus().equals("ativa"));
	    
	    Hospede hospede = null;
	    
	    if (request.getHospedeId() != null) {
	        hospede = hospedeService.buscarPorId(request.getHospedeId());
	    } 
	    else if (request.getCpf() != null && !request.getCpf().isEmpty()) {
	        try {
	            hospede = hospedeService.buscarPorCpf(request.getCpf());
	        } catch (RuntimeException e) {
	            hospede = hospedeService.salvar(
	                request.getNomeHospede(),
	                request.getCpf(),
	                request.getTelefone(),
	                request.getEmail()
	            );
	        }
	    }
	    else {
	        hospede = hospedeService.salvar(
	            request.getNomeHospede(),
	            request.getCpf(),
	            request.getTelefone(),
	            request.getEmail()
	        );
	    }
	    
	    double valorTotal = calcularValorTotalComPromocao(request.getDataCheckin(), request.getDataCheckout(), quarto);
	    
	    Reserva reserva = new Reserva();
	    reserva.setQuarto(quarto);
	    reserva.setHospede(hospede);
	    reserva.setDataCheckin(request.getDataCheckin());
	    reserva.setDataCheckout(request.getDataCheckout());
	    reserva.setValorTotal(valorTotal);
	    
	    LocalDate hoje = LocalDate.now();
	    
	    if (request.getDataCheckin().isEqual(hoje)) {
	        reserva.setStatus("ativa");
	        quartoService.atualizarStatus(quarto.getId(), "ocupado");
	    } else {
	        reserva.setStatus("reservado");
	    }
	    
	    return reservaRepository.save(reserva);
	}
	
	// Realizar Check-out passando o ID do quarto
	@Transactional
	public CheckoutResponseDTO realizarCheckoutPorQuarto(Long quartoId) {
		
		Reserva reserva = reservaRepository.findByQuartoIdAndStatus(quartoId, "ativa")
				.orElseThrow(() -> new RuntimeException("Não há reserva ativa para o quarto ID: "
						+ quartoId));
		
		return realizarCheckout(reserva.getId());
	}
	
	// Buscar todas as reservas ativas
	public List<Reserva> buscarReservasAtivas() {
		return reservaRepository.findByStatus("ativa");
	}
	
	// Buscar reservas com status "reservado" (futuras)
	public List<Reserva> buscarReservasFuturas() {
		return reservaRepository.findByStatus("reservado");
	}
	
	// Buscar reserva ativa por quarto
	public Reserva buscarReservaAtivaPorQuarto(Long quartoId) {
		return reservaRepository.findByQuartoIdAndStatus(quartoId, "ativa")
				.orElse(null);
	}
	
	// Buscar todas as reservas
	public List<Reserva> buscarTodasReservas() {
        return reservaRepository.findAll();
    }
	
	// Buscar reservas finalizadas (para avaliações)
	public List<Reserva> buscarReservasFinalizadas() {
	    return reservaRepository.findByStatus("finalizada");
	}

	// Buscar reservas por ano (para relatórios)
	public List<Reserva> buscarReservasPorAno(int ano) {
	    return reservaRepository.findByAno(ano);
	}
	// ========== FIM DOS MÉTODOS ADICIONADOS ==========

	// Buscar todas as reservas ordenadas por data
	public List<Reserva> buscarTodasReservasOrdenadas() {
	    return reservaRepository.findAllByOrderByDataCheckinDesc();
	}
	
	// Cancelar uma reserva
	@Transactional
    public void cancelarReserva(Long reservaId) {
        
        Reserva reserva = reservaRepository.findById(reservaId)
            .orElseThrow(() -> new RuntimeException("Reserva não encontrada com ID: " + reservaId));
        
        if (!reserva.getStatus().equals("reservado") && !reserva.getStatus().equals("ativa")) {
            throw new RuntimeException("Apenas reservas reservadas ou ativas podem ser canceladas. Status atual: " + reserva.getStatus());
        }
        
        if (reserva.getStatus().equals("reservado") && !reserva.getDataCheckin().isBefore(LocalDate.now())) {
            // Não precisa mudar status do quarto
        } else if (reserva.getStatus().equals("ativa")) {
            quartoService.atualizarStatus(reserva.getQuarto().getId(), "disponivel");
        }
        
        reserva.setStatus("cancelada");
        reservaRepository.save(reserva);
    }

	// Confirmar check-in de uma reserva existente
	@Transactional
	public void confirmarCheckinReserva(Long reservaId) {
		Reserva reserva = reservaRepository.findById(reservaId)
			.orElseThrow(() -> new RuntimeException("Reserva não encontrada"));
		
		if (!reserva.getStatus().equals("reservado")) {
			throw new RuntimeException("Esta reserva não está no status 'reservado'");
		}
		
		reserva.setStatus("ativa");
		quartoService.atualizarStatus(reserva.getQuarto().getId(), "ocupado");
		reservaRepository.save(reserva);
	}
}