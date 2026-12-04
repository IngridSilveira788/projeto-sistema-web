
import { useEffect, useState } from "react";
import "./Home.css";
import imagemHome from "./imagem-home.png";

const API_URL = "http://localhost:3000/api";

function obterDataLocal() {
  const hoje = new Date();
  const ano = hoje.getFullYear();
  const mes = String(hoje.getMonth() + 1).padStart(2, "0");
  const dia = String(hoje.getDate()).padStart(2, "0");

  return `${ano}-${mes}-${dia}`;
}

function Home() {
  const [servicos, setServicos] = useState([]);
  const [servicoSelecionado, setServicoSelecionado] = useState("");
  const [dataSelecionada, setDataSelecionada] = useState("");
  const [horarioSelecionado, setHorarioSelecionado] = useState("");
  const [horariosDisponiveis, setHorariosDisponiveis] = useState([]);
  const [horariosOcupados, setHorariosOcupados] = useState([]);

  const [carregandoServicos, setCarregandoServicos] = useState(true);
  const [carregandoHorarios, setCarregandoHorarios] = useState(false);
  const [erro, setErro] = useState("");

  // Carrega os serviços cadastrados no sistema.
  useEffect(() => {
    async function carregarServicos() {
      try {
        const resposta = await fetch(`${API_URL}/servicos`);

        if (!resposta.ok) {
          throw new Error("Não foi possível carregar os serviços.");
        }

        const dados = await resposta.json();

        setServicos(
          Array.isArray(dados)
            ? dados
            : dados.value || dados.servicos || []
        );
      } catch (error) {
        setErro(error.message);
      } finally {
        setCarregandoServicos(false);
      }
    }

    carregarServicos();
  }, []);

  // Consulta horários disponíveis e ocupados quando serviço e data forem selecionados.
  useEffect(() => {
    if (!servicoSelecionado || !dataSelecionada) {
      setHorariosDisponiveis([]);
      setHorariosOcupados([]);
      setHorarioSelecionado("");
      return;
    }

    const controlador = new AbortController();

    async function carregarDisponibilidade() {
      setCarregandoHorarios(true);
      setErro("");
      setHorariosDisponiveis([]);
      setHorariosOcupados([]);
      setHorarioSelecionado("");

      try {
        const parametros = new URLSearchParams({
          servico: servicoSelecionado,
          data: dataSelecionada,
        });

        const resposta = await fetch(
          `${API_URL}/agendamentos/disponibilidade?${parametros}`,
          { signal: controlador.signal }
        );

        const dados = await resposta.json();

        if (!resposta.ok) {
          throw new Error(
            dados.mensagem || "Não foi possível consultar os horários."
          );
        }

        setHorariosDisponiveis(dados.horariosDisponiveis || []);
        setHorariosOcupados(dados.horariosOcupados || []);
      } catch (error) {
        if (error.name !== "AbortError") {
          setErro(error.message);
        }
      } finally {
        if (!controlador.signal.aborted) {
          setCarregandoHorarios(false);
        }
      }
    }

    carregarDisponibilidade();

    return () => controlador.abort();
  }, [servicoSelecionado, dataSelecionada]);

  function continuarAgendamento(evento) {
    evento.preventDefault();

    if (!servicoSelecionado || !dataSelecionada || !horarioSelecionado) {
      setErro("Selecione o serviço, a data e o horário.");
      return;
    }

    const parametros = new URLSearchParams({
      servico: servicoSelecionado,
      data: dataSelecionada,
      horario: horarioSelecionado,
    });

    window.location.href = `/login?${parametros.toString()}`;
  }

  // Junta os horários e organiza todos em ordem cronológica.
  const todosOsHorarios = [
    ...horariosDisponiveis.map((horario) => ({
      horario,
      ocupado: false,
    })),
    ...horariosOcupados.map((horario) => ({
      horario,
      ocupado: true,
    })),
  ].sort((a, b) => a.horario.localeCompare(b.horario));

  return (
    <div className="home">
      <header className="navbar">
        <a className="brand" href="/">Lumière Beauty</a>

        <nav>
          <a href="/servicos">Serviços</a>
          <a href="#como-funciona">Como funciona</a>
          <a href="#agendamento">Agendamento</a>
          <a className="login-link" href="/login">Entrar</a>
        </nav>
      </header>

      <main>
        <section className="hero">
          <div className="hero-text">
            <span className="eyebrow">UM RESPIRO SÓ SEU</span>
            <h1>Reserve um momento para cuidar de você.</h1>
            <p>
              Na Lumière Beauty, cada detalhe é pensado para você
              se sentir especial. Encontre seu momento de beleza e bem-estar.
            </p>
            <a className="button" href="#agendamento">
              Agendar horário
            </a>
          </div>

          <img
            className="hero-image"
            src={imagemHome}
            alt="Interior elegante do Lumière Beauty"
          />
        </section>

        <section className="services-section" id="servicos">
          <span className="eyebrow">NOSSOS CUIDADOS</span>
          <h2>Beleza em cada detalhe</h2>
          <p>Escolha o cuidado que combina com o seu momento.</p>

          <div className="service-cards">
            <article className="service-card">
              <img
                src="https://images.unsplash.com/photo-1560869713-7d0a29430803?auto=format&fit=crop&w=800&q=85"
                alt="Cabelo com ondas e finalização"
              />
              <div className="service-content">
                <h3>Cabelos</h3>
                <p>
                  Cortes, tratamentos e finalizações para valorizar sua beleza.
                </p>
                <a href="/servicos">Conhecer serviços →</a>
              </div>
            </article>

            <article className="service-card">
              <img
                src="https://images.unsplash.com/photo-1610992015732-2449b76344bc?auto=format&fit=crop&w=800&q=85"
                alt="Cuidados delicados com as unhas"
              />
              <div className="service-content">
                <h3>Unhas</h3>
                <p>
                  Manicure e cuidados especiais para mãos bem cuidadas.
                </p>
                <a href="/servicos">Conhecer serviços →</a>
              </div>
            </article>
          </div>
        </section>

        <section className="steps-section" id="como-funciona">
          <span className="eyebrow">SIMPLES ASSIM</span>
          <h2>Seu momento em três passos</h2>

          <div className="steps">
            <article>
              <span>01</span>
              <h3>Escolha o serviço</h3>
              <p>Selecione o cuidado que deseja receber.</p>
            </article>

            <article>
              <span>02</span>
              <h3>Indique seu horário</h3>
              <p>Escolha uma data e consulte os horários disponíveis.</p>
            </article>

            <article>
              <span>03</span>
              <h3>Aguarde o retorno</h3>
              <p>Confira a confirmação do seu agendamento.</p>
            </article>
          </div>
        </section>

        <section className="booking-section" id="agendamento">
          <div className="booking-text">
            <span className="eyebrow">SEU MOMENTO COMEÇA AQUI</span>
            <h2>Vamos reservar um tempo para você?</h2>
            <p>
              Escolha seu serviço e consulte os horários disponíveis.
              Para concluir, acesse sua conta.
            </p>
          </div>

          <div className="booking-card">
            <h3>Agende seu momento</h3>
            <p>Selecione o serviço, a data e um horário livre.</p>

            <form onSubmit={continuarAgendamento}>
              <label htmlFor="servico">Serviço</label>

              <select
                id="servico"
                required
                value={servicoSelecionado}
                onChange={(evento) => {
                  setServicoSelecionado(evento.target.value);
                  setErro("");
                }}
                disabled={carregandoServicos}
              >
                <option value="">
                  {carregandoServicos
                    ? "Carregando serviços..."
                    : "Selecione um serviço"}
                </option>

                {servicos.map((servico) => (
                  <option key={servico._id} value={servico._id}>
                    {servico.nome} — {servico.duracaoMinutos || 60} min
                  </option>
                ))}
              </select>

              <div className="form-row">
                <div>
                  <label htmlFor="data">Data desejada</label>

                  <input
                    id="data"
                    type="date"
                    min={obterDataLocal()}
                    required
                    value={dataSelecionada}
                    onChange={(evento) => {
                      setDataSelecionada(evento.target.value);
                      setErro("");
                    }}
                  />
                </div>

                <div className="horarios-container">
                  <label>Horários do atendimento</label>

                  {!servicoSelecionado || !dataSelecionada ? (
                    <p className="booking-message">
                      Selecione um serviço e uma data para consultar os horários.
                    </p>
                  ) : carregandoHorarios ? (
                    <p className="booking-message">
                      Consultando horários...
                    </p>
                  ) : todosOsHorarios.length === 0 ? (
                    <p className="booking-message">
                      Não há horários disponíveis para esta data.
                      Escolha outro dia.
                    </p>
                  ) : (
                    <>
                      <div className="horarios-legenda">
                        <span>
                          <i className="horario-livre"></i>
                          Disponível
                        </span>

                        <span>
                          <i className="horario-ocupado"></i>
                          Ocupado
                        </span>
                      </div>

                      <div className="horarios-grade">
                        {todosOsHorarios.map(({ horario, ocupado }) => (
                          <button
                            key={horario}
                            type="button"
                            className={`horario-opcao ${
                              ocupado
                                ? "ocupado"
                                : horarioSelecionado === horario
                                  ? "selecionado"
                                  : ""
                            }`}
                            disabled={ocupado}
                            title={
                              ocupado
                                ? "Horário já ocupado"
                                : "Selecionar horário"
                            }
                            onClick={() => {
                              setHorarioSelecionado(horario);
                              setErro("");
                            }}
                          >
                            {horario}
                          </button>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              </div>

              {erro && (
                <p className="booking-message booking-error" role="alert">
                  {erro}
                </p>
              )}

              <button
                className="button"
                type="submit"
                disabled={!horarioSelecionado || carregandoHorarios}
              >
                Continuar para login
              </button>
            </form>
          </div>
        </section>
      </main>

      <footer className="footer">
        <a className="brand" href="/">Lumière Beauty</a>
        <p>Beleza, cuidado e bem-estar em cada detalhe.</p>
        <a href="/login">Acessar minha conta</a>
      </footer>
    </div>
  );
}

export default Home;
