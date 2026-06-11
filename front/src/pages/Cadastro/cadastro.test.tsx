import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import '@testing-library/jest-dom';
import Cadastro from './Cadastro';
import api from '../../services/api';
//CT001, CT002 e CT011
// Cria o "dublê" da API

jest.mock('../../services/api', () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
    patch: jest.fn(),
    delete: jest.fn()
  }
}));

const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

describe('Módulo Cadastro (US01 e US04)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('[CT001] Cadastro de Usuário com Sucesso (Fluxo Positivo)', async () => {
    // Simula a API devolvendo sucesso
    (api.post as jest.Mock).mockResolvedValueOnce({ data: { message: 'Criado' } });
    
    render(<BrowserRouter><Cadastro /></BrowserRouter>);
    
    fireEvent.change(screen.getByPlaceholderText(/seu nome/i), { target: { value: 'João Silva' } });
    fireEvent.change(screen.getByPlaceholderText(/seu@email.com/i), { target: { value: 'joao@email.com' } });
    fireEvent.change(screen.getByPlaceholderText(/Mínimo 6 caracteres/i), { target: { value: '123456' } });
    fireEvent.change(screen.getByPlaceholderText(/Repita a senha/i), { target: { value: '123456' } });
    
    fireEvent.click(screen.getByRole('button', { name: /cadastrar/i }));
    
    await waitFor(() => {
      expect(screen.getByText(/Cadastro realizado com sucesso/i)).toBeInTheDocument();
    });
    expect(api.post).toHaveBeenCalledWith('/cadastro', { nome: 'João Silva', email: 'joao@email.com', senha: '123456' });
  });

  test('[CT002] Erro de Validação de Senhas Diferentes (Fluxo Negativo)', async () => {
    render(<BrowserRouter><Cadastro /></BrowserRouter>);
    
    fireEvent.change(screen.getByPlaceholderText(/seu nome/i), { target: { value: 'Maria' } });
    fireEvent.change(screen.getByPlaceholderText(/seu@email.com/i), { target: { value: 'maria@email.com' } });
    fireEvent.change(screen.getByPlaceholderText(/Mínimo 6 caracteres/i), { target: { value: '123456' } });
    fireEvent.change(screen.getByPlaceholderText(/Repita a senha/i), { target: { value: 'abcdef' } });
    
    fireEvent.click(screen.getByRole('button', { name: /cadastrar/i }));
    
    // API não deve ser chamada e erro deve aparecer
    expect(await screen.findByText(/As senhas não coincidem/i)).toBeInTheDocument();
    expect(api.post).not.toHaveBeenCalled();
  });

  test('[CT011] Cadastro com E-mail Já Existente (Fluxo Negativo)', async () => {
    // Simula a API bloqueando o e-mail (Erro 400)
    (api.post as jest.Mock).mockRejectedValueOnce({ response: { data: { detail: 'Email já cadastrado' } } });
    
    render(<BrowserRouter><Cadastro /></BrowserRouter>);
    
    fireEvent.change(screen.getByPlaceholderText(/seu nome/i), { target: { value: 'Admin' } });
    fireEvent.change(screen.getByPlaceholderText(/seu@email.com/i), { target: { value: 'admin@vendas.com' } });
    fireEvent.change(screen.getByPlaceholderText(/Mínimo 6 caracteres/i), { target: { value: '123456' } });
    fireEvent.change(screen.getByPlaceholderText(/Repita a senha/i), { target: { value: '123456' } });
    
    fireEvent.click(screen.getByRole('button', { name: /cadastrar/i }));
    
    expect(await screen.findByText(/Email já cadastrado/i)).toBeInTheDocument();
  });
});