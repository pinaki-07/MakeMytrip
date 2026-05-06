package com.example.demo.entity;

import java.time.LocalDateTime;

import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@AllArgsConstructor
@NoArgsConstructor
@Data
public class Airport {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

	@Column(name = "code")
	private String code;

	@Column(name = "name")
	private String name;

	@Column(name = "city")
	private String city;

	@CreationTimestamp
	@Column(name = "createdDate", updatable = false) // FIX: Added updatable=false - creation date should never change
	private LocalDateTime createdDate; // FIX: Changed from public to private (encapsulation)

	@UpdateTimestamp
	@Column(name = "updatedDate")
	private LocalDateTime updatedDate; // FIX: Changed from public to private
}