import React, { useState, useEffect } from 'react';
import Menu from './Menu';
import { listarAgendamentos, excluirAgendamento, salvarAgendamento } from '../services/agendamentoApi';
import { listarVeiculos } from '../services/veiculoApi';
import { listarFuncionarios } from '../services/funcionarioApi';
import { listarTransportadoras } from '../services/transportadoraApi';
import { listarClientes } from '../services/clienteApi';
import '../css/paginasComuns.css';
import '../css/agendamento.css';

const Agendamento = () => {
  const [agendamentos, setAgendamentos] = useState([]);
  const [veiculos, setVeiculos] = useState([]);
  const [funcionarios, setFuncionarios] = useState([]);
  const [transportadoras, setTransportadoras] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingDados, setLoadingDados] = useState(true);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [agendamentoAtual, setAgendamentoAtual] = useState({
    clienteid: '',
    veiculoid: '',
    nomeservico: '',
    funcionarioid: '',
    transportadoraid: '',
    dataagendamento: '',
    status: '',
    observacoes: ''
  });
  const [mensagem, setMensagem] = useState({ texto: '', tipo: '' });
  const [salvando, setSalvando] = useState(false);
  const [caracteresObservacoes, setCaracteresObservacoes] = useState(0);

  // Caminho da imagem do modal
  const backgroundImage = process.env.PUBLIC_URL + '/images/vialog.png';

  useEffect(() => {
    carregarTodosOsDados();
  }, []);

  useEffect(() => {
    setCaracteresObservacoes(agendamentoAtual.observacoes?.length || 0);
  }, [agendamentoAtual.observacoes]);

  const carregarTodosOsDados = async () => {
    try {
      setLoading(true);
      setLoadingDados(true);
      
      // Carrega todos os dados em paralelo (incluindo clientes)
      const [agendamentosData, veiculosData, funcionariosData, transportadorasData, clientesData] = await Promise.all([
        listarAgendamentos(),
        listarVeiculos(),
        listarFuncionarios(),
        listarTransportadoras(),
        listarClientes()
      ]);

      setAgendamentos(agendamentosData);
      setVeiculos(veiculosData);
      setFuncionarios(funcionariosData);
      setTransportadoras(transportadorasData);
      setClientes(clientesData);
      
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
      setMensagem({ 
        texto: `Erro ao carregar dados: ${error.message}`, 
        tipo: 'erro' 
      });
    } finally {
      setLoading(false);
      setLoadingDados(false);
    }
  };

  const carregarAgendamentos = async () => {
    try {
      setLoading(true);
      const data = await listarAgendamentos();
      setAgendamentos(data);
    } catch (error) {
      console.error('Erro ao carregar agendamentos:', error);
      setMensagem({ 
        texto: `Erro ao carregar agendamentos: ${error.message}`, 
        tipo: 'erro' 
      });
    } finally {
      setLoading(false);
    }
  };

  // Funções para buscar nomes pelos IDs
  const getNomeCliente = (clienteId) => {
    const cliente = clientes.find(c => c.id === parseInt(clienteId));
    return cliente ? `${clienteId} - ${cliente.nome}` : `${clienteId} - Cliente não encontrado`;
  };

  const getNomeVeiculo = (veiculoId) => {
    const veiculo = veiculos.find(v => v.id === parseInt(veiculoId));
    if (veiculo) {
      const marca = veiculo.marca || '';
      const modelo = veiculo.modelo || '';
      return `${veiculoId} - ${marca} ${modelo}`.trim();
    }
    return `${veiculoId} - Veículo não encontrado`;
  };

  const getNomeFuncionario = (funcionarioId) => {
    const funcionario = funcionarios.find(f => f.id === parseInt(funcionarioId));
    return funcionario ? `${funcionarioId} - ${funcionario.nome}` : `${funcionarioId} - Funcionário não encontrado`;
  };

  const getNomeTransportadora = (transportadoraId) => {
    if (!transportadoraId) return '-';
    const transportadora = transportadoras.find(t => t.id === parseInt(transportadoraId));
    return transportadora ? `${transportadoraId} - ${transportadora.nome}` : `${transportadoraId} - Transportadora não encontrada`;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    // Para campos de seleção, extrai apenas o ID numérico
    if (name === 'clienteid' || name === 'veiculoid' || name === 'funcionarioid' || name === 'transportadoraid') {
      // Extrai apenas o ID do valor selecionado (que pode estar no formato "id - nome")
      const id = value.split(' - ')[0];
      setAgendamentoAtual({ ...agendamentoAtual, [name]: id });
      return;
    }
    
    setAgendamentoAtual({ ...agendamentoAtual, [name]: value });
  };

  const validarAgendamento = () => {
    const { clienteid, veiculoid, nomeservico, funcionarioid, dataagendamento, status } = agendamentoAtual;

    if (!clienteid || !veiculoid || !nomeservico || !funcionarioid || !dataagendamento || !status) {
      return 'Todos os campos obrigatórios devem ser preenchidos';
    }

    // Validar data
    const dataAgendamento = new Date(dataagendamento);
    const dataAtual = new Date();
    
    if (dataAgendamento < dataAtual) {
      return 'A data do agendamento não pode ser anterior à data atual';
    }

    // Validar limite de caracteres das observações
    if (agendamentoAtual.observacoes && agendamentoAtual.observacoes.length > 500) {
      return 'As observações não podem ter mais de 500 caracteres';
    }

    return null;
  };

  const prepararDadosParaEnvio = () => {
    const dados = {
      ...agendamentoAtual,
      clienteid: parseInt(agendamentoAtual.clienteid),
      veiculoid: parseInt(agendamentoAtual.veiculoid),
      funcionarioid: parseInt(agendamentoAtual.funcionarioid),
      transportadoraid: agendamentoAtual.transportadoraid ? parseInt(agendamentoAtual.transportadoraid) : null,
      observacoes: agendamentoAtual.observacoes || null
    };

    // Remover id se for novo agendamento
    if (!agendamentoAtual.id) {
      delete dados.id;
    }

    return dados;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const erroValidacao = validarAgendamento();
    if (erroValidacao) {
      setMensagem({ texto: erroValidacao, tipo: 'erro' });
      return;
    }

    setSalvando(true);
    
    try {
      const dadosAgendamento = prepararDadosParaEnvio();
      
      console.log('Enviando dados do agendamento:', dadosAgendamento);
      
      await salvarAgendamento(dadosAgendamento);
      
      setMensagem({ 
        texto: agendamentoAtual.id ? 'Agendamento atualizado com sucesso!' : 'Agendamento cadastrado com sucesso!', 
        tipo: 'sucesso' 
      });
      
      setMostrarFormulario(false);
      setAgendamentoAtual({ 
        clienteid: '',
        veiculoid: '',
        nomeservico: '',
        funcionarioid: '',
        transportadoraid: '',
        dataagendamento: '',
        status: '',
        observacoes: ''
      });
      
      await carregarAgendamentos();
      
    } catch (error) {
      console.error('Erro detalhado ao salvar agendamento:', error);
      
      let mensagemErro = 'Erro ao salvar agendamento';
      
      if (error.response) {
        const status = error.response.status;
        const data = error.response.data;        
        
        console.log('Status do erro:', status);
        console.log('Dados do erro:', data);
        
        if (status === 400) {
          if (data.errors) {
            const erros = Object.values(data.errors).flat();
            mensagemErro = `Erros de validação: ${erros.join(', ')}`;
          } else if (data.message) {
            mensagemErro = data.message;
          }
        } else if (status === 409) {
          mensagemErro = 'Já existe um agendamento para este horário';
        } else if (status === 500) {
          mensagemErro = 'Erro interno do servidor. Tente novamente mais tarde.';
        }
      } else if (error.request) {
        mensagemErro = 'Erro de conexão. Verifique sua internet e tente novamente.';
      }
      
      setMensagem({ texto: mensagemErro, tipo: 'erro' });
    } finally {
      setSalvando(false);
    }
  };

  const handleExcluir = async (id) => {
    if (window.confirm('Tem certeza que deseja excluir este agendamento?')) {
      try {
        await excluirAgendamento(id);
        setMensagem({ texto: 'Agendamento excluído com sucesso!', tipo: 'sucesso' });
        carregarAgendamentos();
      } catch (error) {
        console.error('Erro ao excluir agendamento:', error);
        setMensagem({ 
          texto: `Erro ao excluir agendamento: ${error.message}`, 
          tipo: 'erro' 
        });
      }
    }
  };

  const handleEditar = (agendamento) => {
    console.log('Editando agendamento:', agendamento);
    
    // Formatar a data para o input datetime-local
    const dataFormatada = agendamento.dataagendamento 
      ? new Date(agendamento.dataagendamento).toISOString().slice(0, 16)
      : '';

    setAgendamentoAtual({
      ...agendamento,
      dataagendamento: dataFormatada,
      // Garantir que os campos sejam strings para os inputs
      clienteid: agendamento.clienteid?.toString() || '',
      veiculoid: agendamento.veiculoid?.toString() || '',
      funcionarioid: agendamento.funcionarioid?.toString() || '',
      transportadoraid: agendamento.transportadoraid?.toString() || '',
      observacoes: agendamento.observacoes || ''
    });
    
    setMostrarFormulario(true);
    setMensagem({ texto: '', tipo: '' });
  };

  const formatarData = (dataString) => {
    if (!dataString) return '';
    
    const data = new Date(dataString);
    return data.toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusClass = (status) => {
    if (!status) return '';
    
    const statusLower = status.toLowerCase().replace(/\s+/g, '-');
    
    const statusMap = {
      'agendado': 'agendado',
      'emandamento': 'emAndamento',
      'concluído': 'concluído',
      'cancelado': 'cancelado',
      'pendente': 'pendente'
    };
    
    return statusMap[statusLower] || 'agendado';
  };

  return (
    <>
      <Menu />
      <div className="pagina-container">
        <main className="conteudo">
          <div className="pagina-header">
            <h1>Gestão de Agendamentos</h1>            
            <button 
              className="btn-novo-agendamento"
              onClick={() => {
                setAgendamentoAtual({ 
                  clienteid: '',
                  veiculoid: '',
                  nomeservico: '',
                  funcionarioid: '',
                  transportadoraid: '',
                  dataagendamento: '',
                  status: '',
                  observacoes: ''
                });
                setMostrarFormulario(true);
                setMensagem({ texto: '', tipo: '' });
              }}
              disabled={loadingDados}
            >
              <span>+</span>
              Novo Agendamento
            </button>
          </div>

          {mensagem.texto && (
            <div className={`mensagem ${mensagem.tipo}`}>
              <span>{mensagem.texto}</span>
              <button 
                onClick={() => setMensagem({ texto: '', tipo: '' })}
                className="btn-fechar-mensagem"
              >
                ×
              </button>
            </div>
          )}

          <div className="card-conteudo">
            <div className="tabela-container">
              {loading ? (
                <div className="loading">Carregando agendamentos...</div>
              ) : agendamentos.length === 0 ? (
                <div className="loading">Nenhum agendamento cadastrado</div>
              ) : (
                <table className="tabela-dados">
                  <thead>
                    <tr>
                      <th>Cliente</th>
                      <th>Veículo</th>
                      <th>Serviço</th>
                      <th>Funcionário</th>
                      <th>Transportadora</th>
                      <th>Data Agendamento</th>
                      <th>Status</th>
                      <th>Observações</th>
                      <th>Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {agendamentos.map((agendamento) => (
                      <tr key={agendamento.id}>
                        <td>{getNomeCliente(agendamento.clienteid)}</td>
                        <td>{getNomeVeiculo(agendamento.veiculoid)}</td>
                        <td>{agendamento.nomeservico}</td>
                        <td>{getNomeFuncionario(agendamento.funcionarioid)}</td>
                        <td>{getNomeTransportadora(agendamento.transportadoraid)}</td>
                        <td>{formatarData(agendamento.dataagendamento)}</td>
                        <td>
                          <span className={`status status-${getStatusClass(agendamento.status)}`}>
                            {agendamento.status}
                          </span>
                        </td>
                        <td className="observacoes-cell" title={agendamento.observacoes}>
                          {agendamento.observacoes || '-'}
                        </td>
                        <td>
                          <div className="acoes">
                            <button 
                              className="btn-editar"
                              onClick={() => handleEditar(agendamento)}
                            >
                              Editar
                            </button>
                            <button 
                              className="btn-excluir"
                              onClick={() => handleExcluir(agendamento.id)}
                            >
                              Excluir
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </main>
      </div>

      {/* MODAL COM IMAGEM FOSCA */}
      {mostrarFormulario && (
        <div className="modal-overlay">
          <div 
            className="modal-container" 
            style={{
              background: `
                linear-gradient(rgba(255, 255, 255, 0.30), rgba(255, 255, 255, 0.30)),
                url('${backgroundImage}') center/cover no-repeat
              `,
              backdropFilter: 'blur(2px)'
            }}
          >
            <button 
              className="modal-close" 
              onClick={() => setMostrarFormulario(false)}
            >
              ×
            </button>
            
            <h2 className="modal-title">
              {agendamentoAtual.id ? 'Editar Agendamento' : 'Novo Agendamento'}
            </h2>
            
            <form onSubmit={handleSubmit}>
              <div className="input-group">
                <label htmlFor="clienteid">Cliente *</label>
                <select
                  id="clienteid"
                  name="clienteid"
                  value={agendamentoAtual.clienteid ? `${agendamentoAtual.clienteid} - ${getNomeCliente(agendamentoAtual.clienteid).split(' - ')[1]}` : ''}
                  onChange={handleChange}
                  required
                  className="select-field"
                  disabled={loadingDados}
                >
                  <option value="">Selecione um cliente</option>
                  {clientes.map(cliente => (
                    <option key={cliente.id} value={`${cliente.id} - ${cliente.nome}`}>
                      {cliente.id} - {cliente.nome} {cliente.email ? `(${cliente.email})` : ''}
                    </option>
                  ))}
                </select>
                {loadingDados && <div className="loading-small">Carregando clientes...</div>}
                {clientes.length === 0 && !loadingDados && (
                  <div className="aviso">Nenhum cliente cadastrado</div>
                )}
              </div>

              <div className="input-group">
                <label htmlFor="veiculoid">Veículo *</label>
                <select
                  id="veiculoid"
                  name="veiculoid"
                  value={agendamentoAtual.veiculoid ? `${agendamentoAtual.veiculoid} - ${getNomeVeiculo(agendamentoAtual.veiculoid).split(' - ')[1]}` : ''}
                  onChange={handleChange}
                  required
                  className="select-field"
                  disabled={loadingDados}
                >
                  <option value="">Selecione um veículo</option>
                  {veiculos.map(veiculo => (
                    <option key={veiculo.id} value={`${veiculo.id} - ${veiculo.marca} ${veiculo.modelo}`}>
                      {veiculo.id} - {veiculo.marca} {veiculo.modelo}
                    </option>
                  ))}
                </select>
                {loadingDados && <div className="loading-small">Carregando veículos...</div>}
              </div>

              <div className="input-group">
                <label htmlFor="nomeservico">Nome do Serviço *</label>
                <input
                  id="nomeservico"
                  name="nomeservico"
                  value={agendamentoAtual.nomeservico}
                  onChange={handleChange}
                  required
                  placeholder="Digite o nome do serviço"
                />
              </div>

              <div className="input-group">
                <label htmlFor="funcionarioid">Funcionário *</label>
                <select
                  id="funcionarioid"
                  name="funcionarioid"
                  value={agendamentoAtual.funcionarioid ? `${agendamentoAtual.funcionarioid} - ${getNomeFuncionario(agendamentoAtual.funcionarioid).split(' - ')[1]}` : ''}
                  onChange={handleChange}
                  required
                  className="select-field"
                  disabled={loadingDados}
                >
                  <option value="">Selecione um funcionário</option>
                  {funcionarios.map(funcionario => (
                    <option key={funcionario.id} value={`${funcionario.id} - ${funcionario.nome}`}>
                      {funcionario.id} - {funcionario.nome}
                    </option>
                  ))}
                </select>
                {loadingDados && <div className="loading-small">Carregando funcionários...</div>}
              </div>

              <div className="input-group">
                <label htmlFor="transportadoraid">Transportadora</label>
                <select
                  id="transportadoraid"
                  name="transportadoraid"
                  value={agendamentoAtual.transportadoraid ? `${agendamentoAtual.transportadoraid} - ${getNomeTransportadora(agendamentoAtual.transportadoraid).split(' - ')[1]}` : ''}
                  onChange={handleChange}
                  className="select-field"
                  disabled={loadingDados}
                >
                  <option value="">Selecione uma transportadora (opcional)</option>
                  {transportadoras.map(transportadora => (
                    <option key={transportadora.id} value={`${transportadora.id} - ${transportadora.nome}`}>
                      {transportadora.id} - {transportadora.nome}
                    </option>
                  ))}
                </select>
                {loadingDados && <div className="loading-small">Carregando transportadoras...</div>}
              </div>

              <div className="input-group">
                <label htmlFor="dataagendamento">Data do Agendamento *</label>
                <input
                  id="dataagendamento"
                  type="datetime-local"
                  name="dataagendamento"
                  value={agendamentoAtual.dataagendamento}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="input-group">
  <label htmlFor="status">Status *</label>
  <select
    id="status"
    name="status"
    value={agendamentoAtual.status}
    onChange={handleChange}
    required
    className="select-field"
  >
    <option value="">Selecione o status</option>
    <option value="Agendado">Agendado</option>
    <option value="Em andamento">Em Andamento</option> {/* CORRIGIDO */}
    <option value="Concluído">Concluído</option>
    <option value="Cancelado">Cancelado</option>
    <option value="Pendente">Pendente</option>
  </select>
</div>

              <div className="input-group">
                <label htmlFor="observacoes">
                  Observações 
                  <span style={{fontSize: '12px', color: '#6c757d', marginLeft: '8px'}}>
                    ({caracteresObservacoes}/500 caracteres)
                  </span>
                </label>
                <div className="textarea-container">
                  <textarea
                    id="observacoes"
                    name="observacoes"
                    value={agendamentoAtual.observacoes}
                    onChange={handleChange}
                    placeholder="Digite observações adicionais (opcional)"
                    rows="4"
                    className="textarea-field"
                    maxLength="500"
                  />
                  <div className={`char-counter ${caracteresObservacoes > 400 ? 'warning' : ''}`}>
                    {caracteresObservacoes}/500
                  </div>
                </div>
              </div>

              <div className="form-acoes">
                <button 
                  type="submit" 
                  className={`btn-salvar ${salvando ? 'disabled' : ''}`}
                  disabled={salvando || loadingDados}
                >
                  {salvando ? 'Salvando...' : 'Salvar Agendamento'}
                </button>
                <button 
                  type="button" 
                  className="btn-cancelar"
                  onClick={() => setMostrarFormulario(false)}
                  disabled={salvando}
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default Agendamento;