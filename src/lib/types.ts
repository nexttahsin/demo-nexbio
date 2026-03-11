export interface User {
  id: string;
  email: string;
  username: string;
  full_name: string | null;
  bio: string | null;
  avatar_url: string | null;
  plan: 'free' | 'pro';
  created_at: string;
  updated_at: string;
}

export interface Portfolio {
  id: string;
  user_id: string;
  username: string;
  page_html: string | null;
  is_published: boolean;
  published_at: string | null;
  meta_title: string | null;
  meta_description: string | null;
  created_at: string;
  updated_at: string;
}

export interface Template {
  id: string;
  name: string;
  category: string;
  template_html: string;
  preview_url: string | null;
  is_premium: boolean;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface AiGeneration {
  id: string;
  user_id: string;
  portfolio_id: string;
  prompt: string;
  generation_type: 'generate' | 'modify';
  input_html: string | null;
  output_html: string;
  model: string;
  tokens_used: number | null;
  created_at: string;
}

export interface PortfolioView {
  id: string;
  portfolio_id: string;
  viewer_ip: string | null;
  user_agent: string | null;
  referer: string | null;
  country: string | null;
  created_at: string;
}

export interface Database {
  public: {
    Tables: {
      users: {
        Row: User;
        Insert: Omit<User, 'created_at' | 'updated_at'>;
        Update: Partial<Omit<User, 'id' | 'created_at'>>;
      };
      portfolios: {
        Row: Portfolio;
        Insert: Omit<Portfolio, 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Omit<Portfolio, 'id' | 'created_at'>>;
      };
      templates: {
        Row: Template;
        Insert: Omit<Template, 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Omit<Template, 'id' | 'created_at'>>;
      };
      ai_generations: {
        Row: AiGeneration;
        Insert: Omit<AiGeneration, 'id' | 'created_at'>;
        Update: Partial<Omit<AiGeneration, 'id' | 'created_at'>>;
      };
      portfolio_views: {
        Row: PortfolioView;
        Insert: Omit<PortfolioView, 'id' | 'created_at'>;
        Update: Partial<Omit<PortfolioView, 'id' | 'created_at'>>;
      };
    };
  };
}
