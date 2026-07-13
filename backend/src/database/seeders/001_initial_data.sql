-- ============================================
-- LAUNCHDESK DATABASE SCHEMA
-- Version: 1.0
-- Created: 2026-07-12
-- ============================================

-- Enable extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";
CREATE EXTENSION IF NOT EXISTS "btree_gin";

-- ============================================
-- CORE TABLES
-- ============================================

-- 1. USERS TABLE
DROP TABLE IF EXISTS users CASCADE;
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    avatar_url VARCHAR(500),
    bio TEXT,
    country VARCHAR(100),
    timezone VARCHAR(50) DEFAULT 'UTC',
    language VARCHAR(10) DEFAULT 'en',
    role VARCHAR(50) DEFAULT 'user',
    status VARCHAR(50) DEFAULT 'active',
    email_verified BOOLEAN DEFAULT FALSE,
    email_verified_at TIMESTAMP,
    last_login_at TIMESTAMP,
    login_count INTEGER DEFAULT 0,
    password_reset_token VARCHAR(255),
    password_reset_expires TIMESTAMP,
    preferences JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_status ON users(status);
CREATE INDEX idx_users_created_at ON users(created_at DESC);
CREATE INDEX idx_users_country ON users(country);
CREATE INDEX idx_users_password_reset_token ON users(password_reset_token);

-- 2. SESSIONS TABLE
DROP TABLE IF EXISTS sessions CASCADE;
CREATE TABLE sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_hash VARCHAR(255) NOT NULL UNIQUE,
    ip_address VARCHAR(45),
    user_agent TEXT,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    revoked_at TIMESTAMP
);

CREATE INDEX idx_sessions_user_id ON sessions(user_id);
CREATE INDEX idx_sessions_token_hash ON sessions(token_hash);
CREATE INDEX idx_sessions_expires_at ON sessions(expires_at);

-- ============================================
-- CONTENT TABLES
-- ============================================

-- 3. CATEGORIES TABLE
DROP TABLE IF EXISTS categories CASCADE;
CREATE TABLE categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL,
    slug VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    icon VARCHAR(100),
    parent_id UUID REFERENCES categories(id),
    sort_order INTEGER DEFAULT 0,
    status VARCHAR(50) DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_categories_slug ON categories(slug);
CREATE INDEX idx_categories_parent_id ON categories(parent_id);

-- 4. ARTICLES TABLE
DROP TABLE IF EXISTS articles CASCADE;
CREATE TABLE articles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(500) NOT NULL,
    slug VARCHAR(500) NOT NULL UNIQUE,
    excerpt TEXT,
    content TEXT,
    content_json JSONB,
    featured_image VARCHAR(500),
    category_id UUID REFERENCES categories(id),
    author_id UUID REFERENCES users(id),
    status VARCHAR(50) DEFAULT 'draft',
    seo_title VARCHAR(200),
    meta_description VARCHAR(500),
    keywords TEXT[],
    reading_time INTEGER,
    views INTEGER DEFAULT 0,
    likes INTEGER DEFAULT 0,
    shares INTEGER DEFAULT 0,
    is_featured BOOLEAN DEFAULT FALSE,
    is_evergreen BOOLEAN DEFAULT TRUE,
    published_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP,
    version INTEGER DEFAULT 1
);

CREATE INDEX idx_articles_slug ON articles(slug);
CREATE INDEX idx_articles_status ON articles(status);
CREATE INDEX idx_articles_category_id ON articles(category_id);
CREATE INDEX idx_articles_published_at ON articles(published_at DESC);
CREATE INDEX idx_articles_author_id ON articles(author_id);
CREATE INDEX idx_articles_views ON articles(views DESC);
CREATE INDEX idx_articles_gin_keywords ON articles USING GIN(keywords);

