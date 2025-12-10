DROP TABLE IF EXISTS payment_history CASCADE;
DROP TABLE IF EXISTS users CASCADE;
DROP TYPE IF EXISTS payment_history_action_enum CASCADE;

CREATE TYPE payment_history_action_enum AS ENUM ('purchase', 'deposit', 'refund');

CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    balance DECIMAL(10, 2) DEFAULT 0
);

CREATE TABLE payment_history (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL,
    action payment_history_action_enum NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    old_balance DECIMAL(10, 2) NOT NULL,
    new_balance DECIMAL(10, 2) NOT NULL,
    product VARCHAR(255),
    ts TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

INSERT INTO users (id, balance) VALUES (1, 1000.00);

INSERT INTO payment_history (user_id, action, amount, old_balance, new_balance, product, ts)
VALUES (1, 'deposit', 1000.00, 0, 1000.00, 'Начальный баланс', CURRENT_TIMESTAMP);

CREATE INDEX idx_payment_history_user_id ON payment_history(user_id);
CREATE INDEX idx_payment_history_ts ON payment_history(ts);

