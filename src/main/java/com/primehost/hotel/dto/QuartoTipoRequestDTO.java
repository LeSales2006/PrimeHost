package com.primehost.hotel.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

public class QuartoTipoRequestDTO {

	@NotBlank(message = "Nome é obrigatório")
	@Size(min = 3, max = 100, message = "Nome deve ter entre 3 e 100 caracteres!")
	private String nome;

	@NotBlank(message = "URL da foto é obrigatória")
	private String foto;
	
	@NotBlank(message = "Preço é obrigatório")
	@Positive(message = "Preço deve ser maior que zero")
	private Double preco;
	
	@NotBlank(message = "Descrição é obrigatória")
	@Size(max = 500, message = "Descrição deve ter no máximo 500 caracteres")
	private String descricao;
	
	@NotNull(message = "Capacidade é obrigatória")
	@Min(value = 1, message = "Capacidade mínima é 1 pessoa")
	private Integer capacidade;
	    
	@NotBlank(message = "Informação das camas é obrigatória")
	private String camas;
	
	// Construtor vazio
	public QuartoTipoRequestDTO() {
	}
	
	// Construtor com todos os campos
	public QuartoTipoRequestDTO(String nome, String foto, Double preco, String descricao, Integer capacidade, String camas) {
		this.nome = nome;
		this.foto = foto;
		this.preco = preco;
		this.descricao = descricao;
		this.capacidade = capacidade;
		this.camas = camas;
	}
	
	// Getters
	public String getNome() {
		return nome;
	}
	
	public String getFoto() {
		return foto;
	}
	
	public Double getPreco() {
		return preco;
	}
	
	public String getDescricao() {
		return descricao;
	}
	
	public Integer getCapacidade() {
		return capacidade;
	}
	
	public String getCamas() {
		return camas;
	}
	
	// Setters
	public void setNome(String nome) {
		this.nome = nome;
	}
	
	public void setFoto(String foto) {
		this.foto = foto;
	}
	
	public void setPreco(Double preco) {
		this.preco = preco;
	}
	
	public void setDescricao(String descricao) {
		this.descricao = descricao;
	}
	
	public void setCapacidade(Integer capacidade) {
		this.capacidade = capacidade;
	}
	
	public void setCamas(String camas) {
		this.camas = camas;
	}
}