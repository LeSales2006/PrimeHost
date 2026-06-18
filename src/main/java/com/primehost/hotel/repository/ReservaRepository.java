package com.primehost.hotel.repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import com.primehost.hotel.model.Reserva;

@Repository
public interface ReservaRepository extends JpaRepository<Reserva, Long> {
	
	List<Reserva> findByStatus(String status);
	
	Optional<Reserva> findByQuartoIdAndStatus(Long QuartoId, String status);
	
	List<Reserva> findByHospedeIdAndStatus(Long HospedeId, String status); 
	
	List<Reserva> findByDataCheckinBetween(LocalDate inicio, LocalDate fim);
	
	List<Reserva> findAllByOrderByDataCheckinDesc();
	
	@Query("SELECT r FROM Reserva r WHERE YEAR(r.dataCheckin) = :ano")
    List<Reserva> findByAno(@Param("ano") int ano);
    
    @Query("SELECT CASE WHEN COUNT(r) > 0 THEN true ELSE false END FROM Reserva r " +
           "WHERE r.quarto.id = :quartoId " +
           "AND r.status = 'ativa' " +
           "AND ((r.dataCheckin <= :dataFim AND r.dataCheckout >= :dataInicio))")
    boolean isQuartoOcupadoNoPeriodo(@Param("quartoId") Long quartoId,
                                      @Param("dataInicio") LocalDate dataInicio,
                                      @Param("dataFim") LocalDate dataFim);
    
 // Buscar reservas conflitantes no período
    @Query("SELECT r FROM Reserva r WHERE r.quarto.id = :quartoId " +
           "AND r.status IN ('reservado', 'ativa') " +
           "AND ((r.dataCheckin <= :dataFim AND r.dataCheckout >= :dataInicio))")
    List<Reserva> findByQuartoIdAndPeriodo(@Param("quartoId") Long quartoId,
                                            @Param("dataInicio") LocalDate dataInicio,
                                            @Param("dataFim") LocalDate dataFim);
	
}
