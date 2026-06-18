package com.primehost.hotel.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;

public class QuartoRequestDTO {
	
	@NotNull(message = "Número do quarto é obrigatório")
    @Min(value = 1, message = "Número deve ser maior que zero")
    private Integer numero;
	
	@NotBlank(message = "Status é obrigatório")
    @Pattern(regexp = "disponivel|ocupado|reservado|limpeza", 
             message = "Status deve ser: disponivel, ocupado, reservado ou limpeza")
    private String status;
	
	@NotNull(message = "Tipo do quarto é obrigatório")
	private Long tipoId;
	
	// Construtor vazio
	public QuartoRequestDTO() {
	}
	
	// Construtor com todos os campos
	public QuartoRequestDTO(Integer numero, String status, Long tipoId) {
		this.numero = numero;
		this.status = status;
		this.tipoId = tipoId;
	}
	
	// Getters e Setters
	public Integer getNumero() {
		return numero;
	}
	
	public void setNumero(Integer numero) {
		this.numero = numero;
	}
	
	public String getStatus() {
		return status;
	}
	
	public void setStatus(String status) {
		this.status = status;
	}
	
	public Long getTipoId() {
		return tipoId;
	}
	
	public void setTipoId(Long tipoId) {
		this.tipoId = tipoId;
	}
}