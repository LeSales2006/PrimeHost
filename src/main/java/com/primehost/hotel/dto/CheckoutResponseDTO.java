package com.primehost.hotel.dto;

public class CheckoutResponseDTO {
    
    private Integer quartoNumero;
    private String nomeHospede;
    private Long dias;
    private Double valorDiaria;
    private Double valorTotal;
    private String mensagem;
    
    // Construtores
    public CheckoutResponseDTO() {}
    
    public CheckoutResponseDTO(Integer quartoNumero, String nomeHospede, Long dias, 
                               Double valorDiaria, Double valorTotal, String mensagem) {
        this.quartoNumero = quartoNumero;
        this.nomeHospede = nomeHospede;
        this.dias = dias;
        this.valorDiaria = valorDiaria;
        this.valorTotal = valorTotal;
        this.mensagem = mensagem;
    }
    
    // Getters e Setters
    public Integer getQuartoNumero() {
        return quartoNumero;
    }
    
    public void setQuartoNumero(Integer quartoNumero) {
        this.quartoNumero = quartoNumero;
    }
    
    public String getNomeHospede() {
        return nomeHospede;
    }
    
    public void setNomeHospede(String nomeHospede) {
        this.nomeHospede = nomeHospede;
    }
    
    public Long getDias() {
        return dias;
    }
    
    public void setDias(Long dias) {
        this.dias = dias;
    }
    
    public Double getValorDiaria() {
        return valorDiaria;
    }
    
    public void setValorDiaria(Double valorDiaria) {
        this.valorDiaria = valorDiaria;
    }
    
    public Double getValorTotal() {
        return valorTotal;
    }
    
    public void setValorTotal(Double valorTotal) {
        this.valorTotal = valorTotal;
    }
    
    public String getMensagem() {
        return mensagem;
    }
    
    public void setMensagem(String mensagem) {
        this.mensagem = mensagem;
    }
    
    // toString (opcional, útil para debug)
    @Override
    public String toString() {
        return "CheckoutResponseDTO{" +
                "quartoNumero=" + quartoNumero +
                ", nomeHospede='" + nomeHospede + '\'' +
                ", dias=" + dias +
                ", valorDiaria=" + valorDiaria +
                ", valorTotal=" + valorTotal +
                ", mensagem='" + mensagem + '\'' +
                '}';
    }
}