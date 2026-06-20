-- creating the database
CREATE DATABASE IF NOT EXISTS daakchain_db;
USE daakchain_db;

-- creating the primary events table
CREATE TABLE supply_events (
    id INT AUTO_INCREMENT PRIMARY KEY,
    event_type VARCHAR(20) NOT NULL,
    product VARCHAR(100) NOT NULL,
    quantity INT NOT NULL,
    unit VARCHAR(20),
    location VARCHAR(255) NOT NULL,
    status VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);