-- SQL para funcionalidades de Gestão de Fornecedores
-- Sistema de Gestão de Estoque - Pedacinho do Céu

-- Extensões necessárias
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Tabela de fornecedores
CREATE TABLE suppliers (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    business_name VARCHAR(255), -- Razão social
    document VARCHAR(20), -- CNPJ ou CPF
    contact_person VARCHAR(255),
    email VARCHAR(255),
    phone VARCHAR(20),
    mobile VARCHAR(20),
    website VARCHAR(255),
    
    -- Endereço
    address_street VARCHAR(255),
    address_number VARCHAR(20),
    address_complement VARCHAR(100),
    address_neighborhood VARCHAR(100),
    address_city VARCHAR(100),
    address_state VARCHAR(50),
    address_zipcode VARCHAR(10),
    address_country VARCHAR(50) DEFAULT 'Brasil',
    
    -- Dados bancários
    bank_name VARCHAR(100),
    bank_agency VARCHAR(10),
    bank_account VARCHAR(20),
    bank_account_type VARCHAR(20) CHECK (bank_account_type IN ('corrente', 'poupanca')),
    pix_key VARCHAR(255),
    
    -- Configurações
    category VARCHAR(100) NOT NULL,
    payment_terms INTEGER DEFAULT 30, -- Prazo de pagamento em dias
    delivery_time INTEGER DEFAULT 7, -- Tempo de entrega em dias
    minimum_order_amount DECIMAL(10,2) DEFAULT 0,
    credit_limit DECIMAL(10,2) DEFAULT 0,
    
    -- Status
    status VARCHAR(30) DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'blocked')),
    rating INTEGER CHECK (rating >= 1 AND rating <= 5), -- Avaliação de 1 a 5
    
    -- Metadados
    notes TEXT,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Tabela de produtos do fornecedor
