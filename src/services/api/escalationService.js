import apiClient from '../../api/client';
import { mockGovStore } from '../demo/mockGovStore';

function isRemoteStaticHost() {
  if (typeof window === 'undefined') return false;
  if (import.meta.env.VITE_API_BASE_URL) return false;
  const host = window.location.hostname;
  return host !== 'localhost' && host !== '127.0.0.1' && host !== '';
}

export const escalationService = {
  async getEscalations(params = {}) {
    if (isRemoteStaticHost()) return mockGovStore.getEscalations();
    try {
      return await apiClient.get('/escalations', { params });
    } catch (err) {
      if (err?.isApiUnavailable) return mockGovStore.getEscalations();
      throw err;
    }
  },

  async createEscalation(data) {
    if (isRemoteStaticHost()) return mockGovStore.getEscalations();
    try {
      return await apiClient.post('/escalations', data);
    } catch (err) {
      if (err?.isApiUnavailable) return mockGovStore.getEscalations();
      throw err;
    }
  },

  async reassignEscalation(id, data) {
    if (isRemoteStaticHost()) return mockGovStore.reassignEscalation(id, data);
    try {
      return await apiClient.post(`/escalations/${id}/reassign`, data);
    } catch (err) {
      if (err?.isApiUnavailable) return mockGovStore.reassignEscalation(id, data);
      throw err;
    }
  },
};
