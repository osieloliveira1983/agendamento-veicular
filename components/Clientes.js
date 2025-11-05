import React, { useState, useEffect } from 'react';
import Menu from './Menu';
import { listarClientes, excluirCliente, salvarCliente } from '../services/clienteApi';
import { format, parseISO } from 'date-fns';
import '../css/paginasComuns.css';
import '../css/cliente.css';

const Clientes = () => {
  const [clientes, setClientes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [clienteAtual, setClienteAtual] = useState({
    codigo: '',
    nome: '',
    telefone: '',
    datanascimento: '',
    cpf: '',    
    email: '',
    foto: null    
  });
  const [mensagem, setMensagem] = useState({ texto: '', tipo: '' });
  const [salvando, setSalvando] = useState(false);

  // Caminho da imagem do modal
  const backgroundImage = process.env.PUBLIC_URL + '/images/vialog.png';

  useEffect(() => {
    carregarClientes();
  }, []);

  const carregarClientes = async () => {
    try {
      setLoading(true);
      const data = await listarClientes();
      setClientes(data);
    } catch (error) {
      console.error('Erro ao carregar clientes:', error);
      setMensagem({ 
        texto: `Erro ao carregar clientes: ${error.message}`, 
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
      
      setClienteAtual({ ...clienteAtual, [name]: cpfFormatado });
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
      
      setClienteAtual({ ...clienteAtual, [name]: telefoneFormatado });
      return;
    }
    
    setClienteAtual({ ...clienteAtual, [name]: value });
  };

  const handleFotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Verificar tamanho do arquivo (máximo 2MB)
      if (file.size > 2 * 1024 * 1024) {
        setMensagem({ 
          texto: 'A imagem deve ter no máximo 2MB', 
          tipo: 'erro' 
        });
        e.target.value = ''; // Limpa o input
        return;
      }

      // Verificar tipo do arquivo
      if (!file.type.startsWith('image/')) {
        setMensagem({ 
          texto: 'Por favor, selecione um arquivo de imagem válido', 
          tipo: 'erro' 
        });
        e.target.value = ''; // Limpa o input
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result.split(',')[1];
        setClienteAtual({ ...clienteAtual, foto: base64String });
      };
      reader.onload = () => {
        setMensagem({ texto: 'Foto carregada com sucesso!', tipo: 'sucesso' });
      };
      reader.onerror = () => {
        setMensagem({ texto: 'Erro ao carregar a foto', tipo: 'erro' });
        e.target.value = ''; // Limpa o input em caso de erro
      };
      reader.readAsDataURL(file);
    }
  };

  const validarCliente = () => {
    const { codigo, nome, telefone, datanascimento, cpf, email } = clienteAtual;

    if (!codigo || !nome || !telefone || !datanascimento || !cpf || !email) {
      return 'Todos os campos obrigatórios devem ser preenchidos';
    }

    // Validar código (deve ser número positivo)
    if (isNaN(codigo) || parseInt(codigo) <= 0) {
      return 'Código deve ser um número positivo';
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

    // Validar data de nascimento (não pode ser futura)
    const dataNasc = new Date(datanascimento);
    const hoje = new Date();
    if (dataNasc > hoje) {
      return 'Data de nascimento não pode ser futura';
    }

    return null;
  };

  const prepararDadosParaEnvio = () => {
    const dados = {
      ...clienteAtual,
      codigo: parseInt(clienteAtual.codigo),
      cpf: clienteAtual.cpf.replace(/\D/g, ''),
      telefone: clienteAtual.telefone.replace(/\D/g, ''),
    };

    // Formatar data corretamente
    if (clienteAtual.datanascimento) {
      const data = new Date(clienteAtual.datanascimento);
      // Ajustar para não ter problema de fuso horário
      data.setMinutes(data.getMinutes() + data.getTimezoneOffset());
      dados.datanascimento = data.toISOString();
    }

    // Se não há foto, não enviar o campo
    if (!clienteAtual.foto) {
      delete dados.foto;
    }

    // Remover id se for novo cliente
    if (!clienteAtual.id) {
      delete dados.id;
    }

    return dados;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validar dados antes de enviar
    const erroValidacao = validarCliente();
    if (erroValidacao) {
      setMensagem({ texto: erroValidacao, tipo: 'erro' });
      return;
    }

    setSalvando(true);
    
    try {
      console.log('Enviando dados do cliente:', clienteAtual);
      
      // Preparar dados para envio
      const dadosCliente = prepararDadosParaEnvio();
      
      console.log('Dados formatados para envio:', dadosCliente);      
      
      const clienteSalvo = await salvarCliente(dadosCliente);
      console.log('Cliente salvo com sucesso:', clienteSalvo);
      
      setMensagem({ 
        texto: clienteAtual.id ? 'Cliente atualizado com sucesso!' : 'Cliente cadastrado com sucesso!', 
        tipo: 'sucesso' 
      });
      
      setMostrarFormulario(false);
      setClienteAtual({ 
        codigo: '', 
        nome: '', 
        telefone: '', 
        datanascimento: '', 
        cpf: '', 
        email: '',
        foto: null 
      });
      
      // Recarregar a lista de clientes
      await carregarClientes();
      
    } catch (error) {
      console.error('Erro detalhado ao salvar cliente:', error);
      
      let mensagemErro = 'Erro ao salvar cliente';
      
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
          mensagemErro = 'Já existe um cliente com este código ou CPF';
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
        mensagemErro = error.message || 'Erro desconhecido ao salvar cliente';
      }
      
      setMensagem({ texto: mensagemErro, tipo: 'erro' });
    } finally {
      setSalvando(false);
    }
  };

  const handleExcluir = async (id) => {
    if (window.confirm('Tem certeza que deseja excluir este cliente?')) {
      try {
        await excluirCliente(id);
        setMensagem({ texto: 'Cliente excluído com sucesso!', tipo: 'sucesso' });
        carregarClientes();
      } catch (error) {
        console.error('Erro ao excluir cliente:', error);
        setMensagem({ 
          texto: `Erro ao excluir cliente: ${error.message}`, 
          tipo: 'erro' 
        });
      }
    }
  };

  const handleEditar = (cliente) => {
    // Formatar dados para edição
    const dataNascFormatada = cliente.datanascimento 
      ? format(new Date(cliente.datanascimento), 'yyyy-MM-dd') 
      : '';
    
    // Formatar CPF e telefone para exibição
    const cpfFormatado = cliente.cpf ? cliente.cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4') : '';
    const telefoneFormatado = formatarTelefone(cliente.telefone);
    
    setClienteAtual({ 
      ...cliente, 
      datanascimento: dataNascFormatada,
      cpf: cpfFormatado,
      telefone: telefoneFormatado,
      // Garantir que o código seja string para o input
      codigo: cliente.codigo.toString()
    });
    setMostrarFormulario(true);
    setMensagem({ texto: '', tipo: '' });
  };

  const formatarData = (data) => {
    if (!data) return '';
    try {
      return format(parseISO(data), 'dd/MM/yyyy');
    } catch {
      return data;
    }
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
            <h1>Gestão de Clientes</h1>            
            <button 
              className="btn-novo-cliente"
              onClick={() => {
                setClienteAtual({ 
                  codigo: '', 
                  nome: '', 
                  telefone: '', 
                  datanascimento: '', 
                  cpf: '', 
                  email: '',
                  foto: null 
                });
                setMostrarFormulario(true);
                setMensagem({ texto: '', tipo: '' });
              }}
            >
              <span>+</span>
              Novo Cliente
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
                <div className="loading">Carregando clientes...</div>
              ) : clientes.length === 0 ? (
                <div className="loading">Nenhum cliente cadastrado</div>
              ) : (
                <table className="tabela-dados">
                  <thead>
                    <tr>
                      <th>Código</th>
                      <th>Nome</th>
                      <th>Telefone</th>
                      <th>Nascimento</th>
                      <th>CPF</th>
                      <th>E-mail</th>
                      <th>Foto</th>                
                      <th>Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    
                    {clientes.map((cliente) => (
                     
                      <tr key={cliente.id}>
                        <td>{cliente.codigo}</td>
                        <td>{cliente.nome}</td>
                        <td>{formatarTelefone(cliente.telefone)}</td>
                        <td>{formatarData(cliente.datanascimento)}</td>
                        <td>{cliente.cpf ? cliente.cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4') : ''}</td>
                        <td>{cliente.email}</td>
                        <td>
                          {cliente.foto && (
                            <img
                              src={`data:image/jpeg;base64,${cliente.foto}`}
                              alt={cliente.nome}
                              style={{ 
                                width: 50, 
                                height: 50, 
                                borderRadius: 4,
                                objectFit: 'cover' 
                              }}
                            />
                          )}
                        </td>
                        <td>
                          <div className="acoes">
                            <button 
                              className="btn-editar"
                              onClick={() => handleEditar(cliente)}
                            >
                              Editar
                            </button>
                            <button 
                              className="btn-excluir"
                              onClick={() => handleExcluir(cliente.id)}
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
                {clienteAtual.id ? 'Editar Cliente' : 'Novo Cliente'}
              </h2>
              
              <form onSubmit={handleSubmit}>
                <div className="input-group">
                  <label htmlFor="codigo">Código *</label>
                  <input
                    id="codigo"
                    name="codigo"
                    type="number"
                    value={clienteAtual.codigo}
                    onChange={handleChange}
                    required
                    min="1"
                  />
                </div>

                <div className="input-group">
                  <label htmlFor="nome">Nome Completo *</label>
                  <input
                    id="nome"
                    name="nome"
                    value={clienteAtual.nome}
                    onChange={handleChange}
                    required
                    placeholder="Digite o nome completo"
                  />
                </div>

                <div className="input-group">
                  <label htmlFor="telefone">Telefone *</label>
                  <input
                    id="telefone"
                    name="telefone"
                    value={clienteAtual.telefone}
                    onChange={handleChange}
                    required
                    placeholder="(00) 00000-0000"
                  />
                </div>

                <div className="input-group">
                  <label htmlFor="datanascimento">Data de Nascimento *</label>
                  <input
                    id="datanascimento"
                    type="date"
                    name="datanascimento"
                    value={clienteAtual.datanascimento}
                    onChange={handleChange}
                    required
                    max={new Date().toISOString().split('T')[0]}
                  />
                </div>

                <div className="input-group">
                  <label htmlFor="cpf">CPF *</label>
                  <input
                    id="cpf"
                    type="text"
                    name="cpf"
                    value={clienteAtual.cpf}
                    onChange={handleChange}
                    required
                    placeholder="000.000.000-00"
                    maxLength="14"
                  />
                </div>

                <div className="input-group">
                  <label htmlFor="email">E-mail *</label>
                  <input
                    id="email"
                    type="email"
                    name="email"
                    value={clienteAtual.email}
                    onChange={handleChange}
                    required
                    placeholder="exemplo@email.com"
                  />
                </div>

                <div className="input-group">
                  <label htmlFor="foto">Foto (opcional)</label>
                  <input
                    id="foto"
                    type="file"
                    accept="image/*"
                    onChange={handleFotoChange}
                  />
                  <small style={{ color: '#666', fontSize: '12px' }}>
                    Tamanho máximo: 2MB. Formatos: JPG, PNG, GIF
                  </small>
                </div>

                {clienteAtual.foto && (
                  <div className="foto-preview">
                    <p>Pré-visualização:</p>
                    <img
                      src={`data:image/jpeg;base64,${clienteAtual.foto}`}
                      alt="Preview"
                      style={{ maxWidth: '150px', maxHeight: '150px', border: '1px solid #ddd' }}
                    />
                  </div>
                )}

                <div className="form-acoes">
                  <button 
                    type="submit" 
                    className={`btn-salvar ${salvando ? 'disabled' : ''}`}
                    disabled={salvando}
                  >
                    {salvando ? 'Salvando...' : 'Salvar Cliente'}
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

export default Clientes;