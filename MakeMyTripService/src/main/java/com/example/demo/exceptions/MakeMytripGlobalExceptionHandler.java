package com.example.demo.exceptions;

import java.net.HttpURLConnection;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import com.example.demo.model.ErrorResponseDto;
import com.example.demo.utility.Constants;

@RestControllerAdvice
// FIX: Removed duplicate @ControllerAdvice (was commented out but left confusion) - @RestControllerAdvice is sufficient
public class MakeMytripGlobalExceptionHandler {

	@ExceptionHandler(FlightNotFoundException.class)
	public ResponseEntity<Object> handleFlightNotFound(FlightNotFoundException ex) {
		HashMap<String, Object> hm = new HashMap<>();
		hm.put("Error", "FlightNotFound"); // FIX: Removed trailing colons from keys (bad practice)
		hm.put("Detailed Message", ex.getLocalizedMessage());
		hm.put("Timestamp", System.currentTimeMillis());
		ErrorResponseDto err = new ErrorResponseDto(HttpURLConnection.HTTP_NOT_FOUND, Constants.FAILED,
				"FLIGHT-NOT-FOUND", hm); // FIX: Use HTTP_NOT_FOUND (404) instead of HTTP_BAD_REQUEST (400)
		return ResponseEntity.status(HttpURLConnection.HTTP_NOT_FOUND).body(err);
	}

	@ExceptionHandler(SeatsNotFoundException.class)
	public ResponseEntity<Object> handleSeatsNotFound(SeatsNotFoundException ex) {
		List<String> list = new ArrayList<>();
		list.add("Error: SeatsNotFound");
		list.add("Detailed Message: " + ex.getLocalizedMessage());
		list.add("Timestamp: " + System.currentTimeMillis());
		ErrorResponseDto err = new ErrorResponseDto(HttpURLConnection.HTTP_BAD_REQUEST, Constants.FAILED,
				"SEATS-NOT-FOUND", list);
		return ResponseEntity.badRequest().body(err);
	}

	@ExceptionHandler(BookingIDNotFoundException.class)
	public ResponseEntity<Object> handleBookingNotFound(BookingIDNotFoundException ex) {
		List<String> list = new ArrayList<>();
		list.add("Error: BookingIDNotFoundException");
		list.add("Detailed Message: " + ex.getLocalizedMessage());
		list.add("Timestamp: " + System.currentTimeMillis());
		ErrorResponseDto err = new ErrorResponseDto(HttpURLConnection.HTTP_NOT_FOUND, Constants.FAILED,
				"BOOKING-NOT-FOUND", list); // FIX: Use HTTP_NOT_FOUND (404)
		return ResponseEntity.status(HttpURLConnection.HTTP_NOT_FOUND).body(err);
	}

	@ExceptionHandler(CancelBookingException.class)
	public ResponseEntity<Object> handleCancelBooking(CancelBookingException ex) {
		HashMap<String, Object> hm = new HashMap<>();
		hm.put("Error", "CancelBookingException");
		hm.put("Detailed Message", ex.getLocalizedMessage());
		hm.put("Timestamp", System.currentTimeMillis());
		ErrorResponseDto err = new ErrorResponseDto(HttpURLConnection.HTTP_BAD_REQUEST, Constants.FAILED,
				"CANCEL-BOOKING-ERROR", hm); // FIX: Fixed typo "CANCELBOOIKG-NOTFOUND" -> "CANCEL-BOOKING-ERROR"
		return ResponseEntity.badRequest().body(err);
	}

	@ExceptionHandler(FlightTicketCancel.class)
	public ResponseEntity<Object> handleFlightTicketCancel(FlightTicketCancel ex) {
		HashMap<String, Object> hm = new HashMap<>();
		hm.put("Error", "FlightTicketCancelException");
		hm.put("Detailed Message", ex.getLocalizedMessage());
		hm.put("Timestamp", System.currentTimeMillis());
		ErrorResponseDto err = new ErrorResponseDto(HttpURLConnection.HTTP_BAD_REQUEST, Constants.FAILED,
				"FLIGHT-TICKET-CANCELLED", hm); // FIX: Fixed typo "CANCELBOOIKG-NOTFOUND" -> "FLIGHT-TICKET-CANCELLED"
		return ResponseEntity.badRequest().body(err);
	}

	// FIX: Added generic exception handler as safety net
	@ExceptionHandler(Exception.class)
	public ResponseEntity<Object> handleGenericException(Exception ex) {
		HashMap<String, Object> hm = new HashMap<>();
		hm.put("Error", "InternalServerError");
		hm.put("Detailed Message", ex.getLocalizedMessage());
		hm.put("Timestamp", System.currentTimeMillis());
		ErrorResponseDto err = new ErrorResponseDto(HttpURLConnection.HTTP_INTERNAL_ERROR, Constants.FAILURE,
				"INTERNAL-SERVER-ERROR", hm);
		return ResponseEntity.internalServerError().body(err);
	}
}