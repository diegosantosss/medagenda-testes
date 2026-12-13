// Verificações complementares do capítulo 2 (casos que a suíte de API não cobre).
// Uso: node scripts/verificacoes-capitulo2.cjs  (com o MedAgenda no ar e o seed recém-restaurado)
// Salva as respostas e os PDFs em docs/casos/evidencias/ e mostra um resumo no terminal.
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const API = process.env.API_URL || "http://localhost:3000";
const PASTA = path.join(__dirname, "..", "docs", "casos", "evidencias");
fs.mkdirSync(PASTA, { recursive: true });

const resumo = [];
const registrar = (ct, ok, detalhe) => {
  resumo.push({ ct, situacao: ok ? "Passou" : "Falhou", detalhe });
  console.log(`${ct.padEnd(7)} ${ok ? "PASSOU" : "FALHOU"}  ${detalhe}`);
};

async function login(email, senha) {
  const r = await fetch(`${API}/api/auth/login`, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, senha }),
  });
  return (await r.json()).token;
}

async function chamar(token, metodo, rota, corpo) {
  const r = await fetch(`${API}${rota}`, {
    method: metodo,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: corpo ? JSON.stringify(corpo) : undefined,
  });
  const tipo = r.headers.get("content-type") || "";
  const dados = tipo.includes("pdf") ? Buffer.from(await r.arrayBuffer()) : await r.json().catch(() => null);
  return { status: r.status, dados };
}

function textoDoPdf(buffer, nome) {
  const arquivo = path.join(PASTA, nome);
  fs.writeFileSync(arquivo, buffer);
  return execFileSync("pdftotext", ["-layout", "-enc", "UTF-8", arquivo, "-"], { encoding: "utf8" });
}

const salvar = (nome, obj) => fs.writeFileSync(path.join(PASTA, nome), JSON.stringify(obj, null, 2));
const brasilia = d => new Date(d).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo", dateStyle: "short", timeStyle: "short" }).replace(",", "");

