import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './components/Login';
import PaginaInicial from './components/PaginaInicial';
import Clientes from './components/Clientes';
import Funcionarios from './components/Funcionarios';
import { isAuthenticated } from './services/auth';
import Transportadora from './components/Transportadora';
import Veiculo from './components/Veiculo';
import Agendamento from './components/Agendamento';
import AgendamentoDashboard from './components/AgendamentoDashboard';

// Componente para rotas protegidas
const RotaProtegida = ({ children }) => {
    if (!isAuthenticated()) {
        return <Navigate to="/login" />;
    }
    return children;
};

const App = () => {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/" element={
                    <RotaProtegida>
                        <PaginaInicial />
                    </RotaProtegida>
                } />
                <Route path="/clientes" element={
                    <RotaProtegida>
                        <Clientes />
                    </RotaProtegida>
                } />
                <Route path="/funcionarios" element={
                    <RotaProtegida>
                        <Funcionarios />
                    </RotaProtegida>
                } />
                <Route path="/transportadora" element={
                    <RotaProtegida>
                        <Transportadora />
                    </RotaProtegida>
                } />
                <Route path="/veiculos" element={
                    <RotaProtegida>
                        <Veiculo />
                    </RotaProtegida>
                } />
                <Route path="/agendamentos" element={
                    <RotaProtegida>
                        <Agendamento />
                    </RotaProtegida>
                } />
                <Route path="*" element={<Navigate to="/" />} />

                {<Route path="/agendamento-dashboard" element={
                    <RotaProtegida>
                        <AgendamentoDashboard />
                    </RotaProtegida>
                } />
                }

                
            </Routes>

        </BrowserRouter>
    );
};

export default App;