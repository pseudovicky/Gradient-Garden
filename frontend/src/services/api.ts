/**
 * API service for communicating with the backend
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
const WS_BASE_URL = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:8000';

export interface Dataset {
  name: string;
  data: Array<{ features: number[]; target: number }>;
}

export const api = {
  // Dataset operations
  async createDataset(dataset: Dataset) {
    const response = await fetch(`${API_BASE_URL}/api/models/datasets`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dataset),
    });
    return response.json();
  },

  async listDatasets() {
    const response = await fetch(`${API_BASE_URL}/api/models/datasets`);
    return response.json();
  },

  async getDataset(name: string) {
    const response = await fetch(`${API_BASE_URL}/api/models/datasets/${name}`);
    return response.json();
  },

  async generateData(
    datasetType: string,
    nSamples: number = 100,
    nFeatures: number = 2,
    noise: number = 0.1
  ) {
    const response = await fetch(
      `${API_BASE_URL}/api/models/generate-data?dataset_type=${datasetType}&n_samples=${nSamples}&n_features=${nFeatures}&noise=${noise}`,
      { method: 'POST' }
    );
    return response.json();
  },

  async getModelTypes() {
    const response = await fetch(`${API_BASE_URL}/api/models/model-types`);
    return response.json();
  },

  // WebSocket for training
  connectTrainingWebSocket(
    config: any,
    onMessage: (data: any) => void,
    onError?: (error: any) => void,
    onClose?: () => void
  ): WebSocket {
    const ws = new WebSocket(`${WS_BASE_URL}/ws/train`);

    ws.onopen = () => {
      ws.send(JSON.stringify(config));
    };

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      onMessage(data);
    };

    ws.onerror = (error) => {
      if (onError) onError(error);
    };

    ws.onclose = () => {
      if (onClose) onClose();
    };

    return ws;
  },
};

export default api;
