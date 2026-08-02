-- MySQL database schema generated from ERD
CREATE DATABASE IF NOT EXISTS price_alert_db
  DEFAULT CHARACTER SET utf8mb4
  DEFAULT COLLATE utf8mb4_unicode_ci;

USE price_alert_db;

CREATE TABLE users (
  user_id CHAR(36) NOT NULL,
  email VARCHAR(255) NOT NULL,
  oauth_provider VARCHAR(100) NOT NULL,
  oauth_id VARCHAR(255) NOT NULL,
  role VARCHAR(50) NOT NULL DEFAULT 'user',
  PRIMARY KEY (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE products (
  product_id BIGINT UNSIGNED NOT NULL,
  name VARCHAR(255) NOT NULL,
  category VARCHAR(100) DEFAULT NULL,
  image_url VARCHAR(2083) DEFAULT NULL,
  PRIMARY KEY (product_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE malls (
  mall_id BIGINT UNSIGNED NOT NULL,
  name VARCHAR(255) NOT NULL,
  api_type VARCHAR(100) DEFAULT NULL,
  affiliate_base_url VARCHAR(2083) DEFAULT NULL,
  PRIMARY KEY (mall_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE price_alerts (
  alert_id BIGINT UNSIGNED NOT NULL,
  user_id CHAR(36) NOT NULL,
  product_id BIGINT UNSIGNED NOT NULL,
  target_price DECIMAL(12,2) NOT NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (alert_id),
  KEY idx_price_alerts_user_id (user_id),
  KEY idx_price_alerts_product_id (product_id),
  CONSTRAINT fk_price_alerts_user_id FOREIGN KEY (user_id) REFERENCES users (user_id),
  CONSTRAINT fk_price_alerts_product_id FOREIGN KEY (product_id) REFERENCES products (product_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE subscriptions (
  subscription_id BIGINT UNSIGNED NOT NULL,
  user_id CHAR(36) NOT NULL,
  plan VARCHAR(50) NOT NULL,
  price DECIMAL(12,2) NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE DEFAULT NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (subscription_id),
  KEY idx_subscriptions_user_id (user_id),
  CONSTRAINT fk_subscriptions_user_id FOREIGN KEY (user_id) REFERENCES users (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE listings (
  listing_id BIGINT UNSIGNED NOT NULL,
  product_id BIGINT UNSIGNED NOT NULL,
  mall_id BIGINT UNSIGNED NOT NULL,
  seller_id CHAR(36) NOT NULL,
  price DECIMAL(12,2) NOT NULL,
  shipping_fee DECIMAL(12,2) NOT NULL DEFAULT 0.00,
  total_price DECIMAL(12,2) NOT NULL,
  is_soldout TINYINT(1) NOT NULL DEFAULT 0,
  has_required_option TINYINT(1) NOT NULL DEFAULT 0,
  product_url VARCHAR(2083) NOT NULL,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (listing_id),
  KEY idx_listings_product_id (product_id),
  KEY idx_listings_mall_id (mall_id),
  KEY idx_listings_seller_id (seller_id),
  CONSTRAINT fk_listings_product_id FOREIGN KEY (product_id) REFERENCES products (product_id),
  CONSTRAINT fk_listings_mall_id FOREIGN KEY (mall_id) REFERENCES malls (mall_id),
  CONSTRAINT fk_listings_seller_id FOREIGN KEY (seller_id) REFERENCES users (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE price_histories (
  history_id BIGINT UNSIGNED NOT NULL,
  listing_id BIGINT UNSIGNED NOT NULL,
  price DECIMAL(12,2) NOT NULL,
  recorded_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (history_id),
  KEY idx_price_histories_listing_id (listing_id),
  CONSTRAINT fk_price_histories_listing_id FOREIGN KEY (listing_id) REFERENCES listings (listing_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
