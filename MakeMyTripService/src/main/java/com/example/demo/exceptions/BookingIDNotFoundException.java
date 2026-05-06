package com.example.demo.exceptions;

public class BookingIDNotFoundException extends RuntimeException {
    public BookingIDNotFoundException(String msg) {
        super(msg);
    }
}