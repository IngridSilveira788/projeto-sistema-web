
import { useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useNavigate,
} from "react-router-dom";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Cadastro from "./pages/Cadastro";
import Servicos from "./pages/Servicos";
import Agendamento from "./pages/Agendamento";
import ServicosAdmin from "./pages/admin/ServicosAdmin";
import Dashboard from "./pages/admin/Dashboard";
import AgendamentosAdmin from "./pages/admin/AgendamentosAdmin";
import MeusAgendamentos from "./pages/MeusAgendamentos";
import Perfil from "./pages/Perfil";

function AppRoutes() {
  const [token, setToken] = useState(() =>
    localStorage.getItem("token")
  );

  const [usuario, setUsuario] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("usuario"));
    } catch {
      return null;
    }
  });

  const navigate = useNavigate();

  function handleLogin(tokenRecebido, usuarioRecebido) {
    localStorage.setItem("token", tokenRecebido);
    localStorage.setItem(
      "usuario",
      JSON.stringify(usuarioRecebido)
    );

    setToken(tokenRecebido);
    setUsuario(usuarioRecebido);

    if (usuarioRecebido.role === "admin") {
      navigate("/admin");
    } else {
      navigate("/agendamento");
    }
  }

  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("usuario");

    setToken(null);
    setUsuario(null);

    navigate("/login");
  }

  return (
    <Routes>
      <Route path="/" element={<Home />} />

      <Route
        path="/login"
        element={<Login onLogin={handleLogin} />}
      />

      <Route path="/cadastro" element={<Cadastro />} />

      <Route
        path="/servicos"
        element={
          !token ? (
            <Navigate to="/login" replace />
          ) : usuario?.role === "admin" ? (
            <Servicos onLogout={handleLogout} />
          ) : (
            <Navigate to="/agendamento" replace />
          )
        }
      />

      <Route
        path="/admin"
        element={
          !token ? (
            <Navigate to="/login" replace />
          ) : usuario?.role === "admin" ? (
            <Dashboard onLogout={handleLogout} />
          ) : (
            <Navigate to="/agendamento" replace />
          )
        }
      />

    <Route
        path="/admin/agendamentos"
        element={
          !token ? (
            <Navigate to="/login" replace />
          ) : usuario?.role === "admin" ? (
            <AgendamentosAdmin />
          ) : (
            <Navigate to="/agendamento" replace />
          )
        }
      />
      <Route
        path="/admin/servicos"
        element={
          !token ? (
            <Navigate to="/login" replace />
          ) : usuario?.role === "admin" ? (
            <ServicosAdmin />
          ) : (
            <Navigate to="/agendamento" replace />
          )
        }
      />

      <Route
        path="/agendamento"
        element={
          !token ? (
            <Navigate to="/login" replace />
          ) : usuario?.role === "cliente" ? (
            <Agendamento onLogout={handleLogout} />
          ) : (
            <Navigate to="/servicos" replace />
          )
        }
      />

      <Route
        path="/meus-agendamentos"
        element={
          !token ? (
            <Navigate to="/login" replace />
          ) : usuario?.role === "cliente" ? (
            <MeusAgendamentos />
          ) : (
            <Navigate to="/admin" replace />
          )
        }
      />

      <Route
        path="/perfil"
        element={
          !token ? (
            <Navigate to="/login" replace />
          ) : usuario?.role === "cliente" ? (
            <Perfil />
          ) : (
            <Navigate to="/admin" replace />
          )
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}

export default App;
