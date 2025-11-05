import React, { useState, useEffect } from 'react';
import Menu from './Menu.js';
import { Link } from 'react-router-dom';
import '../css/paginaInicial.css';

const PaginaInicial = () => {
  const [currentSlide, setCurrentSlide] = useState(0);

  // Array com as seis imagens - usando process.env.PUBLIC_URL para garantir
  const slides = [
    `${process.env.PUBLIC_URL}/images/carrossel1.jpg`,
    `${process.env.PUBLIC_URL}/images/carrossel2.jpg`,
    `${process.env.PUBLIC_URL}/images/carrossel3.jpg`,
    `${process.env.PUBLIC_URL}/images/carrossel4.jpg`,
    `${process.env.PUBLIC_URL}/images/carrossel5.jpg`,
    `${process.env.PUBLIC_URL}/images/carrossel6.jpg`,
    `${process.env.PUBLIC_URL}/images/vialog.png`
  ];

  // Efeito para avançar automaticamente os slides
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 4000);

    return () => clearInterval(interval);
  }, [slides.length]);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const goToSlide = (index) => {
    setCurrentSlide(index);
  };

  return (
    <div className="pagina-container">
      <Menu />
      <main className="conteudo">
        {/* Hero Section - Altura reduzida */}
        <section className="hero-section">
          <div className="hero-content">
            <h1>Bem-vindo ao<br /><span className="vialog-text">ViaLog</span></h1>
            <h2>Sistema de Agendamento Veicular Logístico</h2>
            <p>Selecione uma opção no menu acima para começar</p>
          </div>
        </section>

        {/* Carrossel Section - Proporcional */}
        <section className="carrossel-section">
          <div className="carrossel-container">
            <div className="carrossel">
              <button className="carrossel-btn carrossel-btn-prev" onClick={prevSlide}>
                ‹
              </button>
              
              <div className="carrossel-slides-container">
                <div 
                  className="carrossel-slides"
                  style={{ transform: `translateX(-${currentSlide * 100}%)` }}
                >
                  {slides.map((slide, index) => (
                    <div
                      key={index}
                      className="carrossel-slide"
                    >
                      <img 
                        src={slide} 
                        alt={`Transporte ${index + 1}`}
                        loading="lazy"
                        onError={(e) => {
                          console.error(`Erro ao carregar imagem: ${slide}`);
                          e.target.src = `https://via.placeholder.com/800x400/3f51b5/ffffff?text=Carrossel+${index + 1}`;
                          e.target.alt = `Placeholder para carrossel ${index + 1}`;
                        }}
                      />
                    </div>
                  ))}
                </div>
              </div>

              <button className="carrossel-btn carrossel-btn-next" onClick={nextSlide}>
                ›
              </button>
            </div>

            {/* Indicadores */}
            <div className="carrossel-indicadores">
              {slides.map((_, index) => (
                <button
                  key={index}
                  className={`carrossel-indicador ${index === currentSlide ? 'active' : ''}`}
                  onClick={() => goToSlide(index)}
                  aria-label={`Ir para slide ${index + 1}`}
                />
              ))}
            </div>
          </div>
        </section>

        {/* Cards Section - Sem cor de fundo */}
        <section className="cards-section">
          <div className="cards-container">
            <div className="card">
              <div className="icon">👥</div>
              <Link to="/clientes" className="card-link">
                <h3>Clientes</h3>
                <p>Gerenciamento completo de clientes</p>
              </Link>
              
            </div>

            <div className="card">
              <div className="icon">👨‍💼</div>
              <Link to="/funcionarios" className="card-link">
                <h3>Funcionários</h3>
                <p>Gestão de equipe e colaboradores</p>
              </Link>
              
            </div>

            <div className="card">
              <div className="icon">🚚</div>
              <Link to="/transportadora" className="card-link">
                <h3>Transportadoras</h3>
                <p>Cadastro e gestão de transportadoras</p>
              </Link>
              
            </div>

            <div className="card">
              <div className="icon">🚗</div>
              <Link to="/veiculos" className="card-link">
                <h3>Veículos</h3>
                <p>Controle e manutenção da frota</p>
              </Link>
              
            </div>

            <div className="card">
              <div className="icon">📅</div>
              <Link to="/agendamentos" className="card-link">
                <h3>Agendamentos</h3>
                <p>Agendamento e controle de entregas</p>
              </Link>
              
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default PaginaInicial;