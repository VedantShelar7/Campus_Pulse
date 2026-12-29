package com.campuspulse.service;

/**
 * Domain exception carrying an HTTP status code for clean REST error mapping.
 */
public class ServiceException extends RuntimeException {
    private final int statusCode;

    public ServiceException(int statusCode, String message) {
        super(message);
        this.statusCode = statusCode;
    }

    public int getStatusCode() {
        return statusCode;
    }
}
