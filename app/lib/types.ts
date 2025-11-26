export interface Client {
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

export interface AuthRequest {
  username: string;
  password: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
}