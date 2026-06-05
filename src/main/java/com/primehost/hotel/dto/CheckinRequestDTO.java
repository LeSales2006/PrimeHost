package com.primehost.hotel.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.FutureOrPresent;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.time.LocalDate;

public class CheckinRequestDTO {
    
    // Dados do quarto
    @NotNull(message = "ID do quarto é obrigatório")
    private Long quartoId;
    
    // Dados do hóspede
    @NotBlank(message = "Nome do hóspede é obrigatório")
    @Size(min = 3, max = 150, message = "Nome deve ter entre 3 e 150 caracteres")
    private String nomeHospede;
    
    @NotBlank(message = "CPF é obrigatório")
    @Pattern(regexp = "\\d{3}\\.?\\d{3}\\.?\\d{3}\\-?\\d{2}", 
             message = "CPF inválido. Use formato 123.456.789-00 ou 12345678900")
    private String cpf;
    
    @NotBlank(message = "Telefone é obrigatório")
    private String telefone;
    
    @Email(message = "E-mail inválido")
    private String email;
    
    // Datas da estadia
    @NotNull(message = "Data de check-in é obrigatória")
    @FutureOrPresent(message = "Check-in não pode ser no passado")
    private LocalDate dataCheckin;
    
    @NotNull(message = "Data de check-out é obrigatória")
    @Future(message = "Check-out deve ser no futuro")
    private LocalDate dataCheckout;
    
    // Construtores
    public CheckinRequestDTO() {}
    
    public CheckinRequestDTO(Long quartoId, String nomeHospede, String cpf, String telefone, 
                             String email, LocalDate dataCheckin, LocalDate dataCheckout) {
        this.quartoId = quartoId;
        this.nomeHospede = nomeHospede;
        this.cpf = cpf;
        this.telefone = telefone;
        this.email = email;
        this.dataCheckin = dataCheckin;
        this.dataCheckout = dataCheckout;
    }
    
    // Getters e Setters
    public Long getQuartoId() {
        return quartoId;
    }
    
    public void setQuartoId(Long quartoId) {
        this.quartoId = quartoId;
    }
    
    public String getNomeHospede() {
        return nomeHospede;
    }
    
    public void setNomeHospede(String nomeHospede) {
        this.nomeHospede = nomeHospede;
    }
    
    public String getCpf() {
        return cpf;
    }
    
    public void setCpf(String cpf) {
        this.cpf = cpf;
    }
    
    public String getTelefone() {
        return telefone;
    }
    
    public void setTelefone(String telefone) {
        this.telefone = telefone;
    }
    
    public String getEmail() {
        return email;
    }
    
    public void setEmail(String email) {
        this.email = email;
    }
    
    public LocalDate getDataCheckin() {
        return dataCheckin;
    }
    
    public void setDataCheckin(LocalDate dataCheckin) {
        this.dataCheckin = dataCheckin;
    }
    
    public LocalDate getDataCheckout() {
        return dataCheckout;
    }
    
    public void setDataCheckout(LocalDate dataCheckout) {
        this.dataCheckout = dataCheckout;
    }
    
    // toString (opcional, útil para debug)
    @Override
    public String toString() {
        return "CheckinRequestDTO{" +
                "quartoId=" + quartoId +
                ", nomeHospede='" + nomeHospede + '\'' +
                ", cpf='" + cpf + '\'' +
                ", telefone='" + telefone + '\'' +
                ", email='" + email + '\'' +
                ", dataCheckin=" + dataCheckin +
                ", dataCheckout=" + dataCheckout +
                '}';
    }
}