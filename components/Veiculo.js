import React, { useState, useEffect } from 'react';
import Menu from './Menu';
import { listarVeiculos, excluirVeiculo, salvarVeiculo } from '../services/veiculoApi';
import { listarClientes } from '../services/clienteApi'; // Importar serviço de clientes
import '../css/paginasComuns.css';
import '../css/veiculo.css';

const Veiculo = () => {
  const [veiculos, setVeiculos] = useState([]);
  const [clientes, setClientes] = useState([]); // Novo estado para clientes
  const [loading, setLoading] = useState(true);
  const [loadingDados, setLoadingDados] = useState(true);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [veiculoAtual, setVeiculoAtual] = useState({
    clienteid: '',
    marca: '',
    modelo: '',    
    placacavalo: '',
    placacarreta: '',
    ano: ''
  });
  const [mensagem, setMensagem] = useState({ texto: '', tipo: '' });
  const [salvando, setSalvando] = useState(false);

  // Caminho da imagem do modal
  const backgroundImage = process.env.PUBLIC_URL + '/images/vialog.png';

  useEffect(() => {
    carregarTodosOsDados();
  }, []);

  const carregarTodosOsDados = async () => {
    try {
      setLoading(true);
      setLoadingDados(true);
      
      // Carrega todos os dados em paralelo
      const [veiculosData, clientesData] = await Promise.all([
        listarVeiculos(),
        listarClientes()
      ]);

      setVeiculos(veiculosData);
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

  const carregarVeiculos = async () => {
    try {
      setLoading(true);
      const data = await listarVeiculos();
      setVeiculos(data);
    } catch (error) {
      console.error('Erro ao carregar veículos:', error);
      setMensagem({ 
        texto: `Erro ao carregar veículos: ${error.message}`, 
        tipo: 'erro' 
      });
    } finally {
      setLoading(false);
    }
  };

  // Função para buscar nome do cliente pelo ID
  const getNomeCliente = (clienteId) => {
    const cliente = clientes.find(c => c.id === parseInt(clienteId));
    return cliente ? `${clienteId} - ${cliente.nome}` : `${clienteId} - Cliente não encontrado`;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    // Para campo de seleção do cliente, extrai apenas o ID numérico
    if (name === 'clienteid') {
      // Extrai apenas o ID do valor selecionado (que pode estar no formato "id - nome")
      const id = value.split(' - ')[0];
      setVeiculoAtual({ ...veiculoAtual, [name]: id });
      return;
    }
    
    // Formatação em tempo real para placas
    if (name === 'placacavalo' || name === 'placacarreta') {
      const placaLimpa = value.replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
      let placaFormatada = placaLimpa;
      
      if (placaLimpa.length > 3) {
        placaFormatada = placaLimpa.substring(0, 3) + '-' + placaLimpa.substring(3, 7);
      } else if (placaLimpa.length > 0) {
        placaFormatada = placaLimpa;
      }
      
      setVeiculoAtual({ ...veiculoAtual, [name]: placaFormatada });
      return;
    }
    
    // Formatação para ano
    if (name === 'ano') {
      const anoLimpo = value.replace(/\D/g, '');
      let anoFormatado = anoLimpo;
      
      if (anoLimpo.length > 4) {
        anoFormatado = anoLimpo.substring(0, 4);
      }
      
      setVeiculoAtual({ ...veiculoAtual, [name]: anoFormatado });
      return;
    }
    
    setVeiculoAtual({ ...veiculoAtual, [name]: value });
  };

  const validarVeiculo = () => {
    const { clienteid, marca, modelo, placacavalo, placacarreta, ano } = veiculoAtual;

    if (!clienteid || !marca || !modelo || !placacavalo) {
      return 'Todos os campos obrigatórios devem ser preenchidos';
    }

    // Validar placa do cavalo (formato: AAA-0000 ou AAA0A00)
    const placaCavaloLimpa = placacavalo.replace(/-/g, '');
    if (placaCavaloLimpa.length !== 7) {
      return 'Placa do cavalo deve conter 7 caracteres';
    }

    // Validar placa da carreta se for preenchida
    if (placacarreta && placacarreta.trim() !== '') {
      const placaCarretaLimpa = placacarreta.replace(/-/g, '');
      if (placaCarretaLimpa.length !== 7) {
        return 'Placa da carreta deve conter 7 caracteres';
      }
    }

    // Validar ano
    if (!ano || ano.length !== 4) {
      return 'Ano deve conter 4 dígitos';
    }

    const anoNumero = parseInt(ano);
    const anoAtual = new Date().getFullYear();
    if (anoNumero < 1900 || anoNumero > anoAtual + 1) {
      return 'Ano inválido';
    }

    return null;
  };

  const prepararDadosParaEnvio = () => {
    const dados = {
      ...veiculoAtual,
      placacavalo: veiculoAtual.placacavalo.replace(/-/g, ''),
      placacarreta: veiculoAtual.placacarreta ? veiculoAtual.placacarreta.replace(/-/g, '') : '',
      ano: parseInt(veiculoAtual.ano),
      clienteid: parseInt(veiculoAtual.clienteid)
    };

    // Remover id se for novo veículo
    if (!veiculoAtual.id) {
      delete dados.id;
    }

    return dados;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validar dados antes de enviar
    const erroValidacao = validarVeiculo();
    if (erroValidacao) {
      setMensagem({ texto: erroValidacao, tipo: 'erro' });
      return;
    }

    setSalvando(true);
    
    try {
      console.log('Enviando dados do veículo:', veiculoAtual);
      
      // Preparar dados para envio
      const dadosVeiculo = prepararDadosParaEnvio();
      
      console.log('Dados formatados para envio:', dadosVeiculo);      
      
      const veiculoSalvo = await salvarVeiculo(dadosVeiculo);
      console.log('Veículo salvo com sucesso:', veiculoSalvo);
      
      setMensagem({ 
        texto: veiculoAtual.id ? 'Veículo atualizado com sucesso!' : 'Veículo cadastrado com sucesso!', 
        tipo: 'sucesso' 
      });
      
      setMostrarFormulario(false);
      setVeiculoAtual({ 
        clienteid: '',
        marca: '',
        modelo: '',    
        placacavalo: '',
        placacarreta: '',
        ano: ''
      });
      
      // Recarregar a lista de veículos
      await carregarVeiculos();
      
    } catch (error) {
      console.error('Erro detalhado ao salvar veículo:', error);
      
      let mensagemErro = 'Erro ao salvar veículo';
      
      if (error.response) {
        // Erro da API
        const status = error.response.status;
        const data = error.response.data;        
        
        console.log('Status do erro:', status);
        console.log('Dados do erro:', data);
        
        if (status === 400) {
          // Tentar extrair mensagem mais específica do erro
          if (data.errors) {
            // Se for um erro de validação com múltiplos campos
            const erros = Object.values(data.errors).flat();
            mensagemErro = `Erros de validação: ${erros.join(', ')}`;
          } else if (data.message) {
            mensagemErro = data.message;
          } else {
            mensagemErro = 'Dados inválidos. Verifique os campos e tente novamente.';
          }
        } else if (status === 409) {
          mensagemErro = 'Já existe um veículo com esta placa';
        } else if (status === 500) {
          mensagemErro = 'Erro interno do servidor. Tente novamente mais tarde.';
        } else {
          mensagemErro = `Erro ${status}: ${data.message || 'Erro desconhecido'}`;
        }
      } else if (error.request) {
        // Erro de rede
        mensagemErro = 'Erro de conexão. Verifique sua internet e tente novamente.';
      } else {
        // Outros erros
        mensagemErro = error.message || 'Erro desconhecido ao salvar veículo';
      }
      
      setMensagem({ texto: mensagemErro, tipo: 'erro' });
    } finally {
      setSalvando(false);
    }
  };

  const handleExcluir = async (id) => {
    if (window.confirm('Tem certeza que deseja excluir este veículo?')) {
      try {
        await excluirVeiculo(id);
        setMensagem({ texto: 'Veículo excluído com sucesso!', tipo: 'sucesso' });
        carregarVeiculos();
      } catch (error) {
        console.error('Erro ao excluir veículo:', error);
        setMensagem({ 
          texto: `Erro ao excluir veículo: ${error.message}`, 
          tipo: 'erro' 
        });
      }
    }
  };

  const handleEditar = (veiculo) => {
    // Formatar placas para exibição
    const placaCavaloFormatada = veiculo.placacavalo ? 
      veiculo.placacavalo.replace(/([A-Za-z0-9]{3})([A-Za-z0-9]{4})/, '$1-$2') : '';
    
    const placaCarretaFormatada = veiculo.placacarreta ? 
      veiculo.placacarreta.replace(/([A-Za-z0-9]{3})([A-Za-z0-9]{4})/, '$1-$2') : '';
    
    setVeiculoAtual({ 
      ...veiculo, 
      placacavalo: placaCavaloFormatada,
      placacarreta: placaCarretaFormatada,
      clienteid: veiculo.clienteid?.toString() || ''
    });
    setMostrarFormulario(true);
    setMensagem({ texto: '', tipo: '' });
  };

  const formatarPlaca = (placa) => {
    if (!placa) return '';
    
    if (placa.length === 7) {
      return placa.replace(/([A-Za-z0-9]{3})([A-Za-z0-9]{4})/, '$1-$2');
    }
    
    return placa;
  };

  return (
    <>
      <Menu />
      <div className="pagina-container">
        <main className="conteudo">
          <div className="pagina-header">
            <h1>Gestão de Veículos</h1>            
            <button 
              className="btn-novo-veiculo"
              onClick={() => {
                setVeiculoAtual({ 
                  clienteid: '',
                  marca: '',
                  modelo: '',    
                  placacavalo: '',
                  placacarreta: '',
                  ano: ''
                });
                setMostrarFormulario(true);
                setMensagem({ texto: '', tipo: '' });
              }}
              disabled={loadingDados}
            >
              <span>+</span>
              Novo Veículo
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
                <div className="loading">Carregando veículos...</div>
              ) : veiculos.length === 0 ? (
                <div className="loading">Nenhum veículo cadastrado</div>
              ) : (
                <table className="tabela-dados">
                  <thead>
                    <tr>
                      <th>Cliente</th> {/* Alterado de "ID Cliente" para "Cliente" */}
                      <th>Marca</th>
                      <th>Modelo</th>
                      <th>Placa Cavalo</th>
                      <th>Placa Carreta</th>
                      <th>Ano</th>
                      <th>Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {veiculos.map((veiculo) => (
                      <tr key={veiculo.id}>
                        {/* Alterado para mostrar ID e nome do cliente */}
                        <td>{getNomeCliente(veiculo.clienteid)}</td>
                        <td>{veiculo.marca}</td>
                        <td>{veiculo.modelo}</td>
                        <td>{formatarPlaca(veiculo.placacavalo)}</td>
                        <td>{formatarPlaca(veiculo.placacarreta)}</td>
                        <td>{veiculo.ano}</td>
                        <td>
                          <div className="acoes">
                            <button 
                              className="btn-editar"
                              onClick={() => handleEditar(veiculo)}
                            >
                              Editar
                            </button>
                            <button 
                              className="btn-excluir"
                              onClick={() => handleExcluir(veiculo.id)}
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
              {veiculoAtual.id ? 'Editar Veículo' : 'Novo Veículo'}
            </h2>
            
            <form onSubmit={handleSubmit}>
              <div className="input-group">
                <label htmlFor="clienteid">Cliente *</label>
                <select
                  id="clienteid"
                  name="clienteid"
                  value={veiculoAtual.clienteid ? `${veiculoAtual.clienteid} - ${getNomeCliente(veiculoAtual.clienteid).split(' - ')[1]}` : ''}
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
                <label htmlFor="marca">Marca *</label>
                <input
                  id="marca"
                  name="marca"
                  value={veiculoAtual.marca}
                  onChange={handleChange}
                  required
                  placeholder="Digite a marca do veículo"
                />
              </div>

              <div className="input-group">
                <label htmlFor="modelo">Modelo *</label>
                <input
                  id="modelo"
                  name="modelo"
                  value={veiculoAtual.modelo}
                  onChange={handleChange}
                  required
                  placeholder="Digite o modelo do veículo"
                />
              </div>

              <div className="input-group">
                <label htmlFor="placacavalo">Placa do Cavalo *</label>
                <input
                  id="placacavalo"
                  type="text"
                  name="placacavalo"
                  value={veiculoAtual.placacavalo}
                  onChange={handleChange}
                  required
                  placeholder="AAA-0000"
                  maxLength="8"
                  style={{textTransform: 'uppercase'}}
                />
              </div>

              <div className="input-group">
                <label htmlFor="placacarreta">Placa da Carreta</label>
                <input
                  id="placacarreta"
                  name="placacarreta"
                  value={veiculoAtual.placacarreta}
                  onChange={handleChange}
                  placeholder="AAA-0000 (opcional)"
                  maxLength="8"
                  style={{textTransform: 'uppercase'}}
                />
              </div>

              <div className="input-group">
                <label htmlFor="ano">Ano *</label>
                <input
                  id="ano"
                  type="text"
                  name="ano"
                  value={veiculoAtual.ano}
                  onChange={handleChange}
                  required
                  placeholder="2024"
                  maxLength="4"
                />
              </div>

              <div className="form-acoes">
                <button 
                  type="submit" 
                  className={`btn-salvar ${salvando ? 'disabled' : ''}`}
                  disabled={salvando || loadingDados}
                >
                  {salvando ? 'Salvando...' : 'Salvar Veículo'}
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

export default Veiculo;