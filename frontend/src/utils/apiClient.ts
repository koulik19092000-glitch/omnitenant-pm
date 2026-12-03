/**
 * REST API Client for OmniTenant PM Backend
 * Seamlessly interfaces the React frontend with the Express backend server (http://localhost:5000)
 */

const API_BASE = (import.meta as any).env?.VITE_API_URL || 
  (typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
    ? `http://${window.location.hostname}:5000/api`
    : '/api');

export const backendApi = {
  // Health check
  checkHealth: async () => {
    try {
      const res = await fetch(`${API_BASE}/health`);
      return await res.json();
    } catch {
      return { status: 'OFFLINE' };
    }
  },

  // Projects
  getProjects: async (tenantId = 'tenant-main') => {
    try {
      const res = await fetch(`${API_BASE}/projects`, {
        headers: { 'x-tenant-id': tenantId }
      });
      return await res.json();
    } catch (err) {
      console.warn('[BackendAPI] Projects fetch fallback:', err);
      return null;
    }
  },

  createProject: async (tenantId = 'tenant-main', projectData: any) => {
    try {
      const res = await fetch(`${API_BASE}/projects`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-tenant-id': tenantId,
          'x-user-role': 'PROJECT_MANAGER'
        },
        body: JSON.stringify(projectData)
      });
      return await res.json();
    } catch (err) {
      console.warn('[BackendAPI] Project create fallback:', err);
      return null;
    }
  },

  // Tasks
  getTasks: async (tenantId = 'tenant-main', filter: Record<string, string> = {}) => {
    try {
      const query = new URLSearchParams(filter).toString();
      const res = await fetch(`${API_BASE}/tasks${query ? `?${query}` : ''}`, {
        headers: { 'x-tenant-id': tenantId }
      });
      return await res.json();
    } catch (err) {
      console.warn('[BackendAPI] Tasks fetch fallback:', err);
      return null;
    }
  },

  createTask: async (tenantId = 'tenant-main', taskData: any) => {
    try {
      const res = await fetch(`${API_BASE}/tasks`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-tenant-id': tenantId,
          'x-user-role': 'MEMBER'
        },
        body: JSON.stringify(taskData)
      });
      return await res.json();
    } catch (err) {
      console.warn('[BackendAPI] Task create fallback:', err);
      return null;
    }
  },

  updateTask: async (tenantId = 'tenant-main', taskId: string, updates: any) => {
    try {
      const res = await fetch(`${API_BASE}/tasks/${taskId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'x-tenant-id': tenantId,
          'x-user-role': 'MEMBER'
        },
        body: JSON.stringify(updates)
      });
      return await res.json();
    } catch (err) {
      console.warn('[BackendAPI] Task update fallback:', err);
      return null;
    }
  },

  // AI Breakdown
  generateAIBreakdown: async (title: string) => {
    try {
      const res = await fetch(`${API_BASE}/ai/breakdown`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title })
      });
      return await res.json();
    } catch (err) {
      console.warn('[BackendAPI] AI breakdown fallback:', err);
      return null;
    }
  },

  // Analytics
  getVelocity: async (tenantId = 'tenant-main') => {
    try {
      const res = await fetch(`${API_BASE}/analytics/velocity`, {
        headers: { 'x-tenant-id': tenantId }
      });
      return await res.json();
    } catch (err) {
      console.warn('[BackendAPI] Velocity analytics fallback:', err);
      return null;
    }
  }
};
