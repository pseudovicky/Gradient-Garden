import { TrainingSession, ModelConfig } from '../types';
import { ENDPOINTS, getSessionEndpoint, getSessionStepsEndpoint } from '../config/api';

export const apiService = {
  /**
   * Start a new training session
   */
  async startTraining(config: ModelConfig): Promise<TrainingSession> {
    const response = await fetch(ENDPOINTS.START_TRAINING, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(config),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Failed to start training');
    }

    return response.json();
  },

  /**
   * Get all training sessions
   */
  async getSessions(): Promise<TrainingSession[]> {
    const response = await fetch(ENDPOINTS.SESSIONS);

    if (!response.ok) {
      throw new Error('Failed to fetch sessions');
    }

    return response.json();
  },

  /**
   * Get a specific training session
   */
  async getSession(sessionId: number): Promise<TrainingSession> {
    const response = await fetch(getSessionEndpoint(sessionId));

    if (!response.ok) {
      throw new Error('Failed to fetch session');
    }

    return response.json();
  },

  /**
   * Get training steps for a session
   */
  async getSessionSteps(sessionId: number) {
    const response = await fetch(getSessionStepsEndpoint(sessionId));

    if (!response.ok) {
      throw new Error('Failed to fetch training steps');
    }

    return response.json();
  },

  /**
   * Stop a training session
   */
  async stopTraining(sessionId: number): Promise<void> {
    const response = await fetch(`${getSessionEndpoint(sessionId)}stop_training/`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error('Failed to stop training');
    }
  },
};
