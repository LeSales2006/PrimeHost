package com.primehost.hotel.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class ViewController {

    @GetMapping("/")
    public String home() {
        return "forward:/home.html";
    }
    
    @GetMapping("/login")
    public String login() {
        return "forward:/login.html";
    }
    
    @GetMapping("/cadastro")
    public String cadastro() {
        return "forward:/cadastro.html";
    }
    
    @GetMapping("/check-in")
    public String checkin() {
        return "forward:/check-in.html";
    }
    
    @GetMapping("/check-out")
    public String checkout() {
        return "forward:/check-out.html";
    }
    
    @GetMapping("/adm")
    public String adm() {
        return "forward:/adm.html";
    }
    
    @GetMapping("/analise")
    public String analise() {
        return "forward:/analise.html";
    }
    
    @GetMapping("/sobre")
    public String sobre() {
        return "forward:/sobre.html";
    }
}