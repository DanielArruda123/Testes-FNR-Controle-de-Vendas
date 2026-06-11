import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import '@testing-library/jest-dom';
import Clientes from './Clientes';
import api from '../../services/api';
//CT005 ao CT010, CT012 e CT013
// Encontre o jest.mock e substitua por isto:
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

const mockClientes = [
  { id: 1, nome: 'Empresa Beta', cpfCnpj: '111.111.111-11', responsavel: 'José', ativo: true },
  { id: 2, nome: 'Cliente Inativo', cpfCnpj: '000.000.000-00', responsavel: 'Maria', ativo: false }
];

describe('Módulo Clientes (US08 a US11)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (api.get as jest.Mock).mockResolvedValue({ data: mockClientes });
  });

  test('[CT007] Renderização da Lista de Clientes na Tabela', async () => {
    await act(async () => { render(<Clientes />); });
    expect(screen.getByText('Empresa Beta')).toBeInTheDocument();
    expect(screen.getByText('111.111.111-11')).toBeInTheDocument();
  });

  test('[CT008] Filtro de Busca de Clientes (Fluxo Positivo)', async () => {
    await act(async () => { render(<Clientes />); });
    
    const searchInput = screen.getByPlaceholderText('Buscar por nome...');
    await act(async () => {
      fireEvent.change(searchInput, { target: { value: 'Alpha' } });
    });
    
    expect(api.get).toHaveBeenCalledWith(expect.stringContaining('nome=Alpha'));
  });

  test('[CT005] Abertura do Modal de Cadastro de Novo Cliente', async () => {
    await act(async () => { render(<Clientes />); });
    fireEvent.click(screen.getByText('+ Novo Cliente'));
    expect(screen.getByText('Novo Cliente')).toBeInTheDocument();
  });

  test('[CT006] Inserção de Novo Cliente no Sistema (Fluxo Positivo)', async () => {
    (api.post as jest.Mock).mockResolvedValueOnce({ data: { message: 'Criado' } });
    await act(async () => { render(<Clientes />); });
    
    fireEvent.click(screen.getByText('+ Novo Cliente'));
    
    // Seleciona os inputs com base na ordem que são renderizados na tela
    const inputs = screen.getAllByRole('textbox');
    
    fireEvent.change(inputs[1], { target: { value: 'Empresa Alpha' } }); // Nome
    fireEvent.change(inputs[2], { target: { value: '111.222' } }); // CPF/CNPJ
    fireEvent.change(inputs[3], { target: { value: 'Carlos' } }); // Responsável

    fireEvent.click(screen.getByText('Salvar'));

    await waitFor(() => {
      expect(api.post).toHaveBeenCalledWith('/clientes', expect.objectContaining({
        nome: 'Empresa Alpha',
        cpfCnpj: '111.222',
        responsavel: 'Carlos'
      }));
    });
  });

  test('[CT013] Erro ao Salvar Cliente sem Campos Obrigatórios (Fluxo Negativo)', async () => {
    (api.post as jest.Mock).mockRejectedValueOnce({ response: { data: { detail: 'Dados inválidos' } } });
    await act(async () => { render(<Clientes />); });
    
    fireEvent.click(screen.getByText('+ Novo Cliente'));
    
    const inputs = screen.getAllByRole('textbox');
    fireEvent.change(inputs[1], { target: { value: 'Empresa Alpha' } }); // Preenche apenas o Nome
    
    fireEvent.click(screen.getByText('Salvar'));
    
    expect(await screen.findByText('Dados inválidos')).toBeInTheDocument();
  });

  test('[CT009] Edição de Cliente Existente (Fluxo Positivo)', async () => {
    (api.put as jest.Mock).mockResolvedValueOnce({ data: { message: 'Atualizado' } });
    await act(async () => { render(<Clientes />); });
    
    const editButtons = screen.getAllByText('Editar');
    fireEvent.click(editButtons[0]); // Edita a Empresa Beta
    
    const inputs = screen.getAllByRole('textbox');
    fireEvent.change(inputs[3], { target: { value: 'Ana' } }); // Muda o campo Responsável
    
    fireEvent.click(screen.getByText('Salvar'));
    
    await waitFor(() => {
      expect(api.put).toHaveBeenCalledWith('/clientes/1', expect.objectContaining({
        responsavel: 'Ana'
      }));
    });
  });

  test('[CT010] Inativação Lógica de um Cliente (Fluxo Positivo)', async () => {
    (api.patch as jest.Mock).mockResolvedValueOnce({});
    await act(async () => { render(<Clientes />); });
    
    fireEvent.click(screen.getByText('Inativar'));
    
    await waitFor(() => {
      expect(api.patch).toHaveBeenCalledWith('/clientes/1/inativar');
    });
  });

  test('[CT012] Reativação Lógica de um Cliente (Fluxo Positivo)', async () => {
    (api.patch as jest.Mock).mockResolvedValueOnce({});
    await act(async () => { render(<Clientes />); });
    
    // Clica no checkbox para revelar inativos
    const showInactive = screen.getByLabelText(/Mostrar inativos/i);
    await act(async () => {
      fireEvent.click(showInactive);
    });
    
    fireEvent.click(screen.getByText('Reativar'));
    
    await waitFor(() => {
      expect(api.patch).toHaveBeenCalledWith('/clientes/2/reativar');
    });
  });
});