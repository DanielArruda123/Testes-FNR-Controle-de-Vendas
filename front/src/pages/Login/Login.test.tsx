import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import '@testing-library/jest-dom';
import Login from './Login';
import * as AuthContext from '../../contexts/AuthContext';
//CT003 e CT004
// Dublê do Contexto de Autenticação (para não disparar requests reais)
jest.mock('../../contexts/AuthContext', () => ({
  useAuth: jest.fn()
}));

const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

describe('Módulo Login (US02)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('[CT003] Login com Credenciais Válidas (Fluxo Positivo)', async () => {
    const loginMock = jest.fn().mockResolvedValue(true);
    jest.spyOn(AuthContext, 'useAuth').mockReturnValue({ login: loginMock } as any);

    render(<BrowserRouter><Login /></BrowserRouter>);

    fireEvent.change(screen.getByPlaceholderText(/seu@email.com/i), { target: { value: 'admin@vendas.com' } });
    fireEvent.change(screen.getByPlaceholderText(/••••••••/i), { target: { value: 'admin123' } });
    
    fireEvent.click(screen.getByRole('button', { name: /entrar/i }));

    await waitFor(() => {
      expect(loginMock).toHaveBeenCalledWith('admin@vendas.com', 'admin123');
    });
    expect(mockNavigate).toHaveBeenCalledWith('/dashboard');
  });

  test('[CT004] Bloqueio de Acesso com Credenciais Inválidas (Fluxo Negativo)', async () => {
    const loginMock = jest.fn().mockRejectedValue(new Error('Auth failed'));
    jest.spyOn(AuthContext, 'useAuth').mockReturnValue({ login: loginMock } as any);

    render(<BrowserRouter><Login /></BrowserRouter>);

    fireEvent.change(screen.getByPlaceholderText(/seu@email.com/i), { target: { value: 'errado@email.com' } });
    fireEvent.change(screen.getByPlaceholderText(/••••••••/i), { target: { value: '0000' } });
    
    fireEvent.click(screen.getByRole('button', { name: /entrar/i }));

    expect(await screen.findByText(/Email ou senha inválidos/i)).toBeInTheDocument();
    expect(mockNavigate).not.toHaveBeenCalled();
  });
});