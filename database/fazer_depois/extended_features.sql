-- SQL para funcionalidades estendidas
-- Sistema de Gestão de Estoque - Pedacinho do Céu
-- Inclui: Backup/Export, Analytics, Notificações Avançadas, Auditoria

-- Extensões necessárias
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Tabela de backups automáticos
CREATE TABLE system_backups (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    backup_name VARCHAR(255) NOT NULL,
    backup_type VARCHAR(50) NOT NULL CHECK (backup_type IN ('full', 'incremental', 'manual', 'scheduled')),
    file_path TEXT,
    file_size BIGINT, -- Tamanho em bytes
    compression_type VARCHAR(20) DEFAULT 'gzip',
    backup_status VARCHAR(30) DEFAULT 'in_progress' CHECK (backup_status IN ('in_progress', 'completed', 'failed', 'corrupted')),
    
    -- Metadados
    tables_included TEXT[], -- Array de tabelas incluídas
    records_count INTEGER,
    start_time TIMESTAMP WITH TIME ZONE,
    end_time TIMESTAMP WITH TIME ZONE,
    duration_seconds INTEGER,
    
    -- Verificação de integridade
    checksum VARCHAR(64),
    is_verified BOOLEAN DEFAULT false,
    verification_date TIMESTAMP WITH TIME ZONE,
    
    -- Controle
    created_by UUID REFERENCES users(id),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Tabela de configurações de backup
CREATE TABLE backup_configurations (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    backup_type VARCHAR(50) NOT NULL,
    schedule_expression VARCHAR(100), -- Cron expression
    retention_days INTEGER DEFAULT 30,
    max_backup_count INTEGER DEFAULT 10,
    include_tables TEXT[],
    exclude_tables TEXT[],
    compression_enabled BOOLEAN DEFAULT true,
    encryption_enabled BOOLEAN DEFAULT false,
    is_active BOOLEAN DEFAULT true,
    
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Tabela de exportações de dados
CREATE TABLE data_exports (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    export_name VARCHAR(255) NOT NULL,
    export_type VARCHAR(50) NOT NULL CHECK (export_type IN ('csv', 'json', 'xlsx', 'pdf')),
    data_source VARCHAR(100) NOT NULL, -- products, sales, movements, etc.
    filters JSONB,
    file_path TEXT,
    file_size BIGINT,
    
    -- Status
    status VARCHAR(30) DEFAULT 'processing' CHECK (status IN ('processing', 'completed', 'failed', 'expired')),
    progress_percentage INTEGER DEFAULT 0,
    records_count INTEGER,
    
    -- Tempo de vida
    expires_at TIMESTAMP WITH TIME ZONE DEFAULT (timezone('utc'::text, now()) + INTERVAL '7 days'),
    
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Tabela de analytics e métricas
CREATE TABLE system_analytics (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    metric_name VARCHAR(100) NOT NULL,
    metric_category VARCHAR(50) NOT NULL, -- sales, inventory, users, system
    metric_value DECIMAL(15,4),
    metric_unit VARCHAR(20),
    
    -- Dimensões para análise
    dimensions JSONB, -- Ex: {"period": "daily", "category": "bebida"}
    
    -- Período de referência
    period_type VARCHAR(20) CHECK (period_type IN ('hourly', 'daily', 'weekly', 'monthly', 'yearly')),
    period_start TIMESTAMP WITH TIME ZONE NOT NULL,
    period_end TIMESTAMP WITH TIME ZONE NOT NULL,
    
    -- Metadados
    calculation_method VARCHAR(100),
    data_sources TEXT[],
    is_estimated BOOLEAN DEFAULT false,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Tabela de notificações do sistema
CREATE TABLE system_notifications (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    notification_type VARCHAR(50) NOT NULL CHECK (notification_type IN ('info', 'warning', 'error', 'success', 'alert')),
    category VARCHAR(50), -- stock, sales, system, user, etc.
    
    -- Prioridade
    priority VARCHAR(20) DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'critical')),
    
    -- Destinatários
    target_user_id UUID REFERENCES users(id),
    target_role VARCHAR(50), -- Para notificar todos os usuários de uma role
    target_all_users BOOLEAN DEFAULT false,
    
    -- Status
    is_read BOOLEAN DEFAULT false,
    is_archived BOOLEAN DEFAULT false,
    read_at TIMESTAMP WITH TIME ZONE,
    
    -- Ações relacionadas
    action_required BOOLEAN DEFAULT false,
    action_url VARCHAR(255),
    action_data JSONB,
    
    -- Agendamento
    scheduled_for TIMESTAMP WITH TIME ZONE,
    sent_at TIMESTAMP WITH TIME ZONE,
    
    -- Controle
    created_by UUID REFERENCES users(id), -- Pode ser NULL para notificações do sistema
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Tabela de templates de notificação
CREATE TABLE notification_templates (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    template_key VARCHAR(100) UNIQUE NOT NULL,
    title_template TEXT NOT NULL,
    message_template TEXT NOT NULL,
    notification_type VARCHAR(50) NOT NULL,
    priority VARCHAR(20) DEFAULT 'medium',
    
    -- Variáveis do template
    variables JSONB, -- Ex: [{"name": "product_name", "type": "string", "required": true}]
    
    is_active BOOLEAN DEFAULT true,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Tabela de auditoria avançada
CREATE TABLE audit_trail (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    
    -- Identificação da ação
    action VARCHAR(50) NOT NULL, -- CREATE, UPDATE, DELETE, VIEW, EXPORT, etc.
    entity_type VARCHAR(100) NOT NULL, -- users, products, sales, etc.
    entity_id UUID,
    
    -- Dados da alteração
    old_values JSONB,
    new_values JSONB,
    changed_fields TEXT[],
    
    -- Contexto
    user_id UUID REFERENCES users(id),
    session_id VARCHAR(255),
    ip_address INET,
    user_agent TEXT,
    
    -- Localização (se disponível)
    client_location JSONB,
    
    -- Resultado
    success BOOLEAN DEFAULT true,
    error_message TEXT,
    
    -- Metadados
    request_id VARCHAR(255),
    api_endpoint VARCHAR(255),
    http_method VARCHAR(10),
    response_time_ms INTEGER,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Tabela de sessões de usuário
CREATE TABLE user_sessions (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    session_token VARCHAR(255) UNIQUE NOT NULL,
    
    -- Informações da sessão
    ip_address INET,
    user_agent TEXT,
    device_type VARCHAR(50),
    browser VARCHAR(100),
    operating_system VARCHAR(100),
    
    -- Localização (se disponível)
    location_data JSONB,
    
    -- Status
    is_active BOOLEAN DEFAULT true,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    last_activity TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Tabela de configurações do sistema
CREATE TABLE system_settings (
    id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
    setting_key VARCHAR(100) UNIQUE NOT NULL,
    setting_value TEXT,
    setting_type VARCHAR(20) NOT NULL CHECK (setting_type IN ('string', 'number', 'boolean', 'json')),
    category VARCHAR(50) NOT NULL, -- general, backup, notifications, security, etc.
    
    -- Validação
    validation_rules JSONB, -- Ex: {"min": 0, "max": 100} para números
    
    -- Metadados
    description TEXT,
    is_sensitive BOOLEAN DEFAULT false, -- Para senhas, tokens, etc.
    requires_restart BOOLEAN DEFAULT false,
    
    -- Controle
    modified_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Índices para melhor performance
CREATE INDEX idx_system_backups_type ON system_backups(backup_type);
CREATE INDEX idx_system_backups_status ON system_backups(backup_status);
CREATE INDEX idx_system_backups_created_at ON system_backups(created_at);

CREATE INDEX idx_data_exports_type ON data_exports(export_type);
CREATE INDEX idx_data_exports_status ON data_exports(status);
CREATE INDEX idx_data_exports_created_by ON data_exports(created_by);
CREATE INDEX idx_data_exports_expires_at ON data_exports(expires_at);

CREATE INDEX idx_system_analytics_metric ON system_analytics(metric_name, metric_category);
CREATE INDEX idx_system_analytics_period ON system_analytics(period_start, period_end);
CREATE INDEX idx_system_analytics_dimensions ON system_analytics USING GIN(dimensions);

CREATE INDEX idx_system_notifications_user_id ON system_notifications(target_user_id);
CREATE INDEX idx_system_notifications_type ON system_notifications(notification_type);
CREATE INDEX idx_system_notifications_priority ON system_notifications(priority);
CREATE INDEX idx_system_notifications_read ON system_notifications(is_read);
CREATE INDEX idx_system_notifications_created_at ON system_notifications(created_at);

CREATE INDEX idx_audit_trail_entity ON audit_trail(entity_type, entity_id);
CREATE INDEX idx_audit_trail_user_id ON audit_trail(user_id);
CREATE INDEX idx_audit_trail_action ON audit_trail(action);
CREATE INDEX idx_audit_trail_created_at ON audit_trail(created_at);

CREATE INDEX idx_user_sessions_user_id ON user_sessions(user_id);
CREATE INDEX idx_user_sessions_token ON user_sessions(session_token);
CREATE INDEX idx_user_sessions_active ON user_sessions(is_active);
CREATE INDEX idx_user_sessions_expires_at ON user_sessions(expires_at);

CREATE INDEX idx_system_settings_key ON system_settings(setting_key);
CREATE INDEX idx_system_settings_category ON system_settings(category);

-- Triggers para updated_at
CREATE TRIGGER update_backup_configurations_updated_at 
    BEFORE UPDATE ON backup_configurations 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_notification_templates_updated_at 
    BEFORE UPDATE ON notification_templates 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_system_settings_updated_at 
    BEFORE UPDATE ON system_settings 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Função para limpar dados expirados
CREATE OR REPLACE FUNCTION cleanup_expired_data()
RETURNS INTEGER AS $$
DECLARE
    deleted_count INTEGER := 0;
    temp_count INTEGER;
BEGIN
    -- Limpar exportações expiradas
    DELETE FROM data_exports WHERE expires_at < timezone('utc'::text, now());
    GET DIAGNOSTICS temp_count = ROW_COUNT;
    deleted_count := deleted_count + temp_count;
    
    -- Limpar sessões expiradas
    DELETE FROM user_sessions WHERE expires_at < timezone('utc'::text, now());
    GET DIAGNOSTICS temp_count = ROW_COUNT;
    deleted_count := deleted_count + temp_count;
    
    -- Limpar logs de auditoria antigos (mais de 1 ano)
    DELETE FROM audit_trail WHERE created_at < (timezone('utc'::text, now()) - INTERVAL '1 year');
    GET DIAGNOSTICS temp_count = ROW_COUNT;
    deleted_count := deleted_count + temp_count;
    
    -- Limpar notificações antigas lidas (mais de 30 dias)
    DELETE FROM system_notifications 
    WHERE is_read = true 
      AND created_at < (timezone('utc'::text, now()) - INTERVAL '30 days');
    GET DIAGNOSTICS temp_count = ROW_COUNT;
    deleted_count := deleted_count + temp_count;
    
    RETURN deleted_count;
END;
$$ LANGUAGE plpgsql;

-- Inserir configurações padrão do sistema
INSERT INTO system_settings (setting_key, setting_value, setting_type, category, description) VALUES 
('backup_retention_days', '30', 'number', 'backup', 'Número de dias para manter backups'),
('max_export_file_size', '100', 'number', 'export', 'Tamanho máximo do arquivo de exportação em MB'),
('notification_cleanup_days', '30', 'number', 'notifications', 'Dias para manter notificações lidas'),
('audit_retention_months', '12', 'number', 'audit', 'Meses para manter logs de auditoria'),
('session_timeout_hours', '24', 'number', 'security', 'Timeout de sessão em horas'),
('enable_analytics', 'true', 'boolean', 'general', 'Habilitar coleta de analytics'),
('enable_audit_trail', 'true', 'boolean', 'audit', 'Habilitar trilha de auditoria'),
('auto_backup_enabled', 'true', 'boolean', 'backup', 'Habilitar backup automático');

-- Inserir templates de notificação
INSERT INTO notification_templates (name, template_key, title_template, message_template, notification_type, variables) VALUES 
('Estoque Baixo', 'low_stock_alert', 'Estoque baixo: {{product_name}}', 'O produto {{product_name}} está com estoque baixo ({{current_stock}} unidades). Recomendamos reposição.', 'warning', '[{"name": "product_name", "type": "string"}, {"name": "current_stock", "type": "number"}]'),
('Produto Esgotado', 'out_of_stock_alert', 'Produto esgotado: {{product_name}}', 'O produto {{product_name}} está esgotado. Reposição necessária urgentemente.', 'error', '[{"name": "product_name", "type": "string"}]'),
('Backup Concluído', 'backup_completed', 'Backup realizado com sucesso', 'O backup {{backup_name}} foi concluído com sucesso. Tamanho: {{file_size}}.', 'success', '[{"name": "backup_name", "type": "string"}, {"name": "file_size", "type": "string"}]'),
('Novo Usuário', 'new_user_registered', 'Novo usuário cadastrado', 'Um novo usuário foi cadastrado: {{user_name}} ({{user_email}}).', 'info', '[{"name": "user_name", "type": "string"}, {"name": "user_email", "type": "string"}]');