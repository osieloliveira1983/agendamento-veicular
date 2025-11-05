import api from './api';


// URL base para os endpoints de funcionários
const FUNCIONARIOS_BASE_URL = '/funcionarios';

/**
 * Lista todos os funcionários
 * @returns {Promise<Array>} Array de funcionários
 */
export const listarFuncionarios = async () => {
  try {
    const response = await api.get(FUNCIONARIOS_BASE_URL);
    return response.data;
  } catch (error) {
    console.error('Erro ao listar funcionários:', error);
    throw error;
  }
};

/**
 * Busca um funcionário pelo ID
 * @param {number} id - ID do funcionário
 * @returns {Promise<Object>} Dados do funcionário
 */
export const buscarFuncionarioPorId = async (id) => {
  try {
    const response = await api.get(`${FUNCIONARIOS_BASE_URL}/${id}`);
    return response.data;
  } catch (error) {
    console.error(`Erro ao buscar funcionário com ID ${id}:`, error);
    throw error;
  }
};

/**
 * Busca funcionários por nome
 * @param {string} nome - Nome do funcionário
 * @returns {Promise<Array>} Array de funcionários encontrados
 */
export const buscarFuncionariosPorNome = async (nome) => {
  try {
    const response = await api.get(`${FUNCIONARIOS_BASE_URL}/buscar`, {
      params: { nome }
    });
    return response.data;
  } catch (error) {
    console.error(`Erro ao buscar funcionários por nome "${nome}":`, error);
    throw error;
  }
};

/**
 * Salva um funcionário (cria ou atualiza)
 * @param {Object} funcionario - Dados do funcionário
 * @returns {Promise<Object>} Funcionário salvo
 */
export const salvarFuncionario = async (funcionario) => {
  try {
    let response;
    
    if (funcionario.id) {
      // Atualizar funcionário existente
      response = await api.put(`${FUNCIONARIOS_BASE_URL}/${funcionario.id}`, funcionario);
    } else {
      // Criar novo funcionário
      response = await api.post(FUNCIONARIOS_BASE_URL, funcionario);
    }
    
    return response.data;
  } catch (error) {
    console.error('Erro ao salvar funcionário:', error);
    throw error;
  }
};

/**
 * Exclui um funcionário pelo ID
 * @param {number} id - ID do funcionário
 * @returns {Promise<void>}
 */
export const excluirFuncionario = async (id) => {
  try {
    await api.delete(`${FUNCIONARIOS_BASE_URL}/${id}`);
  } catch (error) {
    console.error(`Erro ao excluir funcionário com ID ${id}:`, error);
    throw error;
  }
};

/**
 * Verifica se um CPF já está cadastrado
 * @param {string} cpf - CPF a ser verificado
 * @param {number} idExcluir - ID do funcionário a ser excluído da verificação (para edição)
 * @returns {Promise<boolean>} True se o CPF já existe
 */
export const verificarCpfExistente = async (cpf, idExcluir = null) => {
  try {
    const response = await api.get(`${FUNCIONARIOS_BASE_URL}/verificar-cpf`, {
      params: { 
        cpf: cpf.replace(/\D/g, ''),
        idExcluir 
      }
    });
    return response.data.existe;
  } catch (error) {
    console.error('Erro ao verificar CPF:', error);
    throw error;
  }
};

/**
 * Busca funcionários por cargo
 * @param {string} cargo - Cargo dos funcionários
 * @returns {Promise<Array>} Array de funcionários do cargo especificado
 */
export const buscarFuncionariosPorCargo = async (cargo) => {
  try {
    const response = await api.get(`${FUNCIONARIOS_BASE_URL}/cargo`, {
      params: { cargo }
    });
    return response.data;
  } catch (error) {
    console.error(`Erro ao buscar funcionários por cargo "${cargo}":`, error);
    throw error;
  }
};

const funcionarioApi = {
  listarFuncionarios,
  buscarFuncionarioPorId,
  buscarFuncionariosPorNome,
  salvarFuncionario,
  excluirFuncionario,
  verificarCpfExistente,
  buscarFuncionariosPorCargo
};

export default funcionarioApi;