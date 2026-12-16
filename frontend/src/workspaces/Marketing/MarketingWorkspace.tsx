import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { firstAllowedAbaPath } from '../../constants/abas';
import AbaRoute from '../../components/AbaRoute';
import MarketingHome from './MarketingHome';
import MarketingCalendarioEditorial from './MarketingCalendarioEditorial';

const MarketingWorkspace: React.FC = () => {
  const { user } = useAuth();
  const fallback = firstAllowedAbaPath(user, 'Marketing', '/marketing');

  return (
    <Routes>
      <Route index element={<AbaRoute module="Marketing" aba="home" fallback={fallback}><MarketingHome /></AbaRoute>} />
      <Route
        path="calendario-editorial"
        element={(
          <AbaRoute module="Marketing" aba="calendario-editorial" fallback={fallback}>
            <MarketingCalendarioEditorial />
          </AbaRoute>
        )}
      />
      {/* Rota antiga do Calendário Transcamila */}
      <Route path="campanhas" element={<Navigate to="/marketing/calendario-editorial" replace />} />
      <Route path="*" element={<Navigate to={fallback} replace />} />
    </Routes>
  );
};

export default MarketingWorkspace;
