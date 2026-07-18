package com.finance.tracker.service;

import com.finance.tracker.entity.User;
import com.finance.tracker.repository.UserRepository;
import com.finance.tracker.exception.FinanceException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
public class UserService {

    private final UserRepository userRepository;

    @Autowired
    public UserService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    // Register a new user
    public User registerUser(User user) {
        if (user.getName() == null || user.getName().trim().isEmpty()) {
            throw new FinanceException("Name cannot be empty.");
        }
        if (user.getEmail() == null || user.getEmail().trim().isEmpty()) {
            throw new FinanceException("Email cannot be empty.");
        }
        if (user.getPassword() == null || user.getPassword().length() < 6) {
            throw new FinanceException("Password must be at least 6 characters long.");
        }

        // Check if email already exists
        if (userRepository.findByEmail(user.getEmail()).isPresent()) {
            throw new FinanceException("Email address is already registered.");
        }

        // Storing plain text password for simple college project viva presentation
        return userRepository.save(user);
    }

    // Authenticate user login
    public User loginUser(String email, String password) {
        if (email == null || email.trim().isEmpty()) {
            throw new FinanceException("Email cannot be empty.");
        }
        if (password == null || password.trim().isEmpty()) {
            throw new FinanceException("Password cannot be empty.");
        }

        Optional<User> optionalUser = userRepository.findByEmail(email);
        if (optionalUser.isEmpty()) {
            throw new FinanceException("Invalid email address.");
        }

        User user = optionalUser.get();
        if (!user.getPassword().equals(password)) {
            throw new FinanceException("Incorrect password.");
        }

        return user;
    }

    // Retrieve user by ID
    public User getUserById(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new FinanceException("User not found with ID: " + userId));
    }

    // Get all users (supporting GET /users endpoint)
    public List<User> getAllUsers() {
        return userRepository.findAll();
    }
}
