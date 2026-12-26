-- suppliers.sql: cria tabela suppliers e insere dados de exemplo

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Criar tabela suppliers se não existir
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_tables WHERE schemaname = 'public' AND tablename = 'suppliers') THEN
        CREATE TABLE public.suppliers (
            id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
            name VARCHAR(255) NOT NULL,
            contact VARCHAR(255),
            phone VARCHAR(50),
            email VARCHAR(255),
            address TEXT,
            category VARCHAR(100),
            status VARCHAR(50) DEFAULT 'active' CHECK (status IN ('active','inactive')),
            last_order TIMESTAMP WITH TIME ZONE,
            products_count INTEGER DEFAULT 0,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
            updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
        );
    END IF;
END$$;

-- Trigger para atualizar updated_at automaticamente
CREATE OR REPLACE FUNCTION public.update_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = timezone('utc'::text, now());
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'suppliers_update_timestamp') THEN
        CREATE TRIGGER suppliers_update_timestamp
        BEFORE UPDATE ON public.suppliers
        FOR EACH ROW EXECUTE PROCEDURE public.update_timestamp();
    END IF;
END$$;

-- Inserir exemplos idempotentemente
INSERT INTO public.suppliers (name, contact, phone, email, address, category, status, last_order, products_count)
SELECT * FROM (
    VALUES
    ('Distribuidora Alimentos Ltda', 'João Silva', '(11) 98765-4321', 'contato@distribuidora.com.br', 'Rua das Flores, 123 - São Paulo, SP', 'Alimentos Secos', 'active', timezone('utc'::text, '2024-09-01'), 15),
    ('Bebidas & Cia', 'Maria Santos', '(11) 91234-5678', 'vendas@bebidasecia.com.br', 'Av. Principal, 456 - São Paulo, SP', 'Bebidas', 'active', timezone('utc'::text, '2024-08-28'), 8),
    ('Limpeza Total Produtos', 'Carlos Oliveira', '(11) 95555-5555', 'carlos@limpezatotal.com.br', 'Rua da Limpeza, 789 - São Paulo, SP', 'Produtos de Limpeza', 'inactive', timezone('utc'::text, '2024-07-15'), 6)
) AS v(name, contact, phone, email, address, category, status, last_order, products_count)
WHERE NOT EXISTS (
    SELECT 1 FROM public.suppliers s WHERE s.email = v.email
);

-- Garantir índices úteis
CREATE INDEX IF NOT EXISTS idx_suppliers_email ON public.suppliers(email);
CREATE INDEX IF NOT EXISTS idx_suppliers_status ON public.suppliers(status);
CREATE INDEX IF NOT EXISTS idx_suppliers_category ON public.suppliers(category);
