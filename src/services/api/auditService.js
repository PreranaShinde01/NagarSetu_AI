import apiClient from '../../api/client';
import { mockGovStore } from '../demo/mockGovStore';

function isRemoteStaticHost() {
  if (typeof window === 'undefined') return false;
  if (import.meta.env.VITE_API_BASE_URL) return false;
  const host = window.location.hostname;
  return host !== 'localhost' && host !== '127.0.0.1' && host !== '';
}

export const auditService = {
  async getAuditLogs(params = {}) {
    if (isRemoteStaticHost()) return mockGovStore.getAuditLogs(params);
    try {
      return await apiClient.get('/audit', { params });
    } catch (err) {
      if (err?.isApiUnavailable) return mockGovStore.getAuditLogs(params);
      throw err;
    }
  },
};
