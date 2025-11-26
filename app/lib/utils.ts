import { Client } from './types';

const CLIENTS_FILE = 'clients.txt';

export async function readClientsFile(): Promise<Client[]> {
  try {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem(CLIENTS_FILE);
      return stored ? JSON.parse(stored) : [];
    }
    return [];
  } catch (error) {
    console.error('Erro ao ler arquivo:', error);
    return [];
  }
}

export async function writeClientsFile(clients: Client[]): Promise<boolean> {
  try {
    if (typeof window !== 'undefined') {
      localStorage.setItem(CLIENTS_FILE, JSON.stringify(clients));
      const txtContent = generateTxtContent(clients);
      localStorage.setItem('clients_download.txt', txtContent);
    }
    return true;
  } catch (error) {
    console.error('Erro ao salvar arquivo:', error);
    return false;
  }
}

export function generateTxtContent(clients: Client[]): string {
  let content = "LR Empréstimos - Lista de Clientes\n";
  content += `Gerado em: ${new Date().toLocaleString('pt-BR')}\n`;
  content += "=".repeat(50) + "\n\n";

  clients.forEach((client: Client, index: number) => {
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
    content += "-".repeat(30) + "\n\n";
  });

  return content;
}

export function generateClientId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}