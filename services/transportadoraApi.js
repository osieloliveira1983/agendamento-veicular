import api from './api';

export const listarTransportadoras = async () => {
  try {
    const response = await api.get('/transportadoras');
    return response.data;
  } catch (error) {
    console.error('Erro ao listar transportadoras:', error);
    throw error;
  }
};

export const obterTransportadoraPorId = async (id) => {
  try {
    const response = await api.get(`/transportadoras/${id}`);
    return response.data;
  } catch (error) {
    console.error('Erro ao obter transportadora:', error);
    throw error;
  }
};

export const salvarTransportadora = async (transportadora) => {
  try {
    if (transportadora.id) {
      // Atualizar transportadora existente
      const response = await api.put(`/transportadoras/${transportadora.id}`, transportadora);
      return response.data;
    } else {
      // Criar nova transportadora
      const response = await api.post('/transportadoras', transportadora);
      return response.data;
    }
  } catch (error) {
    console.error('Erro ao salvar transportadora:', error);
    throw error;
  }
};

export const excluirTransportadora = async (id) => {
  try {
    const response = await api.delete(`/transportadoras/${id}`);
    return response.data;
  } catch (error) {
    console.error('Erro ao excluir transportadora:', error);
    throw error;
  }
};

export const verificarCnpjExistente = async (cnpj, id = null) => {
  try {
    const response = await api.get(`/transportadoras/verificar-cnpj/${cnpj}`, {
      params: { id }
    });
    return response.data;
  } catch (error) {
    console.error('Erro ao verificar CNPJ:', error);
    throw error;
  }
};