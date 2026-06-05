package com.primehost.hotel.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.primehost.hotel.model.AreaLazer;

@Repository
public interface AreaLazerRepository extends JpaRepository<AreaLazer, Long> {

}