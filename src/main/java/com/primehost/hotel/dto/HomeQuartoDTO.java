package com.primehost.hotel.dto;

public class HomeQuartoDTO {
    private Long id;
    private String nome;
    private String foto;
    private Double preco;
    private String descricao;
    private Integer capacidade;
    private String camas;
    private Long totalReservas;
    
    // Campos de promoção
    private Boolean temPromocao;
    private Double precoPromocional;
    private String descricaoPromocao;

    public HomeQuartoDTO() {}
    
    public HomeQuartoDTO(Long id, String nome, String foto, Double preco, 
                         String descricao, Integer capacidade, String camas, 
                         Long totalReservas) {
        this.id = id;
        this.nome = nome;
        this.foto = foto;
        this.preco = preco;
        this.descricao = descricao;
        this.capacidade = capacidade;
        this.camas = camas;
        this.totalReservas = totalReservas;
        this.temPromocao = false;
        this.precoPromocional = null;
        this.descricaoPromocao = null;
    }
    
    // Getters e Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    
    public String getNome() { return nome; }
    public void setNome(String nome) { this.nome = nome; }
    
    public String getFoto() { return foto; }
    public void setFoto(String foto) { this.foto = foto; }
    
    public Double getPreco() { return preco; }
    public void setPreco(Double preco) { this.preco = preco; }
    
    public String getDescricao() { return descricao; }
    public void setDescricao(String descricao) { this.descricao = descricao; }
    
    public Integer getCapacidade() { return capacidade; }
    public void setCapacidade(Integer capacidade) { this.capacidade = capacidade; }
    
    public String getCamas() { return camas; }
    public void setCamas(String camas) { this.camas = camas; }
    
    public Long getTotalReservas() { return totalReservas; }
    public void setTotalReservas(Long totalReservas) { this.totalReservas = totalReservas; }
    
    public Boolean getTemPromocao() { return temPromocao; }
    public void setTemPromocao(Boolean temPromocao) { this.temPromocao = temPromocao; }
    
    public Double getPrecoPromocional() { return precoPromocional; }
    public void setPrecoPromocional(Double precoPromocional) { this.precoPromocional = precoPromocional; }
    
    public String getDescricaoPromocao() { return descricaoPromocao; }
    public void setDescricaoPromocao(String descricaoPromocao) { this.descricaoPromocao = descricaoPromocao; }
}