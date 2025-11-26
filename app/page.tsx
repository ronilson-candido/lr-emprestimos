'use client';

import { useState, useEffect } from 'react';
import Dashboard from './components/Dashboard';
import ClientForm from './components/ClientForm';
import ClientList from './components/ClientList';
import Login from './components/Login';

interface Client {
  id: string;
  nome: string;
  cpf: string;
  dataNascimento: string;
  endereco: string;
  tipoAssinatura: 'analfabeto' | 'digital';
  banco: string;
  dataEmprestimo: string;
  dataPagamento: string;
  dataCadastro: string;
}

export default function Home() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const auth = localStorage.getItem('lr_emprestimos_auth');
    if (auth === 'true') {
      setIsAuthenticated(true);
      loadClients();
    } else {
      setLoading(false);
    }
  }, []);

  const loadClients = async () => {
    try {
      const response = await fetch('/api/clients');
      const data = await response.json();
      
      if (data.success) {
        setClients(data.data || []);
      }
    } catch (error) {
      console.error('Erro ao carregar clientes:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = () => {
    setIsAuthenticated(true);
    localStorage.setItem('lr_emprestimos_auth', 'true');
    loadClients();
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    localStorage.removeItem('lr_emprestimos_auth');
  };

  const handleClientCreated = (newClient: Client) => {
    setClients(prev => [...prev, newClient]);
  };

  const handleClientUpdated = (updatedClient: Client) => {
    setClients(prev => prev.map(client => 
      client.id === updatedClient.id ? updatedClient : client
    ));
  };

  const handleClientDeleted = (clientId: string) => {
    setClients(prev => prev.filter(client => client.id !== clientId));
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black">
        <div className="text-center">
          <div className="loading mb-4"></div>
          <p className="text-primary">Carregando...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Login onLogin={handleLogin} />;
  }

  const tabs = [
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'cadastro', label: 'Cadastrar Cliente' },
    { id: 'clientes', label: 'Lista de Clientes' }
  ];

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Header */}
      <header className="header">
        <div className="container">
          <div className="header-content">
            <div className="logo">
              <div className="logo-icon">💰</div>
              <h1 className="logo-text">LR Empréstimos</h1>
            </div>
            
            <div className="flex items-center gap-4">
              <span className="text-primary">Administrador</span>
              <button 
                onClick={handleLogout}
                className="btn btn-secondary"
              >
                Sair
              </button>
            </div>
          </div>

          {/* Navegação */}
          <nav className="mb-4">
            <div className="flex justify-between items-center">
              <div className="nav-tabs">
                {tabs.map(tab => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`nav-tab ${activeTab === tab.id ? 'active' : ''}`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
              
              <button 
                onClick={() => {
                  const txtContent = localStorage.getItem('clients_download.txt');
                  if (txtContent) {
                    const blob = new Blob([txtContent], { type: 'text/plain' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `clientes_lr_${new Date().toISOString().split('T')[0]}.txt`;
                    a.click();
                    URL.revokeObjectURL(url);
                  }
                }}
                className="btn btn-primary"
              >
                Exportar TXT
              </button>
            </div>
          </nav>
        </div>
      </header>

      {/* Conteúdo Principal */}
      <main className="container py-6">
        {activeTab === 'dashboard' && (
          <Dashboard 
            clients={clients}
            onClientUpdated={handleClientUpdated}
            onClientDeleted={handleClientDeleted}
          />
        )}
        
        {activeTab === 'cadastro' && (
          <ClientForm onClientCreated={handleClientCreated} />
        )}
        
        {activeTab === 'clientes' && (
          <ClientList 
            clients={clients}
            onClientUpdated={handleClientUpdated}
            onClientDeleted={handleClientDeleted}
          />
        )}
      </main>
    </div>
  );
}