
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api";
import "../Servicos.css";

function ServicosAdmin() {
  const navigate = useNavigate();

  const [servicos, setServicos] = useState([]);
  const [nome, setNome] = useState("");
  const [descricao, setDescricao] = useState("");
  const [preco, setPreco] = useState("");
  const [duracaoMinutos, setDuracaoMinutos] = useState("60");
  const [servicoEditando, setServicoEditando] = useState(null);
  const [carregando, setCarregando] = useState(false);
  const [salvando, setSalvando] = useState(false);

  async function carregarServicos() {
    try {
      setCarregando(true);
      const resposta = await api.get("/servicos");
      setServicos(resposta.data);
    } catch (error) {
      console.error("Erro ao carregar serviços:", error);
      alert(
        error.response?.data?.mensagem ||
          "Não foi possível carregar os serviços."
      );
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregarServicos();
  }, []);

  function limparFormulario() {
    setNome("");
    setDescricao("");
    setPreco("");
    setServicoEditando(null);
    setDuracaoMinutos("60");
  }

  function iniciarEdicao(servico) {
    setServicoEditando(servico._id);
    setNome(servico.nome);
    setDescricao(servico.descricao || "");
    setPreco(String(servico.preco));
    window.scrollTo({ top: 0, behavior: "smooth" });
    setDuracaoMinutos(String(servico.duracaoMinutos || 60));
  }

  async function handleSubmit(e) {
    e.preventDefault();

    const nomeLimpo = nome.trim();
    const descricaoLimpa = descricao.trim();
    const precoNumerico = Number(preco);

    if (nomeLimpo.length < 3) {
      alert("O nome do serviço deve ter pelo menos 3 caracteres.");
      return;
    }

    if (preco === "" || !Number.isFinite(precoNumerico) || precoNumerico < 0) {
      alert("Informe um preço válido.");
      return;
    }

    const duracaoNumerica = Number(duracaoMinutos);

if (
  !Number.isInteger(duracaoNumerica) ||
  duracaoNumerica < 15 ||
  duracaoNumerica > 480
) {
  alert("A duração deve ser um número inteiro entre 15 e 480 minutos.");
  return;
}

const dados = {
  nome: nomeLimpo,
  descricao: descricaoLimpa,
  preco: precoNumerico,
  duracaoMinutos: duracaoNumerica,
};

    try {
      setSalvando(true);

      if (servicoEditando) {
        await api.put(`/servicos/${servicoEditando}`, dados);
        alert("Serviço atualizado com sucesso!");
      } else {
        await api.post("/servicos", dados);
        alert("Serviço cadastrado com sucesso!");
      }

      limparFormulario();
      await carregarServicos();
    } catch (error) {
      console.error("Erro ao salvar serviço:", error);
      alert(
        error.response?.data?.mensagem ||
          "Não foi possível salvar o serviço."
      );
    } finally {
      setSalvando(false);
    }
  }

  async function excluirServico(servico) {
    const confirmou = window.confirm(
      `Deseja realmente excluir o serviço "${servico.nome}"?`
    );

    if (!confirmou) return;

    try {
      await api.delete(`/servicos/${servico._id}`);

      if (servicoEditando === servico._id) {
        limparFormulario();
      }

      alert("Serviço excluído com sucesso!");
      await carregarServicos();
    } catch (error) {
      console.error("Erro ao excluir serviço:", error);
      alert(
        error.response?.data?.mensagem ||
          "Não foi possível excluir o serviço."
      );
    }
  }

  function formatarPreco(valor) {
    return Number(valor).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
  }

  return (
    <main className="servicos-page">
      <div className="servicos-container">
        <button
          type="button"
          className="servicos-voltar"
          onClick={() => navigate("/admin")}
        >
          ← Voltar ao painel
        </button>

        <header className="servicos-cabecalho">
          <p className="servicos-marca">Lumière Beauty</p>
          <h1>Gerenciar serviços</h1>
          <p className="servicos-descricao">
            Organize os serviços oferecidos pelo salão.
          </p>
        </header>

        <section className="servicos-card">
          <h2>
            {servicoEditando ? "Editar serviço" : "Cadastrar serviço"}
          </h2>

          <form className="servicos-formulario" onSubmit={handleSubmit}>
            <div className="servicos-campo">
              <label htmlFor="nome">Nome do serviço</label>
              <input
                id="nome"
                type="text"
                placeholder="Ex.: Corte de cabelo"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                minLength={3}
                maxLength={100}
                required
              />
            </div>

            <div className="servicos-campo">
              <label htmlFor="preco">Preço (R$)</label>
              <input
                id="preco"
                type="number"
                placeholder="Ex.: 50,00"
                value={preco}
                onChange={(e) => setPreco(e.target.value)}
                min="0"
                step="0.01"
                required
              />
            </div>

            <div className="servicos-campo">
              <label htmlFor="duracaoMinutos">
                Duração (minutos)
              </label>

              <input
                id="duracaoMinutos"
                type="number"
                placeholder="Ex.: 60"
                value={duracaoMinutos}
                onChange={(e) => setDuracaoMinutos(e.target.value)}
                min="15"
                max="480"
                step="15"
                required
              />
            </div>

            <div className="servicos-campo servicos-campo-largo">
              <label htmlFor="descricao">Descrição</label>
              <textarea
                id="descricao"
                placeholder="Descreva o serviço oferecido..."
                value={descricao}
                onChange={(e) => setDescricao(e.target.value)}
                maxLength={500}
              />
            </div>

            <div className="servicos-campo servicos-campo-largo servicos-acoes-formulario">
              <button
                type="submit"
                className="servicos-botao"
                disabled={salvando}
              >
                {salvando
                  ? "Salvando..."
                  : servicoEditando
                    ? "Salvar alterações"
                    : "Cadastrar serviço"}
              </button>

              {servicoEditando && (
                <button
                  type="button"
                  className="servicos-botao-cancelar"
                  onClick={limparFormulario}
                  disabled={salvando}
                >
                  Cancelar edição
                </button>
              )}
            </div>
          </form>
        </section>

        <section className="servicos-card">
          <h2>Serviços cadastrados</h2>

          {carregando ? (
            <p className="servicos-vazio">Carregando serviços...</p>
          ) : servicos.length === 0 ? (
            <p className="servicos-vazio">
              Nenhum serviço cadastrado ainda.
            </p>
          ) : (
            <div className="servicos-lista">
              {servicos.map((servico) => (
                <article className="servico-item" key={servico._id}>
                  <h3>{servico.nome}</h3>

                  <p>
                    {servico.descricao ||
                      "Um momento especial de cuidado para você."}
                  </p>

                  <span className="servico-preco">
                    {formatarPreco(servico.preco)}
                  </span>

                  <p className="servico-duracao">
                    Duração: {servico.duracaoMinutos || 60} minutos
                  </p>
                  
                  <div className="servico-acoes">
                    <button
                      type="button"
                      className="servico-botao-editar"
                      onClick={() => iniciarEdicao(servico)}
                    >
                      Editar
                    </button>

                    <button
                      type="button"
                      className="servico-botao-excluir"
                      onClick={() => excluirServico(servico)}
                    >
                      Excluir
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

export default ServicosAdmin;
