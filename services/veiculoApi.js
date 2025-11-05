import api from './api';

/**
 * Serviços para gerenciamento de veículos
 */

/**
 * Lista todos os veículos
 * @returns {Promise<Array>} Lista de veículos
 */
export const listarVeiculos = async () => {
  try {
    console.log('Buscando lista de veículos...');
    const response = await api.get('/veiculos');
    console.log('Veículos carregados com sucesso:', response.data);
    return response.data;
  } catch (error) {
    console.error('Erro ao listar veículos:', error);
    
    // Tratamento detalhado de erros
    if (error.response) {
      // Erro da API
      console.error('Status:', error.response.status);
      console.error('Dados do erro:', error.response.data);
      
      if (error.response.status === 404) {
        throw new Error('Endpoint de veículos não encontrado. Verifique a configuração da API.');
      } else if (error.response.status === 500) {
        throw new Error('Erro interno do servidor. Tente novamente mais tarde.');
      } else {
        throw new Error(error.response.data?.message || `Erro ${error.response.status} ao carregar veículos`);
      }
    } else if (error.request) {
      // Erro de rede
      console.error('Erro de rede:', error.request);
      throw new Error('Erro de conexão. Verifique sua internet e tente novamente.');
    } else {
      // Outros erros
      throw new Error(error.message || 'Erro desconhecido ao carregar veículos');
    }
  }
};

/**
 * Busca um veículo pelo ID
 * @param {number} id - ID do veículo
 * @returns {Promise<Object>} Dados do veículo
 */
export const buscarVeiculoPorId = async (id) => {
  try {
    if (!id) {
      throw new Error('ID do veículo é obrigatório');
    }

    console.log(`Buscando veículo com ID: ${id}`);
    const response = await api.get(`/veiculos/${id}`);
    console.log('Veículo encontrado:', response.data);
    return response.data;
  } catch (error) {
    console.error(`Erro ao buscar veículo com ID ${id}:`, error);
    
    if (error.response) {
      if (error.response.status === 404) {
        throw new Error('Veículo não encontrado');
      }
      throw new Error(error.response.data?.message || `Erro ${error.response.status} ao buscar veículo`);
    }
    throw error;
  }
};

/**
 * Salva um veículo (cria ou atualiza)
 * @param {Object} veiculo - Dados do veículo
 * @returns {Promise<Object>} Veículo salvo
 */
export const salvarVeiculo = async (veiculo) => {
  try {
    if (!veiculo) {
      throw new Error('Dados do veículo são obrigatórios');
    }

    console.log('Salvando veículo:', veiculo);

    // Validações básicas antes do envio
    if (!veiculo.clienteid) {
      throw new Error('ID do cliente é obrigatório');
    }
    if (!veiculo.marca) {
      throw new Error('Marca é obrigatória');
    }
    if (!veiculo.modelo) {
      throw new Error('Modelo é obrigatório');
    }
    if (!veiculo.placacavalo) {
      throw new Error('Placa do cavalo é obrigatória');
    }
    if (!veiculo.ano) {
      throw new Error('Ano é obrigatório');
    }

    let response;
    
    if (veiculo.id) {
      // Atualizar veículo existente
      console.log(`Atualizando veículo existente ID: ${veiculo.id}`);
      response = await api.put(`/veiculos/${veiculo.id}`, veiculo);
      console.log('Veículo atualizado com sucesso:', response.data);
    } else {
      // Criar novo veículo
      console.log('Criando novo veículo');
      response = await api.post('/veiculos', veiculo);
      console.log('Veículo criado com sucesso:', response.data);
    }
    
    return response.data;
  } catch (error) {
    console.error('Erro ao salvar veículo:', error);
    
    // Tratamento detalhado de erros
    if (error.response) {
      const status = error.response.status;
      const data = error.response.data;
      
      console.error('Status do erro:', status);
      console.error('Dados do erro:', data);
      
      switch (status) {
        case 400:
          // Bad Request - Dados inválidos
          if (data.errors) {
            // Erros de validação do backend
            const erros = Object.values(data.errors).flat();
            throw new Error(`Erros de validação: ${erros.join(', ')}`);
          } else if (data.message) {
            throw new Error(data.message);
          } else {
            throw new Error('Dados inválidos enviados para o servidor');
          }
          
        case 409:
          // Conflict - Veículo já existe (provavelmente placa duplicada)
          throw new Error(data.message || 'Já existe um veículo com esta placa');
          
        case 404:
          // Not Found - Cliente não existe
          throw new Error('Cliente associado não encontrado');
          
        case 500:
          // Internal Server Error
          throw new Error('Erro interno do servidor. Tente novamente mais tarde.');
          
        default:
          throw new Error(data.message || `Erro ${status} ao salvar veículo`);
      }
    } else if (error.request) {
      // Erro de rede
      throw new Error('Erro de conexão com o servidor. Verifique sua internet e tente novamente.');
    } else {
      // Outros erros
      throw new Error(error.message || 'Erro desconhecido ao salvar veículo');
    }
  }
};

