import apiClient from '../../api/client';
import { mockGovStore } from '../demo/mockGovStore';

function isRemoteStaticHost() {
  if (typeof window === 'undefined') return false;
  if (import.meta.env.VITE_API_BASE_URL) return false;
  const host = window.location.hostname;
  return host !== 'localhost' && host !== '127.0.0.1' && host !== '';
}

export const analyticsService = {
  async getOverview(params = {}) {
    if (isRemoteStaticHost()) return mockGovStore.getAnalyticsOverview();
    try {
      return await apiClient.get('/analytics/overview', { params });
    } catch (err) {
      if (err?.isApiUnavailable) return mockGovStore.getAnalyticsOverview();
      throw err;
    }
  },

  async getComplaints(params = {}) {
    if (isRemoteStaticHost()) return mockGovStore.getAnalyticsComplaints();
    try {
      return await apiClient.get('/analytics/complaints', { params });
    } catch (err) {
      if (err?.isApiUnavailable) return mockGovStore.getAnalyticsComplaints();
      throw err;
    }
  },

  async getDepartments(params = {}) {
    if (isRemoteStaticHost()) return mockGovStore.getAnalyticsDepartments();
    try {
      return await apiClient.get('/analytics/departments', { params });
    } catch (err) {
      if (err?.isApiUnavailable) return mockGovStore.getAnalyticsDepartments();
      throw err;
    }
  },

  async getWards(params = {}) {
    if (isRemoteStaticHost()) return mockGovStore.getAnalyticsWards();
    try {
      return await apiClient.get('/analytics/wards', { params });
    } catch (err) {
      if (err?.isApiUnavailable) return mockGovStore.getAnalyticsWards();
      throw err;
    }
  },

  async getPublicMetrics(params = {}) {
    if (isRemoteStaticHost()) return mockGovStore.getPublicTransparency();
    try {
      return await apiClient.get('/analytics/public', { params });
    } catch (err) {
      if (err?.isApiUnavailable) return mockGovStore.getPublicTransparency();
      throw err;
    }
  },
};
