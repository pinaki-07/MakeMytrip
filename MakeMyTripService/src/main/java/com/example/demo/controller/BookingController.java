package com.example.demo.controller;

import java.net.HttpURLConnection;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.entity.Booking;
import com.example.demo.model.BookingReqDto;
import com.example.demo.model.ResponseMessageDto;
import com.example.demo.service.BookingService;
import com.example.demo.utility.Constants;

@RestController
public class BookingController {

	@Autowired
	private BookingService bookingService;

	// FIX: BookingController was completely missing - added it to expose booking endpoints

	@PostMapping("/bookflight")
	public ResponseEntity<ResponseMessageDto> bookFlight(@RequestBody BookingReqDto bookingReqDto) {
		try {
			Booking booking = bookingService.bookFlight(bookingReqDto);
			if (booking != null) {
				return ResponseEntity.ok(new ResponseMessageDto(HttpURLConnection.HTTP_OK, Constants.SUCCESS,
						"Flight booked successfully", booking));
			} else {
				return ResponseEntity.ok(new ResponseMessageDto(HttpURLConnection.HTTP_BAD_REQUEST, Constants.FAILED,
						"Flight booking failed"));
			}
		} catch (Exception e) {
			e.printStackTrace();
			return ResponseEntity.ok(new ResponseMessageDto(HttpURLConnection.HTTP_INTERNAL_ERROR, Constants.FAILURE,
					"Internal Server error"));
		}
	}

	@PostMapping("/cancelbooking/{bookId}")
	public ResponseEntity<ResponseMessageDto> cancelBooking(@PathVariable Long bookId) {
		try {
			String result = bookingService.bookCancelFlight(bookId);
			return ResponseEntity.ok(new ResponseMessageDto(HttpURLConnection.HTTP_OK, Constants.SUCCESS, result));
		} catch (Exception e) {
			e.printStackTrace();
			return ResponseEntity.ok(new ResponseMessageDto(HttpURLConnection.HTTP_INTERNAL_ERROR, Constants.FAILURE,
					"Internal Server error"));
		}
	}

	@GetMapping("/getbooking/{bookId}")
	public ResponseEntity<ResponseMessageDto> getBookingById(@PathVariable Long bookId) {
		try {
			Booking booking = bookingService.getByBookFlightId(bookId);
			if (booking != null) {
				return ResponseEntity.ok(new ResponseMessageDto(HttpURLConnection.HTTP_OK, Constants.SUCCESS,
						"Booking fetched successfully", booking));
			} else {
				return ResponseEntity.ok(new ResponseMessageDto(HttpURLConnection.HTTP_BAD_REQUEST, Constants.FAILED,
						"Booking not found"));
			}
		} catch (Exception e) {
			e.printStackTrace();
			return ResponseEntity.ok(new ResponseMessageDto(HttpURLConnection.HTTP_INTERNAL_ERROR, Constants.FAILURE,
					"Internal Server error"));
		}
	}

	@GetMapping("/bookinghistory")
	public ResponseEntity<ResponseMessageDto> getBookingHistory(@RequestParam String email) {
		try {
			List<Booking> bookings = bookingService.getByEmailListBookingHistroy(email);
			if (bookings != null && !bookings.isEmpty()) {
				return ResponseEntity.ok(new ResponseMessageDto(HttpURLConnection.HTTP_OK, Constants.SUCCESS,
						"Booking history fetched successfully", bookings));
			} else {
				return ResponseEntity.ok(new ResponseMessageDto(HttpURLConnection.HTTP_BAD_REQUEST, Constants.FAILED,
						"No bookings found for this email"));
			}
		} catch (Exception e) {
			e.printStackTrace();
			return ResponseEntity.ok(new ResponseMessageDto(HttpURLConnection.HTTP_INTERNAL_ERROR, Constants.FAILURE,
					"Internal Server error"));
		}
	}
}