package com.primehost.hotel.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.FutureOrPresent;
import java.time.LocalDate;

public class ReservaRequestDTO {
    
    @NotNull(message = "ID do quarto é obrigatório")
    private Long quartoId;
    
//    @NotNull(message = "ID do hóspede é obrigatório")
    private Long hospedeId;
    
    // Ou dados para criar novo hóspede
    private String nomeHospede;
    private String cpf;
    private String telefone;
    private String email;
    
    @NotNull(message = "Data de check-in é obrigatória")
    @FutureOrPresent(message = "Check-in não pode ser no passado")
    private LocalDate dataCheckin;
    
    @NotNull(message = "Data de check-out é obrigatória")
    @Future(message = "Check-out deve ser no futuro")
    private LocalDate dataCheckout;
    
    // Getters e Setters (manuais)
    public Long getQuartoId() { return quartoId; }
    public void setQuartoId(Long quartoId) { this.quartoId = quartoId; }
    
    public Long getHospedeId() { return hospedeId; }
    public void setHospedeId(Long hospedeId) { this.hospedeId = hospedeId; }
    
    public String getNomeHospede() { return nomeHospede; }
    public void setNomeHospede(String nomeHospede) { this.nomeHospede = nomeHospede; }
    
    public String getCpf() { return cpf; }
    public void setCpf(String cpf) { this.cpf = cpf; }
    
    public String getTelefone() { return telefone; }
    public void setTelefone(String telefone) { this.telefone = telefone; }
    
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    
    public LocalDate getDataCheckin() { return dataCheckin; }
    public void setDataCheckin(LocalDate dataCheckin) { this.dataCheckin = dataCheckin; }
    
    public LocalDate getDataCheckout() { return dataCheckout; }
    public void setDataCheckout(LocalDate dataCheckout) { this.dataCheckout = dataCheckout; }
}