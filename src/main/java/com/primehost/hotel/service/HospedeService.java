package com.primehost.hotel.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.primehost.hotel.model.Hospede;
import com.primehost.hotel.repository.HospedeRepository;

import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class HospedeService {
	
	private final HospedeRepository hospedeRepository;
	
	public HospedeService(HospedeRepository hospedeRepository) {
        this.hospedeRepository = hospedeRepository;
    }
	
	public List<Hospede> listarTodos() {
		return hospedeRepository.findAll();
	}
	
	public Hospede buscarPorId(Long id) {
		return hospedeRepository.findById(id)
			.orElseThrow(() -> new RuntimeException("Hóspede não encontrado com ID: " + id));
	}
	
	public Hospede buscarPorCpf(String cpf) {
		//limpar CPF (remover pontos e traços)
		String cpfLimpo = limparCpf(cpf);
		
		return hospedeRepository.findByCpf(cpfLimpo)
				.orElseThrow(() -> new RuntimeException("Hóspede não encontrado com CPF: " + cpf));
	}
	
	public List<Hospede> buscarPorNome(String nome) {
		return hospedeRepository.findByNomeContainingIgnoreCase(nome);
	}
	
	public boolean cpfJaCadastrado(String cpf) {
		String cpfLimpo = limparCpf(cpf);
		return hospedeRepository.existsByCpf(cpfLimpo);
	}
	
	@Transactional
	public Hospede salvar(String nome, String cpf, String telefone, String email) {
		//Limpar CPF
		String cpfLimpo = limparCpf(cpf);
		
		//Validar CPF duplicado
		if (hospedeRepository.existsByCpf(cpfLimpo)) {
			throw new RuntimeException("Já existe um usuário cadastrado com este CPF: " + cpf);
		}
		
		//Validar dados obrigatórios
		if (nome == null || nome.trim().isEmpty()) {
			throw new RuntimeException("Nome do hóspede é obrigatório");
		}
		
		if (cpfLimpo == null || cpfLimpo.length() != 11) {
			throw new RuntimeException("CPF inválido. Deve conter 11 dígitos");
		}
		
		if (telefone == null || telefone.trim().isEmpty()) {
            throw new RuntimeException("Telefone é obrigatório");
        }
		
		//Criar e salvar hóspede
		Hospede hospede = new Hospede();
		hospede.setNome(nome);
		hospede.setCpf(cpfLimpo);
		hospede.setTelefone(telefone);
		hospede.setEmail(email); //Email é opcional, pode ser null
		
		return hospedeRepository.save(hospede);	
	}
	
	     //Sobrecarga: salvar recebendo objeto Hospede (para edição)

	    @Transactional
	    public Hospede salvar(Hospede hospede) {
	        // Se for edição, verificar se CPF não está sendo alterado para um já existente
	        if (hospede.getId() != null) {
	            Hospede existente = buscarPorId(hospede.getId());
	            if (!existente.getCpf().equals(hospede.getCpf())) {
	                // CPF está sendo alterado, verificar se novo CPF já existe
	                if (hospedeRepository.existsByCpf(hospede.getCpf())) {
	                    throw new RuntimeException("Já existe um hóspede cadastrado com este CPF: " + hospede.getCpf());
	                }
	            }
	        }
	        
	        return hospedeRepository.save(hospede);
	    }
	    
	    //Buscar ou criar hóspede (para checkin com hóspede já cadastrado
	    @Transactional
	    public Hospede buscarOuCriar(String nome, String cpf, String telefone, String email) {
	        
	        String cpfLimpo = limparCpf(cpf);
	        
	        // Tentar buscar por CPF
	        return hospedeRepository.findByCpf(cpfLimpo)
	            .map(hospede -> {
	                // Hóspede já existe, atualizar dados se necessário
	                boolean atualizado = false;
	                
	                if (telefone != null && !telefone.equals(hospede.getTelefone())) {
	                    hospede.setTelefone(telefone);
	                    atualizado = true;
	                }
	                
	                if (email != null && !email.equals(hospede.getEmail())) {
	                    hospede.setEmail(email);
	                    atualizado = true;
	                }
	                
	                if (nome != null && !nome.equals(hospede.getNome())) {
	                    hospede.setNome(nome);
	                    atualizado = true;
	                }
	                
	                return atualizado ? hospedeRepository.save(hospede) : hospede;
	            })
	            .orElseGet(() -> {
	                // Hóspede não existe, criar novo
	                return salvar(nome, cpfLimpo, telefone, email);
	            });
	    }
	    
	    // Atualizar dados de um hóspede existente
	    @Transactional
	    public Hospede atualizar(Long id, String nome, String telefone, String email) {
	    	
	    	Hospede hospede = buscarPorId(id);
	    	
	    	if (nome != null && !nome.trim().isEmpty()) {
	            hospede.setNome(nome);
	        }
	        
	        if (telefone != null && !telefone.trim().isEmpty()) {
	            hospede.setTelefone(telefone);
	        }
	        
	        if (email != null) {
	            hospede.setEmail(email);
	        }
	        
	        return hospedeRepository.save(hospede);
	    }
	    
	    // Excluir um hóspede
	    // Não pode excluir hospede que tenha reservas ativas
	    @Transactional
	    public void excluir(Long id) {
	    	
	    	//Verifica se o hóspede existe
	    	Hospede hospede = buscarPorId(id);
	    	
	    	//TODO: verificar se hóspede tem reservas ativas (quanto ReservaService estiver pronto)
	    	
	    	hospedeRepository.deleteById(id);
	    }
	    
	    // Método auxiliar para limpar o CPF (remover pontos e traços)
	    private String limparCpf(String cpf) {
	    	if (cpf == null) return null;
	    	return cpf.replaceAll("[^0-9]", "");
	    }
}
