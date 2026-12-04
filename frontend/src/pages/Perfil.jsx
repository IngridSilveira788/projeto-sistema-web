import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import "./Perfil.css";

function Perfil() {
  const navigate = useNavigate();

  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");

  const [senhaAtual, setSenhaAtual] = useState("");
  const [novaSenha, setNovaSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");

  const [carregando, setCarregando] = useState(true);
  const [salvandoPerfil, setSalvandoPerfil] = useState(false);
  const [alterandoSenha, setAlterandoSenha] = useState(false);

  const [mensagem, setMensagem] = useState("");
  const [sucesso, setSucesso] = useState("");

  useEffect(() => {
    async function carregarPerfil() {
      try {
        const resposta = await api.get("/perfil");

        setNome(resposta.data.usuario.name || "");
        setEmail(resposta.data.usuario.email || "");
      } catch (error) {
        console.error("Erro ao carregar perfil:", error);

        if (error.response?.status === 401) {
          setMensagem("Sua sessão expirou. Faça login novamente.");
        } else {
          setMensagem(
            error.response?.data?.mensagem ||
              "Não foi possível carregar seus dados."
          );
        }
      } finally {
        setCarregando(false);
      }
    }

    carregarPerfil();
  }, []);

  async function salvarPerfil(e) {
    e.preventDefault();
    setMensagem("");
    setSucesso("");

    if (!nome.trim() || !email.trim()) {
      setMensagem("Preencha o nome e o e-mail.");
      return;
    }

    try {
      setSalvandoPerfil(true);

      const resposta = await api.put("/perfil", {
        name: nome,
        email,
      });

      const usuarioAtualizado = resposta.data.usuario;

      setNome(usuarioAtualizado.name);
      setEmail(usuarioAtualizado.email);

      // Atualiza os dados armazenados no navegador.
      const usuarioLocal = JSON.parse(
        localStorage.getItem("usuario") || "{}"
      );

      localStorage.setItem(
        "usuario",
        JSON.stringify({
          ...usuarioLocal,
          name: usuarioAtualizado.name,
          email: usuarioAtualizado.email,
        })
      );

      setSucesso("Seus dados foram atualizados com sucesso!");
    } catch (error) {
      console.error("Erro ao atualizar perfil:", error);

      setMensagem(
        error.response?.data?.mensagem ||
          "Não foi possível atualizar seus dados."
      );
    } finally {
      setSalvandoPerfil(false);
    }
  }

  async function salvarNovaSenha(e) {
    e.preventDefault();
    setMensagem("");
    setSucesso("");

    if (!senhaAtual || !novaSenha || !confirmarSenha) {
      setMensagem("Preencha todos os campos de senha.");
      return;
    }

    if (novaSenha !== confirmarSenha) {
      setMensagem("A confirmação da nova senha não corresponde.");
      return;
    }

    try {
      setAlterandoSenha(true);

      const resposta = await api.patch("/perfil/senha", {
        senhaAtual,
        novaSenha,
        confirmarSenha,
      });

      setSucesso(
        resposta.data.mensagem || "Senha alterada com sucesso!"
      );

      setSenhaAtual("");
      setNovaSenha("");
      setConfirmarSenha("");
    } catch (error) {
      console.error("Erro ao alterar senha:", error);

      setMensagem(
        error.response?.data?.mensagem ||
          "Não foi possível alterar sua senha."
      );
    } finally {
      setAlterandoSenha(false);
    }
  }

  if (carregando) {
    return (
      <main className="perfil-page">
        <section className="perfil-card">
          <p className="perfil-carregando">Carregando seu perfil...</p>
        </section>
      </main>
    );
  }

  return (
    <main className="perfil-page">
      <section className="perfil-card">
        <button
          type="button"
          className="perfil-voltar"
          onClick={() => navigate("/agendamento")}
        >
          ← Voltar para agendamento
        </button>

        <p className="perfil-subtitulo">LUMIÈRE BEAUTY</p>

        <h1>Meu Perfil</h1>

        <p className="perfil-descricao">
          Consulte e atualize seus dados pessoais e sua senha.
        </p>

        <form onSubmit={salvarPerfil}>
          <h2>Dados pessoais</h2>

          <div className="perfil-campo">
            <label htmlFor="perfil-nome">Nome completo</label>
            <input
              id="perfil-nome"
              type="text"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder="Digite seu nome"
              maxLength={100}
              required
            />
          </div>

          <div className="perfil-campo">
            <label htmlFor="perfil-email">E-mail</label>
            <input
              id="perfil-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Digite seu e-mail"
              required
            />
          </div>

          <button
            type="submit"
            className="perfil-button"
            disabled={salvandoPerfil}
          >
            {salvandoPerfil ? "Salvando..." : "Salvar alterações"}
          </button>
        </form>

        <div className="perfil-divisor" />

        <form onSubmit={salvarNovaSenha}>
          <h2>Alterar senha</h2>

          <div className="perfil-campo">
            <label htmlFor="senha-atual">Senha atual</label>
            <input
              id="senha-atual"
              type="password"
              value={senhaAtual}
              onChange={(e) => setSenhaAtual(e.target.value)}
              placeholder="Digite sua senha atual"
              autoComplete="current-password"
              required
            />
          </div>

          <div className="perfil-campo">
            <label htmlFor="nova-senha">Nova senha</label>
            <input
              id="nova-senha"
              type="password"
              value={novaSenha}
              onChange={(e) => setNovaSenha(e.target.value)}
              placeholder="Mínimo de 8 caracteres, letras e números"
              autoComplete="new-password"
              required
            />
          </div>

          <div className="perfil-campo">
            <label htmlFor="confirmar-senha">
              Confirmar nova senha
            </label>
            <input
              id="confirmar-senha"
              type="password"
              value={confirmarSenha}
              onChange={(e) => setConfirmarSenha(e.target.value)}
              placeholder="Digite novamente a nova senha"
              autoComplete="new-password"
              required
            />
          </div>

          <button
            type="submit"
            className="perfil-button"
            disabled={alterandoSenha}
          >
            {alterandoSenha ? "Alterando..." : "Alterar senha"}
          </button>
        </form>

        {mensagem && (
          <div className="perfil-mensagem perfil-erro" role="alert">
            {mensagem}
          </div>
        )}

        {sucesso && (
          <div className="perfil-mensagem perfil-sucesso" role="status">
            {sucesso}
          </div>
        )}

        <button
          type="button"
          className="perfil-agendamentos-link"
          onClick={() => navigate("/meus-agendamentos")}
        >
          Consultar meus agendamentos
        </button>
      </section>
    </main>
  );
}

export default Perfil;