import { NextRequest, NextResponse } from 'next/server';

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

interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
}

// Funções para ler/escrever do arquivo
async function readClientsFromStorage(): Promise<Client[]> {
  try {
    const response = await fetch(`${getBaseUrl()}/api/storage`, {
      cache: 'no-store'
    });
    const data = await response.json();
    return data.success ? data.data : [];
  } catch (error) {
    console.error('Erro ao ler do storage:', error);
    return [];
  }
}

async function writeClientsToStorage(clients: Client[]): Promise<boolean> {
  try {
    const response = await fetch(`${getBaseUrl()}/api/storage`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(clients),
    });
    const data = await response.json();
    return data.success;
  } catch (error) {
    console.error('Erro ao salvar no storage:', error);
    return false;
  }
}

function getBaseUrl(): string {
  if (process.env.NODE_ENV === 'development') {
    return 'http://localhost:3000';
  }
  return `https://${process.env.VERCEL_URL || 'localhost:3000'}`;
}

function generateClientId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

export async function GET() {
  try {
    const clients = await readClientsFromStorage();
    
    const response: ApiResponse<Client[]> = {
      success: true,
      data: clients
    };
    
    return NextResponse.json(response);
  } catch (error) {
    const response: ApiResponse = {
      success: false,
      message: 'Erro ao buscar clientes'
    };
    return NextResponse.json(response, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      nome,
      cpf,
      dataNascimento,
      endereco,
      tipoAssinatura,
      banco,
      dataEmprestimo,
      dataPagamento
    } = body;

    if (!nome || !cpf || !dataNascimento || !endereco || !tipoAssinatura || !banco || !dataEmprestimo || !dataPagamento) {
      const response: ApiResponse = {
        success: false,
        message: 'Todos os campos são obrigatórios'
      };
      return NextResponse.json(response, { status: 400 });
    }

    const clients = await readClientsFromStorage();
    
    const cpfExists = clients.some((client: Client) => client.cpf === cpf);
    if (cpfExists) {
      const response: ApiResponse = {
        success: false,
        message: 'CPF já cadastrado'
      };
      return NextResponse.json(response, { status: 400 });
    }

    const newClient: Client = {
      id: generateClientId(),
      nome,
      cpf,
      dataNascimento,
      endereco,
      tipoAssinatura,
      banco,
      dataEmprestimo,
      dataPagamento,
      dataCadastro: new Date().toISOString()
    };

    clients.push(newClient);
    const saved = await writeClientsToStorage(clients);

    if (!saved) {
      throw new Error('Erro ao salvar cliente');
    }

    const response: ApiResponse<Client> = {
      success: true,
      data: newClient,
      message: 'Cliente cadastrado com sucesso'
    };

    return NextResponse.json(response, { status: 201 });
  } catch (error) {
    const response: ApiResponse = {
      success: false,
      message: 'Erro ao cadastrar cliente'
    };
    return NextResponse.json(response, { status: 500 });
  }
}