package com.finance.tracker;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class PersonalFinanceTrackerApplication {

    public static void main(String[] args) {
        SpringApplication.run(PersonalFinanceTrackerApplication.class, args);
        System.out.println("=================================================");
        System.out.println("  Personal Finance Tracker Application Started!   ");
        System.out.println("  Access the app at: http://localhost:8080        ");
        System.out.println("=================================================");
    }
}
