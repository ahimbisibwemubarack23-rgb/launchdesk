import { apiClient } from './client';

export interface Tool {
  id: string;
  name: string;
  slug: string;
  description: string;
  tool_type: string;
  category: { name: string; slug: string };
  icon?: string;
  color?: string;
  estimated_time?: string;
  difficulty_level?: string;
  is_premium: boolean;
  is_active: boolean;
  usage_count: number;
  rating?: number;
  rating_count: number;
  input_schema: any;
  output_schema?: any;
  validation_schema?: any;
  guide_content?: string;
  faqs?: any[];
  examples?: any[];
  related_tools?: string[];
  related_articles?: string[];
  related_opportunities?: string[];
}

export const toolsApi = {
  // Get all published tools
  getAll: async (params?: {
    search?: string;
    category_id?: string;
    tool_type?: string;
    page?: number;
    limit?: number;
  }) => {
    const response = await apiClient.get('/tools', { params });
    return response.data;
  },

  // Get tool by slug
  getBySlug: async (slug: string) => {
    const response = await apiClient.get(`/tools/slug/${slug}`);
    return response.data;
  },

  // Get tool by ID
  getById: async (id: string) => {
    const response = await apiClient.get(`/tools/${id}`);
    return response.data;
  },

  // Get popular tools
  getPopular: async (limit?: number) => {
    const response = await apiClient.get('/tools/popular', {
      params: { limit },
    });
    return response.data;
  },

  // Get recommended tools
  getRecommended: async (toolId: string, limit?: number) => {
    const response = await apiClient.get(`/tools/recommended/${toolId}`, {
      params: { limit },
    });
    return response.data;
  },

  // Get tool categories
  getCategories: async () => {
    const response = await apiClient.get('/tools/categories');
    return response.data;
  },

  // Execute tool (log usage)
  execute: async (id: string, data: {
    inputs?: any;
    outputs?: any;
    execution_time?: number;
    status?: string;
    error_message?: string;
    was_exported?: boolean;
    export_format?: string;
  }) => {
    await apiClient.post(`/tools/${id}/execute`, data);
  },

  // Rate tool
  rate: async (id: string, rating: number) => {
    const response = await apiClient.post(`/tools/${id}/rate`, { rating });
    return response.data;
  },
};