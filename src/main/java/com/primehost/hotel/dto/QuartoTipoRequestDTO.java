package com.primehost.hotel.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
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
}
