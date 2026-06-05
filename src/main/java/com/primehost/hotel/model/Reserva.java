package com.primehost.hotel.model;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.util.Objects;

@Entity
@Table(name = "tb_reserva")
public class Reserva {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false)
    private LocalDate dataCheckin;
    
    @Column(nullable = false)
    private LocalDate dataCheckout;
    
    @Column(nullable = false)
    private Double valorTotal;
    
    @Column(nullable = false, length = 20)
    private String status;
    
    //relacionamentos
    @ManyToOne
    @JoinColumn(name = "hospede_id", nullable = false)
    private Hospede hospede;
    
    @ManyToOne
    @JoinColumn(name = "quarto_id", nullable = false)
    private Quarto quarto;
    
    // Construtores
    public Reserva() {}
    
    public Reserva(Long id, LocalDate dataCheckin, LocalDate dataCheckout, Double valorTotal, 
                   String status, Hospede hospede, Quarto quarto) {
        this.id = id;
        this.dataCheckin = dataCheckin;
        this.dataCheckout = dataCheckout;
        this.valorTotal = valorTotal;
        this.status = status;
        this.hospede = hospede;
        this.quarto = quarto;
    }
    
    // Getters e Setters
    public Long getId() {
        return id;
    }
    
    public void setId(Long id) {
        this.id = id;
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
    
    public Double getValorTotal() {
        return valorTotal;
    }
    
    public void setValorTotal(Double valorTotal) {
        this.valorTotal = valorTotal;
    }
    
    public String getStatus() {
        return status;
    }
    
    public void setStatus(String status) {
        this.status = status;
    }
    
    public Hospede getHospede() {
        return hospede;
    }
    
    public void setHospede(Hospede hospede) {
        this.hospede = hospede;
    }
    
    public Quarto getQuarto() {
        return quarto;
    }
    
    public void setQuarto(Quarto quarto) {
        this.quarto = quarto;
    }
    
    // equals e hashCode (opcional, mas boa prática)
    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (o == null || getClass() != o.getClass()) return false;
        Reserva reserva = (Reserva) o;
        return Objects.equals(id, reserva.id);
    }
    
    @Override
    public int hashCode() {
        return Objects.hash(id);
    }
    
    @Override
    public String toString() {
        return "Reserva{" +
                "id=" + id +
                ", dataCheckin=" + dataCheckin +
                ", dataCheckout=" + dataCheckout +
                ", status='" + status + '\'' +
                '}';
    }
}