(async () => {
  const inicio = new Date();
  const admin = await login("admin@medagenda.dev", "Admin@2026");
  const joana = await login("joana.lima@medagenda.dev", "Secretaria@2026");
  const ana = await login("ana.souza@email.dev", "Paciente@2026");

  // RN14: receita e atestado de consultas realizadas trazem cabeçalho, paciente, médico e CRM
  const realizadas = (await chamar(admin, "GET", "/api/consultas?status=REALIZADA")).dados;
  let receitaOk = false, atestadoOk = false;
  for (const c of realizadas) {
    if (!receitaOk) {
      const r = await chamar(admin, "GET", `/api/consultas/${c._id}/receita.pdf`);
      if (r.status === 200) {
        const t = textoDoPdf(r.dados, "CT-065-receita.pdf");
        const ok = t.includes("Clínica MedAgenda") && t.includes(c.paciente.nome) && t.includes(c.medico.nome) && t.includes(c.medico.crm);
        registrar("CT-065", ok, `receita da consulta ${c._id}: cabeçalho, paciente (${c.paciente.nome}), médico e CRM (${c.medico.crm}) ${ok ? "presentes" : "AUSENTES"}`);
        receitaOk = true;
      }
    }
    if (!atestadoOk) {
      const r = await chamar(admin, "GET", `/api/consultas/${c._id}/atestado.pdf`);
      if (r.status === 200) {
        const t = textoDoPdf(r.dados, "CT-066-atestado.pdf");
        const ok = t.includes("Clínica MedAgenda") && t.includes(c.paciente.nome) && t.includes(c.medico.crm);
        registrar("CT-066", ok, `atestado da consulta ${c._id}: cabeçalho, paciente e CRM ${ok ? "presentes" : "AUSENTES"}`);
        atestadoOk = true;
      }
    }
    if (receitaOk && atestadoOk) break;
  }

  // RN19: horários no PDF do relatório de consultas devem estar no horário de Brasília (dd/mm/aaaa hh:mm)
  const hoje = new Date();
  const iso = d => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  const ini = iso(new Date(hoje.getTime() - 7 * 86400000)), fim = iso(hoje);
  const tela = (await chamar(admin, "GET", `/api/relatorios/consultas?inicio=${ini}&fim=${fim}`)).dados;
  const pdfRel = await chamar(admin, "GET", `/api/relatorios/consultas.pdf?inicio=${ini}&fim=${fim}`);
  const tRel = textoDoPdf(pdfRel.dados, "CT-077-relatorio-consultas.pdf");
  const primeira = tela.consultas[0];
  const esperado = brasilia(primeira.inicio);
  const [dataEsp, horaEsp] = esperado.split(" ");
  const ok19 = tRel.includes(`${dataEsp} ${horaEsp}`);
  const linha = tRel.split("\n").find(l => l.includes(primeira.paciente.nome)) || "";
  registrar("CT-077", ok19, `1ª consulta do período: esperado "${dataEsp} ${horaEsp}" (Brasília); no PDF: "${linha.trim().slice(0, 70)}"`);
  salvar("CT-077-relatorio-consultas-tela.json", { periodo: tela.periodo, primeira: { inicio: primeira.inicio, brasilia: esperado, paciente: primeira.paciente.nome } });

  // RN17: o PDF do financeiro apresenta os mesmos números da tela
  const fin = (await chamar(admin, "GET", `/api/relatorios/financeiro?inicio=${ini}&fim=${fim}`)).dados;
  const tFin = textoDoPdf((await chamar(admin, "GET", `/api/relatorios/financeiro.pdf?inicio=${ini}&fim=${fim}`)).dados, "CT-076-financeiro.pdf");
  const real = v => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" }).replace(/\s/g, " ");
  const norm = s => s.replace(/\s/g, " ");
  const ok17 = norm(tFin).includes(real(fin.receita)) && tFin.includes(String(fin.atendimentos));
  registrar("CT-076", ok17, `tela: receita ${real(fin.receita)}, ${fin.atendimentos} atendimentos; PDF ${ok17 ? "com os mesmos números" : "DIFERENTE"}`);
  salvar("CT-076-financeiro-tela.json", fin);

  // RN15: confirmar a consulta avisa o paciente
  const doAna = (await chamar(joana, "GET", "/api/consultas?status=AGENDADA")).dados.find(c => c.paciente.nome.startsWith("Ana") && c.paciente.nome.endsWith("Souza") && new Date(c.inicio) > hoje);
  if (doAna) {
    const antes = (await chamar(ana, "GET", "/api/notificacoes")).dados.length;
    const conf = await chamar(joana, "PATCH", `/api/consultas/${doAna._id}/confirmar`);
    const depois = (await chamar(ana, "GET", "/api/notificacoes")).dados;
    const aviso = depois.find(n => n.consulta === doAna._id && n.titulo === "Consulta confirmada");
    registrar("CT-068", conf.status === 200 && Boolean(aviso), `confirmação retornou ${conf.status}; notificações da Ana ${antes} → ${depois.length}; aviso: "${aviso ? aviso.mensagem : "não chegou"}"`);
    salvar("CT-068-notificacao-confirmacao.json", { consulta: doAna._id, statusConfirmar: conf.status, aviso });
  }

  // RNF02: a listagem de contas não devolve senha nem hash
  const contas = (await chamar(admin, "GET", "/api/usuarios")).dados;
  const vaza = contas.some(u => "senhaHash" in u || "senha" in u);
  registrar("CT-088", !vaza, `${contas.length} contas listadas; campos de senha na resposta: ${vaza ? "SIM" : "nenhum"}`);

  // RNF07: mensagem de erro em português e ligada ao campo
  const cad = await chamar(joana, "POST", "/api/pacientes", { nome: "Jo", cpf: "123", dataNascimento: "x", telefone: "999" });
  const okMsg = cad.status === 400 && cad.dados.detalhes.some(d => d.startsWith("nome:")) && cad.dados.detalhes.some(d => d.startsWith("telefone:"));
  registrar("CT-090", okMsg, `status ${cad.status}; mensagens: ${JSON.stringify(cad.dados.detalhes)}`);
  salvar("CT-090-mensagens-erro.json", cad.dados);

  salvar("resumo-verificacoes.json", { executadoEm: brasilia(inicio), api: API, resultados: resumo });
  console.log(`\nExecutado em ${brasilia(inicio)} · evidências em docs/casos/evidencias/`);
})().catch(e => { console.error(e); process.exit(1); });
