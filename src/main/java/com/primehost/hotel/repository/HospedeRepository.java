package com.primehost.hotel.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.primehost.hotel.model.Hospede;

@Repository
public interface HospedeRepository extends JpaRepository<Hospede, Long> {
    
    // Buscar hóspede por CPF (único)
    Optional<Hospede> findByCpf(String cpf);
    
    // Verificar se o CPF já existe
    boolean existsByCpf(String cpf);  // ← atenção: exists com "s"
    
    // Buscar hóspedes por nome (contém, ignorando maiúsculas/minúsculas)
    List<Hospede> findByNomeContainingIgnoreCase(String nome);
    
    // Buscar hóspede por email
    Optional<Hospede> findByEmail(String email);
}