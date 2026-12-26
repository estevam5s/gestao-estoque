-- Extensões necessárias
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE IF NOT EXISTS public.admin_users (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    email character varying(255) NOT NULL UNIQUE,
    username character varying(100) UNIQUE,
    password_hash character varying(255) NOT NULL,
    senha character varying(255),
    name character varying(255),
    nome character varying(255),
    role character varying(50) DEFAULT 'admin',
    cargo character varying(100),
    is_active boolean DEFAULT true,
    ativo boolean DEFAULT true,
    last_login timestamp with time zone,
    ultimo_acesso timestamp with time zone,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    CONSTRAINT admin_users_pkey PRIMARY KEY (id)
);

CREATE OR REPLACE FUNCTION public.sync_admin_users_fields()
RETURNS TRIGGER AS $$
BEGIN
    -- Sincronizar nome/name
    IF NEW.name IS NULL AND NEW.nome IS NOT NULL THEN
        NEW.name := NEW.nome;
    ELSIF NEW.nome IS NULL AND NEW.name IS NOT NULL THEN
        NEW.nome := NEW.name;
    END IF;

    -- Sincronizar password_hash/senha
    IF NEW.password_hash IS NULL AND NEW.senha IS NOT NULL THEN
        NEW.password_hash := NEW.senha;
    ELSIF NEW.senha IS NULL AND NEW.password_hash IS NOT NULL THEN
        NEW.senha := NEW.password_hash;
    END IF;

    NEW.updated_at := now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_sync_admin_users_fields
BEFORE INSERT OR UPDATE ON public.admin_users
FOR EACH ROW EXECUTE FUNCTION public.sync_admin_users_fields();

-- Tabela: categorias
CREATE TABLE IF NOT EXISTS public.categorias (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    nome character varying(100) NOT NULL UNIQUE,
    icone character varying(50) DEFAULT '📦',
    ativo boolean DEFAULT true,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    CONSTRAINT categorias_pkey PRIMARY KEY (id)
);

-- Tabela: produtos (usada pelo app)
CREATE TABLE IF NOT EXISTS public.produtos (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    nome character varying(255) NOT NULL,
    categoria_id uuid REFERENCES public.categorias(id),
    preco numeric(10,2) NOT NULL DEFAULT 0,
    custo numeric(10,2) DEFAULT 0,
    current_stock integer DEFAULT 0,
    estoque_atual integer DEFAULT 0,
    min_stock integer DEFAULT 0,
    estoque_minimo integer DEFAULT 0,
    max_stock integer,
    unidade character varying(50) DEFAULT 'unidade',
    descricao text,
    codigo_barras character varying(100),
    ativo boolean DEFAULT true,
    created_by uuid REFERENCES public.admin_users(id),
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    CONSTRAINT produtos_pkey PRIMARY KEY (id)
);

CREATE TABLE IF NOT EXISTS public.movements (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    product_id uuid NOT NULL REFERENCES public.produtos(id) ON DELETE CASCADE,
    type character varying(50) NOT NULL,
    quantity integer NOT NULL,
    previous_stock integer,
    new_stock integer,
    unit_cost numeric(10,2),
    total_cost numeric(12,2),
    notes text,
    supplier character varying(255),
    invoice_number character varying(100),
    created_by uuid REFERENCES public.admin_users(id),
    created_at timestamp with time zone DEFAULT now(),
    CONSTRAINT movements_pkey PRIMARY KEY (id)
);

CREATE TABLE IF NOT EXISTS public.reports (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    title character varying(255) NOT NULL,
    type character varying(100),
    filters jsonb,
    data jsonb,
    generated_by uuid REFERENCES public.admin_users(id),
    created_at timestamp with time zone DEFAULT now(),
    CONSTRAINT reports_pkey PRIMARY KEY (id)
);

-- Logs
CREATE TABLE IF NOT EXISTS public.logs (
    id uuid NOT NULL DEFAULT gen_random_uuid(),
    user_id uuid REFERENCES public.admin_users(id),
    action character varying(100) NOT NULL,
    entity_type character varying(100),
    entity_id uuid,
    description text,
    ip_address inet,
    user_agent text,
    metadata jsonb,
    created_at timestamp with time zone DEFAULT now(),
    CONSTRAINT logs_pkey PRIMARY KEY (id)
);

CREATE INDEX IF NOT EXISTS idx_produtos_categoria ON public.produtos(categoria_id);
CREATE INDEX IF NOT EXISTS idx_produtos_ativo ON public.produtos(ativo);
CREATE INDEX IF NOT EXISTS idx_movements_product_id ON public.movements(product_id);
CREATE INDEX IF NOT EXISTS idx_movements_created_at ON public.movements(created_at);
CREATE INDEX IF NOT EXISTS idx_logs_user_id ON public.logs(user_id);

-- Login: rebecaluize@gmail.com
-- Password: Restpedacinhodoceu@2025
-- A senha foi gerada com o mesmo algoritmo JS usado pelo app (hash simples em hex)
INSERT INTO public.admin_users (email, username, password_hash, senha, name, nome, role, cargo)
VALUES (
    'rebecaluize@gmail.com',
    'rebecaluize@gmail.com',
    '1654692c',
    '1654692c',
    'Administrador',
    'Administrador',
    'admin',
    'admin'
)
ON CONFLICT (email) DO NOTHING;