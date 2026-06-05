package com.primehost.hotel.model;

import jakarta.persistence.*;
import java.util.Objects;

@Entity
@Table(name = "tb_quarto")
public class Quarto {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false, unique = true)
    private Integer numero;
    
    @Column(nullable = false, length = 20)
    private String status;
    
    @ManyToOne
    @JoinColumn(name = "tipo_id", nullable = false)
    private QuartoTipo tipo;
    
    // Construtores
    public Quarto() {}
    
    public Quarto(Long id, Integer numero, String status, QuartoTipo tipo) {
        this.id = id;
        this.numero = numero;
        this.status = status;
        this.tipo = tipo;
    }
    
    // Getters e Setters
    public Long getId() {
        return id;
    }
    
    public void setId(Long id) {
        this.id = id;
    }
    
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
    
    public QuartoTipo getTipo() {
        return tipo;
    }
    
    public void setTipo(QuartoTipo tipo) {
        this.tipo = tipo;
    }
    
    // equals e hashCode
    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (o == null || getClass() != o.getClass()) return false;
        Quarto quarto = (Quarto) o;
        return Objects.equals(id, quarto.id);
    }
    
    @Override
    public int hashCode() {
        return Objects.hash(id);
    }
    
    @Override
    public String toString() {
        return "Quarto{" +
                "id=" + id +
                ", numero=" + numero +
                ", status='" + status + '\'' +
                '}';
    }
}