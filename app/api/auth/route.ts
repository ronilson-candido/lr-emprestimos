import { NextRequest, NextResponse } from 'next/server';

interface AuthRequest {
  username: string;
  password: string;
}

interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
}

const ADMIN_CREDENTIALS = {
  username: 'lremprestimos',
  password: '230719'
};

export async function POST(request: NextRequest) {
  try {
    const body: AuthRequest = await request.json();
    const { username, password } = body;

    if (username === ADMIN_CREDENTIALS.username && password === ADMIN_CREDENTIALS.password) {
      const response: ApiResponse<{ token: string }> = {
        success: true,
        data: { token: 'admin-auth-token' },
        message: 'Login realizado com sucesso'
      };
      return NextResponse.json(response);
    } else {
      const response: ApiResponse = {
        success: false,
        message: 'Credenciais inválidas'
      };
      return NextResponse.json(response, { status: 401 });
    }
  } catch (error) {
    const response: ApiResponse = {
      success: false,
      message: 'Erro no processo de autenticação'
    };
    return NextResponse.json(response, { status: 500 });
  }
}