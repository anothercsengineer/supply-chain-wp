-- creating the database
CREATE DATABASE IF NOT EXISTS daakchain_db;
USE daakchain_db;

-- creating table for companies
CREATE TABLE companies (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- creating table for dashboard users (managers)
CREATE TABLE managers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    company_id INT NOT NULL,
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
);

-- creating table for whatsapp users (workers)
CREATE TABLE workers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    company_id INT NOT NULL,
    phone_number VARCHAR(30) UNIQUE NOT NULL,
    name VARCHAR(50),
    city VARCHAR(30),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE
);

-- creating the primary events table
CREATE TABLE supply_events (
    id INT AUTO_INCREMENT PRIMARY KEY,
    company_id INT NOT NULL,
    worker_id INT,
    event_type VARCHAR(20) NOT NULL,
    product VARCHAR(100) NOT NULL,
    quantity INT NOT NULL,
    unit VARCHAR(20),
    location VARCHAR(255) NOT NULL,
    status VARCHAR(50),
    lat DECIMAL(10, 8),                                                                                                                         
    lng DECIMAL(11, 8),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (company_id) REFERENCES companies(id) ON DELETE CASCADE,
    FOREIGN KEY (worker_id) REFERENCES workers(id) ON DELETE SET NULL
);