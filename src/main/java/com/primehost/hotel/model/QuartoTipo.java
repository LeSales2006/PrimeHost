package com.primehost.hotel.model;

import java.util.Objects;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Lob;
import jakarta.persistence.Table;

@Entity
@Table(name = "tb_quarto_tipo")
public class QuartoTipo {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 100)
    private String nome;

    @Lob
    @Column(nullable = false, columnDefinition = "LONGTEXT")
    private String foto;

    @Column(nullable = false)
    private Double preco;

    @Column(nullable = false, length = 500)
    private String descricao;

    @Column(nullable = false)
    private Integer capacidade;

    @Column(nullable = false, length = 100)
    private String camas;
    
    // Campos de promoção
    @Column(nullable = false)
    private Boolean temPromocao = false;
    
    private Double precoPromocional;
    
    @Column(length = 200)
    private String descricaoPromocao;

    public QuartoTipo() {
        this.temPromocao = false;
    }

    public QuartoTipo(Long id, String nome, String foto, Double preco, String descricao, 
                      Integer capacidade, String camas, Boolean temPromocao, 
                      Double precoPromocional, String descricaoPromocao) {
        this.id = id;
        this.nome = nome;
        this.foto = foto;
        this.preco = preco;
        this.descricao = descricao;
        this.capacidade = capacidade;
        this.camas = camas;
        this.temPromocao = temPromocao != null ? temPromocao : false;
        this.precoPromocional = precoPromocional;
        this.descricaoPromocao = descricaoPromocao;
    }

    // Getters e Setters existentes...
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
    
    // Novos Getters e Setters para promoção
    public Boolean getTemPromocao() { return temPromocao; }
    public void setTemPromocao(Boolean temPromocao) { this.temPromocao = temPromocao; }
    
    public Double getPrecoPromocional() { return precoPromocional; }
    public void setPrecoPromocional(Double precoPromocional) { this.precoPromocional = precoPromocional; }
    
    public String getDescricaoPromocao() { return descricaoPromocao; }
    public void setDescricaoPromocao(String descricaoPromocao) { this.descricaoPromocao = descricaoPromocao; }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (o == null || getClass() != o.getClass()) return false;
        QuartoTipo that = (QuartoTipo) o;
        return Objects.equals(id, that.id);
    }

    @Override
    public int hashCode() {
        return Objects.hash(id);
    }

    @Override
    public String toString() {
        return "QuartoTipo{" +
                "id=" + id +
                ", nome='" + nome + '\'' +
                ", preco=" + preco +
                ", temPromocao=" + temPromocao +
                '}';
    }
}