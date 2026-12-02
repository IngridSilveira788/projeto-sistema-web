
import { useNavigate } from "react-router-dom";
import "./Dashboard.css";

function Dashboard({ onLogout }) {
  const navigate = useNavigate();

  return (
    <main className="admin-page">
      <div className="admin-container">
        <header className="admin-header">
          <div>
            <p className="admin-marca">Lumière Beauty</p>
            <h1>Painel administrativo</h1>
            <p className="admin-descricao">
              Gerencie os serviços e os agendamentos do seu espaço.
            </p>
          </div>

          <button
            type="button"
            className="admin-sair"
            onClick={onLogout}
          >
            Sair
          </button>
        </header>

        <section className="admin-boas-vindas">
          <p>ÁREA ADMINISTRATIVA</p>
          <h2>Bem-vinda ao seu painel!</h2>
          <span>
            Aqui você pode acompanhar e organizar as atividades do Lumière Beauty.
          </span>
        </section>

        <section className="admin-opcoes">
          <article className="admin-card">
            <span className="admin-card-numero">01</span>
            <h3>Serviços</h3>
            <p>
              Cadastre, consulte, edite e exclua os serviços oferecidos.
            </p>
            <button
              type="button"
              onClick={() => navigate("/admin/servicos")}
            >
              Gerenciar serviços
            </button>
          </article>

          <article className="admin-card">
            <span className="admin-card-numero">02</span>
            <h3>Agendamentos</h3>
            <p>
              Consulte e gerencie os agendamentos realizados pelos clientes.
            </p>
            <button
              type="button"
              onClick={() => navigate("/admin/agendamentos")}
            >
              Ver agendamentos
            </button>
          </article>
        </section>
      </div>
    </main>
  );
}

export default Dashboard;
