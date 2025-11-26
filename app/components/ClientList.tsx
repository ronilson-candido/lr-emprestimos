'use client';

import { useState } from 'react';
import { Client } from '../lib/types';

interface ClientListProps {
  clients: Client[];
  onClientUpdated: (client: Client) => void;
  onClientDeleted: (clientId: string) => void;
}

export default function ClientList({ clients, onClientUpdated, onClientDeleted }: ClientListProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [loadingDelete, setLoadingDelete] = useState<string | null>(null);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [loadingEdit, setLoadingEdit] = useState(false);

  const filteredClients = clients.filter(client =>
    client.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
    client.cpf.includes(searchTerm) ||
    client.banco.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleDelete = async (clientId: string, clientName: string) => {
    if (!confirm(`Tem certeza que deseja excluir o cliente "${clientName}"?`)) {
      return;
    }

    setLoadingDelete(clientId);
    
    try {
      const response = await fetch(`/api/clients/${clientId}`, {
        method: 'DELETE',
      });

      const data = await response.json();

      if (data.success) {
        onClientDeleted(clientId);
      } else {
        alert(data.message || 'Erro ao excluir cliente');
      }
    } catch (error) {
      alert('Erro ao excluir cliente');
    } finally {
      setLoadingDelete(null);
    }
  };

  const handleView = (client: Client) => {
    setSelectedClient(client);
    setIsViewModalOpen(true);
  };

  const handleEdit = (client: Client) => {
    setSelectedClient(client);
    setIsEditModalOpen(true);
  };

  const handleUpdateClient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedClient) return;

    setLoadingEdit(true);

    try {
      const formData = new FormData(e.currentTarget as HTMLFormElement);
      const updatedClient = {
        nome: formData.get('nome') as string,
        cpf: formData.get('cpf') as string,
        dataNascimento: formData.get('dataNascimento') as string,
        endereco: formData.get('endereco') as string,
        tipoAssinatura: formData.get('tipoAssinatura') as string,
        banco: formData.get('banco') as string,
        dataEmprestimo: formData.get('dataEmprestimo') as string,
        dataPagamento: formData.get('dataPagamento') as string,
      };

      const response = await fetch(`/api/clients/${selectedClient.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updatedClient),
      });

      const data = await response.json();

      if (data.success) {
        onClientUpdated(data.data);
        setIsEditModalOpen(false);
        setSelectedClient(null);
        alert('Cliente atualizado com sucesso!');
      } else {
        alert(data.message || 'Erro ao atualizar cliente');
      }
    } catch (error) {
      alert('Erro ao atualizar cliente');
    } finally {
      setLoadingEdit(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR');
  };

  const getStatusBadge = (dataPagamento: string) => {
    const today = new Date();
    const paymentDate = new Date(dataPagamento);
    const isActive = paymentDate >= today;
    
    return (
      <span className={`status-badge ${isActive ? 'active' : 'inactive'}`}>
        {isActive ? 'Ativo' : 'Finalizado'}
      </span>
    );
  };

  const getAssinaturaBadge = (tipoAssinatura: string) => {
    return (
      <span className={`assinatura-badge ${tipoAssinatura}`}>
        {tipoAssinatura === 'analfabeto' ? 'Analfabeto' : 'Digital'}
      </span>
    );
  };

  const handleExportTXT = async () => {
    try {
      // Gerar conteúdo TXT a partir dos clients atuais
      const txtContent = generateTxtContent(clients);
      const blob = new Blob([txtContent], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `clientes_lr_${new Date().toISOString().split('T')[0]}.txt`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      alert('Erro ao exportar dados');
    }
  };

  // Função para gerar conteúdo TXT
  const generateTxtContent = (clients: Client[]) => {
    let content = "LR Empréstimos - Lista de Clientes\n";
    content += "=".repeat(50) + "\n";
    content += `Data de geração: ${new Date().toLocaleString('pt-BR')}\n`;
    content += "=".repeat(50) + "\n\n";

    clients.forEach((client, index) => {
      content += `CLIENTE ${index + 1}\n`;
      content += `Nome: ${client.nome}\n`;
      content += `CPF: ${client.cpf}\n`;
      content += `Data de Nascimento: ${client.dataNascimento}\n`;
      content += `Endereço: ${client.endereco}\n`;
      content += `Tipo de Assinatura: ${client.tipoAssinatura}\n`;
      content += `Banco: ${client.banco}\n`;
      content += `Data do Empréstimo: ${client.dataEmprestimo}\n`;
      content += `Data do Pagamento: ${client.dataPagamento}\n`;
      content += `Data de Cadastro: ${new Date(client.dataCadastro).toLocaleString('pt-BR')}\n`;
      content += "-".repeat(40) + "\n\n";
    });

    return content;
  };

  if (clients.length === 0) {
    return (
      <div className="card">
        <div className="card-header">
          <h2 className="card-title">Lista de Clientes</h2>
        </div>
        <div className="text-center py-12">
          <div className="text-muted text-4xl mb-4">📋</div>
          <h3 className="text-lg font-semibold text-muted mb-2">Nenhum cliente cadastrado</h3>
          <p className="text-muted">Comece cadastrando seu primeiro cliente.</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="card">
        <div className="card-header">
          <div>
            <h2 className="card-title">Lista de Clientes</h2>
            <p className="text-muted text-sm">
              {clients.length} cliente(s) cadastrado(s) • {filteredClients.length} resultado(s)
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <div className="text-primary font-semibold">
                {clients.filter(c => new Date(c.dataPagamento) >= new Date()).length} empréstimos ativos
              </div>
              <div className="text-muted text-sm">Status atual</div>
            </div>
            <button 
              onClick={handleExportTXT}
              className="btn btn-primary"
            >
              📥 Exportar TXT
            </button>
          </div>
        </div>

        {/* Barra de Pesquisa e Filtros */}
        <div className="mb-6">
          <div className="search-box">
            <input
              type="text"
              placeholder="🔍 Pesquisar por nome, CPF ou banco..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="btn btn-secondary"
              >
                Limpar
              </button>
            )}
          </div>
          
          {searchTerm && (
            <div className="flex items-center gap-2 mt-2">
              <span className="text-muted text-sm">
                {filteredClients.length} cliente(s) encontrado(s) para "{searchTerm}"
              </span>
            </div>
          )}
        </div>

        {/* Tabela */}
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Cliente</th>
                <th>CPF</th>
                <th>Banco</th>
                <th>Empréstimo</th>
                <th>Status</th>
                <th style={{ width: '280px' }}>Ações</th>
              </tr>
            </thead>
            <tbody>
              {filteredClients.map((client) => (
                <tr key={client.id} className="client-row">
                  <td>
                    <div className="client-info">
                      <div className="client-name">{client.nome}</div>
                      <div className="client-details">
                        {getAssinaturaBadge(client.tipoAssinatura)}
                        <span className="text-muted text-xs">
                          Cadastro: {formatDate(client.dataCadastro)}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div className="font-mono text-sm">{client.cpf}</div>
                  </td>
                  <td>
                    <div className="bank-info">
                      <span className="bank-name">{client.banco}</span>
                    </div>
                  </td>
                  <td>
                    <div className="loan-info">
                      <div className="text-sm">
                        <strong>Contratação:</strong> {formatDate(client.dataEmprestimo)}
                      </div>
                      <div className="text-sm">
                        <strong>Vencimento:</strong> {formatDate(client.dataPagamento)}
                      </div>
                    </div>
                  </td>
                  <td>
                    {getStatusBadge(client.dataPagamento)}
                  </td>
                  <td>
                    <div className="actions">
                      <button
                        onClick={() => handleView(client)}
                        className="btn btn-view btn-sm"
                        title="Visualizar cliente"
                      >
                        👁️ Visualizar
                      </button>
                      <button
                        onClick={() => handleEdit(client)}
                        className="btn btn-edit btn-sm"
                        title="Editar cliente"
                      >
                        ✏️ Editar
                      </button>
                      <button
                        onClick={() => handleDelete(client.id, client.nome)}
                        disabled={loadingDelete === client.id}
                        className="btn btn-danger btn-sm"
                        title="Excluir cliente"
                      >
                        {loadingDelete === client.id ? (
                          <div className="loading"></div>
                        ) : (
                          '🗑️ Excluir'
                        )}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {filteredClients.length === 0 && searchTerm && (
            <div className="text-center py-12">
              <div className="text-muted text-4xl mb-4">🔍</div>
              <h3 className="text-lg font-semibold text-muted mb-2">Nenhum resultado encontrado</h3>
              <p className="text-muted">
                Não encontramos clientes para "{searchTerm}". Tente outros termos.
              </p>
            </div>
          )}
        </div>

        {/* Resumo */}
        <div className="mt-6 p-4 bg-dark rounded border border-border-light">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div>
              <div className="text-primary font-semibold text-lg">{clients.length}</div>
              <div className="text-muted text-sm">Total</div>
            </div>
            <div>
              <div className="text-success font-semibold text-lg">
                {clients.filter(c => new Date(c.dataPagamento) >= new Date()).length}
              </div>
              <div className="text-muted text-sm">Ativos</div>
            </div>
            <div>
              <div className="text-warning font-semibold text-lg">
                {clients.filter(c => c.tipoAssinatura === 'analfabeto').length}
              </div>
              <div className="text-muted text-sm">Analfabetos</div>
            </div>
            <div>
              <div className="text-primary font-semibold text-lg">
                {clients.filter(c => c.tipoAssinatura === 'digital').length}
              </div>
              <div className="text-muted text-sm">Digitais</div>
            </div>
          </div>
        </div>
      </div>

{/* Modal de Visualização */}
{isViewModalOpen && selectedClient && (
  <div className="modal-overlay" onClick={() => setIsViewModalOpen(false)}>
    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
      <button
        className="modal-close"
        onClick={() => setIsViewModalOpen(false)}
        aria-label="Fechar modal"
      >
        ✕
      </button>
      
      <div className="modal-header">
        <h2 className="modal-title">Visualizar Cliente</h2>
      </div>

      <div className="modal-body">
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="form-group">
              <label className="form-label">Nome Completo</label>
              <div className="form-control view-mode">{selectedClient.nome}</div>
            </div>
            <div className="form-group">
              <label className="form-label">CPF</label>
              <div className="form-control view-mode">{selectedClient.cpf}</div>
            </div>
            <div className="form-group">
              <label className="form-label">Data de Nascimento</label>
              <div className="form-control view-mode">{formatDate(selectedClient.dataNascimento)}</div>
            </div>
            <div className="form-group">
              <label className="form-label">Tipo de Assinatura</label>
              <div className="form-control view-mode">
                {selectedClient.tipoAssinatura === 'analfabeto' ? 'Analfabeto' : 'Digital'}
              </div>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Endereço</label>
            <div className="form-control view-mode" style={{ minHeight: '80px' }}>
              {selectedClient.endereco}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="form-group">
              <label className="form-label">Banco</label>
              <div className="form-control view-mode">{selectedClient.banco}</div>
            </div>
            <div className="form-group">
              <label className="form-label">Data do Cadastro</label>
              <div className="form-control view-mode">{formatDate(selectedClient.dataCadastro)}</div>
            </div>
            <div className="form-group">
              <label className="form-label">Data do Empréstimo</label>
              <div className="form-control view-mode">{formatDate(selectedClient.dataEmprestimo)}</div>
            </div>
            <div className="form-group">
              <label className="form-label">Data do Pagamento</label>
              <div className="form-control view-mode">{formatDate(selectedClient.dataPagamento)}</div>
            </div>
          </div>

          <div className="flex justify-end gap-4 mt-6 pt-6 border-t border-border-light">
            <button
              onClick={() => {
                setIsViewModalOpen(false);
                handleEdit(selectedClient);
              }}
              className="btn btn-primary"
            >
              ✏️ Editar Cliente
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
)}

{/* Modal de Edição */}
{isEditModalOpen && selectedClient && (
  <div className="modal-overlay" onClick={() => setIsEditModalOpen(false)}>
    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
      <button
        className="modal-close"
        onClick={() => setIsEditModalOpen(false)}
        aria-label="Fechar modal"
      >
        ✕
      </button>
      
      <form onSubmit={handleUpdateClient}>
        <div className="modal-header">
          <h2 className="modal-title">Editar Cliente</h2>
        </div>

        <div className="modal-body">
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="form-group">
                <label className="form-label">Nome Completo *</label>
                <input
                  type="text"
                  name="nome"
                  defaultValue={selectedClient.nome}
                  className="form-control"
                  required
                />
              </div>
              
              <div className="form-group">
                <label className="form-label">CPF *</label>
                <input
                  type="text"
                  name="cpf"
                  defaultValue={selectedClient.cpf}
                  className="form-control"
                  required
                />
              </div>
              
              <div className="form-group">
                <label className="form-label">Data de Nascimento *</label>
                <input
                  type="date"
                  name="dataNascimento"
                  defaultValue={selectedClient.dataNascimento}
                  className="form-control"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Banco *</label>
                <input
                  type="text"
                  name="banco"
                  defaultValue={selectedClient.banco}
                  className="form-control"
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Endereço *</label>
              <textarea
                name="endereco"
                defaultValue={selectedClient.endereco}
                className="form-control"
                rows={3}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Tipo de Assinatura *</label>
              <div className="radio-group">
                <label className="radio-label">
                  <input
                    type="radio"
                    name="tipoAssinatura"
                    value="analfabeto"
                    defaultChecked={selectedClient.tipoAssinatura === 'analfabeto'}
                    required
                  />
                  <span>Analfabeto</span>
                </label>
                <label className="radio-label">
                  <input
                    type="radio"
                    name="tipoAssinatura"
                    value="digital"
                    defaultChecked={selectedClient.tipoAssinatura === 'digital'}
                    required
                  />
                  <span>Digital</span>
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="form-group">
                <label className="form-label">Data do Empréstimo *</label>
                <input
                  type="date"
                  name="dataEmprestimo"
                  defaultValue={selectedClient.dataEmprestimo}
                  className="form-control"
                  required
                />
              </div>
              
              <div className="form-group">
                <label className="form-label">Data do Pagamento *</label>
                <input
                  type="date"
                  name="dataPagamento"
                  defaultValue={selectedClient.dataPagamento}
                  className="form-control"
                  required
                />
              </div>
            </div>

            <div className="flex justify-end gap-4 mt-6 pt-6 border-t border-border-light">
              <button
                type="button"
                onClick={() => setIsEditModalOpen(false)}
                className="btn btn-secondary"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={loadingEdit}
                className="btn btn-primary"
              >
                {loadingEdit ? (
                  <>
                    <div className="loading"></div>
                    Salvando...
                  </>
                ) : (
                  '💾 Salvar Alterações'
                )}
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  </div>
)}
    </>
  );
}