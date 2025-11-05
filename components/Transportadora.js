import React, { useState, useEffect } from 'react';
import Menu from './Menu';
import { listarTransportadoras, excluirTransportadora, salvarTransportadora } from '../services/transportadoraApi';
import '../css/paginasComuns.css';
import '../css/transportadora.css';

const Transportadora = () => {
  const [transportadoras, setTransportadoras] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [transportadoraAtual, setTransportadoraAtual] = useState({
    nome: '',
    cnpj: '',    
    telefone: '',
    email: '',
    endereco: '',
    datacadastro: ''
  });
  const [mensagem, setMensagem] = useState({ texto: '', tipo: '' });
  const [salvando, setSalvando] = useState(false);

  // Caminho da imagem do modal
  const backgroundImage = process.env.PUBLIC_URL + '/images/vialog.png';

  useEffect(() => {
    carregarTransportadoras();
  }, []);

  const carregarTransportadoras = async () => {
    try {
      setLoading(true);
      const data = await listarTransportadoras();
      setTransportadoras(data);
    } catch (error) {
      console.error('Erro ao carregar transportadoras:', error);
      setMensagem({ 
        texto: `Erro ao carregar transportadoras: ${error.message}`, 
        tipo: 'erro' 
      });
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    // Formatação em tempo real para CNPJ e Telefone
    if (name === 'cnpj') {
      const cnpjLimpo = value.replace(/\D/g, '');
      let cnpjFormatado = cnpjLimpo;
      
      if (cnpjLimpo.length <= 14) {
        if (cnpjLimpo.length > 12) {
          cnpjFormatado = cnpjLimpo.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, '$1.$2.$3/$4-$5');
        } else if (cnpjLimpo.length > 8) {
          cnpjFormatado = cnpjLimpo.replace(/(\d{2})(\d{3})(\d{3})(\d{4})/, '$1.$2.$3/$4');
        } else if (cnpjLimpo.length > 5) {
          cnpjFormatado = cnpjLimpo.replace(/(\d{2})(\d{3})(\d{3})/, '$1.$2.$3');
        } else if (cnpjLimpo.length > 2) {
          cnpjFormatado = cnpjLimpo.replace(/(\d{2})(\d{3})/, '$1.$2');
        }
      }
      
      setTransportadoraAtual({ ...transportadoraAtual, [name]: cnpjFormatado });
      return;
    }
    
    if (name === 'telefone') {
      const telefoneLimpo = value.replace(/\D/g, '');
      let telefoneFormatado = telefoneLimpo;
      
      if (telefoneLimpo.length === 11) {
        telefoneFormatado = telefoneLimpo.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
      } else if (telefoneLimpo.length === 10) {
        telefoneFormatado = telefoneLimpo.replace(/(\d{2})(\d{4})(\d{4})/, '($1) $2-$3');
      } else if (telefoneLimpo.length > 6) {
        telefoneFormatado = telefoneLimpo.replace(/(\d{2})(\d{4})(\d{0,4})/, '($1) $2-$3');
      } else if (telefoneLimpo.length > 2) {
        telefoneFormatado = telefoneLimpo.replace(/(\d{2})(\d{0,5})/, '($1) $2');
      }
      
      setTransportadoraAtual({ ...transportadoraAtual, [name]: telefoneFormatado });
      return;
    }

    if (name === 'datacadastro') {
      // Formatação para data (DD/MM/AAAA)
      const dataLimpa = value.replace(/\D/g, '');
      let dataFormatada = dataLimpa;
      
      if (dataLimpa.length <= 8) {
        if (dataLimpa.length > 4) {
          dataFormatada = dataLimpa.replace(/(\d{2})(\d{2})(\d{4})/, '$1/$2/$3');
        } else if (dataLimpa.length > 2) {
          dataFormatada = dataLimpa.replace(/(\d{2})(\d{2})/, '$1/$2');
        }
      }
      
      setTransportadoraAtual({ ...transportadoraAtual, [name]: dataFormatada });
      return;
    }
    
    setTransportadoraAtual({ ...transportadoraAtual, [name]: value });
  };

  const validarTransportadora = () => {
    const { nome, cnpj, telefone, email, endereco, datacadastro } = transportadoraAtual;

    if (!nome || !cnpj || !telefone || !email || !endereco) {
      return 'Todos os campos obrigatórios devem ser preenchidos';
    }

    // Validar formato do CNPJ (apenas números, 14 dígitos)
    const cnpjLimpo = cnpj.replace(/\D/g, '');
    if (cnpjLimpo.length !== 14) {
      return 'CNPJ deve conter 14 dígitos';
    }

    // Validar telefone (mínimo 10 dígitos)
    const telefoneLimpo = telefone.replace(/\D/g, '');
    if (telefoneLimpo.length < 10) {
      return 'Telefone deve conter pelo menos 10 dígitos';
    }

    // Validar email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return 'E-mail inválido';
    }

    // Validar data se for preenchida
    if (datacadastro && datacadastro.trim() !== '') {
      const dataLimpa = datacadastro.replace(/\D/g, '');
      if (dataLimpa.length !== 8) {
        return 'Data de cadastro deve conter 8 dígitos (DD/MM/AAAA)';
      }
      
      // Validar se é uma data válida
      const dia = parseInt(dataLimpa.substring(0, 2));
      const mes = parseInt(dataLimpa.substring(2, 4)) - 1;
      const ano = parseInt(dataLimpa.substring(4, 8));
      
      const dataObj = new Date(ano, mes, dia);
      if (dataObj.getDate() !== dia || dataObj.getMonth() !== mes || dataObj.getFullYear() !== ano) {
        return 'Data de cadastro inválida';
      }
    }

    return null;
  };

  const prepararDadosParaEnvio = () => {
    const dados = {
      ...transportadoraAtual,
      cnpj: transportadoraAtual.cnpj.replace(/\D/g, ''),
      telefone: transportadoraAtual.telefone.replace(/\D/g, ''),
    };

    // Formatar data para envio (AAAA-MM-DD)
    if (transportadoraAtual.datacadastro && transportadoraAtual.datacadastro.trim() !== '') {
      const dataLimpa = transportadoraAtual.datacadastro.replace(/\D/g, '');
      if (dataLimpa.length === 8) {
        const dia = dataLimpa.substring(0, 2);
        const mes = dataLimpa.substring(2, 4);
        const ano = dataLimpa.substring(4, 8);
        dados.datacadastro = `${ano}-${mes}-${dia}`;
      }
    }

    // Remover id se for nova transportadora
    if (!transportadoraAtual.id) {
      delete dados.id;
      // Se não for edição e não tiver data, usar data atual
      if (!dados.datacadastro) {
        dados.datacadastro = new Date().toISOString().split('T')[0];
      }
    }

    return dados;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validar dados antes de enviar
    const erroValidacao = validarTransportadora();
    if (erroValidacao) {
      setMensagem({ texto: erroValidacao, tipo: 'erro' });
      return;
    }

    setSalvando(true);
    
    try {
      console.log('Enviando dados da transportadora:', transportadoraAtual);
      
      // Preparar dados para envio
      const dadosTransportadora = prepararDadosParaEnvio();
      
      console.log('Dados formatados para envio:', dadosTransportadora);      
      
      const transportadoraSalva = await salvarTransportadora(dadosTransportadora);
      console.log('Transportadora salva com sucesso:', transportadoraSalva);
      
      setMensagem({ 
        texto: transportadoraAtual.id ? 'Transportadora atualizada com sucesso!' : 'Transportadora cadastrada com sucesso!', 
        tipo: 'sucesso' 
      });
      
      setMostrarFormulario(false);
      setTransportadoraAtual({ 
        nome: '', 
        cnpj: '', 
        telefone: '', 
        email: '',
        endereco: '',
        datacadastro: ''
      });
      
      // Recarregar a lista de transportadoras
      await carregarTransportadoras();
      
    } catch (error) {
      console.error('Erro detalhado ao salvar transportadora:', error);
      
      let mensagemErro = 'Erro ao salvar transportadora';
      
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
          mensagemErro = 'Já existe uma transportadora com este CNPJ';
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
        mensagemErro = error.message || 'Erro desconhecido ao salvar transportadora';
      }
      
      setMensagem({ texto: mensagemErro, tipo: 'erro' });
    } finally {
      setSalvando(false);
    }
  };

  const handleExcluir = async (id) => {
    if (window.confirm('Tem certeza que deseja excluir esta transportadora?')) {
      try {
        await excluirTransportadora(id);
        setMensagem({ texto: 'Transportadora excluída com sucesso!', tipo: 'sucesso' });
        carregarTransportadoras();
      } catch (error) {
        console.error('Erro ao excluir transportadora:', error);
        setMensagem({ 
          texto: `Erro ao excluir transportadora: ${error.message}`, 
          tipo: 'erro' 
        });
      }
    }
  };

  const handleEditar = (transportadora) => {
    // Formatar CNPJ, telefone e data para exibição
    const cnpjFormatado = transportadora.cnpj ? transportadora.cnpj.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, '$1.$2.$3/$4-$5') : '';
    const telefoneFormatado = formatarTelefone(transportadora.telefone);
    const dataFormatada = formatarDataParaInput(transportadora.datacadastro);
    
    setTransportadoraAtual({ 
      ...transportadora, 
      cnpj: cnpjFormatado,
      telefone: telefoneFormatado,
      datacadastro: dataFormatada
    });
    setMostrarFormulario(true);
    setMensagem({ texto: '', tipo: '' });
  };

  const formatarTelefone = (telefone) => {
    if (!telefone) return '';
    
    const numeros = telefone.replace(/\D/g, '');
    
    if (numeros.length === 11) {
      return `(${numeros.slice(0,2)}) ${numeros.slice(2,7)}-${numeros.slice(7)}`;
    } else if (numeros.length === 10) {
      return `(${numeros.slice(0,2)}) ${numeros.slice(2,6)}-${numeros.slice(6)}`;
    }
    
    return telefone;
  };

  const formatarDataParaInput = (data) => {
    if (!data) return '';
    
    try {
      const date = new Date(data);
      const dia = String(date.getDate()).padStart(2, '0');
      const mes = String(date.getMonth() + 1).padStart(2, '0');
      const ano = date.getFullYear();
      return `${dia}/${mes}/${ano}`;
    } catch {
      return data;
    }
  };

  const formatarDataParaExibicao = (data) => {
    if (!data) return '';
    
    try {
      const date = new Date(data);
      return date.toLocaleDateString('pt-BR');
    } catch {
      return data;
    }
  };

  return (
    <>
      <Menu />
      <div className="pagina-container">
        <main className="conteudo">
          <div className="pagina-header">
            <h1>Gestão de Transportadoras</h1>            
            <button 
              className="btn-novo-transportadora"
              onClick={() => {
                setTransportadoraAtual({ 
                  nome: '', 
                  cnpj: '', 
                  telefone: '', 
                  email: '',
                  endereco: '',
                  datacadastro: ''
                });
                setMostrarFormulario(true);
                setMensagem({ texto: '', tipo: '' });
              }}
            >
              <span>+</span>
              Nova Transportadora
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
                <div className="loading">Carregando transportadoras...</div>
              ) : transportadoras.length === 0 ? (
                <div className="loading">Nenhuma transportadora cadastrada</div>
              ) : (
                <table className="tabela-dados">
                  <thead>
                    <tr>
                      <th>Nome</th>
                      <th>CNPJ</th>
                      <th>Telefone</th>
                      <th>E-mail</th>
                      <th>Endereço</th>
                      <th>Data Cadastro</th>
                      <th>Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {transportadoras.map((transportadora) => (
                      <tr key={transportadora.id}>
                        <td>{transportadora.nome}</td>
                        <td>{transportadora.cnpj ? transportadora.cnpj.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, '$1.$2.$3/$4-$5') : ''}</td>
                        <td>{formatarTelefone(transportadora.telefone)}</td>
                        <td>{transportadora.email}</td>
                        <td>{transportadora.endereco}</td>
                        <td>{formatarDataParaExibicao(transportadora.datacadastro)}</td>
                        <td>
                          <div className="acoes">
                            <button 
                              className="btn-editar"
                              onClick={() => handleEditar(transportadora)}
                            >
                              Editar
                            </button>
                            <button 
                              className="btn-excluir"
                              onClick={() => handleExcluir(transportadora.id)}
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
              {transportadoraAtual.id ? 'Editar Transportadora' : 'Nova Transportadora'}
            </h2>
            
            <form onSubmit={handleSubmit}>
              <div className="input-group">
                <label htmlFor="nome">Nome da Transportadora *</label>
                <input
                  id="nome"
                  name="nome"
                  value={transportadoraAtual.nome}
                  onChange={handleChange}
                  required
                  placeholder="Digite o nome da transportadora"
                />
              </div>

              <div className="input-group">
                <label htmlFor="cnpj">CNPJ *</label>
                <input
                  id="cnpj"
                  type="text"
                  name="cnpj"
                  value={transportadoraAtual.cnpj}
                  onChange={handleChange}
                  required
                  placeholder="00.000.000/0000-00"
                  maxLength="18"
                />
              </div>

              <div className="input-group">
                <label htmlFor="telefone">Telefone *</label>
                <input
                  id="telefone"
                  name="telefone"
                  value={transportadoraAtual.telefone}
                  onChange={handleChange}
                  required
                  placeholder="(00) 00000-0000"
                />
              </div>

              <div className="input-group">
                <label htmlFor="email">E-mail *</label>
                <input
                  id="email"
                  type="email"
                  name="email"
                  value={transportadoraAtual.email}
                  onChange={handleChange}
                  required
                  placeholder="exemplo@email.com"
                />
              </div>

              <div className="input-group">
                <label htmlFor="endereco">Endereço *</label>
                <textarea
                  id="endereco"
                  name="endereco"
                  value={transportadoraAtual.endereco}
                  onChange={handleChange}
                  required
                  placeholder="Digite o endereço completo"
                  rows="3"
                />
              </div>

              <div className="input-group">
                <label htmlFor="datacadastro">Data de Cadastro</label>
                <input
                  id="datacadastro"
                  type="text"
                  name="datacadastro"
                  value={transportadoraAtual.datacadastro}
                  onChange={handleChange}
                  placeholder="DD/MM/AAAA"
                  maxLength="10"
                />
                <small className="input-hint">Deixe em branco para usar a data atual</small>
              </div>

              <div className="form-acoes">
                <button 
                  type="submit" 
                  className={`btn-salvar ${salvando ? 'disabled' : ''}`}
                  disabled={salvando}
                >
                  {salvando ? 'Salvando...' : 'Salvar Transportadora'}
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

export default Transportadora;