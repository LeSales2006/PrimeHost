package com.primehost.hotel.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class HomeController {

    @GetMapping("/")
    public String home() {
        return "forward:/home.html";
    }
    
    // NÃO adicionar outros métodos para arquivos estáticos
    // O Spring serve automaticamente os arquivos em static/
}