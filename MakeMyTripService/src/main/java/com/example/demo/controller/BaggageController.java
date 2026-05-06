package com.example.demo.controller;

import java.net.HttpURLConnection;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.model.BaggageReqDto;
import com.example.demo.model.BaggageResponse;
import com.example.demo.model.ResponseMessageDto;
import com.example.demo.service.BaggageService;
import com.example.demo.utility.Constants;

@RestController
public class BaggageController {

	@Autowired
	private BaggageService baggageService;

	// FIX: Corrected endpoint name from "/checklaugage" to "/checkluggage" (typo)
	@PostMapping("/checkluggage")
	public ResponseEntity<ResponseMessageDto> checkluggages(@RequestBody BaggageReqDto baggageReqDto) {

		try { // FIX: Added try-catch for exception handling (missing in original)
			BaggageResponse checkLuggageWeight = baggageService.checkLaugageWeight(baggageReqDto);

			if (checkLuggageWeight != null) {
				return ResponseEntity.ok(new ResponseMessageDto(HttpURLConnection.HTTP_OK, Constants.SUCCESS,
						"Luggage checked successfully", checkLuggageWeight));
			} else {
				return ResponseEntity.ok(new ResponseMessageDto(HttpURLConnection.HTTP_BAD_REQUEST, Constants.FAILED,
						"Luggage check failed"));
			}
		} catch (Exception e) {
			e.printStackTrace();
			return ResponseEntity.ok(new ResponseMessageDto(HttpURLConnection.HTTP_INTERNAL_ERROR, Constants.FAILURE,
					"Internal Server error"));
		}
	}
}