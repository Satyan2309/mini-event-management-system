-- Event Booking System Schema
-- Run this file to initialize the database

CREATE DATABASE IF NOT EXISTS event_booking
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE event_booking;

CREATE TABLE IF NOT EXISTS users (
  id            INT UNSIGNED      NOT NULL AUTO_INCREMENT,
  name          VARCHAR(100)      NOT NULL,
  email         VARCHAR(150)      NOT NULL,
  createdAt     DATETIME          NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt     DATETIME          NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS events (
  id                INT UNSIGNED    NOT NULL AUTO_INCREMENT,
  title             VARCHAR(200)    NOT NULL,
  description       TEXT,
  date              DATETIME        NOT NULL,
  total_capacity    INT UNSIGNED    NOT NULL,
  remaining_tickets INT UNSIGNED    NOT NULL,
  createdAt         DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt         DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  INDEX idx_events_date (date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS bookings (
  id            INT UNSIGNED    NOT NULL AUTO_INCREMENT,
  user_id       INT UNSIGNED    NOT NULL,
  event_id      INT UNSIGNED    NOT NULL,
  booking_date  DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
  booking_code  VARCHAR(20)     NOT NULL,
  createdAt     DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt     DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_bookings_code (booking_code),
  UNIQUE KEY uq_bookings_user_event (user_id, event_id),
  CONSTRAINT fk_bookings_user  FOREIGN KEY (user_id)  REFERENCES users(id)  ON DELETE CASCADE,
  CONSTRAINT fk_bookings_event FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
  INDEX idx_bookings_user (user_id),
  INDEX idx_bookings_event (event_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS event_attendance (
  id          INT UNSIGNED    NOT NULL AUTO_INCREMENT,
  event_id    INT UNSIGNED    NOT NULL,
  booking_id  INT UNSIGNED    NOT NULL,
  user_id     INT UNSIGNED    NOT NULL,
  entry_time  DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
  createdAt   DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updatedAt   DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_attendance_booking (booking_id),
  CONSTRAINT fk_attendance_event   FOREIGN KEY (event_id)   REFERENCES events(id)   ON DELETE CASCADE,
  CONSTRAINT fk_attendance_booking FOREIGN KEY (booking_id) REFERENCES bookings(id)  ON DELETE CASCADE,
  CONSTRAINT fk_attendance_user    FOREIGN KEY (user_id)    REFERENCES users(id)     ON DELETE CASCADE,
  INDEX idx_attendance_event (event_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Seed: sample users
INSERT INTO users (name, email) VALUES
  ('Alice Johnson', 'alice@example.com'),
  ('Bob Smith',     'bob@example.com'),
  ('Carol White',   'carol@example.com');
