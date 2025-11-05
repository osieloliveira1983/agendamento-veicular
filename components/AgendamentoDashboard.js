import React from 'react';
import Menu from './Menu';
import '../css/paginasComuns.css';


export default function AgendamentoDashboard() {
  return (
    <>
      <Menu />
      <div
        style={{
          position: 'absolute',
          top: '70px', // altura do menu
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: '#f8f9fa',
        }}
      >
        <iframe
          src="http://localhost:8501"
          title="Dashboard Streamlit"
          width="100%"
          height="100%"
          style={{
            border: 'none',
            display: 'block',
          }}
        ></iframe>
      </div>
    </>
  );
}
