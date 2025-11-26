'use client';

import { useState } from 'react';
import { Client } from '../lib/types';

interface ClientFormProps {
  onClientCreated: (client: Client) => void;
}

export default function ClientForm({ onClientCreated }: ClientFormProps) {
  const [formData, setFormData] = useState({
    nome: '',
    cpf: '',
    dataNascimento: '',
    endereco: '',
    tipoAssinatura: '',
    banco: '',
    dataEmprestimo: '',
    dataPagamento: ''
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const response = await fetch('/api/clients', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (data.success) {
        setMessage('Cliente cadastrado com sucesso!');
        onClientCreated(data.data);
        setFormData({
          nome: '',
          cpf: '',
          dataNascimento: '',
          endereco: '',
          tipoAssinatura: '',
          banco: '',
          dataEmprestimo: '',
          dataPagamento: ''
        });
      } else {
        setMessage(data.message || 'Erro ao cadastrar cliente');
      }
    } catch (error) {
      setMessage('Erro ao cadastrar cliente');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <div className="card-header">
        <h2 className="card-title">Cadastrar Novo Cliente</h2>
      </div>
      
      <form onSubmit={handleSubmit}>
        {/* Informações Pessoais */}
        <div className="mb-6">
          <h3 className="text-primary font-semibold mb-4 border-b border-border-light pb-2">
            Informações Pessoais
          </h3>
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">
                Nome Completo *
              </label>
              <input
                type="text"
                name="nome"
                value={formData.nome}
                onChange={handleChange}
                className="form-control"
                placeholder="Digite o nome completo"
                required
              />
            </div>
            
            <div className="form-group">
              <label className="form-label">
                CPF *
              </label>
              <input
                type="text"
                name="cpf"
                value={formData.cpf}
                onChange={handleChange}
                className="form-control"
                placeholder="000.000.000-00"
                required
              />
            </div>
            
            <div className="form-group">
              <label className="form-label">
                Data de Nascimento *
              </label>
              <input
                type="date"
                name="dataNascimento"
                value={formData.dataNascimento}
                onChange={handleChange}
                className="form-control"
                required
              />
            </div>
          </div>
        </div>

        {/* Endereço */}
        <div className="mb-6">
          <h3 className="text-primary font-semibold mb-4 border-b border-border-light pb-2">
            Endereço
          </h3>
          <div className="form-group full-width">
            <label className="form-label">
              Endereço Completo *
            </label>
            <textarea
              name="endereco"
              value={formData.endereco}
              onChange={handleChange}
              className="form-control"
              rows={3}
              placeholder="Digite o endereço completo (rua, número, bairro, cidade, estado)"
              required
            />
          </div>
        </div>

        {/* Tipo de Assinatura */}
        <div className="mb-6">
          <h3 className="text-primary font-semibold mb-4 border-b border-border-light pb-2">
            Tipo de Assinatura
          </h3>
          <div className="radio-group">
            <label className="radio-label">
              <input
                type="radio"
                name="tipoAssinatura"
                value="analfabeto"
                checked={formData.tipoAssinatura === 'analfabeto'}
                onChange={handleChange}
                required
              />
              <span>Analfabeto</span>
            </label>
            <label className="radio-label">
              <input
                type="radio"
                name="tipoAssinatura"
                value="digital"
                checked={formData.tipoAssinatura === 'digital'}
                onChange={handleChange}
                required
              />
              <span>Digital</span>
            </label>
          </div>
        </div>

        {/* Informações do Empréstimo */}
        <div className="mb-6">
          <h3 className="text-primary font-semibold mb-4 border-b border-border-light pb-2">
            Informações do Empréstimo
          </h3>
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">
                Banco *
              </label>
              <input
                type="text"
                name="banco"
                value={formData.banco}
                onChange={handleChange}
                className="form-control"
                placeholder="Nome do banco"
                required
              />
            </div>
            
            <div className="form-group">
              <label className="form-label">
                Data do Empréstimo *
              </label>
              <input
                type="date"
                name="dataEmprestimo"
                value={formData.dataEmprestimo}
                onChange={handleChange}
                className="form-control"
                required
              />
            </div>
            
            <div className="form-group">
              <label className="form-label">
                Data do Pagamento *
              </label>
              <input
                type="date"
                name="dataPagamento"
                value={formData.dataPagamento}
                onChange={handleChange}
                className="form-control"
                required
              />
            </div>
          </div>
        </div>

        {/* Mensagens e Botão */}
        {message && (
          <div className={`alert ${message.includes('sucesso') ? 'alert-success' : 'alert-error'} mb-4`}>
            {message}
          </div>
        )}
        
        <div className="flex justify-end gap-4">
          <button
            type="button"
            onClick={() => {
              setFormData({
                nome: '',
                cpf: '',
                dataNascimento: '',
                endereco: '',
                tipoAssinatura: '',
                banco: '',
                dataEmprestimo: '',
                dataPagamento: ''
              });
              setMessage('');
            }}
            className="btn btn-secondary"
            disabled={loading}
          >
            Limpar
          </button>
          
          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary"
          >
            {loading ? (
              <>
                <div className="loading"></div>
                Cadastrando...
              </>
            ) : (
              'Cadastrar Cliente'
            )}
          </button>
        </div>
      </form>
    </div>
  );
}