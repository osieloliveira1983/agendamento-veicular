import React, { useState, useEffect } from 'react';
import Menu from './Menu';
import { listarFuncionarios, excluirFuncionario, salvarFuncionario } from '../services/funcionarioApi';
import '../css/paginasComuns.css';
import '../css/funcionario.css';

const Funcionarios = () => {
  const [funcionarios, setFuncionarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [funcionarioAtual, setFuncionarioAtual] = useState({
    nome: '',
    cpf: '',    
    cargo: '',
    telefone: '',
    email: ''
  });
  const [mensagem, setMensagem] = useState({ texto: '', tipo: '' });
  const [salvando, setSalvando] = useState(false);

  // Caminho da imagem do modal
  const backgroundImage = process.env.PUBLIC_URL + '/images/vialog.png';

  useEffect(() => {
    carregarFuncionarios();
  }, []);

  const carregarFuncionarios = async () => {
    try {
      setLoading(true);
      const data = await listarFuncionarios();
      setFuncionarios(data);
    } catch (error) {
      console.error('Erro ao carregar funcionários:', error);
      setMensagem({ 
        texto: `Erro ao carregar funcionários: ${error.message}`, 
        tipo: 'erro' 
      });
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    // Formatação em tempo real para CPF e Telefone
    if (name === 'cpf') {
      const cpfLimpo = value.replace(/\D/g, '');
      let cpfFormatado = cpfLimpo;
      
      if (cpfLimpo.length <= 11) {
        if (cpfLimpo.length > 9) {
          cpfFormatado = cpfLimpo.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
        } else if (cpfLimpo.length > 6) {
          cpfFormatado = cpfLimpo.replace(/(\d{3})(\d{3})(\d{3})/, '$1.$2.$3');
        } else if (cpfLimpo.length > 3) {
          cpfFormatado = cpfLimpo.replace(/(\d{3})(\d{3})/, '$1.$2');
        }
      }
      
      setFuncionarioAtual({ ...funcionarioAtual, [name]: cpfFormatado });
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
      
      setFuncionarioAtual({ ...funcionarioAtual, [name]: telefoneFormatado });
      return;
    }
    
    setFuncionarioAtual({ ...funcionarioAtual, [name]: value });
  };

  const validarFuncionario = () => {
    const { nome, cpf, cargo, telefone, email } = funcionarioAtual;

    if (!nome || !cpf || !cargo || !telefone || !email) {
      return 'Todos os campos obrigatórios devem ser preenchidos';
    }

    // Validar formato do CPF (apenas números, 11 dígitos)
    const cpfLimpo = cpf.replace(/\D/g, '');
    if (cpfLimpo.length !== 11) {
      return 'CPF deve conter 11 dígitos';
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

    return null;
  };

  const prepararDadosParaEnvio = () => {
    const dados = {
      ...funcionarioAtual,
      cpf: funcionarioAtual.cpf.replace(/\D/g, ''),
      telefone: funcionarioAtual.telefone.replace(/\D/g, ''),
    };

    // Remover id se for novo funcionário
    if (!funcionarioAtual.id) {
      delete dados.id;
    }

    return dados;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validar dados antes de enviar
    const erroValidacao = validarFuncionario();
    if (erroValidacao) {
      setMensagem({ texto: erroValidacao, tipo: 'erro' });
      return;
    }

    setSalvando(true);
    
    try {
      console.log('Enviando dados do funcionário:', funcionarioAtual);
      
      // Preparar dados para envio
      const dadosFuncionario = prepararDadosParaEnvio();
      
      console.log('Dados formatados para envio:', dadosFuncionario);      
      
      const funcionarioSalvo = await salvarFuncionario(dadosFuncionario);
      console.log('Funcionário salvo com sucesso:', funcionarioSalvo);
      
      setMensagem({ 
        texto: funcionarioAtual.id ? 'Funcionário atualizado com sucesso!' : 'Funcionário cadastrado com sucesso!', 
        tipo: 'sucesso' 
      });
      
      setMostrarFormulario(false);
      setFuncionarioAtual({ 
        nome: '', 
        cpf: '', 
        cargo: '', 
        telefone: '', 
        email: ''
      });
      
      // Recarregar a lista de funcionários
      await carregarFuncionarios();
      
    } catch (error) {
      console.error('Erro detalhado ao salvar funcionário:', error);
      
      let mensagemErro = 'Erro ao salvar funcionário';
      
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
          mensagemErro = 'Já existe um funcionário com este CPF';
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
        mensagemErro = error.message || 'Erro desconhecido ao salvar funcionário';
      }
      
      setMensagem({ texto: mensagemErro, tipo: 'erro' });
    } finally {
      setSalvando(false);
    }
  };

  const handleExcluir = async (id) => {
    if (window.confirm('Tem certeza que deseja excluir este funcionário?')) {
      try {
        await excluirFuncionario(id);
        setMensagem({ texto: 'Funcionário excluído com sucesso!', tipo: 'sucesso' });
        carregarFuncionarios();
      } catch (error) {
        console.error('Erro ao excluir funcionário:', error);
        setMensagem({ 
          texto: `Erro ao excluir funcionário: ${error.message}`, 
          tipo: 'erro' 
        });
      }
    }
  };

  const handleEditar = (funcionario) => {
    // Formatar CPF e telefone para exibição
    const cpfFormatado = funcionario.cpf ? funcionario.cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4') : '';
    const telefoneFormatado = formatarTelefone(funcionario.telefone);
    
    setFuncionarioAtual({ 
      ...funcionario, 
      cpf: cpfFormatado,
      telefone: telefoneFormatado
    });
    setMostrarFormulario(true);
    setMensagem({ texto: '', tipo: '' });
  };

  const formatarTelefone = (telefone) => {
    if (!telefone) return '';
    
    // Remover tudo que não é número
    const numeros = telefone.replace(/\D/g, '');
    
    // Formatar (XX) XXXXX-XXXX ou (XX) XXXX-XXXX
    if (numeros.length === 11) {
      return `(${numeros.slice(0,2)}) ${numeros.slice(2,7)}-${numeros.slice(7)}`;
    } else if (numeros.length === 10) {
      return `(${numeros.slice(0,2)}) ${numeros.slice(2,6)}-${numeros.slice(6)}`;
    }
    
    return telefone;
  };

  return (
    <>
      <Menu />
      <div className="pagina-container">
        <main className="conteudo">
          <div className="pagina-header">
            <h1>Gestão de Funcionários</h1>            
            <button 
              className="btn-novo-funcionario"
              onClick={() => {
                setFuncionarioAtual({ 
                  nome: '', 
                  cpf: '', 
                  cargo: '', 
                  telefone: '', 
                  email: ''
                });
                setMostrarFormulario(true);
                setMensagem({ texto: '', tipo: '' });
              }}
            >
              <span>+</span>
              Novo Funcionário
            </button>
          </div>

          {mensagem.texto && (
            <div className={`mensagem ${mensagem.tipo}`}>
              <span>{mensagem.texto}</span>
              <button 
                onClick={() => setMensagem({ texto: '', tipo: '' })}
                style={{ background: 'none', border: 'none', fontSize: '18px', cursor: 'pointer' }}
              >
                ×
              </button>
            </div>
          )}

          <div className="card-conteudo">
            <div className="tabela-container">
              {loading ? (
                <div className="loading">Carregando funcionários...</div>
              ) : funcionarios.length === 0 ? (
                <div className="loading">Nenhum funcionário cadastrado</div>
              ) : (
                <table className="tabela-dados">
                  <thead>
                    <tr>
                      <th>Nome</th>
                      <th>CPF</th>
                      <th>Cargo</th>
                      <th>Telefone</th>
                      <th>E-mail</th>
                      <th>Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {funcionarios.map((funcionario) => (
                      <tr key={funcionario.id}>
                        <td>{funcionario.nome}</td>
                        <td>{funcionario.cpf ? funcionario.cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4') : ''}</td>
                        <td>{funcionario.cargo}</td>
                        <td>{formatarTelefone(funcionario.telefone)}</td>
                        <td>{funcionario.email}</td>
                        <td>
                          <div className="acoes">
                            <button 
                              className="btn-editar"
                              onClick={() => handleEditar(funcionario)}
                            >
                              Editar
                            </button>
                            <button 
                              className="btn-excluir"
                              onClick={() => handleExcluir(funcionario.id)}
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
                {funcionarioAtual.id ? 'Editar Funcionário' : 'Novo Funcionário'}
              </h2>
              
              <form onSubmit={handleSubmit}>
                <div className="input-group">
                  <label htmlFor="nome">Nome Completo *</label>
                  <input
                    id="nome"
                    name="nome"
                    value={funcionarioAtual.nome}
                    onChange={handleChange}
                    required
                    placeholder="Digite o nome completo"
                  />
                </div>

                <div className="input-group">
                  <label htmlFor="cpf">CPF *</label>
                  <input
                    id="cpf"
                    type="text"
                    name="cpf"
                    value={funcionarioAtual.cpf}
                    onChange={handleChange}
                    required
                    placeholder="000.000.000-00"
                    maxLength="14"
                  />
                </div>

                <div className="input-group">
                  <label htmlFor="cargo">Cargo *</label>
                  <input
                    id="cargo"
                    name="cargo"
                    value={funcionarioAtual.cargo}
                    onChange={handleChange}
                    required
                    placeholder="Digite o cargo"
                  />
                </div>

                <div className="input-group">
                  <label htmlFor="telefone">Telefone *</label>
                  <input
                    id="telefone"
                    name="telefone"
                    value={funcionarioAtual.telefone}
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
                    value={funcionarioAtual.email}
                    onChange={handleChange}
                    required
                    placeholder="exemplo@email.com"
                  />
                </div>

                <div className="form-acoes">
                  <button 
                    type="submit" 
                    className={`btn-salvar ${salvando ? 'disabled' : ''}`}
                    disabled={salvando}
                  >
                    {salvando ? 'Salvando...' : 'Salvar Funcionário'}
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
      </div>
    </>
  );
};

export default Funcionarios;