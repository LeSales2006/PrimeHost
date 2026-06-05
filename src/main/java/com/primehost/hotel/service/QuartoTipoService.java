package com.primehost.hotel.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.primehost.hotel.model.QuartoTipo;
import com.primehost.hotel.repository.QuartoTipoRepository;

@Service
public class QuartoTipoService {

    private final QuartoTipoRepository quartoTipoRepository;

    public QuartoTipoService(QuartoTipoRepository quartoTipoRepository) {
        this.quartoTipoRepository = quartoTipoRepository;
    }

    public List<QuartoTipo> listarTodos() {
        return quartoTipoRepository.findAll();
    }

    public QuartoTipo buscarPorId(Long id) {
        return quartoTipoRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Tipo de quarto não encontrado com ID: " + id));
    }

    @Transactional
    public QuartoTipo salvar(QuartoTipo tipo) {
        return quartoTipoRepository.save(tipo);
    }

    @Transactional
    public void excluir(Long id) {
        // TODO: Verificar se existem quartos usando este tipo antes de excluir
        quartoTipoRepository.deleteById(id);
    }
}