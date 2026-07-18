-- Database creation script for Personal Finance Tracker (MySQL)
-- Suitable for college project evaluations

-- 1. Create and Use Database
CREATE DATABASE IF NOT EXISTS finance_tracker;
USE finance_tracker;

-- Drop tables if they exist in reverse order of dependencies
DROP TABLE IF EXISTS transactions;
DROP TABLE IF EXISTS categories;
DROP TABLE IF EXISTS users;

-- 2. Create Users Table
CREATE TABLE users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(100) NOT NULL
) ENGINE=InnoDB;

-- 3. Create Categories Table
CREATE TABLE categories (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL,
    type VARCHAR(10) NOT NULL -- 'INCOME' or 'EXPENSE'
) ENGINE=InnoDB;

-- 4. Create Transactions Table
CREATE TABLE transactions (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(100) NOT NULL,
    amount DOUBLE NOT NULL,
    date DATE NOT NULL,
    description VARCHAR(255),
    type VARCHAR(10) NOT NULL, -- 'INCOME' or 'EXPENSE'
    category_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 5. Insert Predefined Categories
INSERT INTO categories (name, type) VALUES
('Salary', 'INCOME'),
('Business', 'INCOME'),
('Freelance', 'INCOME'),
('Investments', 'INCOME'),
('Others', 'INCOME'),
('Food & Dining', 'EXPENSE'),
('Rent & Housing', 'EXPENSE'),
('Transport', 'EXPENSE'),
('Shopping', 'EXPENSE'),
('Entertainment', 'EXPENSE'),
('Utilities & Bills', 'EXPENSE'),
('Education', 'EXPENSE'),
('Others', 'EXPENSE');

-- 6. Insert Sample Users
-- Password is stored in plain text for simplicity in college demonstration
INSERT INTO users (name, email, password) VALUES
('John Doe', 'john.doe@example.com', 'password123'),
('Alice Smith', 'alice.smith@example.com', 'securepass');

-- 7. Insert Sample Transactions for John Doe (user_id = 1)
INSERT INTO transactions (title, amount, date, description, type, category_id, user_id) VALUES
('Monthly Salary', 3500.0, '2026-07-01', 'Received monthly salary from corporate job', 'INCOME', 1, 1),
('Freelance UI Design', 650.0, '2026-07-08', 'Design project for local client', 'INCOME', 3, 1),
('Weekly Grocery Shopping', 120.50, '2026-07-02', 'Supermarket purchase of groceries', 'EXPENSE', 6, 1),
('Apartment Rent', 1200.0, '2026-07-03', 'Monthly rent payment', 'EXPENSE', 7, 1),
('Monthly Metro Pass', 60.0, '2026-07-05', 'Public transit monthly pass purchase', 'EXPENSE', 8, 1),
('Weekend Movie & Dinner', 85.0, '2026-07-10', 'Movie tickets and dinner with friends', 'EXPENSE', 10, 1),
('Electricity Bill', 95.40, '2026-07-12', 'Payment for June electricity bill', 'EXPENSE', 11, 1),
('New Office Chair', 180.0, '2026-07-13', 'Ergonomic chair for home office', 'EXPENSE', 9, 1);
