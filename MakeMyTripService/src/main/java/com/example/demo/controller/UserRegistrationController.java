package com.example.demo.controller;

import java.net.HttpURLConnection;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.example.demo.entity.UserRegistration;
import com.example.demo.model.LoginReqDto;
import com.example.demo.model.ResponseMessageDto;
import com.example.demo.model.UserRegisterDto;
import com.example.demo.model.UserRegistrationDto;
import com.example.demo.service.UserRegistrationService;
import com.example.demo.utility.Constants;
import com.fasterxml.jackson.databind.ObjectMapper;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;

@Tag(name = "UserRegisterController", description = "Register Create, read, update and delete")
@RestController
public class UserRegistrationController {

	@Autowired
	private UserRegistrationService userRegistrationService;

	@Operation(summary = "Post user", description = "Create new user")
	@ApiResponses({ @ApiResponse(responseCode = "201", description = "User created successfully"),
			@ApiResponse(responseCode = "400", description = "Bad Request"),
			@ApiResponse(responseCode = "500", description = "Internal Server error") })
	@PostMapping(Constants.USERREGISTER)
	public ResponseEntity<ResponseMessageDto> makeMyTripRegistartion(
			@RequestBody UserRegistrationDto userRegistrationDto) {

		try {
			if (userRegistrationDto == null || userRegistrationDto.getEmail() == null
					|| userRegistrationDto.getEmail().isEmpty() || userRegistrationDto.getPassword() == null
					|| userRegistrationDto.getPassword().isBlank()) {

				return ResponseEntity.ok(new ResponseMessageDto(HttpURLConnection.HTTP_BAD_REQUEST, Constants.FAILED,
						"Email and password cannot be empty or null"));
			}

			UserRegistration insertUserRegister = userRegistrationService.insertUserRegister(userRegistrationDto);

			if (insertUserRegister != null) {
				return ResponseEntity.ok(new ResponseMessageDto(HttpURLConnection.HTTP_CREATED, Constants.SUCCESS,
						"MakeMyTrip user registration successfully", insertUserRegister));
			} else {
				return ResponseEntity.ok(new ResponseMessageDto(HttpURLConnection.HTTP_BAD_REQUEST, Constants.FAILED,
						"MakeMyTrip user registration failed"));
				// FIX: Removed passing null insertUserRegister as data in failed response
			}
		} catch (Exception e) {
			return ResponseEntity.ok(new ResponseMessageDto(HttpURLConnection.HTTP_INTERNAL_ERROR, Constants.FAILURE,
					"Internal Server error")); // FIX: use HTTP_INTERNAL_ERROR (500)
		}
	}

	@PostMapping(Constants.USERLOGIN)
	public ResponseEntity<ResponseMessageDto> makeMyTripLogin(@RequestBody LoginReqDto loginReqDto) {

		try {
			if (loginReqDto == null || loginReqDto.getEmail() == null || loginReqDto.getEmail().isEmpty()
					|| loginReqDto.getPassword() == null || loginReqDto.getPassword().isBlank()) {

				return ResponseEntity.ok(new ResponseMessageDto(HttpURLConnection.HTTP_BAD_REQUEST, Constants.FAILED,
						"Email and password cannot be empty or null"));
			}

			UserRegistration insertUserRegister = userRegistrationService.checkLoginCredentials(loginReqDto);

			if (insertUserRegister != null) {
				// FIX: Login success should return HTTP_OK (200), not HTTP_CREATED (201)
				return ResponseEntity.ok(new ResponseMessageDto(HttpURLConnection.HTTP_OK, Constants.SUCCESS,
						"MakeMyTrip user login successfully", insertUserRegister));
			} else {
				return ResponseEntity.ok(new ResponseMessageDto(HttpURLConnection.HTTP_BAD_REQUEST, Constants.FAILED,
						"MakeMyTrip user login failed - invalid credentials"));
			}
		} catch (Exception e) {
			return ResponseEntity.ok(new ResponseMessageDto(HttpURLConnection.HTTP_INTERNAL_ERROR, Constants.FAILURE,
					"Internal Server error"));
		}
	}

	@PostMapping("/userregisterwithmultipartfiles")
	public ResponseEntity<ResponseMessageDto> makeMyTripRegistartionWithFiles(@RequestParam String jsonData,
			@RequestParam MultipartFile[] filess) {

		try {
			UserRegistrationDto userRegistrationDto = new ObjectMapper().readValue(jsonData, UserRegistrationDto.class);

			UserRegistration insertUserRegister = userRegistrationService
					.insertUserRegisterwithMultipartfiles(userRegistrationDto, filess);

			if (insertUserRegister != null) {
				return ResponseEntity.ok(new ResponseMessageDto(HttpURLConnection.HTTP_CREATED, Constants.SUCCESS,
						"MakeMyTrip user registration with multipart files saved successfully", insertUserRegister));
			} else {
				return ResponseEntity.ok(new ResponseMessageDto(HttpURLConnection.HTTP_BAD_REQUEST, Constants.FAILED,
						"MakeMyTrip user registration with multipart files failed"));
			}
		} catch (Exception e) {
			e.printStackTrace();
			return ResponseEntity.ok(new ResponseMessageDto(HttpURLConnection.HTTP_INTERNAL_ERROR, Constants.FAILURE,
					"Internal Server error"));
		}
	}

	@GetMapping("/register/{id}")
	public ResponseEntity<ResponseMessageDto> getUserReg(@PathVariable Long id) {
		// FIX: Changed return type from raw UserRegisterDto to ResponseEntity<ResponseMessageDto>
		// for consistent API response format
		try {
			UserRegisterDto byUserId = userRegistrationService.getByUserId(id);
			if (byUserId != null) {
				return ResponseEntity.ok(new ResponseMessageDto(HttpURLConnection.HTTP_OK, Constants.SUCCESS,
						"User fetched successfully", byUserId));
			} else {
				return ResponseEntity.ok(new ResponseMessageDto(HttpURLConnection.HTTP_BAD_REQUEST, Constants.FAILED,
						"User not found"));
			}
		} catch (Exception e) {
			return ResponseEntity.ok(new ResponseMessageDto(HttpURLConnection.HTTP_INTERNAL_ERROR, Constants.FAILURE,
					"Internal Server error"));
		}
	}
}