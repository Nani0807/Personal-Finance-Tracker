package com.finance.tracker.exception;

// Custom RuntimeException for our application to handle specific validation and business logic errors
public class FinanceException extends RuntimeException {
    
    public FinanceException(String message) {
        super(message);
    }
}
