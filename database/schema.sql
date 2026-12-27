-- =====================================================================
-- CampusConnect — Student Management Platform
-- MySQL 8 Database Schema
-- =====================================================================

CREATE DATABASE IF NOT EXISTS `campusconnect_db`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `campusconnect_db`;

-- ---------------------------------------------------------------------
-- 1. students table
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `students` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(120) NOT NULL,
  `email` VARCHAR(180) NOT NULL,
  `department` VARCHAR(100) NOT NULL,
  `year` TINYINT UNSIGNED NOT NULL,
  `phone` VARCHAR(32) NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_students_email` (`email`),
  KEY `idx_students_department` (`department`),
  KEY `idx_students_year` (`year`),
  KEY `idx_students_created_at` (`created_at`),
  KEY `idx_students_name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 2. activity_logs table
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `activity_logs` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `action` VARCHAR(50) NOT NULL,
  `student_id` INT UNSIGNED NULL,
  `description` VARCHAR(500) NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_activity_action` (`action`),
  KEY `idx_activity_student_id` (`student_id`),
  KEY `idx_activity_created_at` (`created_at`),
  CONSTRAINT `fk_activity_logs_student`
    FOREIGN KEY (`student_id`) REFERENCES `students` (`id`)
    ON DELETE SET NULL
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 3. notifications table
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `notifications` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `title` VARCHAR(140) NOT NULL,
  `message` VARCHAR(500) NOT NULL,
  `is_read` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_notifications_is_read` (`is_read`),
  KEY `idx_notifications_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- Optional sample seed data for local development & testing
-- Uncomment the INSERT statements below to populate initial records.
-- ---------------------------------------------------------------------
/*
INSERT INTO `students` (`name`, `email`, `department`, `year`, `phone`) VALUES
  ('Aarav Mehta', 'aarav.mehta@campus.edu', 'Computer Science', 3, '+1-555-0101'),
  ('Sophia Chen', 'sophia.chen@campus.edu', 'Data Science', 2, '+1-555-0102'),
  ('Liam Patel', 'liam.patel@campus.edu', 'Electrical Engineering', 4, '+1-555-0103'),
  ('Maya Rodriguez', 'maya.rodriguez@campus.edu', 'Computer Science', 1, '+1-555-0104'),
  ('Noah Kim', 'noah.kim@campus.edu', 'Mechanical Engineering', 3, '+1-555-0105'),
  ('Priya Nair', 'priya.nair@campus.edu', 'Information Technology', 2, '+1-555-0106'),
  ('Ethan Brooks', 'ethan.brooks@campus.edu', 'Civil Engineering', 4, '+1-555-0107'),
  ('Zara Ali', 'zara.ali@campus.edu', 'Data Science', 1, '+1-555-0108'),
  ('Lucas Martin', 'lucas.martin@campus.edu', 'Biotechnology', 3, '+1-555-0109'),
  ('Hannah Singh', 'hannah.singh@campus.edu', 'Information Technology', 4, '+1-555-0110'),
  ('Daniel Park', 'daniel.park@campus.edu', 'Electrical Engineering', 2, '+1-555-0111'),
  ('Chloe Verma', 'chloe.verma@campus.edu', 'Computer Science', 4, '+1-555-0112');

INSERT INTO `activity_logs` (`action`, `student_id`, `description`) VALUES
  ('STUDENT_CREATED', 1, 'Registered student Aarav Mehta in Computer Science (Year 3).'),
  ('STUDENT_CREATED', 2, 'Registered student Sophia Chen in Data Science (Year 2).'),
  ('CSV_IMPORT', NULL, 'Completed initial seed import of 12 student records.');

INSERT INTO `notifications` (`title`, `message`, `is_read`) VALUES
  ('Welcome to CampusConnect', 'MySQL schema initialized successfully. Add students or import a CSV to begin.', 0),
  ('Sample Records Loaded', '12 sample student records were added to campusconnect_db.', 0);
*/
