import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import TrainingSession from './pages/TrainingSession';
import ModelLibrary from './pages/ModelLibrary';

const App: React.FC = () => {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/train/:sessionId" element={<TrainingSession />} />
          <Route path="/models" element={<ModelLibrary />} />
        </Routes>
      </Layout>
    </Router>
  );
};

export default App;
