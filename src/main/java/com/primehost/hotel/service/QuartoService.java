package com.primehost.hotel.service;

import java.util.Arrays;
import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Service;

import com.primehost.hotel.model.Quarto;
import com.primehost.hotel.model.QuartoTipo;
import com.primehost.hotel.repository.QuartoRepository;
import com.primehost.hotel.repository.QuartoTipoRepository;

import jakarta.transaction.Transactional;

@Service
public class QuartoService {

	private final QuartoRepository quartoRepository;
	private final QuartoTipoRepository quartoTipoRepository;
	
	public QuartoService(QuartoRepository quartoRepository, QuartoTipoRepository quartoTipoRepository) {
        this.quartoRepository = quartoRepository;
        this.quartoTipoRepository = quartoTipoRepository;
    }
	
	public List<Quarto> listarTodos() {
		return quartoRepository.findAll();
	}
	
	public List<Quarto> listarDisponiveis() {
		return quartoRepository.findByStatus("disponivel");
	}
	
	public Quarto buscarPorNumero(Integer numero) {
        return quartoRepository.findByNumero(numero)
            .orElseThrow(() -> new RuntimeException("Quarto não encontrado com número: " + numero));
    }
	
    public Quarto buscarPorId(Long id) {
        return quartoRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Quarto não encontrado com ID: " + id));
    }

	public boolean verificarDisponibilidade(Long id) {
		Quarto quarto = buscarPorId(id);
		return quarto.getStatus().equals("disponivel");
	}
	
	public boolean verificarOcupado(Long id) {
		Quarto quarto = buscarPorId(id);
		return quarto.getStatus().equals("ocupado");
	}
	
	@Transactional
	public Quarto salvar(Integer numero, Long tipoId, String status) {
		//Validar se o quarto já existe
		if (quartoRepository.existsByNumero(numero)) {
			throw new RuntimeException("Já existe um quarto cadastrado com esse número: "+ numero);
		}
		
		// Buscar o tipo do quarto
		QuartoTipo tipo = quartoTipoRepository.findById(tipoId)
				.orElseThrow(() -> new RuntimeException("Tipo de quarto ao encontrado com "
						+ "ID: "+ tipoId));
	
		// Validar Status
		if (!statusValido(status)) {
			throw new RuntimeException("Status inválido: " + status + ". Use: disponivel, "
					+ "ocupado, reservado ou limpeza");
		}
		
		// Criar e Salvar quarto
		Quarto quarto = new Quarto();
		quarto.setNumero(numero);
		quarto.setStatus(status);
		quarto.setTipo(tipo);
		
		return quartoRepository.save(quarto);
	}

	    // Sobrecarga: salvar recebendo objeto Quarto (para edição)
	
	    @Transactional
	    public Quarto salvar(Quarto quarto) {
	        return quartoRepository.save(quarto);
	    }
	    
	    @Transactional
	    public Quarto atualizarStatus(Long id, String novoStatus) {
		
		// Buscar quarto
		Quarto quarto = buscarPorId(id);
		
		//V alidar novo status
		if (!statusValido(novoStatus)) {
			throw new RuntimeException("Status inválido: " + novoStatus);
		}
		
		// Regras de negócio para transição de status
		String statusAtual = quarto.getStatus();
		
		// Não pode ocupar um quarto que não está disponível
		if (novoStatus.equals("ocupado") && !statusAtual.equals("disponivel")) {
			throw new RuntimeException("Não é possível ocupar um quarto que não está disponível. "
					+ "Status atual: " + statusAtual);
		}
		
		// Não pode colocar em limpeza se não estiver ocupado
		if (novoStatus.equals("limpeza") && !statusAtual.equals("ocupado")) {
            throw new RuntimeException("Apenas quartos ocupados podem ser enviados para limpeza. "
            		+ "Status atual: " + statusAtual);
        }
		
		// Atualizar e salvar
		quarto.setStatus(novoStatus);
		return quartoRepository.save(quarto);
	}
	
	    @Transactional
	    public void excluir(Long id) {
	    	// Verificar se o quarto existe
	    	Quarto quarto = buscarPorId(id);
	    	
	    	// Regra de negócio: Não pode excluir ocupado
	    	if (quarto.getStatus().equals("ocupado")) {
	    		throw new RuntimeException("Não é possível excluir um quarto ocupado. Faça o "
	    				+ "check-out primeiro.");
	    	}
	    	
	    	// Regra de negócio: Não pode excluir em limpeza
	    	if (quarto.getStatus().equals("limpeza")) {
	    		throw new RuntimeException("Não é possível excluir um quarto em limpeza. Aguarde "
	    				+ "a liberação.");
	    	}
	    	
	    	// Excluir
	    	quartoRepository.deleteById(id);
	    }
	    
	    	// Método de validação de status
	    private boolean statusValido(String status) {
	        return status.equals("disponivel") || 
	               status.equals("ocupado") || 
	               status.equals("reservado") || 
	               status.equals("limpeza");
	    }		
}
