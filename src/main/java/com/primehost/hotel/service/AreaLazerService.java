package com.primehost.hotel.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.primehost.hotel.model.AreaLazer;
import com.primehost.hotel.repository.AreaLazerRepository;

@Service
public class AreaLazerService {

    private final AreaLazerRepository areaLazerRepository;

    public AreaLazerService(AreaLazerRepository areaLazerRepository) {
        this.areaLazerRepository = areaLazerRepository;
    }

    public List<AreaLazer> listarTodos() {
        return areaLazerRepository.findAll();
    }

    public AreaLazer buscarPorId(Long id) {
        return areaLazerRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Área de lazer não encontrada com ID: " + id));
    }

    @Transactional
    public AreaLazer salvar(AreaLazer area) {
        return areaLazerRepository.save(area);
    }

    @Transactional
    public void excluir(Long id) {
        if (!areaLazerRepository.existsById(id)) {
            throw new RuntimeException("Área de lazer não encontrada com ID: " + id);
        }
        areaLazerRepository.deleteById(id);
    }
}