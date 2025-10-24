# Subscriber Management System - Database Schema

## Table: `users` (for administrative access)
- `id` (PK, UUID)
- `username` (VARCHAR, UNIQUE)
- `password_hash` (VARCHAR)
- `email` (VARCHAR, UNIQUE)
- `role` (VARCHAR, e.g., 'admin', 'support', 'billing')
- `created_at` (TIMESTAMP)
- `updated_at` (TIMESTAMP)

## Table: `customers`
- `id` (PK, UUID)
- `first_name` (VARCHAR)
- `last_name` (VARCHAR)
- `email` (VARCHAR, UNIQUE)
- `phone_number` (VARCHAR)
- `address_line1` (VARCHAR)
- `address_line2` (VARCHAR, NULLABLE)
- `city` (VARCHAR)
- `state` (VARCHAR)
- `zip_code` (VARCHAR)
- `created_at` (TIMESTAMP)
- `updated_at` (TIMESTAMP)

## Table: `subscription_plans`
- `id` (PK, UUID)
- `name` (VARCHAR, UNIQUE)
- `description` (TEXT, NULLABLE)
- `price` (DECIMAL)
- `duration_months` (INTEGER)
- `is_active` (BOOLEAN, DEFAULT TRUE)
- `created_at` (TIMESTAMP)
- `updated_at` (TIMESTAMP)

## Table: `subscriptions`
- `id` (PK, UUID)
- `customer_id` (FK to `customers.id`)
- `plan_id` (FK to `subscription_plans.id`)
- `start_date` (DATE)
- `end_date` (DATE)
- `status` (VARCHAR, e.g., 'active', 'suspended', 'terminated')
- `created_at` (TIMESTAMP)
- `updated_at` (TIMESTAMP)

## Table: `invoices`
- `id` (PK, UUID)
- `customer_id` (FK to `customers.id`)
- `subscription_id` (FK to `subscriptions.id`)
- `invoice_date` (DATE)
- `due_date` (DATE)
- `amount` (DECIMAL)
- `status` (VARCHAR, e.g., 'pending', 'paid', 'overdue', 'cancelled')
- `created_at` (TIMESTAMP)
- `updated_at` (TIMESTAMP)

## Table: `payments`
- `id` (PK, UUID)
- `invoice_id` (FK to `invoices.id`)
- `customer_id` (FK to `customers.id`)
- `amount` (DECIMAL)
- `payment_date` (TIMESTAMP)
- `payment_method` (VARCHAR, e.g., 'credit_card', 'bank_transfer', 'cash')
- `transaction_id` (VARCHAR, UNIQUE, NULLABLE)
- `created_at` (TIMESTAMP)

## Table: `customer_interactions`
- `id` (PK, UUID)
- `customer_id` (FK to `customers.id`)
- `user_id` (FK to `users.id`, who logged the interaction)
- `interaction_type` (VARCHAR, e.g., 'call', 'email', 'chat', 'note')
- `notes` (TEXT)
- `created_at` (TIMESTAMP)

## Table: `service_provisioning_logs`
- `id` (PK, UUID)
- `subscription_id` (FK to `subscriptions.id`)
- `action` (VARCHAR, e.g., 'activate', 'deactivate', 'suspend')
- `status` (VARCHAR, e.g., 'success', 'failed', 'pending')
- `details` (TEXT, NULLABLE)
- `created_at` (TIMESTAMP)


