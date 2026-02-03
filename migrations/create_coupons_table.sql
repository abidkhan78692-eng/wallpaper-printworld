-- Migration: Create coupons table
-- Date: 2025-11-27

CREATE TABLE IF NOT EXISTS coupons (
  coupon_id INT PRIMARY KEY AUTO_INCREMENT,
  code VARCHAR(50) UNIQUE NOT NULL,
  discount_type ENUM('percentage', 'fixed') DEFAULT 'percentage',
  discount_value DECIMAL(10,2) NOT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_code (code),
  INDEX idx_active (is_active)
);

-- Insert sample coupon (5% off with code FIRST100)
INSERT INTO coupons (code, discount_type, discount_value, is_active)
VALUES ('FIRST100', 'percentage', 5, TRUE);
