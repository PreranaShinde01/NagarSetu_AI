import apiClient from '../../api/client';
import { mockGovStore } from '../demo/mockGovStore';

function isRemoteStaticHost() {
  if (typeof window === 'undefined') return false;
  if (import.meta.env.VITE_API_BASE_URL) return false;
  const host = window.location.hostname;
  return host !== 'localhost' && host !== '127.0.0.1' && host !== '';
}

export const workOrderService = {
  async getWorkOrders(params = {}) {
    if (isRemoteStaticHost()) return mockGovStore.getWorkOrders(params);
    try {
      return await apiClient.get('/work-orders', { params });
    } catch (err) {
      if (err?.isApiUnavailable) return mockGovStore.getWorkOrders(params);
      throw err;
    }
  },

  async getWorkOrderById(id) {
    if (isRemoteStaticHost()) {
      const list = mockGovStore.getWorkOrders().data;
      return { success: true, data: list.find((w) => w._id === id || w.workOrderId === id) || list[0] };
    }
    try {
      return await apiClient.get(`/work-orders/${id}`);
    } catch (err) {
      if (err?.isApiUnavailable) {
        const list = mockGovStore.getWorkOrders().data;
        return { success: true, data: list.find((w) => w._id === id || w.workOrderId === id) || list[0] };
      }
      throw err;
    }
  },

  async createWorkOrder(data) {
    if (isRemoteStaticHost()) return mockGovStore.createWorkOrder(data);
    try {
      return await apiClient.post('/work-orders', data);
    } catch (err) {
      if (err?.isApiUnavailable) return mockGovStore.createWorkOrder(data);
      throw err;
    }
  },

  async acceptWorkOrder(id) {
    if (isRemoteStaticHost()) return mockGovStore.acceptWorkOrder(id);
    try {
      return await apiClient.post(`/work-orders/${id}/accept`);
    } catch (err) {
      if (err?.isApiUnavailable) return mockGovStore.acceptWorkOrder(id);
      throw err;
    }
  },

  async startWorkOrder(id) {
    if (isRemoteStaticHost()) return mockGovStore.startWorkOrder(id);
    try {
      return await apiClient.post(`/work-orders/${id}/start`);
    } catch (err) {
      if (err?.isApiUnavailable) return mockGovStore.startWorkOrder(id);
      throw err;
    }
  },

  async completeWorkOrder(id, evidenceData) {
    if (isRemoteStaticHost()) return mockGovStore.completeWorkOrder(id, evidenceData);
    try {
      return await apiClient.post(`/work-orders/${id}/complete`, evidenceData);
    } catch (err) {
      if (err?.isApiUnavailable) return mockGovStore.completeWorkOrder(id, evidenceData);
      throw err;
    }
  },

  async verifyWorkOrder(id, decisionData) {
    if (isRemoteStaticHost()) return mockGovStore.verifyWorkOrder(id, decisionData);
    try {
      return await apiClient.post(`/work-orders/${id}/verify`, decisionData);
    } catch (err) {
      if (err?.isApiUnavailable) return mockGovStore.verifyWorkOrder(id, decisionData);
      throw err;
    }
  },
};
