import api from './api';

export const listarAgendamentos = async () => {
  try {
    const response = await api.get('/agendamentos');
    return response.data;
  } catch (error) {
    console.error('Erro ao listar agendamentos:', error);
    throw error;
  }
};

export const buscarAgendamentoPorId = async (id) => {
  try {
    const response = await api.get(`/agendamentos/${id}`);
    return response.data;
  } catch (error) {
    console.error(`Erro ao buscar agendamento ${id}:`, error);
    throw error;
  }
};

export const salvarAgendamento = async (agendamento) => {
  try {
    if (agendamento.id) {
      // Atualizar agendamento existente
      const response = await api.put(`/agendamentos/${agendamento.id}`, agendamento);
      return response.data;
    } else {
      // Criar novo agendamento
      const response = await api.post('/agendamentos', agendamento);
      return response.data;
    }
  } catch (error) {
    console.error('Erro ao salvar agendamento:', error);
    throw error;
  }
};

export const excluirAgendamento = async (id) => {
  try {
    const response = await api.delete(`/agendamentos/${id}`);
    return response.data;
  } catch (error) {
    console.error(`Erro ao excluir agendamento ${id}:`, error);
    throw error;
  }
};

export const buscarAgendamentosPorCliente = async (clienteId) => {
  try {
    const response = await api.get(`/agendamentos/cliente/${clienteId}`);
    return response.data;
  } catch (error) {
    console.error(`Erro ao buscar agendamentos do cliente ${clienteId}:`, error);
    throw error;
  }
};

export const buscarAgendamentosPorVeiculo = async (veiculoId) => {
  try {
    const response = await api.get(`/agendamentos/veiculo/${veiculoId}`);
    return response.data;
  } catch (error) {
    console.error(`Erro ao buscar agendamentos do veículo ${veiculoId}:`, error);
    throw error;
  }
};

export const buscarAgendamentosPorFuncionario = async (funcionarioId) => {
  try {
    const response = await api.get(`/agendamentos/funcionario/${funcionarioId}`);
    return response.data;
  } catch (error) {
    console.error(`Erro ao buscar agendamentos do funcionário ${funcionarioId}:`, error);
    throw error;
  }
};

export const buscarAgendamentosPorData = async (data) => {
  try {
    const response = await api.get(`/agendamentos/data/${data}`);
    return response.data;
  } catch (error) {
    console.error(`Erro ao buscar agendamentos da data ${data}:`, error);
    throw error;
  }
};

export const buscarAgendamentosPorStatus = async (status) => {
  try {
    const response = await api.get(`/agendamentos/status/${status}`);
    return response.data;
  } catch (error) {
    console.error(`Erro ao buscar agendamentos com status ${status}:`, error);
    throw error;
  }
};

export const atualizarStatusAgendamento = async (id, status) => {
  try {
    const response = await api.patch(`/agendamentos/${id}/status`, { status });
    return response.data;
  } catch (error) {
    console.error(`Erro ao atualizar status do agendamento ${id}:`, error);
    throw error;
  }
};

export const verificarDisponibilidade = async (dataAgendamento, funcionarioId, veiculoId) => {
  try {
    const response = await api.post('/agendamentos/disponibilidade', {
      dataAgendamento,
      funcionarioId,
      veiculoId
    });
    return response.data;
  } catch (error) {
    console.error('Erro ao verificar disponibilidade:', error);
    throw error;
  }
};

// Filtros avançados
export const filtrarAgendamentos = async (filtros) => {
  try {
    const response = await api.post('/agendamentos/filtrar', filtros);
    return response.data;
  } catch (error) {
    console.error('Erro ao filtrar agendamentos:', error);
    throw error;
  }
};

// Estatísticas e relatórios
export const obterEstatisticasAgendamentos = async (periodo) => {
  try {
    const response = await api.get(`/agendamentos/estatisticas/${periodo}`);
    return response.data;
  } catch (error) {
    console.error('Erro ao obter estatísticas de agendamentos:', error);
    throw error;
  }
};

export const obterAgendamentosProximos = async (dias = 7) => {
  try {
    const response = await api.get(`/agendamentos/proximos/${dias}`);
    return response.data;
  } catch (error) {
    console.error('Erro ao obter agendamentos próximos:', error);
    throw error;
  }
};

// Exportação de dados
export const exportarAgendamentos = async (filtros = {}) => {
  try {
    const response = await api.post('/agendamentos/exportar', filtros, {
      responseType: 'blob'
    });
    return response.data;
  } catch (error) {
    console.error('Erro ao exportar agendamentos:', error);
    throw error;
  }
};