import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Header } from './components/Header';
import { DatasetsPage } from './pages/DatasetsPage';
import { CollectionsPage } from './pages/CollectionsPage';
import { GeneExpressionPage } from './pages/GeneExpressionPage';
import { GenePage } from './pages/GenePage';

function App() {
  return (
    <HashRouter>
      <div className="min-h-screen bg-white">
        <Header />
        <Routes>
          <Route path="/" element={<Navigate to="/datasets" replace />} />
          <Route path="/datasets" element={<DatasetsPage />} />
          <Route path="/collections" element={<CollectionsPage />} />
          <Route path="/gene-expression" element={<GeneExpressionPage />} />
          <Route path="/gene" element={<GenePage />} />
          <Route path="*" element={<Navigate to="/datasets" replace />} />
        </Routes>
      </div>
    </HashRouter>
  );
}

export default App;
