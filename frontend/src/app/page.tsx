/**
 * Main application page - ML Visualization Platform
 */
'use client';

import React, { useState, useEffect, useRef } from 'react';
import api from '@/services/api';
import DataPointsVisualizer from '@/components/DataPointsVisualizer';
import DecisionBoundary from '@/components/DecisionBoundary';
import LossCurve from '@/components/LossCurve';
import GradientVisualizer from '@/components/GradientVisualizer';
import type { TrainingState, Dataset } from '@/types';

export default function Home() {
  const [datasets, setDatasets] = useState<any[]>([]);
  const [selectedDataset, setSelectedDataset] = useState<Dataset | null>(null);
  const [modelType, setModelType] = useState('linear_regression');
  const [isTraining, setIsTraining] = useState(false);
  const [trainingHistory, setTrainingHistory] = useState<TrainingState[]>([]);
  const [currentState, setCurrentState] = useState<TrainingState | null>(null);
  const [epochs, setEpochs] = useState(100);
  const [learningRate, setLearningRate] = useState(0.01);
  const [nClusters, setNClusters] = useState(3);
  const wsRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    loadDatasets();
  }, []);

  const loadDatasets = async () => {
    try {
      const result = await api.listDatasets();
      setDatasets(result.datasets || []);
    } catch (error) {
      console.error('Failed to load datasets:', error);
    }
  };

  const generateData = async (type: string) => {
    try {
      const result = await api.generateData(type, 100, 2, 0.1);
      await loadDatasets();
      
      // Load the generated dataset
      const datasetData = await api.getDataset(result.name);
      setSelectedDataset(datasetData);
    } catch (error) {
      console.error('Failed to generate data:', error);
    }
  };

  const loadDataset = async (name: string) => {
    try {
      const datasetData = await api.getDataset(name);
      setSelectedDataset(datasetData);
    } catch (error) {
      console.error('Failed to load dataset:', error);
    }
  };

  const startTraining = () => {
    if (!selectedDataset) {
      alert('Please select a dataset first');
      return;
    }

    setIsTraining(true);
    setTrainingHistory([]);
    setCurrentState(null);

    const config = {
      model_type: modelType,
      dataset_name: selectedDataset.name,
      epochs,
      learning_rate: learningRate,
      n_clusters: nClusters,
    };

    wsRef.current = api.connectTrainingWebSocket(
      config,
      (data: TrainingState) => {
        if (data.error) {
          console.error('Training error:', data.error);
          setIsTraining(false);
          return;
        }

        if (data.status === 'completed') {
          setIsTraining(false);
          return;
        }

        if (data.status === 'started') {
          return;
        }

        // Update current state and history
        setCurrentState(data);
        setTrainingHistory((prev) => [...prev, data]);
      },
      (error) => {
        console.error('WebSocket error:', error);
        setIsTraining(false);
      },
      () => {
        setIsTraining(false);
      }
    );
  };

  const stopTraining = () => {
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    setIsTraining(false);
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100">
      {/* Header */}
      <header className="bg-gray-800 border-b border-gray-700 px-6 py-4">
        <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-green-400">
          🌱 Gradient Garden
        </h1>
        <p className="text-gray-400 mt-1">Interactive ML Visualization Platform</p>
      </header>

      <div className="container mx-auto px-6 py-6">
        <div className="grid grid-cols-12 gap-6">
          {/* Control Panel */}
          <div className="col-span-12 lg:col-span-3 space-y-6">
            {/* Dataset Selection */}
            <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
              <h2 className="text-lg font-semibold mb-3">Dataset</h2>
              
              <div className="space-y-3">
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Generate Sample Data</label>
                  <div className="flex gap-2">
                    <button
                      onClick={() => generateData('linear')}
                      className="flex-1 px-3 py-2 bg-blue-600 hover:bg-blue-700 rounded text-sm"
                    >
                      Linear
                    </button>
                    <button
                      onClick={() => generateData('classification')}
                      className="flex-1 px-3 py-2 bg-blue-600 hover:bg-blue-700 rounded text-sm"
                    >
                      Classification
                    </button>
                    <button
                      onClick={() => generateData('clusters')}
                      className="flex-1 px-3 py-2 bg-blue-600 hover:bg-blue-700 rounded text-sm"
                    >
                      Clusters
                    </button>
                  </div>
                </div>

                {datasets.length > 0 && (
                  <div>
                    <label className="block text-sm text-gray-400 mb-2">Select Dataset</label>
                    <select
                      className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-sm"
                      onChange={(e) => loadDataset(e.target.value)}
                      value={selectedDataset?.name || ''}
                    >
                      <option value="">Choose...</option>
                      {datasets.map((ds) => (
                        <option key={ds.name} value={ds.name}>
                          {ds.name} ({ds.n_samples} samples)
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
            </div>

            {/* Model Configuration */}
            <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
              <h2 className="text-lg font-semibold mb-3">Model</h2>
              
              <div className="space-y-3">
                <div>
                  <label className="block text-sm text-gray-400 mb-2">Model Type</label>
                  <select
                    className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded text-sm"
                    value={modelType}
                    onChange={(e) => setModelType(e.target.value)}
                    disabled={isTraining}
                  >
                    <option value="linear_regression">Linear Regression</option>
                    <option value="logistic_regression">Logistic Regression</option>
                    <option value="kmeans">K-Means</option>
                    <option value="decision_tree">Decision Tree</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm text-gray-400 mb-2">Epochs: {epochs}</label>
                  <input
                    type="range"
                    min="10"
                    max="500"
                    value={epochs}
                    onChange={(e) => setEpochs(parseInt(e.target.value))}
                    className="w-full"
                    disabled={isTraining}
                  />
                </div>

                {(modelType === 'linear_regression' || modelType === 'logistic_regression') && (
                  <div>
                    <label className="block text-sm text-gray-400 mb-2">
                      Learning Rate: {learningRate}
                    </label>
                    <input
                      type="range"
                      min="0.001"
                      max="0.1"
                      step="0.001"
                      value={learningRate}
                      onChange={(e) => setLearningRate(parseFloat(e.target.value))}
                      className="w-full"
                      disabled={isTraining}
                    />
                  </div>
                )}

                {modelType === 'kmeans' && (
                  <div>
                    <label className="block text-sm text-gray-400 mb-2">Clusters: {nClusters}</label>
                    <input
                      type="range"
                      min="2"
                      max="10"
                      value={nClusters}
                      onChange={(e) => setNClusters(parseInt(e.target.value))}
                      className="w-full"
                      disabled={isTraining}
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Training Controls */}
            <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
              <h2 className="text-lg font-semibold mb-3">Training</h2>
              
              {!isTraining ? (
                <button
                  onClick={startTraining}
                  disabled={!selectedDataset}
                  className="w-full px-4 py-3 bg-green-600 hover:bg-green-700 disabled:bg-gray-600 disabled:cursor-not-allowed rounded font-semibold"
                >
                  Start Training
                </button>
              ) : (
                <button
                  onClick={stopTraining}
                  className="w-full px-4 py-3 bg-red-600 hover:bg-red-700 rounded font-semibold"
                >
                  Stop Training
                </button>
              )}

              {currentState && (
                <div className="mt-3 text-sm">
                  <div className="text-gray-400">
                    Epoch: <span className="text-white">{currentState.epoch}</span>
                  </div>
                  {currentState.loss !== undefined && (
                    <div className="text-gray-400">
                      Loss: <span className="text-white">{currentState.loss.toFixed(4)}</span>
                    </div>
                  )}
                  {currentState.inertia !== undefined && (
                    <div className="text-gray-400">
                      Inertia: <span className="text-white">{currentState.inertia.toFixed(4)}</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Visualizations */}
          <div className="col-span-12 lg:col-span-9">
            <div className="grid grid-cols-2 gap-6">
              {/* Data Points */}
              <div className="col-span-2 lg:col-span-1 bg-gray-800 rounded-lg p-4 border border-gray-700">
                <h3 className="text-lg font-semibold mb-3">Data Points</h3>
                <div style={{ height: '300px' }}>
                  {selectedDataset ? (
                    <DataPointsVisualizer
                      data={selectedDataset}
                      predictions={currentState?.predictions}
                      labels={currentState?.labels}
                      centroids={currentState?.centroids}
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full text-gray-400">
                      Select a dataset to visualize
                    </div>
                  )}
                </div>
              </div>

              {/* Loss Curve */}
              <div className="col-span-2 lg:col-span-1 bg-gray-800 rounded-lg p-4 border border-gray-700">
                <h3 className="text-lg font-semibold mb-3">
                  {modelType === 'kmeans' ? 'Inertia' : 'Loss'} Curve
                </h3>
                <div style={{ height: '300px' }}>
                  {trainingHistory.length > 0 ? (
                    <LossCurve history={trainingHistory} />
                  ) : (
                    <div className="flex items-center justify-center h-full text-gray-400">
                      Start training to see progress
                    </div>
                  )}
                </div>
              </div>

              {/* Decision Boundary / Gradients */}
              {modelType === 'logistic_regression' && (
                <div className="col-span-2 lg:col-span-1 bg-gray-800 rounded-lg p-4 border border-gray-700">
                  <h3 className="text-lg font-semibold mb-3">Decision Boundary</h3>
                  <div style={{ height: '300px' }}>
                    {selectedDataset && currentState?.weights ? (
                      <DecisionBoundary
                        data={selectedDataset}
                        weights={currentState.weights}
                        bias={currentState.bias}
                      />
                    ) : (
                      <div className="flex items-center justify-center h-full text-gray-400">
                        Training in progress...
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Gradients */}
              {(modelType === 'linear_regression' || modelType === 'logistic_regression') && (
                <div className="col-span-2 lg:col-span-1 bg-gray-800 rounded-lg p-4 border border-gray-700">
                  <h3 className="text-lg font-semibold mb-3">Parameters & Gradients</h3>
                  <div style={{ height: '300px' }}>
                    {currentState?.gradients ? (
                      <GradientVisualizer
                        gradients={currentState.gradients}
                        weights={currentState.weights}
                        bias={currentState.bias}
                      />
                    ) : (
                      <div className="flex items-center justify-center h-full text-gray-400">
                        Training in progress...
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