-- 5. TAGS TABLE
DROP TABLE IF EXISTS tags CASCADE;
CREATE TABLE tags (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL,
    slug VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_tags_slug ON tags(slug);

-- 6. ARTICLE_TAGS (Many-to-Many)
DROP TABLE IF EXISTS article_tags CASCADE;
CREATE TABLE article_tags (
    article_id UUID NOT NULL REFERENCES articles(id) ON DELETE CASCADE,
    tag_id UUID NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
    PRIMARY KEY (article_id, tag_id)
);

-- 7. COMMENTS TABLE
DROP TABLE IF EXISTS comments CASCADE;
CREATE TABLE comments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    content TEXT NOT NULL,
    article_id UUID NOT NULL REFERENCES articles(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    parent_id UUID REFERENCES comments(id),
    status VARCHAR(50) DEFAULT 'pending',
    likes INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP
);

CREATE INDEX idx_comments_article_id ON comments(article_id);
CREATE INDEX idx_comments_user_id ON comments(user_id);
CREATE INDEX idx_comments_parent_id ON comments(parent_id);
CREATE INDEX idx_comments_status ON comments(status);

-- ============================================
-- OPPORTUNITIES TABLES
-- ============================================

-- 8. ORGANIZATIONS TABLE
DROP TABLE IF EXISTS organizations CASCADE;
CREATE TABLE organizations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) NOT NULL UNIQUE,
    website VARCHAR(500),
    logo_url VARCHAR(500),
    description TEXT,
    country VARCHAR(100),
    email VARCHAR(255),
    phone VARCHAR(50),
    social_links JSONB,
    is_verified BOOLEAN DEFAULT FALSE,
    verification_status VARCHAR(50) DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_organizations_slug ON organizations(slug);
CREATE INDEX idx_organizations_name ON organizations(name);
CREATE INDEX idx_organizations_country ON organizations(country);

-- 9. OPPORTUNITIES TABLE
DROP TABLE IF EXISTS opportunities CASCADE;
CREATE TABLE opportunities (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- Basic Information
    title VARCHAR(500) NOT NULL,
    slug VARCHAR(500) NOT NULL UNIQUE,
    opportunity_type VARCHAR(100) NOT NULL,
    organization_id UUID NOT NULL REFERENCES organizations(id),
    
    -- Location
    country VARCHAR(100),
    region VARCHAR(100),
    is_remote BOOLEAN DEFAULT FALSE,
    is_hybrid BOOLEAN DEFAULT FALSE,
    
    -- Financial
    funding_amount DECIMAL(15,2),
    currency VARCHAR(10) DEFAULT 'USD',
    funding_type VARCHAR(50),
    
    -- Dates
    deadline DATE,
    start_date DATE,
    end_date DATE,
    duration VARCHAR(100),
    
    -- Content
    summary TEXT NOT NULL,
    description TEXT,
    benefits TEXT,
    eligibility TEXT,
    requirements TEXT,
    selection_criteria TEXT,
    application_process TEXT,
    
    -- Application
    official_url VARCHAR(500) NOT NULL,
    application_url VARCHAR(500),
    application_fee DECIMAL(10,2),
    
    -- Metadata
    status VARCHAR(50) DEFAULT 'draft',
    verification_status VARCHAR(50) DEFAULT 'pending',
    is_featured BOOLEAN DEFAULT FALSE,
    is_verified BOOLEAN DEFAULT FALSE,
    is_archived BOOLEAN DEFAULT FALSE,
    
    -- SEO
    seo_title VARCHAR(200),
    meta_description VARCHAR(500),
    keywords TEXT[],
    
    -- Analytics
    views INTEGER DEFAULT 0,
    clicks INTEGER DEFAULT 0,
    saves INTEGER DEFAULT 0,
    applications INTEGER DEFAULT 0,
    
    -- AI Fields
    ai_summary TEXT,
    ai_confidence_score DECIMAL(5,2),
    ai_processed_at TIMESTAMP,
    ai_model_version VARCHAR(50),
    
    -- Editorial
    editor_id UUID REFERENCES users(id),
    review_notes TEXT,
    
    -- Timestamps
    published_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    archived_at TIMESTAMP,
    deleted_at TIMESTAMP,
    
    -- Versioning
    version INTEGER DEFAULT 1,
    original_id UUID REFERENCES opportunities(id)
);

-- Indexes for opportunities
CREATE INDEX idx_opportunities_slug ON opportunities(slug);
CREATE INDEX idx_opportunities_type ON opportunities(opportunity_type);
CREATE INDEX idx_opportunities_organization_id ON opportunities(organization_id);
CREATE INDEX idx_opportunities_country ON opportunities(country);
CREATE INDEX idx_opportunities_deadline ON opportunities(deadline);
CREATE INDEX idx_opportunities_status ON opportunities(status);
CREATE INDEX idx_opportunities_verification_status ON opportunities(verification_status);
CREATE INDEX idx_opportunities_published_at ON opportunities(published_at DESC);
CREATE INDEX idx_opportunities_views ON opportunities(views DESC);
CREATE INDEX idx_opportunities_is_featured ON opportunities(is_featured) WHERE is_featured = TRUE;
CREATE INDEX idx_opportunities_is_verified ON opportunities(is_verified) WHERE is_verified = TRUE;
CREATE INDEX idx_opportunities_gin_keywords ON opportunities USING GIN(keywords);
CREATE INDEX idx_opportunities_trgm_title ON opportunities USING GIN (title gin_trgm_ops);
CREATE INDEX idx_opportunities_trgm_summary ON opportunities USING GIN (summary gin_trgm_ops);

