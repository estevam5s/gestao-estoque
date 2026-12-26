-- Extensões necessárias
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Tabela de usuários (autenticação)
CREATE TABLE users (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    username VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    name VARCHAR(255) NOT NULL,
    role VARCHAR(50) DEFAULT 'stock_controller' CHECK (role IN ('admin', 'manager', 'stock_controller')),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    last_login TIMESTAMP WITH TIME ZONE
);

-- Tabela de produtos (estoque)
CREATE TABLE products (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(100) NOT NULL CHECK (category IN ('almoco_janta', 'bebida', 'petiscos', 'itens_cozinha', 'produtos_limpeza', 'produtos_caixa_balcao')),
    unit VARCHAR(50) NOT NULL DEFAULT 'unidade',
    current_stock INTEGER NOT NULL DEFAULT 0,
    min_stock INTEGER NOT NULL DEFAULT 0,
    max_stock INTEGER,
    cost_price DECIMAL(10,2),
    sale_price DECIMAL(10,2),
    supplier VARCHAR(255),
    barcode VARCHAR(100),
    location VARCHAR(100),
    image_url TEXT,
    is_active BOOLEAN DEFAULT true,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Tabela de movimentações
CREATE TABLE movements (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    type VARCHAR(50) NOT NULL CHECK (type IN ('entrada', 'saida', 'ajuste', 'transferencia', 'perda')),
    quantity INTEGER NOT NULL,
    previous_stock INTEGER NOT NULL,
    new_stock INTEGER NOT NULL,
    unit_cost DECIMAL(10,2),
    total_cost DECIMAL(10,2),
    notes TEXT,
    supplier VARCHAR(255),
    invoice_number VARCHAR(100),
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Tabela de relatórios
CREATE TABLE reports (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    type VARCHAR(100) NOT NULL CHECK (type IN ('estoque', 'movimentacao', 'vendas', 'custos', 'personalizado')),
    filters JSONB,
    data JSONB,
    generated_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Tabela de logs
CREATE TABLE logs (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES users(id),
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(100),
    entity_id UUID,
    description TEXT,
    ip_address INET,
    user_agent TEXT,
    metadata JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Índices para melhor performance
CREATE INDEX idx_products_category ON products(category);
CREATE INDEX idx_products_active ON products(is_active);
CREATE INDEX idx_movements_product_id ON movements(product_id);
CREATE INDEX idx_movements_type ON movements(type);
CREATE INDEX idx_movements_created_at ON movements(created_at);
CREATE INDEX idx_logs_user_id ON logs(user_id);
CREATE INDEX idx_logs_action ON logs(action);
CREATE INDEX idx_logs_created_at ON logs(created_at);

-- Triggers para updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = timezone('utc'::text, now());
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_products_updated_at BEFORE UPDATE ON products FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ===================================================================
-- ADMIN CREDENTIALS UPDATED
-- Login: rebecaluize@gmail.com
-- Password: Restpedacinhodoceu@2025
-- ===================================================================
INSERT INTO admin_users (email, username, password_hash, name, role) VALUES 
('rebecaluize@gmail.com', 'rebecaluize@gmail.com', '$2b$10$3P8rzdkDGH5E1t3VNxoB5e7jvBchSMygl7GxrLVD/n4..1cuDuaSW', 'Administrador', 'admin');

-- Inserir categorias de exemplo
INSERT INTO products (name, category, current_stock, min_stock, cost_price, sale_price, created_by) VALUES 
('Arroz Branco', 'almoco_janta', 50, 10, 8.50, 12.00, (SELECT id FROM users WHERE username = 'rebecaluize@gmail.com')),
('Feijão Preto', 'almoco_janta', 30, 5, 6.00, 10.00, (SELECT id FROM users WHERE username = 'rebecaluize@gmail.com')),
('Coca-Cola 350ml', 'bebida', 100, 20, 2.50, 5.00, (SELECT id FROM users WHERE username = 'rebecaluize@gmail.com')),
('Água Mineral 500ml', 'bebida', 80, 15, 1.00, 2.50, (SELECT id FROM users WHERE username = 'rebecaluize@gmail.com')),
('Batata Frita', 'petiscos', 25, 5, 4.00, 8.00, (SELECT id FROM users WHERE username = 'rebecaluize@gmail.com')),
('Guardanapo', 'itens_cozinha', 200, 50, 0.10, 0.25, (SELECT id FROM users WHERE username = 'rebecaluize@gmail.com')),
('Detergente', 'produtos_limpeza', 15, 3, 3.50, 6.00, (SELECT id FROM users WHERE username = 'rebecaluize@gmail.com')),
('Sacola Plástica', 'produtos_caixa_balcao', 500, 100, 0.05, 0.15, (SELECT id FROM users WHERE username = 'rebecaluize@gmail.com'));