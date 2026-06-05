package com.primehost.hotel.repository;

import com.primehost.hotel.model.Avaliacao;
import com.primehost.hotel.model.Reserva;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface AvaliacaoRepository extends JpaRepository<Avaliacao, Long> {

    List<Avaliacao> findAllByOrderByDataDesc();

    @Query("SELECT AVG(a.nota) FROM Avaliacao a")
    Double calcularMediaNotas();
    
    // Verificar se uma reserva já tem avaliação
    boolean existsByReservaId(Long reservaId);
    
}