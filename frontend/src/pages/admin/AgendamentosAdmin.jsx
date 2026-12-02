
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import "./AgendamentosAdmin.css";

function AgendamentosAdmin() {
  const navigate = useNavigate();

  const [agendamentos, setAgendamentos] = useState([]);
  const [servicos, setServicos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [mensagem, setMensagem] = useState("");
  const [editando, setEditando] = useState(null);
  const [salvando, setSalvando] = useState(false);

  const [formulario, setFormulario] = useState({
    servico: "",
    data: "",
    horario: "",
  });

  async function carregarDados() {
    setCarregando(true);
    setMensagem("");

    try {
      const [respostaAgendamentos, respostaServicos] =
        await Promise.all([
          api.get("/agendamentos"),
          api.get("/servicos"),
        ]);

      setAgendamentos(respostaAgendamentos.data);
      setServicos(respostaServicos.data);
    } catch (error) {
      console.error("Erro ao carregar dados:", error);

      setMensagem(
        error.response?.data?.mensagem ||
          "Não foi possível carregar os agendamentos."
      );
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregarDados();
  }, []);

  function iniciarEdicao(agendamento) {
    setEditando(agendamento._id);

    setFormulario({
      servico: agendamento.servico?._id || "",
      data: agendamento.data || "",
      horario: agendamento.horario || "",
    });

    setMensagem("");
  }

  function cancelarEdicao() {
    setEditando(null);
    setFormulario({
      servico: "",
      data: "",
      horario: "",
    });
  }

  function alterarCampo(e) {
    const { name, value } = e.target;

    setFormulario((estadoAnterior) => ({
      ...estadoAnterior,
      [name]: value,
    }));
  }

  async function salvarEdicao(e) {
    e.preventDefault();

    if (!editando) return;

    setSalvando(true);
    setMensagem("");

    try {
      await api.put(`/agendamentos/${editando}`, formulario);

      setMensagem("Agendamento atualizado com sucesso!");
      cancelarEdicao();
      await carregarDados();
    } catch (error) {
      console.error("Erro ao atualizar agendamento:", error);

      setMensagem(
        error.response?.data?.mensagem ||
          "Não foi possível atualizar o agendamento."
      );
    } finally {
      setSalvando(false);
    }
  }

  async function cancelarAgendamento(id) {
    const confirmar = window.confirm(
      "Tem certeza de que deseja cancelar este agendamento?"
    );

    if (!confirmar) return;

    setMensagem("");

    try {
      await api.patch(`/agendamentos/${id}/cancelar`);

      setMensagem("Agendamento cancelado com sucesso!");
      await carregarDados();
    } catch (error) {
      console.error("Erro ao cancelar agendamento:", error);

      setMensagem(
        error.response?.data?.mensagem ||
          "Não foi possível cancelar o agendamento."
      );
    }
  }

  async function excluirAgendamento(id) {
    const confirmar = window.confirm(
      "Tem certeza de que deseja excluir este agendamento? Essa ação não poderá ser desfeita."
    );

    if (!confirmar) return;

    setMensagem("");

    try {
      await api.delete(`/agendamentos/${id}`);

      setMensagem("Agendamento excluído com sucesso!");
      await carregarDados();
    } catch (error) {
      console.error("Erro ao excluir agendamento:", error);

      setMensagem(
        error.response?.data?.mensagem ||
          "Não foi possível excluir o agendamento."
      );
    }
  }

  function formatarData(data) {
    if (!data) return "Data não informada";

    const [ano, mes, dia] = data.split("-");
    return `${dia}/${mes}/${ano}`;
  }

  function formatarPreco(preco) {
    return Number(preco || 0).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
  }

  function nomeStatus(status) {
    const nomes = {
      agendado: "Agendado",
      cancelado: "Cancelado",
      concluido: "Concluído",
    };

    return nomes[status] || status;
  }

  return (
    <main className="admin-agendamentos-page">
      <div className="admin-agendamentos-container">
        <button
          type="button"
          className="admin-agendamentos-voltar"
          onClick={() => navigate("/admin")}
        >
          ← Voltar ao painel
        </button>

        <header className="admin-agendamentos-header">
          <p className="admin-agendamentos-marca">
            Lumière Beauty
          </p>

          <h1>Gerenciar agendamentos</h1>

          <p>
            Acompanhe os horários e organize os atendimentos dos
            seus clientes.
          </p>
        </header>

        <section className="admin-agendamentos-resumo">
          <article>
            <span>Total de agendamentos</span>
            <strong>{agendamentos.length}</strong>
          </article>

          <article>
            <span>Agendados</span>
            <strong>
              {agendamentos.filter(
                (item) => item.status === "agendado"
              ).length}
            </strong>
          </article>

          <article>
            <span>Concluídos</span>
            <strong>
              {agendamentos.filter(
                (item) => item.status === "concluido"
              ).length}
            </strong>
          </article>

          <article>
            <span>Cancelados</span>
            <strong>
              {agendamentos.filter(
                (item) => item.status === "cancelado"
              ).length}
            </strong>
          </article>
        </section>

        {mensagem && (
          <div className="admin-agendamentos-mensagem" role="status">
            {mensagem}
          </div>
        )}

        <section className="admin-agendamentos-lista">
          <div className="admin-agendamentos-lista-header">
            <h2>Agendamentos registrados</h2>

            <button
              type="button"
              onClick={carregarDados}
              disabled={carregando}
            >
              Atualizar lista
            </button>
          </div>

          {carregando ? (
            <p className="admin-agendamentos-vazio">
              Carregando agendamentos...
            </p>
          ) : agendamentos.length === 0 ? (
            <p className="admin-agendamentos-vazio">
              Nenhum agendamento encontrado.
            </p>
          ) : (
            <div className="admin-agendamentos-cards">
              {agendamentos.map((agendamento) => (
                <article
                  className="admin-agendamento-card"
                  key={agendamento._id}
                >
                  <div className="admin-agendamento-topo">
                    <div>
                      <span className="admin-agendamento-legenda">
                        CLIENTE
                      </span>

                      <h3>
                        {agendamento.usuario?.name ||
                          "Cliente não identificado"}
                      </h3>

                      <p>
                        {agendamento.usuario?.email ||
                          "E-mail não disponível"}
                      </p>
                    </div>

                    <span
                      className={`admin-agendamento-status status-${agendamento.status}`}
                    >
                      {nomeStatus(agendamento.status)}
                    </span>
                  </div>

                  <div className="admin-agendamento-detalhes">
                    <div>
                      <span>Serviço</span>
                      <strong>
                        {agendamento.servico?.nome ||
                          "Serviço não encontrado"}
                      </strong>
                    </div>

                    <div>
                      <span>Data</span>
                      <strong>
                        {formatarData(agendamento.data)}
                      </strong>
                    </div>

                    <div>
                      <span>Horário</span>
                      <strong>
                        {agendamento.horario}
                      </strong>
                    </div>

                    <div>
                      <span>Valor do serviço</span>
                      <strong>
                        {formatarPreco(agendamento.servico?.preco)}
                      </strong>
                    </div>
                  </div>

                  {editando === agendamento._id ? (
                    <form
                      className="admin-agendamento-edicao"
                      onSubmit={salvarEdicao}
                    >
                      <h4>Editar agendamento</h4>

                      <div className="admin-agendamento-campo">
                        <label htmlFor={`servico-${agendamento._id}`}>
                          Serviço
                        </label>

                        <select
                          id={`servico-${agendamento._id}`}
                          name="servico"
                          value={formulario.servico}
                          onChange={alterarCampo}
                          required
                        >
                          <option value="">
                            Selecione um serviço
                          </option>

                          {servicos.map((servico) => (
                            <option
                              key={servico._id}
                              value={servico._id}
                            >
                              {servico.nome}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="admin-agendamento-campo">
                        <label htmlFor={`data-${agendamento._id}`}>
                          Data
                        </label>

                        <input
                          id={`data-${agendamento._id}`}
                          type="date"
                          name="data"
                          value={formulario.data}
                          onChange={alterarCampo}
                          required
                        />
                      </div>

                      <div className="admin-agendamento-campo">
                        <label htmlFor={`horario-${agendamento._id}`}>
                          Horário
                        </label>

                        <input
                          id={`horario-${agendamento._id}`}
                          type="time"
                          name="horario"
                          value={formulario.horario}
                          onChange={alterarCampo}
                          required
                        />
                      </div>

                      <div className="admin-agendamento-acoes">
                        <button
                          type="submit"
                          className="admin-agendamento-salvar"
                          disabled={salvando}
                        >
                          {salvando ? "Salvando..." : "Salvar alterações"}
                        </button>

                        <button
                          type="button"
                          className="admin-agendamento-secundario"
                          onClick={cancelarEdicao}
                          disabled={salvando}
                        >
                          Voltar
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className="admin-agendamento-acoes">
                      {agendamento.status !== "cancelado" && (
                        <>
                          <button
                            type="button"
                            className="admin-agendamento-editar"
                            onClick={() => iniciarEdicao(agendamento)}
                          >
                            Editar
                          </button>

                          <button
                            type="button"
                            className="admin-agendamento-cancelar"
                            onClick={() =>
                              cancelarAgendamento(agendamento._id)
                            }
                          >
                            Cancelar
                          </button>
                        </>
                      )}

                      <button
                        type="button"
                        className="admin-agendamento-excluir"
                        onClick={() =>
                          excluirAgendamento(agendamento._id)
                        }
                      >
                        Excluir
                      </button>
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

export default AgendamentosAdmin;
