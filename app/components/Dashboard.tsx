'use client';

import { useState } from 'react';
import { Client } from '../lib/types';

interface DashboardProps {
  clients: Client[];
  onClientUpdated: (client: Client) => void;
  onClientDeleted: (clientId: string) => void;
}

export default function Dashboard({ clients, onClientUpdated, onClientDeleted }: DashboardProps) {
  const [searchTerm, setSearchTerm] = useState('');

  const totalClients = clients.length;
  
  const today = new Date();
  const activeLoans = clients.filter(client => {
    const paymentDate = new Date(client.dataPagamento);
    return paymentDate >= today;
  }).length;

  const illiterateClients = clients.filter(client => 
    client.tipoAssinatura === 'analfabeto'
  ).length;

  const digitalClients = clients.filter(client => 
    client.tipoAssinatura === 'digital'
  ).length;

  const filteredClients = clients.filter(client =>
    client.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
    client.cpf.includes(searchTerm) ||
    client.banco.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const stats = [
    { label: 'Total de Clientes', value: totalClients },
    { label: 'Empréstimos Ativos', value: activeLoans },
    { label: 'Assinatura Analfabeto', value: illiterateClients },
    { label: 'Assinatura Digital', value: digitalClients },
  ];

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR');
  };

  return (
    <div>
      {/* Estatísticas */}
      <div className="stats-grid">
        {stats.map((stat, index) => (
          <div key={index} className="stat-card">
            <div className="stat-value">{stat.value}</div>
            <div className="stat-label">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Pesquisa */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Pesquisar Clientes</h2>
        </div>
        
        <div className="search-box">
          <input
            type="text"
            placeholder="Pesquisar por nome, CPF ou banco..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="search-input"
          />
        </div>

        {/* Resultados da Pesquisa */}
        {searchTerm && (
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th>Nome</th>
                  <th>CPF</th>
                  <th>Banco</th>
                  <th>Data Empréstimo</th>
                  <th>Data Pagamento</th>
                </tr>
              </thead>
              <tbody>
                {filteredClients.map((client) => (
                  <tr key={client.id}>
                    <td>{client.nome}</td>
                    <td>{client.cpf}</td>
                    <td>{client.banco}</td>
                    <td>{formatDate(client.dataEmprestimo)}</td>
                    <td>{formatDate(client.dataPagamento)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            
            {filteredClients.length === 0 && (
              <div className="p-4 text-center text-muted">
                Nenhum cliente encontrado
              </div>
            )}
          </div>
        )}
      </div>

      {/* Visão Geral */}
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Visão Geral do Sistema</h2>
        </div>
        
        <div className="space-y-4">
          <p className="text-muted">
            Bem-vindo ao sistema de gestão da LR Empréstimos. 
            Utilize as abas acima para navegar entre as funcionalidades.
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-dark rounded border border-border-light">
              <h3 className="text-primary font-semibold mb-2">Funcionalidades Principais</h3>
              <ul className="text-sm text-muted space-y-1">
                <li> Cadastro completo de clientes</li>
                <li> Controle de empréstimos</li>
                <li> Pesquisa avançada</li>
                <li> Exportação de dados</li>
                <li> Estatísticas em tempo real</li>
              </ul>
            </div>
            
            <div className="p-4 bg-dark rounded border border-border-light">
              <h3 className="text-primary font-semibold mb-2">Informações do Sistema</h3>
              <ul className="text-sm text-muted space-y-1">
                <li> Sistema: LR Empréstimos v1.0</li>
                <li> Desenvolvido para gestão completa</li>
                <li> Interface otimizada</li>
                <li> Dados seguros e organizados</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}