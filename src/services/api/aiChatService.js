import apiClient from '../../api/client';

function isRemoteStaticHost() {
  if (typeof window === 'undefined') return false;
  if (import.meta.env.VITE_API_BASE_URL) return false;
  const host = window.location.hostname;
  return host !== 'localhost' && host !== '127.0.0.1' && host !== '';
}

function localCivicReply(message = '') {
  const q = message.toLowerCase();
  if (q.includes('water') || q.includes('leak') || q.includes('pipe')) {
    return {
      reply: 'Water pipeline leaks & contamination issues are prioritized as P1/P2 (4h–24h SLA) and routed to the Water Supply & Panchganga Pipeline Cell.',
      suggestedActions: [{ label: 'Report Water Leak', path: '/citizen/report' }],
    };
  }
  if (q.includes('pothole') || q.includes('road')) {
    return {
      reply: 'Road potholes & damaged footpaths can be reported in 7 steps with photo & GPS pin. AI triage automatically assigns Roads & Infrastructure (24h SLA).',
      suggestedActions: [{ label: 'Report Road Issue', path: '/citizen/report' }],
    };
  }
  if (q.includes('track') || q.includes('status') || q.includes('ngs-')) {
    return {
      reply: 'Track live ticket states (SUBMITTED -> ROUTED -> ASSIGNED -> IN_PROGRESS -> AWAITING_CITIZEN_VERIFICATION -> CLOSED) in your Citizen Dashboard.',
      suggestedActions: [{ label: 'Open Citizen Dashboard', path: '/citizen/dashboard' }],
    };
  }
  return {
    reply: `I understand your query about "${message}". You can submit a civic grievance, view the Ichalkaranji live GIS map, or track SLA & audit logs from the sidebar.`,
    suggestedActions: [
      { label: 'Report Civic Issue', path: '/citizen/report' },
      { label: 'Track My Complaints', path: '/citizen/dashboard' },
    ],
  };
}

export const aiChatService = {
  async sendMessage(message, context = {}) {
    if (isRemoteStaticHost()) {
      return { success: true, data: localCivicReply(message) };
    }
    try {
      return await apiClient.post('/ai/chat', { message, context });
    } catch (err) {
      if (err?.isApiUnavailable) {
        return { success: true, data: localCivicReply(message) };
      }
      throw err;
    }
  },
};
