import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import '../css/menu.css';

const Menu = () => {
  const location = useLocation();

  return (
    <header className="menu-header">
      <div className="menu-container">
        {/* Logo na barra azul */}
        <div className="logo-menu">
          <img
            src="/images/vialog.png"
            alt="ViaLog Logotipo"
            className="logo-image"
            onError={(e) => {
              console.error('Erro ao carregar logo no menu');
              e.target.style.display = 'none';
            }}
          />
          <span className="logo-text">ViaLog</span>
        </div>

        {/* Links de navegação */}
        <nav className="menu-nav">
          <Link
            to="/"
            className={`menu-link ${location.pathname === '/' ? 'active' : ''}`}
          >
            Início
          </Link>
          <Link
            to="/clientes"
            className={`menu-link ${location.pathname === '/clientes' ? 'active' : ''}`}
          >
            Clientes
          </Link>
          <Link
            to="/funcionarios"
            className={`menu-link ${location.pathname === '/funcionarios' ? 'active' : ''}`}
          >
            Funcionários
          </Link>
          <Link
            to="/transportadora"
            className={`menu-link ${location.pathname === '/transportadora' ? 'active' : ''}`}
          >
            Transportadoras
          </Link>
          <Link
            to="/veiculos"
            className={`menu-link ${location.pathname === '/veiculos' ? 'active' : ''}`}
          >
            Veículos
          </Link>
          <Link
            to="/agendamentos"
            className={`menu-link ${location.pathname === '/agendamentos' ? 'active' : ''}`}
          >
            Agendamentos
          </Link>
          <Link
            to="/Agendamento-dashboard"
            className={`menu-link ${location.pathname === '/agendamento-dashboard' ? 'active' : ''}`}
          >
            Dashboard de Agendamento
          </Link>
          <Link
            to="/login"
            className="menu-link sair-link"
          >
            Sair
          </Link>
        </nav>
      </div>
    </header>
  );
};

export default Menu;