package com.primehost.hotel.service;

import com.primehost.hotel.model.Avaliacao;
import com.primehost.hotel.model.Quarto;
import com.primehost.hotel.model.Reserva;
import com.primehost.hotel.repository.AvaliacaoRepository;
import com.primehost.hotel.repository.QuartoRepository;
import com.primehost.hotel.repository.ReservaRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.*;

@Service
public class AnaliseService {

    private final ReservaRepository reservaRepository;
    private final QuartoRepository quartoRepository;
    private final AvaliacaoRepository avaliacaoRepository;

    public AnaliseService(ReservaRepository reservaRepository, 
                          QuartoRepository quartoRepository,
                          AvaliacaoRepository avaliacaoRepository) {
        this.reservaRepository = reservaRepository;
        this.quartoRepository = quartoRepository;
        this.avaliacaoRepository = avaliacaoRepository;
    }

    // Calcular faturamento mensal para um determinado ano
    public double[] calcularFaturamentoMensal(List<Reserva> reservas, int ano) {
        double[] faturamentoMensal = new double[12];
        
        for (Reserva reserva : reservas) {
            if (reserva.getDataCheckin().getYear() == ano) {
                int mes = reserva.getDataCheckin().getMonthValue() - 1;
                faturamentoMensal[mes] += reserva.getValorTotal();
            }
        }
        
        return faturamentoMensal;
    }

 
     // Calcular taxa de ocupação mensal

    public double[] calcularOcupacaoMensal(int ano) {
        double[] ocupacaoMensal = new double[12];
        long totalQuartos = quartoRepository.count();
        
        if (totalQuartos == 0) {
            return ocupacaoMensal;
        }
        
        for (int mes = 1; mes <= 12; mes++) {
            LocalDate inicioMes = LocalDate.of(ano, mes, 1);
            LocalDate fimMes = inicioMes.withDayOfMonth(inicioMes.lengthOfMonth());
            
            List<Reserva> reservas = reservaRepository.findByDataCheckinBetween(inicioMes, fimMes);
            
            long totalDiariasOcupadas = 0;
            for (Reserva reserva : reservas) {
                long dias = java.time.temporal.ChronoUnit.DAYS.between(
                    reserva.getDataCheckin(), 
                    reserva.getDataCheckout()
                );
                totalDiariasOcupadas += dias;
            }
            
            long diasNoMes = java.time.temporal.ChronoUnit.DAYS.between(inicioMes, fimMes) + 1;
            long totalDiariasPossiveis = totalQuartos * diasNoMes;
            
            if (totalDiariasPossiveis > 0) {
                ocupacaoMensal[mes - 1] = (double) totalDiariasOcupadas / totalDiariasPossiveis * 100;
            }
        }
        
        return ocupacaoMensal;
    }

     // Ranking dos quartos mais reservados

    public List<Map<String, Object>> getRankingQuartos() {
        List<Reserva> todasReservas = reservaRepository.findAll();
        Map<String, Integer> contagemPorTipo = new HashMap<>();
        
        for (Reserva reserva : todasReservas) {
            String nomeTipo = reserva.getQuarto().getTipo().getNome();
            contagemPorTipo.put(nomeTipo, contagemPorTipo.getOrDefault(nomeTipo, 0) + 1);
        }
        
        List<Map<String, Object>> ranking = new ArrayList<>();
        for (Map.Entry<String, Integer> entry : contagemPorTipo.entrySet()) {
            Map<String, Object> item = new HashMap<>();
            item.put("nome", entry.getKey());
            item.put("quantidade", entry.getValue());
            ranking.add(item);
        }
        
        ranking.sort((a, b) -> Integer.compare(
            (Integer) b.get("quantidade"), 
            (Integer) a.get("quantidade")
        ));
        
        return ranking.stream().limit(5).toList();
    }


     // Listar todas as avaliações (mais recentes primeiro)

    public List<Avaliacao> listarAvaliacoes() {
        return avaliacaoRepository.findAllByOrderByDataDesc();
    }


