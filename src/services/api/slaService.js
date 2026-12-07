import apiClient from '../../api/client';
import { mockGovStore } from '../demo/mockGovStore';

function isRemoteStaticHost() {
  if (typeof window === 'undefined') return false;
  if (import.meta.env.VITE_API_BASE_URL) return false;
  const host = window.location.hostname;
  return host !== 'localhost' && host !== '127.0.0.1' && host !== '';
}

export const slaService = {
  async getSlaSummary(params = {}) {
    if (isRemoteStaticHost()) return mockGovStore.getSlaSummary();
    try {
      return await apiClient.get('/sla/summary', { params });
    } catch (err) {
      if (err?.isApiUnavailable) return mockGovStore.getSlaSummary();
      throw err;
    }
  },

  async getAtRisk(params = {}) {
    if (isRemoteStaticHost()) return mockGovStore.getSlaAtRisk();
    try {
      return await apiClient.get('/sla/at-risk', { params });
    } catch (err) {
      if (err?.isApiUnavailable) return mockGovStore.getSlaAtRisk();
      throw err;
    }
  },

  async getBreached(params = {}) {
    if (isRemoteStaticHost()) return mockGovStore.getSlaBreached();
    try {
      return await apiClient.get('/sla/breached', { params });
    } catch (err) {
      if (err?.isApiUnavailable) return mockGovStore.getSlaBreached();
      throw err;
    }
  },
};
