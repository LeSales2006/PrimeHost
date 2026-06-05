package com.primehost.hotel.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class QuartoRequestDTO {
	
	@NotNull(message = "Número do quarto é obrigatório")
    @Min(value = 1, message = "Número deve ser maior que zero")
    private Integer numero;
	
	@NotBlank(message = "Status é obrigatório")
    @Pattern(regexp = "disponivel|ocupado|reservado|limpeza", 
             message = "Status deve ser: disponivel, ocupado, reservado ou limpeza")
    private String status;
	
	@NotNull(message = "Tipo do quarto é obrigatório")
	private Long tipoId;  // Referência para o ID do QuartoTipo
}
