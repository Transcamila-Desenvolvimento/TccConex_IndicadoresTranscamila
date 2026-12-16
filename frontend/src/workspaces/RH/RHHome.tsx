import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { userCanSeeAba } from '../../constants/abas';

const RHHome: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const firstName = user?.name?.split(' ')[0] ?? 'Usuário';
  const canColaboradores =
    userCanSeeAba(user, 'RH', 'movimentacoes') || userCanSeeAba(user, 'RH', 'quadro-funcionarios');
  const canMatriz = userCanSeeAba(user, 'RH', 'documentos');

  return (
    <section id="rh-home-view" className="view active" style={{ display: 'block', padding: '4px' }}>
      <div className="welcome-banner">
        <h2>Olá, {firstName}!</h2>
        <p>
          Bem-vindo ao ambiente de Recursos Humanos (RH).
        </p>
      </div>

      <div className="quick-access-bar" style={{ marginTop: '24px' }}>
        <h3 className="quick-access-title">Acesso rápido</h3>
      </div>

      <div className="quick-access-grid">
        {canColaboradores && (
          <button
            type="button"
            className="quick-access-card"
            style={{ width: '100%', textAlign: 'left' }}
            onClick={() => navigate('/rh/movimentacoes')}
          >
            <div className="card-header-row">
              <div className="card-icon-wrapper">
                <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
                </svg>
              </div>
              <span
                className="card-badge"
                style={{ background: 'rgba(0, 118, 206, 0.08)', color: 'var(--primary-color)' }}
              >
                Quadro + Movimentação
              </span>
            </div>
            <h4>Colaboradores</h4>
            <p>
              Base viva em tempo real (incluir, editar, inativar) e movimentação mensal (importação, comparação e fechamento).
            </p>
          </button>
        )}

        {canMatriz && (
          <button
            type="button"
            className="quick-access-card"
            style={{ width: '100%', textAlign: 'left' }}
            onClick={() => navigate('/rh/documentos')}
          >
            <div className="card-header-row">
              <div className="card-icon-wrapper">
                <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                </svg>
              </div>
              <span
                className="card-badge"
                style={{ background: 'rgba(0, 118, 206, 0.08)', color: 'var(--primary-color)' }}
              >
                Matriz
              </span>
            </div>
            <h4>Matriz</h4>
            <p>Organize a matriz de conhecimento em pastas para a IA consultar.</p>
          </button>
        )}
      </div>

      <div style={{
        marginTop: '20px',
        padding: '20px 24px',
        background: '#ffffff',
        borderRadius: '8px',
        border: '1px solid #e2e8f0',
        color: '#64748b',
        fontSize: '13px',
        lineHeight: '1.6'
      }}>
        <p style={{ margin: 0 }}>Este é o painel principal do ambiente de Recursos Humanos (RH) da Transcamila.</p>
        <p style={{ marginTop: '8px', marginBottom: 0 }}>Use o menu lateral para acessar Colaboradores e a Matriz.</p>
      </div>
    </section>
  );
};

export default RHHome;