-- 10. OPPORTUNITY_CATEGORIES (Many-to-Many)
DROP TABLE IF EXISTS opportunity_categories CASCADE;
CREATE TABLE opportunity_categories (
    opportunity_id UUID NOT NULL REFERENCES opportunities(id) ON DELETE CASCADE,
    category_id UUID NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
    PRIMARY KEY (opportunity_id, category_id)
);

-- 11. SAVED_OPPORTUNITIES
DROP TABLE IF EXISTS saved_opportunities CASCADE;
CREATE TABLE saved_opportunities (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    opportunity_id UUID NOT NULL REFERENCES opportunities(id) ON DELETE CASCADE,
    notes TEXT,
    status VARCHAR(50) DEFAULT 'saved',
    applied_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, opportunity_id)
);

CREATE INDEX idx_saved_opportunities_user_id ON saved_opportunities(user_id);
CREATE INDEX idx_saved_opportunities_opportunity_id ON saved_opportunities(opportunity_id);

-- ============================================
-- TOOLS TABLES
-- ============================================

-- 12. TOOL_CATEGORIES
DROP TABLE IF EXISTS tool_categories CASCADE;
CREATE TABLE tool_categories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL,
    slug VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    icon VARCHAR(100),
    sort_order INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_tool_categories_slug ON tool_categories(slug);

-- 13. TOOLS TABLE (Universal Tool Engine)
DROP TABLE IF EXISTS tools CASCADE;
CREATE TABLE tools (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    
    -- Identification
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) NOT NULL UNIQUE,
    category_id UUID NOT NULL REFERENCES tool_categories(id),
    
    -- Description
    description TEXT NOT NULL,
    tool_type VARCHAR(50) NOT NULL,
    
    -- Configuration (JSON Schema)
    input_schema JSONB NOT NULL,
    output_schema JSONB,
    validation_schema JSONB,
    
    -- UI Configuration
    icon VARCHAR(100),
    color VARCHAR(50),
    estimated_time VARCHAR(50),
    difficulty_level VARCHAR(50),
    
    -- Metadata
    is_premium BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    version VARCHAR(20) DEFAULT '1.0.0',
    usage_count INTEGER DEFAULT 0,
    rating DECIMAL(3,2),
    rating_count INTEGER DEFAULT 0,
    
    -- SEO
    seo_title VARCHAR(200),
    meta_description VARCHAR(500),
    keywords TEXT[],
    
    -- Content
    guide_content TEXT,
    faqs JSONB,
    examples JSONB,
    
    -- Relationships
    related_tools UUID[],
    related_articles UUID[],
    related_opportunities UUID[],
    
    -- Timestamps
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP
);

CREATE INDEX idx_tools_slug ON tools(slug);
CREATE INDEX idx_tools_category_id ON tools(category_id);
CREATE INDEX idx_tools_is_active ON tools(is_active) WHERE is_active = TRUE;
CREATE INDEX idx_tools_is_premium ON tools(is_premium) WHERE is_premium = TRUE;
CREATE INDEX idx_tools_usage_count ON tools(usage_count DESC);

