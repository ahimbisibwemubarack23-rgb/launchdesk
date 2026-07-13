import { apiClient } from './client';

export interface Opportunity {
  id: string;
  title: string;
  slug: string;
  opportunity_type: string;
  organization: { name: string; slug: string };
  country?: string;
  deadline?: string;
  funding_amount?: number;
  currency?: string;
  summary: string;
  description?: string;
  benefits?: string;
  eligibility?: string;
  requirements?: string;
  selection_criteria?: string;
  application_process?: string;
  official_url: string;
  application_url?: string;
  is_verified: boolean;
  is_featured: boolean;
  views: number;
  saves: number;
  applications: number;
  published_at?: string;
}

export const opportunitiesApi = {
  // Get all published opportunities
  getAll: async (params?: {
    search?: string;
    type?: string;
    country?: string;
    page?: number;
    limit?: number;
  }) => {
    const response = await apiClient.get('/opportunities', { params });
    return response.data;
  },

  // Get opportunity by slug
  getBySlug: async (slug: string) => {
    const response = await apiClient.get(`/opportunities/slug/${slug}`);
    return response.data;
  },

  // Get opportunity by ID
  getById: async (id: string) => {
    const response = await apiClient.get(`/opportunities/${id}`);
    return response.data;
  },

  // Get expiring soon
  getExpiringSoon: async (days?: number) => {
    const response = await apiClient.get('/opportunities/expiring-soon', {
      params: { days },
    });
    return response.data;
  },

  // Increment click count
  incrementClick: async (id: string) => {
    await apiClient.post(`/opportunities/${id}/increment-click`);
  },

  // Increment save count
  incrementSave: async (id: string) => {
    await apiClient.post(`/opportunities/${id}/increment-save`);
  },

  // Increment application count
  incrementApplication: async (id: string) => {
    await apiClient.post(`/opportunities/${id}/increment-application`);
  },
};