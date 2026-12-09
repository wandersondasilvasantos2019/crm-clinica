import { Routes, Route, Navigate } from 'react-router-dom'
import ProtectedRoute from '@/components/ProtectedRoute'
import Layout from '@/components/layout/Layout'
import Login from '@/pages/Login'
import Dashboard from '@/pages/Dashboard'
import Contatos from '@/pages/Contatos'
import Agendamentos from '@/pages/Agendamentos'
import Estatisticas from '@/pages/Estatisticas'
import Configuracoes from '@/pages/Configuracoes'
import Atendimentos from '@/pages/Atendimentos'
import Tutorial from '@/pages/Tutorial'
import ClienteNovo from '@/pages/ClienteNovo'
import AgendarPublico from '@/pages/public/AgendarPublico'
import Landing from '@/pages/public/Landing'
import Quiz from '@/pages/public/Quiz'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/landing" element={<Navigate to="/" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/agendar/:slug" element={<AgendarPublico />} />
      <Route path="/comecar" element={<Quiz />} />
      <Route
        path="/app"
        element={
          <ProtectedRoute>
            <Layout>
              <Dashboard />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/app/contatos"
        element={
          <ProtectedRoute>
            <Layout>
              <Contatos />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/app/agendamentos"
        element={
          <ProtectedRoute>
            <Layout>
              <Agendamentos />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/app/estatisticas"
        element={
          <ProtectedRoute>
            <Layout>
              <Estatisticas />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/app/configuracoes"
        element={
          <ProtectedRoute>
            <Layout>
              <Configuracoes />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/app/atendimentos"
        element={
          <ProtectedRoute>
            <Layout>
              <Atendimentos />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/app/tutorial"
        element={
          <ProtectedRoute>
            <Layout>
              <Tutorial />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/app/clientes/novo"
        element={
          <ProtectedRoute adminOnly>
            <Layout>
              <ClienteNovo />
            </Layout>
          </ProtectedRoute>
        }
      />
      {/* Rotas antigas (ex.: /app/pedidos, /app/cardapio) e endereços inexistentes não ficam em branco. */}
      <Route path="/app/*" element={<Navigate to="/app" replace />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
