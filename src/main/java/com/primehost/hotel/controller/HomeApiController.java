package com.primehost.hotel.controller;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.primehost.hotel.model.AreaLazer;
import com.primehost.hotel.model.Quarto;
import com.primehost.hotel.service.AreaLazerService;
import com.primehost.hotel.service.QuartoService;

@RestController
@RequestMapping("/api/home")
public class HomeApiController {

    private final QuartoService quartoService;
    private final AreaLazerService areaLazerService;

    public HomeApiController(QuartoService quartoService, AreaLazerService areaLazerService) {
        this.quartoService = quartoService;
        this.areaLazerService = areaLazerService;
    }

    @GetMapping("/quartos")
    public ResponseEntity<List<Quarto>> getQuartos() {
        List<Quarto> quartos = quartoService.listarTodos();
        return ResponseEntity.ok(quartos);
    }

    @GetMapping("/areas")
    public ResponseEntity<List<AreaLazer>> getAreas() {
        List<AreaLazer> areas = areaLazerService.listarTodos();
        return ResponseEntity.ok(areas);
    }
}