CREATE TABLE supplier_products (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    supplier_id UUID NOT NULL REFERENCES suppliers(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    supplier_product_code VARCHAR(100), -- Código do produto no fornecedor
    supplier_product_name VARCHAR(255), -- Nome do produto no fornecedor
    unit_price DECIMAL(10,2),
    minimum_quantity INTEGER DEFAULT 1,
    lead_time INTEGER DEFAULT 7, -- Tempo de entrega específico do produto
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    
    UNIQUE(supplier_id, product_id)
);

-- Tabela de pedidos de compra
CREATE TABLE purchase_orders (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    order_number VARCHAR(50) UNIQUE NOT NULL,
    supplier_id UUID NOT NULL REFERENCES suppliers(id),
    status VARCHAR(30) DEFAULT 'draft' CHECK (status IN ('draft', 'sent', 'confirmed', 'partial', 'completed', 'cancelled')),
    
    -- Valores
    subtotal DECIMAL(10,2) NOT NULL DEFAULT 0,
    discount DECIMAL(10,2) DEFAULT 0,
    tax DECIMAL(10,2) DEFAULT 0,
    shipping DECIMAL(10,2) DEFAULT 0,
    total_amount DECIMAL(10,2) NOT NULL,
    
    -- Datas
    order_date DATE NOT NULL DEFAULT CURRENT_DATE,
    expected_delivery_date DATE,
    delivered_date DATE,
    
    -- Informações adicionais
    payment_terms VARCHAR(100),
    delivery_address TEXT,
    notes TEXT,
    
    -- Controle
    created_by UUID REFERENCES users(id),
    approved_by UUID REFERENCES users(id),
    approved_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Tabela de itens do pedido de compra
CREATE TABLE purchase_order_items (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    purchase_order_id UUID NOT NULL REFERENCES purchase_orders(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES products(id),
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    unit_price DECIMAL(10,2) NOT NULL,
    total_price DECIMAL(10,2) NOT NULL,
    quantity_received INTEGER DEFAULT 0,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Tabela de cotações
CREATE TABLE quotations (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    quotation_number VARCHAR(50) UNIQUE NOT NULL,
    supplier_id UUID NOT NULL REFERENCES suppliers(id),
    status VARCHAR(30) DEFAULT 'requested' CHECK (status IN ('requested', 'received', 'accepted', 'rejected', 'expired')),
    
    -- Valores
    total_amount DECIMAL(10,2),
    
    -- Datas
    request_date DATE NOT NULL DEFAULT CURRENT_DATE,
    response_date DATE,
    valid_until DATE,
    
    -- Informações
    notes TEXT,
    supplier_response TEXT,
    
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Tabela de itens da cotação
CREATE TABLE quotation_items (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    quotation_id UUID NOT NULL REFERENCES quotations(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES products(id),
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    unit_price DECIMAL(10,2),
    total_price DECIMAL(10,2),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Tabela de avaliações dos fornecedores
CREATE TABLE supplier_evaluations (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    supplier_id UUID NOT NULL REFERENCES suppliers(id) ON DELETE CASCADE,
    purchase_order_id UUID REFERENCES purchase_orders(id),
    
    -- Critérios de avaliação (1-5)
    quality_rating INTEGER CHECK (quality_rating >= 1 AND quality_rating <= 5),
    delivery_rating INTEGER CHECK (delivery_rating >= 1 AND delivery_rating <= 5),
    service_rating INTEGER CHECK (service_rating >= 1 AND service_rating <= 5),
    price_rating INTEGER CHECK (price_rating >= 1 AND price_rating <= 5),
    overall_rating INTEGER CHECK (overall_rating >= 1 AND overall_rating <= 5),
    
    -- Comentários
    comments TEXT,
    
    evaluated_by UUID REFERENCES users(id),
    evaluation_date DATE DEFAULT CURRENT_DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Índices para melhor performance
CREATE INDEX idx_suppliers_name ON suppliers(name);
CREATE INDEX idx_suppliers_category ON suppliers(category);
CREATE INDEX idx_suppliers_status ON suppliers(status);
CREATE INDEX idx_suppliers_created_at ON suppliers(created_at);

CREATE INDEX idx_supplier_products_supplier_id ON supplier_products(supplier_id);
CREATE INDEX idx_supplier_products_product_id ON supplier_products(product_id);

CREATE INDEX idx_purchase_orders_supplier_id ON purchase_orders(supplier_id);
CREATE INDEX idx_purchase_orders_status ON purchase_orders(status);
CREATE INDEX idx_purchase_orders_order_date ON purchase_orders(order_date);
CREATE INDEX idx_purchase_orders_order_number ON purchase_orders(order_number);

CREATE INDEX idx_purchase_order_items_order_id ON purchase_order_items(purchase_order_id);
CREATE INDEX idx_purchase_order_items_product_id ON purchase_order_items(product_id);

CREATE INDEX idx_quotations_supplier_id ON quotations(supplier_id);
CREATE INDEX idx_quotations_status ON quotations(status);

CREATE INDEX idx_supplier_evaluations_supplier_id ON supplier_evaluations(supplier_id);

-- Triggers para updated_at
CREATE TRIGGER update_suppliers_updated_at 
    BEFORE UPDATE ON suppliers 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_supplier_products_updated_at 
    BEFORE UPDATE ON supplier_products 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_purchase_orders_updated_at 
    BEFORE UPDATE ON purchase_orders 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_quotations_updated_at 
    BEFORE UPDATE ON quotations 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Função para gerar número de pedido automaticamente
CREATE OR REPLACE FUNCTION generate_purchase_order_number()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.order_number IS NULL OR NEW.order_number = '' THEN
        NEW.order_number := 'PO' || to_char(NOW(), 'YYYYMMDD') || '-' || 
                           lpad(nextval('purchase_order_number_seq')::text, 4, '0');
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Função para gerar número de cotação automaticamente
CREATE OR REPLACE FUNCTION generate_quotation_number()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.quotation_number IS NULL OR NEW.quotation_number = '' THEN
        NEW.quotation_number := 'COT' || to_char(NOW(), 'YYYYMMDD') || '-' || 
                               lpad(nextval('quotation_number_seq')::text, 4, '0');
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Sequências
CREATE SEQUENCE IF NOT EXISTS purchase_order_number_seq START 1;
CREATE SEQUENCE IF NOT EXISTS quotation_number_seq START 1;

-- Triggers para gerar números
CREATE TRIGGER generate_purchase_order_number_trigger
    BEFORE INSERT ON purchase_orders
    FOR EACH ROW EXECUTE FUNCTION generate_purchase_order_number();

CREATE TRIGGER generate_quotation_number_trigger
    BEFORE INSERT ON quotations
    FOR EACH ROW EXECUTE FUNCTION generate_quotation_number();

-- Inserir fornecedores de exemplo
INSERT INTO suppliers (name, contact_person, email, phone, category, status, created_by) VALUES 
('Distribuidora Alimentos Ltda', 'João Silva', 'contato@distribuidora.com.br', '(11) 98765-4321', 'Alimentos Secos', 'active', (SELECT id FROM users WHERE username = 'admin')),
('Bebidas & Cia', 'Maria Santos', 'vendas@bebidasecia.com.br', '(11) 91234-5678', 'Bebidas', 'active', (SELECT id FROM users WHERE username = 'admin')),
('Limpeza Total Produtos', 'Carlos Oliveira', 'carlos@limpezatotal.com.br', '(11) 95555-5555', 'Produtos de Limpeza', 'active', (SELECT id FROM users WHERE username = 'admin')),
('Hortifruti do Mercado', 'Ana Costa', 'ana@hortifrutimercado.com.br', '(11) 94444-4444', 'Frutas e Verduras', 'active', (SELECT id FROM users WHERE username = 'admin')),
('Embalagens Express', 'Roberto Lima', 'contato@embalagemexpress.com.br', '(11) 93333-3333', 'Descartáveis e Embalagens', 'active', (SELECT id FROM users WHERE username = 'admin'));