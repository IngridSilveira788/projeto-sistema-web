
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import "./MeusAgendamentos.css";

function MeusAgendamentos() {
  const navigate = useNavigate();

  const [agendamentos, setAgendamentos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [mensagem, setMensagem] = useState("");
  const [sucesso, setSucesso] = useState("");
  const [editandoId, setEditandoId] = useState(null);
  const [novaData, setNovaData] = useState("");
  const [novoHorario, setNovoHorario] = useState("");
  const [processandoId, setProcessandoId] = useState(null);

  function dataLocalAtual() {
    const hoje = new Date();
    const ano = hoje.getFullYear();
    const mes = String(hoje.getMonth() + 1).padStart(2, "0");
    const dia = String(hoje.getDate()).padStart(2, "0");

    return `${ano}-${mes}-${dia}`;
  }

  async function carregarAgendamentos() {
    try {
      setMensagem("");
      const resposta = await api.get("/agendamentos");
      setAgendamentos(resposta.data);
    } catch (error) {
      console.error("Erro ao carregar agendamentos:", error);
      setMensagem(
        error.response?.data?.mensagem ||
          "Não foi possível carregar seus agendamentos."
      );
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregarAgendamentos();
  }, []);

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

  function iniciarRemarcacao(item) {
    setMensagem("");
    setSucesso("");
    setEditandoId(item._id);
    setNovaData(item.data);
    setNovoHorario(item.horario);
  }

  function cancelarEdicao() {
    setEditandoId(null);
    setNovaData("");
    setNovoHorario("");
  }

  async function salvarRemarcacao(id) {
    if (!novaData || !novoHorario) {
      setMensagem("Informe a nova data e o novo horário.");
      return;
    }

    try {
      setProcessandoId(id);
      setMensagem("");
      setSucesso("");

      await api.put(`/agendamentos/${id}`, {
        data: novaData,
        horario: novoHorario,
      });

      setSucesso("Seu agendamento foi remarcado com sucesso!");
      cancelarEdicao();
      await carregarAgendamentos();
    } catch (error) {
      setMensagem(
        error.response?.data?.mensagem ||
          "Não foi possível remarcar seu agendamento."
      );
    } finally {
      setProcessandoId(null);
    }
  }

  async function cancelarAgendamento(id) {
    const confirmar = window.confirm(
      "Tem certeza de que deseja cancelar este agendamento?"
    );

    if (!confirmar) return;

    try {
      setProcessandoId(id);
      setMensagem("");
      setSucesso("");

      await api.patch(`/agendamentos/${id}/cancelar`);

      setSucesso("Seu agendamento foi cancelado com sucesso!");
      await carregarAgendamentos();
    } catch (error) {
      setMensagem(
        error.response?.data?.mensagem ||
          "Não foi possível cancelar seu agendamento."
      );
    } finally {
      setProcessandoId(null);
    }
  }

  const agendamentosOrdenados = [...agendamentos].sort((a, b) => {
    const dataA = `${a.data} ${a.horario}`;
    const dataB = `${b.data} ${b.horario}`;
    return dataA.localeCompare(dataB);
  });

  return (
    <main className="meus-agendamentos-page">
      <section className="meus-agendamentos-container">
        <button
          type="button"
          className="meus-agendamentos-voltar"
          onClick={() => navigate("/agendamento")}
        >
          ← Voltar para agendamento
        </button>

                <button
          type="button"
          className="meus-agendamentos-voltar"
          onClick={() => navigate("/perfil")}
        >
          Meu perfil
        </button>
        
        <p className="meus-agendamentos-subtitulo">
          SEU HISTÓRICO DE CUIDADO
        </p>

        <h1>Meus agendamentos</h1>

        <p className="meus-agendamentos-descricao">
          Acompanhe seus horários, remarque ou cancele seus agendamentos.
        </p>

        {mensagem && (
          <p className="meus-agendamentos-mensagem erro">
            {mensagem}
          </p>
        )}

        {sucesso && (
          <p className="meus-agendamentos-mensagem sucesso">
            {sucesso}
          </p>
        )}

        {carregando && (
          <p className="meus-agendamentos-mensagem">
            Carregando seus agendamentos...
          </p>
        )}

        {!carregando &&
          !mensagem &&
          agendamentosOrdenados.length === 0 && (
            <div className="meus-agendamentos-vazio">
              <h2>Você ainda não tem agendamentos</h2>
              <p>
                Que tal reservar um momento especial para você?
              </p>

              <button
                type="button"
                onClick={() => navigate("/agendamento")}
              >
                Fazer agendamento
              </button>
            </div>
          )}

        {!carregando && agendamentosOrdenados.length > 0 && (
          <div className="meus-agendamentos-lista">
            {agendamentosOrdenados.map((item) => {
              const podeAlterar = item.status === "agendado";
              const estaEditando = editandoId === item._id;
              const processando = processandoId === item._id;

              return (
                <article
                  className="meus-agendamentos-card"
                  key={item._id}
                >
                  <div className="meus-agendamentos-card-topo">
                    <h2>
                      {item.servico?.nome || "Serviço não disponível"}
                    </h2>

                    <span
                      className={`meus-agendamentos-status status-${item.status}`}
                    >
                      {nomeStatus(item.status)}
                    </span>
                  </div>

                  <div className="meus-agendamentos-detalhes">
                    <p>
                      <strong>Data:</strong> {formatarData(item.data)}
                    </p>

                    <p>
                      <strong>Horário:</strong>{" "}
                      {item.horario || "Não informado"}
                    </p>

                    <p>
                      <strong>Valor:</strong>{" "}
                      {formatarPreco(item.servico?.preco)}
                    </p>
                  </div>

                  {podeAlterar && !estaEditando && (
                    <div className="meus-agendamentos-acoes">
                      <button
                        type="button"
                        className="botao-remarcar"
                        onClick={() => iniciarRemarcacao(item)}
                        disabled={processando}
                      >
                        Remarcar
                      </button>

                      <button
                        type="button"
                        className="botao-cancelar"
                        onClick={() => cancelarAgendamento(item._id)}
                        disabled={processando}
                      >
                        {processando ? "Aguarde..." : "Cancelar"}
                      </button>
                    </div>
                  )}

                  {estaEditando && (
                    <div className="meus-agendamentos-formulario">
                      <h3>Escolha uma nova data e horário</h3>

                      <div className="meus-agendamentos-campos">
                        <label>
                          Nova data
                          <input
                            type="date"
                            min={dataLocalAtual()}
                            value={novaData}
                            onChange={(e) => setNovaData(e.target.value)}
                          />
                        </label>

                        <label>
                          Novo horário
                          <input
                            type="time"
                            value={novoHorario}
                            onChange={(e) => setNovoHorario(e.target.value)}
                          />
                        </label>
                      </div>

                      <div className="meus-agendamentos-acoes">
                        <button
                          type="button"
                          className="botao-remarcar"
                          onClick={() => salvarRemarcacao(item._id)}
                          disabled={processando}
                        >
                          {processando ? "Salvando..." : "Salvar alteração"}
                        </button>

                        <button
                          type="button"
                          className="botao-cancelar"
                          onClick={cancelarEdicao}
                          disabled={processando}
                        >
                          Voltar
                        </button>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}

export default MeusAgendamentos;