     // Salvar nova avaliação vinculada a uma reserva

    public Avaliacao salvarAvaliacao(Avaliacao avaliacao, Long reservaId) {
        Reserva reserva = reservaRepository.findById(reservaId)
            .orElseThrow(() -> new RuntimeException("Reserva não encontrada com ID: " + reservaId));
        
        // Verificar se a reserva já foi avaliada
        if (avaliacaoRepository.existsByReservaId(reservaId)) {
            throw new RuntimeException("Esta reserva já foi avaliada!");
        }
        
        // Verificar se a reserva está finalizada
        if (!reserva.getStatus().equals("finalizada")) {
            throw new RuntimeException("Apenas reservas finalizadas podem ser avaliadas!");
        }
        
        avaliacao.setReserva(reserva);
        avaliacao.setNomeHospede(reserva.getHospede().getNome()); // Nome automático
        
        if (avaliacao.getData() == null) {
            avaliacao.setData(LocalDate.now());
        }
        
        return avaliacaoRepository.save(avaliacao);
    }
    
    // Verificar se uma reserva já foi avaliada
    public boolean reservaJaAvaliada(Long reservaId) {
        return avaliacaoRepository.existsByReservaId(reservaId);
    }

     // Calcular média das avaliações

    public double calcularMediaAvaliacoes() {
        Double media = avaliacaoRepository.calcularMediaNotas();
        return media != null ? media : 0.0;
    }
    
 // Calcular diárias vendidas por mês
    public long[] calcularDiariasVendidas(List<Reserva> reservas, int ano) {
        long[] diariasMensal = new long[12];
        
        for (Reserva reserva : reservas) {
            if (reserva.getDataCheckin().getYear() == ano) {
                int mes = reserva.getDataCheckin().getMonthValue() - 1;
                long dias = ChronoUnit.DAYS.between(reserva.getDataCheckin(), reserva.getDataCheckout());
                diariasMensal[mes] += dias;
            }
        }
        
        return diariasMensal;
    }

    // Calcular média de avaliações por mês
    public double[] calcularAvaliacaoMensal(int ano) {
        double[] avaliacaoMensal = new double[12];
        int[] contagemMensal = new int[12];
        
        List<Avaliacao> avaliacoes = avaliacaoRepository.findAll();
        
        for (Avaliacao av : avaliacoes) {
            int mes = av.getData().getMonthValue() - 1;
            avaliacaoMensal[mes] += av.getNota();
            contagemMensal[mes]++;
        }
        
        for (int i = 0; i < 12; i++) {
            if (contagemMensal[i] > 0) {
                avaliacaoMensal[i] = avaliacaoMensal[i] / contagemMensal[i];
            }
        }
        
        return avaliacaoMensal;
    }
    
    
     // Resumo completo para o dashboard
     
    public Map<String, Object> getResumo(int ano) {
        List<Reserva> reservasDoAno = reservaRepository.findByAno(ano);
        
        double faturamentoTotal = 0;
        for (Reserva reserva : reservasDoAno) {
            faturamentoTotal += reserva.getValorTotal();
        }
        
        double[] ocupacaoMensal = calcularOcupacaoMensal(ano);
        double mediaOcupacao = 0;
        for (double ocup : ocupacaoMensal) {
            mediaOcupacao += ocup;
        }
        mediaOcupacao = mediaOcupacao / 12;
        
        double mediaAvaliacoes = calcularMediaAvaliacoes();
        
        int totalHospedes = (int) reservasDoAno.stream()
            .map(Reserva::getHospede)
            .distinct()
            .count();
        
        Map<String, Object> resumo = new HashMap<>();
        resumo.put("faturamentoTotal", faturamentoTotal);
        resumo.put("taxaOcupacao", Math.round(mediaOcupacao * 10.0) / 10.0);
        resumo.put("avaliacaoMedia", Math.round(mediaAvaliacoes * 10.0) / 10.0);
        resumo.put("totalHospedes", totalHospedes);
        resumo.put("ano", ano);
        
        return resumo;
    }
}