import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const DATA_FILE = path.join(process.cwd(), 'data', 'clientes.txt');

// Garantir que o diretório existe
function ensureDataDirectory() {
  const dataDir = path.dirname(DATA_FILE);
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
}

// Ler clientes do arquivo TXT
function readClientsFromFile(): any[] {
  try {
    ensureDataDirectory();
    if (!fs.existsSync(DATA_FILE)) {
      return [];
    }
    
    const content = fs.readFileSync(DATA_FILE, 'utf-8');
    if (!content.trim()) {
      return [];
    }
    
    return JSON.parse(content);
  } catch (error) {
    console.error('Erro ao ler arquivo:', error);
    return [];
  }
}

// Escrever clientes no arquivo TXT
function writeClientsToFile(clients: any[]): boolean {
  try {
    ensureDataDirectory();
    fs.writeFileSync(DATA_FILE, JSON.stringify(clients, null, 2), 'utf-8');
    
    // Também criar uma versão em formato legível
    const readableContent = generateReadableTxtContent(clients);
    const readableFile = path.join(process.cwd(), 'data', 'clientes_legivel.txt');
    fs.writeFileSync(readableFile, readableContent, 'utf-8');
    
    return true;
  } catch (error) {
    console.error('Erro ao salvar arquivo:', error);
    return false;
  }
}

// Gerar conteúdo legível para TXT
function generateReadableTxtContent(clients: any[]): string {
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
}

export async function GET() {
  try {
    const clients = readClientsFromFile();
    return NextResponse.json({ success: true, data: clients });
  } catch (error) {
    return NextResponse.json({ 
      success: false, 
      message: 'Erro ao carregar dados' 
    }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const clients = await request.json();
    const saved = writeClientsToFile(clients);
    
    if (saved) {
      return NextResponse.json({ 
        success: true, 
        message: 'Dados salvos com sucesso' 
      });
    } else {
      return NextResponse.json({ 
        success: false, 
        message: 'Erro ao salvar dados' 
      }, { status: 500 });
    }
  } catch (error) {
    return NextResponse.json({ 
      success: false, 
      message: 'Erro ao processar requisição' 
    }, { status: 500 });
  }
}