-- 14. TOOL_EXECUTIONS (Analytics)
DROP TABLE IF EXISTS tool_executions CASCADE;
CREATE TABLE tool_executions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    tool_id UUID NOT NULL REFERENCES tools(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    session_id VARCHAR(255),
    inputs JSONB,
    outputs JSONB,
    execution_time INTEGER,
    status VARCHAR(50) DEFAULT 'success',
    error_message TEXT,
    ip_address VARCHAR(45),
    user_agent TEXT,
    country VARCHAR(100),
    device_type VARCHAR(50),
    browser VARCHAR(50),
    was_exported BOOLEAN DEFAULT FALSE,
    export_format VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_tool_executions_tool_id ON tool_executions(tool_id);
CREATE INDEX idx_tool_executions_user_id ON tool_executions(user_id);
CREATE INDEX idx_tool_executions_created_at ON tool_executions(created_at DESC);
CREATE INDEX idx_tool_executions_status ON tool_executions(status);

-- ============================================
-- SEO & SEARCH TABLES
-- ============================================

-- 15. SEO_METADATA
DROP TABLE IF EXISTS seo_metadata CASCADE;
CREATE TABLE seo_metadata (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    entity_type VARCHAR(50) NOT NULL,
    entity_id UUID NOT NULL,
    title VARCHAR(200),
    description VARCHAR(500),
    keywords TEXT[],
    canonical_url VARCHAR(500),
    og_title VARCHAR(200),
    og_description VARCHAR(500),
    og_image VARCHAR(500),
    og_type VARCHAR(50),
    twitter_card VARCHAR(50),
    twitter_title VARCHAR(200),
    twitter_description VARCHAR(500),
    twitter_image VARCHAR(500),
    schema_json JSONB,
    robots VARCHAR(100),
    priority DECIMAL(3,1),
    changefreq VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(entity_type, entity_id)
);

CREATE INDEX idx_seo_entity ON seo_metadata(entity_type, entity_id);
CREATE INDEX idx_seo_updated_at ON seo_metadata(updated_at DESC);

-- 16. SEARCH_LOGS
DROP TABLE IF EXISTS search_logs CASCADE;
CREATE TABLE search_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    query VARCHAR(500) NOT NULL,
    results_count INTEGER,
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    session_id VARCHAR(255),
    ip_address VARCHAR(45),
    user_agent TEXT,
    country VARCHAR(100),
    clicked_result_id UUID,
    result_type VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_search_logs_query ON search_logs(query);
CREATE INDEX idx_search_logs_created_at ON search_logs(created_at DESC);

-- ============================================
-- ANALYTICS & ACTIVITY TABLES
-- ============================================

-- 17. PAGE_VIEWS
DROP TABLE IF EXISTS page_views CASCADE;
CREATE TABLE page_views (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    url VARCHAR(500) NOT NULL,
    page_type VARCHAR(50),
    entity_id UUID,
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    session_id VARCHAR(255),
    referrer VARCHAR(500),
    ip_address VARCHAR(45),
    user_agent TEXT,
    country VARCHAR(100),
    device_type VARCHAR(50),
    browser VARCHAR(50),
    screen_resolution VARCHAR(50),
    view_duration INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_page_views_url ON page_views(url);
CREATE INDEX idx_page_views_created_at ON page_views(created_at DESC);
CREATE INDEX idx_page_views_country ON page_views(country);

-- 18. ACTIVITY_LOGS
DROP TABLE IF EXISTS activity_logs CASCADE;
CREATE TABLE activity_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(50),
    entity_id UUID,
    details JSONB,
    ip_address VARCHAR(45),
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_activity_logs_user_id ON activity_logs(user_id);
CREATE INDEX idx_activity_logs_action ON activity_logs(action);
CREATE INDEX idx_activity_logs_created_at ON activity_logs(created_at DESC);

-- ============================================
-- PREMIUM & SUBSCRIPTION TABLES
-- ============================================

-- 19. SUBSCRIPTION_PLANS
DROP TABLE IF EXISTS subscription_plans CASCADE;
CREATE TABLE subscription_plans (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL,
    slug VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    price_monthly DECIMAL(10,2),
    price_yearly DECIMAL(10,2),
    features JSONB,
    limits JSONB,
    is_active BOOLEAN DEFAULT TRUE,
    sort_order INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 20. USER_SUBSCRIPTIONS
DROP TABLE IF EXISTS user_subscriptions CASCADE;
CREATE TABLE user_subscriptions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    plan_id UUID NOT NULL REFERENCES subscription_plans(id),
    status VARCHAR(50) DEFAULT 'active',
    start_date TIMESTAMP,
    end_date TIMESTAMP,
    auto_renew BOOLEAN DEFAULT TRUE,
    payment_provider VARCHAR(50),
    payment_provider_id VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_user_subscriptions_user_id ON user_subscriptions(user_id);
CREATE INDEX idx_user_subscriptions_status ON user_subscriptions(status);

-- ============================================
-- NOTIFICATIONS
-- ============================================

-- 21. NOTIFICATIONS
DROP TABLE IF EXISTS notifications CASCADE;
CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    body TEXT NOT NULL,
    type VARCHAR(50),
    entity_type VARCHAR(50),
    entity_id UUID,
    is_read BOOLEAN DEFAULT FALSE,
    is_archived BOOLEAN DEFAULT FALSE,
    priority VARCHAR(20) DEFAULT 'normal',
    metadata JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    read_at TIMESTAMP
);

CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_is_read ON notifications(is_read);
CREATE INDEX idx_notifications_created_at ON notifications(created_at DESC);

-- ============================================
-- TRIGGERS & FUNCTIONS
-- ============================================

-- Update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply updated_at triggers to all tables with updated_at column
DO $$
DECLARE
    t text;
BEGIN
    FOR t IN 
        SELECT table_name 
        FROM information_schema.columns 
        WHERE column_name = 'updated_at' 
        AND table_schema = 'public'
    LOOP
        EXECUTE format('DROP TRIGGER IF EXISTS update_updated_at ON %I', t);
        EXECUTE format('
            CREATE TRIGGER update_updated_at 
            BEFORE UPDATE ON %I 
            FOR EACH ROW 
            EXECUTE FUNCTION update_updated_at_column()
        ', t);
    END LOOP;
END $$;

-- ============================================
-- INITIAL DATA (Seed)
-- ============================================

-- Insert default categories
INSERT INTO categories (id, name, slug, description) VALUES
    (uuid_generate_v4(), 'Business', 'business', 'Business tools, guides, and resources'),
    (uuid_generate_v4(), 'Finance', 'finance', 'Financial calculators and guides'),
    (uuid_generate_v4(), 'Marketing', 'marketing', 'Marketing strategies and tools'),
    (uuid_generate_v4(), 'Health', 'health', 'Health business and compliance'),
    (uuid_generate_v4(), 'Technology', 'technology', 'Tech tools and insights'),
    (uuid_generate_v4(), 'Leadership', 'leadership', 'Leadership and management'),
    (uuid_generate_v4(), 'Funding', 'funding', 'Grants, investments, and funding'),
    (uuid_generate_v4(), 'Education', 'education', 'Scholarships and learning resources');

-- Insert tool categories
INSERT INTO tool_categories (id, name, slug, description) VALUES
    (uuid_generate_v4(), 'Calculators', 'calculators', 'Financial and business calculators'),
    (uuid_generate_v4(), 'Generators', 'generators', 'Document and plan generators'),
    (uuid_generate_v4(), 'Analyzers', 'analyzers', 'Business analysis tools'),
    (uuid_generate_v4(), 'Converters', 'converters', 'Format conversion tools'),
    (uuid_generate_v4(), 'Assistants', 'assistants', 'AI-powered assistants');

-- Insert subscription plans
INSERT INTO subscription_plans (id, name, slug, description, price_monthly, price_yearly, features, limits) VALUES
    (uuid_generate_v4(), 'Free', 'free', 'Essential tools for getting started', 0, 0, '{"tools": true, "articles": true, "opportunities": true, "saved_items": 10}', '{"saved_items": 10, "exports_per_month": 5}'),
    (uuid_generate_v4(), 'Pro', 'pro', 'Advanced tools for growing businesses', 19.99, 199.99, '{"tools": true, "articles": true, "opportunities": true, "saved_items": "unlimited", "exports": "unlimited", "advanced_analytics": true, "priority_support": true}', '{"saved_items": "unlimited", "exports_per_month": "unlimited"}'),
    (uuid_generate_v4(), 'Business', 'business', 'Complete suite for teams', 49.99, 499.99, '{"tools": true, "articles": true, "opportunities": true, "saved_items": "unlimited", "exports": "unlimited", "advanced_analytics": true, "priority_support": true, "team_collaboration": true, "white_label": true}', '{"saved_items": "unlimited", "exports_per_month": "unlimited"}');

-- ============================================
-- COMMENTS
-- ============================================

COMMENT ON TABLE users IS 'User accounts and authentication';
COMMENT ON TABLE opportunities IS 'Business opportunities including grants, scholarships, jobs, and competitions';
COMMENT ON TABLE tools IS 'Universal tool engine configuration for all interactive tools';
COMMENT ON TABLE articles IS 'Blog posts and knowledge base articles';
COMMENT ON TABLE tool_executions IS 'Analytics data for tool usage';
COMMENT ON TABLE search_logs IS 'Search query analytics for content optimization';