/**
 * Exclui um veículo pelo ID
 * @param {number} id - ID do veículo
 * @returns {Promise<Object>} Resposta da exclusão
 */
export const excluirVeiculo = async (id) => {
  try {
    if (!id) {
      throw new Error('ID do veículo é obrigatório');
    }

    console.log(`Excluindo veículo com ID: ${id}`);
    const response = await api.delete(`/veiculos/${id}`);
    console.log('Veículo excluído com sucesso');
    return response.data;
  } catch (error) {
    console.error(`Erro ao excluir veículo com ID ${id}:`, error);
    
    if (error.response) {
      const status = error.response.status;
      const data = error.response.data;
      
      switch (status) {
        case 404:
          throw new Error('Veículo não encontrado');
        case 409:
          throw new Error('Não é possível excluir o veículo pois está vinculado a outros registros');
        case 500:
          throw new Error('Erro interno do servidor ao excluir veículo');
        default:
          throw new Error(data.message || `Erro ${status} ao excluir veículo`);
      }
    }
    throw error;
  }
};

/**
 * Busca veículos por cliente
 * @param {number} clienteId - ID do cliente
 * @returns {Promise<Array>} Lista de veículos do cliente
 */
export const buscarVeiculosPorCliente = async (clienteId) => {
  try {
    if (!clienteId) {
      throw new Error('ID do cliente é obrigatório');
    }

    console.log(`Buscando veículos do cliente ID: ${clienteId}`);
    const response = await api.get(`/veiculos/cliente/${clienteId}`);
    console.log(`Veículos do cliente ${clienteId} carregados:`, response.data);
    return response.data;
  } catch (error) {
    console.error(`Erro ao buscar veículos do cliente ${clienteId}:`, error);
    
    if (error.response) {
      if (error.response.status === 404) {
        // Retorna array vazio se não encontrar veículos
        return [];
      }
      throw new Error(error.response.data?.message || `Erro ${error.response.status} ao buscar veículos do cliente`);
    }
    throw error;
  }
};

/**
 * Busca veículo pela placa
 * @param {string} placa - Placa do veículo (com ou sem formatação)
 * @returns {Promise<Object>} Dados do veículo
 */
export const buscarVeiculoPorPlaca = async (placa) => {
  try {
    if (!placa) {
      throw new Error('Placa é obrigatória');
    }

    // Remove formatação da placa para busca
    const placaLimpa = placa.replace(/[^a-zA-Z0-9]/g, '');
    console.log(`Buscando veículo pela placa: ${placaLimpa}`);
    
    const response = await api.get(`/veiculos/placa/${placaLimpa}`);
    console.log('Veículo encontrado pela placa:', response.data);
    return response.data;
  } catch (error) {
    console.error(`Erro ao buscar veículo pela placa ${placa}:`, error);
    
    if (error.response) {
      if (error.response.status === 404) {
        throw new Error('Veículo não encontrado com esta placa');
      }
      throw new Error(error.response.data?.message || `Erro ${error.response.status} ao buscar veículo`);
    }
    throw error;
  }
};

// Criar um objeto nomeado para exportação padrão
const veiculoApi = {
  listarVeiculos,
  buscarVeiculoPorId,
  salvarVeiculo,
  excluirVeiculo,
  buscarVeiculosPorCliente,
  buscarVeiculoPorPlaca
};

export default veiculoApi;