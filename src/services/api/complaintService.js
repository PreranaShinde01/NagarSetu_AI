import apiClient from '../../api/client';
import { mockGovStore } from '../demo/mockGovStore';

function isRemoteStaticHost() {
  if (typeof window === 'undefined') return false;
  if (import.meta.env.VITE_API_BASE_URL) return false;
  const host = window.location.hostname;
  return host !== 'localhost' && host !== '127.0.0.1' && host !== '';
}

export const complaintService = {
  async getComplaints(params = {}) {
    if (isRemoteStaticHost()) return mockGovStore.getComplaints(params);
    try {
      return await apiClient.get('/complaints', { params });
    } catch (err) {
      if (err?.isApiUnavailable) return mockGovStore.getComplaints(params);
      throw err;
    }
  },

  async getComplaintById(id) {
    if (isRemoteStaticHost()) return mockGovStore.getComplaintById(id);
    try {
      return await apiClient.get(`/complaints/${id}`);
    } catch (err) {
      if (err?.isApiUnavailable) return mockGovStore.getComplaintById(id);
      throw err;
    }
  },

  async createComplaint(data) {
    if (isRemoteStaticHost()) return mockGovStore.createComplaint(data);
    try {
      return await apiClient.post('/complaints', data);
    } catch (err) {
      if (err?.isApiUnavailable) return mockGovStore.createComplaint(data);
      throw err;
    }
  },

  async updateComplaintStatus(id, data) {
    if (isRemoteStaticHost()) return mockGovStore.getComplaintById(id);
    try {
      return await apiClient.patch(`/complaints/${id}`, data);
    } catch (err) {
      if (err?.isApiUnavailable) return mockGovStore.getComplaintById(id);
      throw err;
    }
  },

  async getTimeline(id) {
    if (isRemoteStaticHost()) {
      const res = mockGovStore.getComplaintById(id);
      return { success: true, data: { timeline: res.data?.complaint?.statusHistory || [] } };
    }
    try {
      return await apiClient.get(`/complaints/${id}/timeline`);
    } catch (err) {
      if (err?.isApiUnavailable) {
        const res = mockGovStore.getComplaintById(id);
        return { success: true, data: { timeline: res.data?.complaint?.statusHistory || [] } };
      }
      throw err;
    }
  },

  async getAiRouting(id) {
    if (isRemoteStaticHost()) return mockGovStore.getAiRouting(id);
    try {
      return await apiClient.get(`/complaints/${id}/ai-routing`);
    } catch (err) {
      if (err?.isApiUnavailable) return mockGovStore.getAiRouting(id);
      throw err;
    }
  },

  async routeComplaint(id, data) {
    if (isRemoteStaticHost()) return mockGovStore.routeComplaint(id, data);
    try {
      return await apiClient.post(`/complaints/${id}/route`, data);
    } catch (err) {
      if (err?.isApiUnavailable) return mockGovStore.routeComplaint(id, data);
      throw err;
    }
  },

  async citizenVerify(id, data) {
    if (isRemoteStaticHost()) return mockGovStore.citizenVerify(id, data);
    try {
      return await apiClient.post(`/complaints/${id}/citizen-verify`, data);
    } catch (err) {
      if (err?.isApiUnavailable) return mockGovStore.citizenVerify(id, data);
      throw err;
    }
  },

  async reopenComplaint(id, reason) {
    if (isRemoteStaticHost()) return mockGovStore.citizenVerify(id, { confirmed: false, reason });
    try {
      return await apiClient.post(`/complaints/${id}/reopen`, { reason });
    } catch (err) {
      if (err?.isApiUnavailable) return mockGovStore.citizenVerify(id, { confirmed: false, reason });
      throw err;
    }
  },
};
