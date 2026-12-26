-- SQL para funcionalidades de Gestão de Vendas
-- Sistema de Gestão de Estoque - Pedacinho do Céu

-- Extensões necessárias
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Tabela de vendas
CREATE TABLE sales (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    sale_number VARCHAR(50) UNIQUE NOT NULL,
    customer_name VARCHAR(255),
    customer_table VARCHAR(50), -- Mesa, Balcão, etc.
    customer_phone VARCHAR(20),
    customer_email VARCHAR(255),
    subtotal DECIMAL(10,2) NOT NULL DEFAULT 0,
    discount DECIMAL(10,2) DEFAULT 0,
    tax DECIMAL(10,2) DEFAULT 0,
    total_amount DECIMAL(10,2) NOT NULL,
    payment_method VARCHAR(50) CHECK (payment_method IN ('dinheiro', 'pix', 'cartao_debito', 'cartao_credito', 'vale_refeicao')),
    payment_status VARCHAR(30) DEFAULT 'pending' CHECK (payment_status IN ('pending', 'paid', 'cancelled', 'refunded')),
    sale_status VARCHAR(30) DEFAULT 'in_progress' CHECK (sale_status IN ('in_progress', 'completed', 'cancelled')),
    notes TEXT,
    created_by UUID REFERENCES users(id),
    completed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Tabela de itens da venda
CREATE TABLE sale_items (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    sale_id UUID NOT NULL REFERENCES sales(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES products(id),
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    unit_price DECIMAL(10,2) NOT NULL,
    total_price DECIMAL(10,2) NOT NULL,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Tabela de comissões de vendas
CREATE TABLE sales_commissions (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    sale_id UUID NOT NULL REFERENCES sales(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id),
    commission_percentage DECIMAL(5,2) NOT NULL DEFAULT 0,
    commission_amount DECIMAL(10,2) NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Tabela de metas de vendas
CREATE TABLE sales_targets (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES users(id),
    period_type VARCHAR(20) NOT NULL CHECK (period_type IN ('daily', 'weekly', 'monthly', 'yearly')),
    target_amount DECIMAL(10,2) NOT NULL,
    achieved_amount DECIMAL(10,2) DEFAULT 0,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    is_active BOOLEAN DEFAULT true,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Tabela de cupons de desconto
CREATE TABLE discount_coupons (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    code VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    discount_type VARCHAR(20) NOT NULL CHECK (discount_type IN ('percentage', 'fixed')),
    discount_value DECIMAL(10,2) NOT NULL,
    minimum_order_amount DECIMAL(10,2) DEFAULT 0,
    maximum_discount_amount DECIMAL(10,2),
    usage_limit INTEGER,
    usage_count INTEGER DEFAULT 0,
    valid_from DATE NOT NULL,
    valid_until DATE NOT NULL,
    is_active BOOLEAN DEFAULT true,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Índices para melhor performance
CREATE INDEX idx_sales_created_at ON sales(created_at);
CREATE INDEX idx_sales_status ON sales(sale_status);
CREATE INDEX idx_sales_payment_status ON sales(payment_status);
CREATE INDEX idx_sales_created_by ON sales(created_by);
CREATE INDEX idx_sales_sale_number ON sales(sale_number);

CREATE INDEX idx_sale_items_sale_id ON sale_items(sale_id);
CREATE INDEX idx_sale_items_product_id ON sale_items(product_id);

CREATE INDEX idx_sales_commissions_sale_id ON sales_commissions(sale_id);
CREATE INDEX idx_sales_commissions_user_id ON sales_commissions(user_id);

CREATE INDEX idx_sales_targets_user_id ON sales_targets(user_id);
CREATE INDEX idx_sales_targets_period ON sales_targets(start_date, end_date);

CREATE INDEX idx_discount_coupons_code ON discount_coupons(code);
CREATE INDEX idx_discount_coupons_active ON discount_coupons(is_active);

-- Triggers para updated_at
CREATE TRIGGER update_sales_updated_at 
    BEFORE UPDATE ON sales 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_sales_targets_updated_at 
    BEFORE UPDATE ON sales_targets 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_discount_coupons_updated_at 
    BEFORE UPDATE ON discount_coupons 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Função para gerar número de venda automaticamente
CREATE OR REPLACE FUNCTION generate_sale_number()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.sale_number IS NULL OR NEW.sale_number = '' THEN
        NEW.sale_number := 'VND' || to_char(NOW(), 'YYYYMMDD') || '-' || 
                          lpad(nextval('sale_number_seq')::text, 4, '0');
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Sequência para números de venda
CREATE SEQUENCE IF NOT EXISTS sale_number_seq START 1;

-- Trigger para gerar número de venda
CREATE TRIGGER generate_sale_number_trigger
    BEFORE INSERT ON sales
    FOR EACH ROW EXECUTE FUNCTION generate_sale_number();

-- Função para atualizar estoque após venda
CREATE OR REPLACE FUNCTION update_stock_after_sale()
RETURNS TRIGGER AS $$
BEGIN
    -- Atualizar estoque do produto
    UPDATE products 
    SET current_stock = current_stock - NEW.quantity,
        updated_at = timezone('utc'::text, now())
    WHERE id = NEW.product_id;
    
    -- Registrar movimento de estoque
    INSERT INTO movements (
        product_id, 
        type, 
        quantity, 
        previous_stock, 
        new_stock, 
        unit_cost,
        total_cost,
        notes,
        created_by
    ) 
    SELECT 
        NEW.product_id,
        'saida',
        NEW.quantity,
        p.current_stock + NEW.quantity,
        p.current_stock,
        NEW.unit_price,
        NEW.total_price,
        'Venda: ' || s.sale_number,
        s.created_by
    FROM products p, sales s
    WHERE p.id = NEW.product_id AND s.id = NEW.sale_id;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger para atualizar estoque após venda
CREATE TRIGGER update_stock_after_sale_trigger
    AFTER INSERT ON sale_items
    FOR EACH ROW EXECUTE FUNCTION update_stock_after_sale();

-- Inserir alguns cupons de desconto de exemplo
INSERT INTO discount_coupons (code, name, discount_type, discount_value, minimum_order_amount, valid_from, valid_until, created_by) VALUES 
('BEMVINDO10', 'Desconto Boas-vindas', 'percentage', 10.00, 25.00, CURRENT_DATE, CURRENT_DATE + INTERVAL '30 days', (SELECT id FROM users WHERE username = 'admin')),
('CLIENTE50', 'Desconto Cliente Fiel', 'fixed', 5.00, 30.00, CURRENT_DATE, CURRENT_DATE + INTERVAL '60 days', (SELECT id FROM users WHERE username = 'admin')),
('ALMOCO20', 'Promoção Almoço', 'percentage', 20.00, 40.00, CURRENT_DATE, CURRENT_DATE + INTERVAL '7 days', (SELECT id FROM users WHERE username = 'admin'));