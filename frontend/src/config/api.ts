const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';
const WS_URL = process.env.REACT_APP_WS_URL || 'ws://localhost:8000';

export const API_BASE = `${API_URL}/api`;
export const WS_BASE = WS_URL;

export const ENDPOINTS = {
  SESSIONS: `${API_BASE}/sessions/`,
  START_TRAINING: `${API_BASE}/sessions/start_training/`,
  STEPS: `${API_BASE}/steps/`,
};

export const getSessionEndpoint = (sessionId: number) => 
  `${API_BASE}/sessions/${sessionId}/`;

export const getSessionStepsEndpoint = (sessionId: number) => 
  `${API_BASE}/sessions/${sessionId}/steps/`;

export const getWebSocketUrl = (sessionId: number) => 
  `${WS_BASE}/ws/training/${sessionId}/`;
