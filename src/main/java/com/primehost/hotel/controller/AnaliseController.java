package com.primehost.hotel.controller;

import com.primehost.hotel.model.Avaliacao;
import com.primehost.hotel.model.Reserva;
import com.primehost.hotel.service.AnaliseService;
import com.primehost.hotel.service.ReservaService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/analise")
public class AnaliseController {

    private final ReservaService reservaService;
    private final AnaliseService analiseService;

    public AnaliseController(ReservaService reservaService, AnaliseService analiseService) {
        this.reservaService = reservaService;
        this.analiseService = analiseService;
    }

    // Faturamento por ano (para gráficos)
    @GetMapping("/faturamento")
    public ResponseEntity<Map<String, Object>> getFaturamento(@RequestParam int ano) {
        List<Reserva> reservas = reservaService.buscarReservasPorAno(ano);
        double[] faturamentoMensal = analiseService.calcularFaturamentoMensal(reservas, ano);
        
        Map<String, Object> response = new HashMap<>();
        response.put("ano", ano);
        response.put("valores", faturamentoMensal);
        
        return ResponseEntity.ok(response);
    }

    // Taxa de ocupação por ano
    @GetMapping("/ocupacao")
    public ResponseEntity<Map<String, Object>> getOcupacao(@RequestParam int ano) {
        double[] ocupacaoMensal = analiseService.calcularOcupacaoMensal(ano);
        
        Map<String, Object> response = new HashMap<>();
        response.put("ano", ano);
        response.put("ocupacao", ocupacaoMensal);
        
        return ResponseEntity.ok(response);
    }

    // Ranking de quartos mais reservados
    @GetMapping("/ranking-quartos")
    public ResponseEntity<List<Map<String, Object>>> getRankingQuartos() {
        List<Map<String, Object>> ranking = analiseService.getRankingQuartos();
        return ResponseEntity.ok(ranking);
    }
    
 // Buscar todas as reservas
    @GetMapping("/reservas")
    public ResponseEntity<List<Reserva>> listarTodasReservas() {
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
    
 // Detalhamento de faturamento mensal (completo)
    @GetMapping("/faturamento/detalhado")
    public ResponseEntity<List<Map<String, Object>>> getFaturamentoDetalhado(@RequestParam int ano) {
        List<Reserva> reservas = reservaService.buscarReservasPorAno(ano);
        double[] faturamentoMensal = analiseService.calcularFaturamentoMensal(reservas, ano);
        double[] ocupacaoMensal = analiseService.calcularOcupacaoMensal(ano);
        double[] avaliacaoMensal = analiseService.calcularAvaliacaoMensal(ano);
        long[] diariasVendidas = analiseService.calcularDiariasVendidas(reservas, ano);
        
        List<Map<String, Object>> resultado = new ArrayList<>();
        String[] meses = {"Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", 
                          "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"};
        
        for (int i = 0; i < 12; i++) {
            Map<String, Object> linha = new HashMap<>();
            linha.put("mes", meses[i]);
            linha.put("diarias", diariasVendidas[i]);
            linha.put("faturamento", faturamentoMensal[i]);
            linha.put("ocupacao", Math.round(ocupacaoMensal[i] * 10.0) / 10.0);
            linha.put("avaliacao", Math.round(avaliacaoMensal[i] * 10.0) / 10.0);
            resultado.add(linha);
        }
        
        return ResponseEntity.ok(resultado);
    }

    // Listar todas as avaliações
    @GetMapping("/avaliacoes")
    public ResponseEntity<List<Avaliacao>> listarAvaliacoes() {
        List<Avaliacao> avaliacoes = analiseService.listarAvaliacoes();
        return ResponseEntity.ok(avaliacoes);
    }

    // Buscar reservas finalizadas que ainda não foram avaliadas
    @GetMapping("/reservas/para-avaliar")
    public ResponseEntity<List<Reserva>> getReservasParaAvaliar() {
        List<Reserva> reservasFinalizadas = reservaService.buscarReservasFinalizadas();
        
        // Filtrar apenas as que não têm avaliação
        List<Reserva> reservasParaAvaliar = reservasFinalizadas.stream()
            .filter(r -> !analiseService.reservaJaAvaliada(r.getId()))
            .collect(Collectors.toList());
        
        return ResponseEntity.ok(reservasParaAvaliar);
    }

    // Adicionar nova avaliação vinculada a uma reserva
    @PostMapping("/avaliacoes")
    public ResponseEntity<Avaliacao> adicionarAvaliacao(
            @RequestBody Avaliacao avaliacao,
            @RequestParam Long reservaId) {
        
        Avaliacao novaAvaliacao = analiseService.salvarAvaliacao(avaliacao, reservaId);
        return ResponseEntity.ok(novaAvaliacao);
    }

    // Resumo do dashboard (cards)
    @GetMapping("/resumo")
    public ResponseEntity<Map<String, Object>> getResumo(@RequestParam int ano) {
        Map<String, Object> resumo = analiseService.getResumo(ano);
        return ResponseEntity.ok(resumo);
    }
}