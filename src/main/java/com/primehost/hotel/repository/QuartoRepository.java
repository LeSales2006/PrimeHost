package com.primehost.hotel.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.primehost.hotel.model.Quarto;

@Repository
public interface QuartoRepository extends JpaRepository<Quarto, Long> {
    
	//Buscar quartos por status (ex: "disponivel", "ocupado")
	List<Quarto> findByStatus(String status);
	
	//Buscar quarto por número (ex: 101, 102)
	Optional<Quarto> findByNumero(Integer numero);
	
	// Buscar quartos por tipo (ex: quartos do tipo "Prime 1")
    List<Quarto> findByTipoId(Long tipoId);
    
    // Verificar se já existe um quarto com este número
    boolean existsByNumero(Integer numero);
}