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

interface RouteParams {
  params: {
    id: string;
  };
}

// Funções para ler/escrever do arquivo (mesmas do route.ts)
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

export async function PUT(request: NextRequest, { params }: RouteParams) {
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

    const clients = await readClientsFromStorage();
    const clientIndex = clients.findIndex((c: Client) => c.id === params.id);

    if (clientIndex === -1) {
      const response: ApiResponse = {
        success: false,
        message: 'Cliente não encontrado'
      };
      return NextResponse.json(response, { status: 404 });
    }

    const cpfExists = clients.some((client: Client) => client.cpf === cpf && client.id !== params.id);
    if (cpfExists) {
      const response: ApiResponse = {
        success: false,
        message: 'CPF já cadastrado em outro cliente'
      };
      return NextResponse.json(response, { status: 400 });
    }

    clients[clientIndex] = {
      ...clients[clientIndex],
      nome,
      cpf,
      dataNascimento,
      endereco,
      tipoAssinatura,
      banco,
      dataEmprestimo,
      dataPagamento
    };

    const saved = await writeClientsToStorage(clients);

    if (!saved) {
      throw new Error('Erro ao atualizar cliente');
    }

    const response: ApiResponse<Client> = {
      success: true,
      data: clients[clientIndex],
      message: 'Cliente atualizado com sucesso'
    };

    return NextResponse.json(response);
  } catch (error) {
    const response: ApiResponse = {
      success: false,
      message: 'Erro ao atualizar cliente'
    };
    return NextResponse.json(response, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const clients = await readClientsFromStorage();
    const clientIndex = clients.findIndex((c: Client) => c.id === params.id);

    if (clientIndex === -1) {
      const response: ApiResponse = {
        success: false,
        message: 'Cliente não encontrado'
      };
      return NextResponse.json(response, { status: 404 });
    }

    const deletedClient = clients.splice(clientIndex, 1)[0];
    const saved = await writeClientsToStorage(clients);

    if (!saved) {
      throw new Error('Erro ao excluir cliente');
    }

    const response: ApiResponse = {
      success: true,
      message: 'Cliente excluído com sucesso'
    };

    return NextResponse.json(response);
  } catch (error) {
    const response: ApiResponse = {
      success: false,
      message: 'Erro ao excluir cliente'
    };
    return NextResponse.json(response, { status: 500 });
  }
}