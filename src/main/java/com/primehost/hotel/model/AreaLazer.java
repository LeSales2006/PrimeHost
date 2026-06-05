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
@Table(name = "tb_area_lazer")
public class AreaLazer {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 100)
    private String nome;

    @Lob
    @Column(nullable = false, columnDefinition = "LONGTEXT")
    private String foto;

    @Column(nullable = false, length = 500)
    private String descricao;

    @Column(length = 100)
    private String horario;

    @Column(length = 20)
    private String icone;

    public AreaLazer() {
    }

    public AreaLazer(Long id, String nome, String foto, String descricao, String horario, String icone) {
        this.id = id;
        this.nome = nome;
        this.foto = foto;
        this.descricao = descricao;
        this.horario = horario;
        this.icone = icone;
    }

    public Long getId() {
        return id;
    }

    public String getNome() {
        return nome;
    }

    public String getFoto() {
        return foto;
    }

    public String getDescricao() {
        return descricao;
    }

    public String getHorario() {
        return horario;
    }

    public String getIcone() {
        return icone;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public void setNome(String nome) {
        this.nome = nome;
    }

    public void setFoto(String foto) {
        this.foto = foto;
    }

    public void setDescricao(String descricao) {
        this.descricao = descricao;
    }

    public void setHorario(String horario) {
        this.horario = horario;
    }

    public void setIcone(String icone) {
        this.icone = icone;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof AreaLazer)) return false;
        AreaLazer areaLazer = (AreaLazer) o;
        return Objects.equals(id, areaLazer.id);
    }

    @Override
    public int hashCode() {
        return Objects.hash(id);
    }
}