package com.primehost.hotel.service;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.primehost.hotel.dto.HomeQuartoDTO;
import com.primehost.hotel.model.AreaLazer;
import com.primehost.hotel.model.QuartoTipo;
import com.primehost.hotel.model.Reserva;
import com.primehost.hotel.repository.QuartoTipoRepository;
import com.primehost.hotel.repository.ReservaRepository;

@Service
public class HomeService {

    private final QuartoTipoRepository quartoTipoRepository;
    private final ReservaRepository reservaRepository;
    private final AreaLazerService areaLazerService;

    public HomeService(QuartoTipoRepository quartoTipoRepository, 
                       ReservaRepository reservaRepository,
                       AreaLazerService areaLazerService) {
        this.quartoTipoRepository = quartoTipoRepository;
        this.reservaRepository = reservaRepository;
        this.areaLazerService = areaLazerService;
    }

    public List<HomeQuartoDTO> getQuartosMaisEscolhidos() {
        List<Reserva> todasReservas = reservaRepository.findAll();
        
        Map<Long, Long> contagemPorTipo = todasReservas.stream()
            .filter(reserva -> reserva.getQuarto() != null && reserva.getQuarto().getTipo() != null)
            .collect(Collectors.groupingBy(
                reserva -> reserva.getQuarto().getTipo().getId(),
                Collectors.counting()
            ));
        
        List<QuartoTipo> todosTipos = quartoTipoRepository.findAll();
        
        if (todosTipos.isEmpty()) {
            return new ArrayList<>();
        }
        
        List<HomeQuartoDTO> resultado = todosTipos.stream()
            .map(tipo -> new HomeQuartoDTO(
                tipo.getId(),
                tipo.getNome(),
                tipo.getFoto(),
                tipo.getPreco(),
                tipo.getDescricao(),
                tipo.getCapacidade(),
                tipo.getCamas(),
                contagemPorTipo.getOrDefault(tipo.getId(), 0L)
            ))
            .sorted((a, b) -> Long.compare(b.getTotalReservas(), a.getTotalReservas()))
            .limit(6)
            .collect(Collectors.toList());
        
        return resultado;
    }

    public Map<String, Object> getDadosHome() {
        Map<String, Object> dados = new HashMap<>();
        dados.put("quartosMaisEscolhidos", getQuartosMaisEscolhidos());
        List<AreaLazer> areasLazer = areaLazerService.listarTodos();
        dados.put("areasLazer", areasLazer != null ? areasLazer : new ArrayList<>());
        return dados;
    }
}