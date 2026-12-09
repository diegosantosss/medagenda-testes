# 2. Plano e projeto dos testes funcionais

## 2.1 Plano de testes (revisado da Entrega 1)

### Nota de revisão: o que mudou e por quê

O plano da Entrega 1 era mais uma proposta do que um plano de verdade. Ele descrevia o sistema, o ambiente e uma estratégia geral, mas não tinha matriz de riscos, critérios de entrada e saída, nem um processo de defeitos definido. Depois que começamos a executar os testes de API e a ler o código da aplicação, ficou claro o que precisava mudar:

| O que mudou | Por quê |
| --- | --- |
| Entrou a matriz de riscos com 16 itens (seção 2.1.3) | Na Entrega 1 só citamos três prioridades no texto. Com os primeiros defeitos encontrados (prontuário visível para a recepção, paciente vendo consulta de outra pessoa) vimos que era preciso classificar os riscos pelo impacto no paciente para decidir o que testar primeiro. |
| Ferramentas de desempenho trocadas: saiu o k6, entrou o JMeter | O professor mudou a Entrega 2 e pediu os testes de carga e stress no JMeter (capítulo 3). Acessibilidade com axe e compatibilidade automatizada também saíram; esses requisitos passam a ser verificados com casos manuais. |
| Playwright e o pipeline de interface saíram da abordagem | A entrega final passou a pedir os casos de teste projetados e não mais a suíte E2E. A automação que ficou é a de API (Jest + Supertest) e o BDD (Cucumber), que já estavam prontos e rodando. |
| Foram definidos critérios de entrada, saída, suspensão e ruptura | Sem eles não dava para dizer, no final, se o sistema pode ou não ser liberado. O critério de ruptura é usado no teste de stress do capítulo 3. |
| O ambiente passou a usar um banco separado (`medagenda_qa`) | Os testes de API criam e apagam dados. Separar o banco evita estragar a massa do seed que usamos nos testes manuais. |
| A interface aparece em `localhost:8080` | Na Entrega 1 escrevemos `localhost:8000` por engano. |
| Cronograma refeito até 14/12 | O prazo da entrega final mudou e a divisão de tarefas do grupo também. |

### 2.1.1 Identificação e contexto

| Item | Descrição |
| --- | --- |
| Sistema | MedAgenda, sistema de agendamento e atendimento de uma clínica com três especialidades |
| Versão testada | Pacote `medagenda.zip` fornecido pelo professor (API Node.js 20 + Express + Mongoose, interface React 18 servida por Nginx, MongoDB 7, tudo em Docker Compose). Os arquivos originais estão na pasta `medagenda/` do repositório e conferimos com um manifesto SHA-256 que nada foi alterado. |
| Objetivo do teste | Verificar se o MedAgenda faz o que a especificação manda (seção 1.3 do documento do projeto) e dar um parecer dizendo se ele pode ou não ser usado com pacientes reais. |
| Referências | Documento "Projeto MedAgenda - Entrega Final" (requisitos RF01 a RF15, RN01 a RN19, RNF01 a RNF07 e a matriz de permissões); Guia de como rodar o projeto MedAgenda; README da aplicação (lista de rotas); repositório do grupo `github.com/diegosantosss/medagenda-testes`. |

### 2.1.2 Escopo

**Dentro do escopo**

- Todas as regras de negócio, de RN01 a RN19.
- A matriz de permissões (seção 1.3.1), testada para os quatro perfis: administrador, secretária, médico e paciente.
- Os requisitos funcionais RF01 a RF15, pela API e, nos fluxos principais, pela interface.
- Requisitos não funcionais:
  - RNF01 (códigos HTTP) e RNF02 (segurança e privacidade), pela API;
  - RNF03 (desempenho), com o JMeter, no capítulo 3;
  - RNF04 (acessibilidade) e RNF05 (compatibilidade), com casos manuais nas telas pedidas;
  - RNF06 (ações repetidas) e RNF07 (mensagens de erro), pela API e pela interface.

**Fora do escopo**

| Item | Justificativa |
| --- | --- |
| Assistente com provedor externo de IA | É opcional e depende de chave paga. Testamos o assistente local, que é o que roda quando não há chave configurada. |
| Implantação em produção, HTTPS, backup | O trabalho é sobre a versão local fornecida; não existe ambiente de produção. |
| Dados reais de pessoas | Proibido pelas orientações. Usamos só os dados fictícios do seed. |
| Correção dos defeitos | O objeto do trabalho é testar o sistema como ele foi entregue. Registramos os defeitos, mas não mexemos no código. |
| Auditoria completa da WCAG 2.1 | Verificamos os três pontos que o RNF04 cita (nome acessível, contraste 4,5:1 e uso pelo teclado) nas quatro telas pedidas, não a norma inteira. |
| Navegadores além de Chrome e Firefox | O RNF05 só exige esses dois. |

### 2.1.3 Análise de riscos

Probabilidade (P) e impacto (I) de 1 a 3. Nível = P × I. Consideramos alto de 6 a 9, médio de 3 a 4 e baixo de 1 a 2. O impacto foi pensado principalmente no paciente: segurança, privacidade, dinheiro e tempo.

| ID | Risco | P | I | Nível | Estratégia |
| --- | --- | --- | --- | --- | --- |
| R01 | Prontuário (dado sensível) visível para quem não pode ver, como a recepção ou outro médico | 3 | 3 | 9 (alto) | Tabela de decisão perfil × ação; testar pela API direto, sem a interface |
| R02 | Paciente ver ou mexer em consulta de outro paciente | 3 | 3 | 9 (alto) | Testar filtros e IDs de outra pessoa na API com token de paciente |
| R03 | Assistente não orientar o SAMU numa mensagem de urgência | 2 | 3 | 6 (alto) | Partição por forma de escrita (maiúscula, sem acento) e sessão exploratória |
| R04 | Dois pacientes marcados no mesmo horário (sobreposição ou duplo clique) | 3 | 2 | 6 (alto) | Valor limite nos minutos de sobreposição; requisições simultâneas |
| R05 | Consulta marcada fora da agenda do médico ou no passado | 3 | 2 | 6 (alto) | Partição e valor limite no fim do bloco |
| R06 | Conta desativada (ex-funcionário) continuar entrando no sistema | 2 | 3 | 6 (alto) | Login com conta desativada (o seed já traz a do Pedro Santos) |
| R07 | Ciclo da consulta pular etapas ou sair de estado final | 3 | 2 | 6 (alto) | Transição de estados, válidas e proibidas |
| R08 | Valor cobrado errado (retorno gratuito sem direito, médico mudando o próprio preço) | 2 | 3 | 6 (alto) | Tabela de decisão da RN10; teste de permissão no Meu perfil |
| R09 | Relatório financeiro ou de consultas com números errados | 3 | 2 | 6 (alto) | Conferir as fórmulas com dados preparados; sessão exploratória de relatórios |
| R10 | Paciente cancelar em cima da hora ou agendar sem antecedência mínima | 3 | 2 | 6 (alto) | Valor limite em 2 h e 24 h |
| R11 | Cadastro com CPF inválido ou repetido, gerando ficha duplicada | 2 | 2 | 4 (médio) | Partição de equivalência no CPF e na data de nascimento |
| R12 | Senha fraca aceita, facilitando invasão de conta | 2 | 2 | 4 (médio) | Valor limite no tamanho da senha nos três pontos (criar, redefinir, trocar) |
| R13 | Notificações e lembretes errados (lembrete de consulta cancelada, contador do sino errado) | 2 | 2 | 4 (médio) | Casos da RN15 e RF12 |
| R14 | API ficar lenta com muitos usuários (horários livres e agenda do dia) | 2 | 2 | 4 (médio) | Teste de carga e stress no JMeter (capítulo 3) |
| R15 | Tela que não dá para usar só com teclado ou com contraste ruim | 2 | 2 | 4 (médio) | Casos manuais de acessibilidade nas quatro telas do RNF04 |
| R16 | Data e hora fora do horário de Brasília em PDF ou notificação | 2 | 1 | 2 (baixo) | Conferir PDFs e notificações gerados |

### 2.1.4 Abordagem

**Níveis de teste.** Fizemos teste de sistema (o MedAgenda inteiro rodando no Docker) e teste de aceitação baseado na especificação. Não fizemos teste de unidade porque o código não é nosso e não podemos alterá-lo.

**Tipos de teste.**
- Funcional: regras de negócio e fluxos de cada perfil.
- Permissões e segurança: matriz 1.3.1 e RNF02.
- Desempenho: carga e stress com o JMeter.
- Acessibilidade e compatibilidade: verificação manual.
- Teste exploratório: duas sessões com charter.
- Regressão: a cada rodada, reexecutar a suíte de API depois do seed.

**Técnicas de projeto de casos.**

| Técnica | Onde aplicamos |
| --- | --- |
| Partição de equivalência | CPF, telefone, e-mail, perfis de usuário, mensagens do assistente |
| Análise de valor limite | Dias de atestado (RN13), antecedência de 2 h (RN08), cancelamento com 24 h (RN12), máximo de 3 consultas (RN09), nome de 3 a 120 caracteres (RN05), senha de 8 caracteres (RN03), período de 1 ano (RN17), fim do bloco da agenda (RN07) |
| Tabela de decisão | Matriz de permissões perfil × ação e consulta de retorno (RN10) |
| Transição de estados | Ciclo de vida da consulta (RN11) |
| Suposição de erro | Requisições simultâneas, IDs malformados, filtros com ID de outra pessoa |

**Ferramentas por parte.**

| Parte | Ferramenta |
| --- | --- |
| API e regras de negócio | Jest + Supertest (suíte automatizada no repositório) e chamadas manuais |
| Permissões por perfil | Jest + Supertest, com login de cada um dos quatro perfis |
| Interface | Execução manual no Chrome e no Firefox, com prints |
| PDFs | Download pela API e pela interface e conferência do conteúdo |
| BDD | Cucumber, cenários em Gherkin para RN08, RN12 e RN13 |
| Desempenho | Apache JMeter 5.6.3 (capítulo 3) |
| Acessibilidade | Navegação só com teclado e verificação de contraste e nome acessível no inspetor do navegador |
| Versionamento e CI | Git, GitHub e GitHub Actions |

### 2.1.5 Critérios de entrada, saída e suspensão

**Entrada** (só começamos uma rodada quando tudo isso for verdade):
- Os três contêineres (web, api e mongo) estão no ar.
- `GET /api/saude` responde `{"status":"ok"}`.
- O seed foi restaurado e mostra 3 médicos e 10 pacientes.
- `npm run verify:source` confirma que o código da aplicação não foi alterado.
- Os casos da rodada estão escritos, cada um com requisito, técnica e resultado esperado.

**Saída** (para recomendar a liberação):
- 100% dos casos projetados foram executados (passou, falhou ou bloqueado).
- 100% dos requisitos têm pelo menos um caso na matriz de rastreabilidade, ou justificativa de "Não coberto".
- Nenhum defeito crítico ou alto em aberto.
- RNF03 atendido com 50 usuários: p95 < 800 ms e erros < 1% em horários livres e agenda do dia.
- Todo defeito encontrado está registrado como issue, com passos e evidência.

Se algum critério de saída não for atingido, o parecer é de **não liberação**.

**Suspensão** (paramos a rodada e retomamos depois):
- O ambiente cai (contêiner reiniciando, banco fora do ar) ou o login falha para todos os perfis.
- Mais de 30% dos casos da rodada ficam bloqueados pelo mesmo problema.
- Percebemos que os dados foram alterados no meio da rodada por outra suíte. Nesse caso refazemos o seed e começamos de novo.

**Ruptura** (usado no teste de stress do capítulo 3): consideramos que a API quebrou no degrau em que a taxa de erros passa de 5% ou o p95 passa de 5 segundos.

### 2.1.6 Ambiente e dados de teste

**Montagem.** Cada integrante roda o MedAgenda no próprio computador com Docker. Na raiz do repositório:

```
docker compose -f medagenda/docker-compose.yml -f docker-compose.test.yml up -d --build
npm run wait:api
docker compose -f medagenda/docker-compose.yml -f docker-compose.test.yml exec -T api npm run seed
```

O arquivo `docker-compose.test.yml` só troca o banco para `medagenda_qa` e desliga o seed automático. Ele não altera o código da aplicação. Para os testes manuais pela interface, também vale subir o sistema do jeito do guia (`docker compose up --build` dentro de `medagenda/`).

**Máquina usada na execução do capítulo 2:**
- Notebook com Intel Core i5-1235U e 7,7 GB de RAM
- Windows 11 Home
- Docker Engine 29.10.1 e Node.js 26
- Navegadores: Chrome 156 e Firefox 161

**Contas usadas.** As contas fictícias do guia:
- admin@medagenda.dev
- helena.costa, ricardo.alves e marina.duarte (médicos)
- joana.lima (secretária)
- pedro.santos (conta desativada)
- ana.souza, carlos.lima, fernanda.rocha e luiza.costa (pacientes)

Os testes automatizados criam os próprios usuários, pacientes e consultas e apagam tudo no final.

**Restauração dos dados.** Rodamos o seed antes de cada rodada e nunca no meio de outra suíte. Os testes de API e BDD rodam um depois do outro, porque usam o mesmo banco.

**Regras que dependem de data e hora.** O seed gera as consultas a partir do dia em que roda (dois meses para trás e algumas semanas para frente). Por isso:
- calculamos as datas dos casos sempre em relação ao momento da execução ("amanhã às 10h", "daqui a 1h59"), nunca com data fixa;
- usamos o fuso de Brasília (`TZ=America/Sao_Paulo`);
- nos limites de 2 h e 24 h, usamos uma margem de 1 minuto em volta da fronteira para não depender da latência da rede;
- estados difíceis de alcançar pela tela, como consulta de hoje "em atendimento" ou consulta realizada há 20 dias, são preparados direto no banco, e isso fica escrito nas pré-condições do caso;
- anotamos a data e a hora de cada execução.

### 2.1.7 Papéis, cronograma e entregáveis

| Integrante | Papel |
| --- | --- |
| Diego dos Santos Silva | Base do repositório e do ambiente, automação de API e BDD, pipeline no GitHub Actions e o capítulo 3 inteiro (JMeter) |
| Nicolas Alves Martins | Capítulo 2: plano revisado, casos de teste, sessões exploratórias, matriz de rastreabilidade, referências e conclusão |
| Juan Pablo Amaral Honório | |
| Roberto Braga de Oliveira Filho | |

| Data | Marco | Entregável |
| --- | --- | --- |
| 19/11 | Entrega 1 | Plano de testes inicial |
| até 05/12 | Automação de API e BDD | 185 testes de API, 4 cenários BDD e 28 defeitos registrados como issues |
| até 11/12 | Capítulo 2 | Plano revisado, 50+ casos, 2 sessões exploratórias e matriz |
| até 12/12 | Capítulo 3 | Testes de carga e stress no JMeter, com relatórios HTML |
| 13/12 | Revisão | Conferência das listas 2.6 e 3.5 e montagem do documento final |
| 14/12, até 23:59 | Entrega final | Link do documento final enviado no Canvas (opção URL do site), com acesso liberado ao professor |

### 2.1.8 Gestão de defeitos

**Ciclo de vida:** Novo, Confirmado, Em análise, Corrigido, Verificado e Fechado, nessa ordem.

Também existem dois desvios: **Rejeitado**, quando não é defeito (por exemplo, um erro do próprio teste), e **Adiado**, quando a correção fica para depois.

Como não podemos corrigir o código, todos os defeitos desta validação ficam em **Confirmado**, esperando a equipe de desenvolvimento.

**Onde registrar.** Cada defeito vira uma issue no GitHub com o formulário "Defeito do MedAgenda". O ID segue o padrão DEF-001, DEF-002 e assim por diante.

**Campos do relatório:**
- ID e título (o quê, onde e quando, em uma linha)
- Requisito violado
- Severidade e prioridade
- Ambiente: versão, navegador, sistema operacional, interface ou API, perfil usado
- Pré-condições, com data e hora
- Passos para reproduzir
- Resultado esperado, citando a regra
- Resultado obtido, com valores
- Frequência (ex.: 5 de 5)
- Evidências: print, requisição e resposta, PDF

**Severidade:**

| Severidade | Quando usar | Exemplo |
| --- | --- | --- |
| Crítica | Expõe dado sensível, coloca a saúde do paciente em risco ou permite acesso indevido | Recepção lê prontuário; assistente ignora urgência |
| Alta | Quebra uma regra de negócio importante, gera cobrança errada ou dado inconsistente | Sobreposição de consultas; financeiro somando consultas não realizadas |
| Média | Funciona, mas com resultado errado em algo secundário, com contorno possível | Contador do sino errado; CPF com dígito inválido aceito |
| Baixa | Problema de texto, layout ou formato sem impacto no uso | Mensagem com erro de digitação |

**Prioridade:**
- **Alta:** precisa ser corrigido antes de liberar.
- **Média:** corrigir na próxima versão.
- **Baixa:** quando der.

Todos os defeitos críticos e quase todos os altos ficaram com prioridade alta.

## 2.2 Parte A · Casos de teste

Projetamos 118 casos de teste para o MedAgenda. Cada um segue os campos do modelo da seção 2.2 (ID, requisito, título, técnica, pré-condições, passos ou entrada, resultado esperado, resultado obtido, situação e evidência). O CT-054 aparece abaixo no formato do modelo, campo por campo. Os outros estão em tabelas com essas mesmas colunas, porque 118 fichas separadas deixariam o documento enorme e difícil de consultar.

### 2.2.1 Como os casos foram executados

A maior parte foi executada pela API. O Diego já tinha montado a suíte automatizada (Jest + Supertest) com as regras de negócio e a matriz de permissões, então rodamos essa suíte de novo na máquina do Nicolas e usamos os resultados. O que a suíte não conferia (texto dos PDFs, horário no relatório, aviso de confirmação, mensagens de erro e alguns testes por suposição de erro) foi verificado com um script nosso, `scripts/verificacoes-capitulo2.cjs`, e com chamadas feitas à mão. Os casos de interface foram feitos no navegador, olhando a tela.

Dados da execução:

- Data: 08/12/2026. A API e o script rodaram entre 19:17 e 19:25; os casos de interface, entre 19:49 e 19:59 (horário de Brasília).
- Ambiente: notebook do Nicolas com Windows 11, Docker 29.10.1 e banco `medagenda_qa`, restaurado com `npm run seed` antes de cada rodada.
- Pré-condição "Base": sistema no ar e seed recém-carregado. Os testes automatizados criam os próprios dados antes de rodar, então não dependem da ordem nem do dia da semana.

Onde estão as evidências (pasta `docs/casos/evidencias/` do repositório):

- E1: `execucao-api-2026-12-08.json`, o relatório do Jest. Basta procurar pelo ID API-xxx indicado na linha.
- E2: `execucao-bdd-2026-12-08.txt` e `.json`, a saída do Cucumber.
- E3: `resumo-verificacoes.json` e o arquivo citado na linha, gerados pelo script complementar.
- Os números DEF-001 a DEF-028 têm link para a issue no GitHub. Os defeitos DEF-029 a DEF-037 foram encontrados neste capítulo.

### 2.2.2 Exemplo no formato do modelo

| Campo | Preenchimento |
|---|---|
| ID | CT-054 |
| Requisito | RN07 |
| Título | Agendamento em dia em que o médico não atende é recusado |
| Técnica | Partição de equivalência (classe inválida: dia fora da agenda) |
| Pré-condições | Base; logado como joana.lima (secretária) |
| Passos / entrada | 1. Agendar consulta; 2. Paciente: Roberto Farias; médico: Dr. Ricardo Alves (atende terça e quinta, das 08:00 às 17:00); 3. Data: segunda-feira 14/12/2026, encaixe às 09:00; 4. Confirmar agendamento |
| Resultado esperado | Agendamento recusado com a mensagem "Horário fora da agenda do médico" (API: 422); nenhuma consulta criada |
| Resultado obtido | 422 com `{"erro":"Horário fora da agenda do médico"}`; o Dr. Ricardo tinha 38 consultas antes e continuou com 38 depois |
| Situação | Passou |
| Evidência | `evidencias/CT-054-fora-da-agenda.json` (08/12/2026 19:25) |

### 2.2.3 Catálogo de casos

#### Contas, login e senhas (RF01, RF02, RN01 a RN04)

| ID | Req. | Título | Técnica | Pré-condições | Passos / entrada | Resultado esperado | Resultado obtido | Situação | Evidência |
|---|---|---|---|---|---|---|---|---|---|
| CT-001 | RF01, RNF02 | Login válido devolve token de 8 h sem senha | Partição (classe válida) | Base | POST /auth/login com e-mail e senha corretos | 200, token com validade de 8 h, nenhum campo de senha ou hash | 200, `exp - iat` = 8 h, sem senha/hash | Passou | E1 API-A01 |
| CT-002 | RF01, RNF01 | Login sem corpo | Partição (entrada vazia) | Base | POST /auth/login com `{}` | 400 | 400 | Passou | E1 API-A02 |
| CT-003 | RF01, RNF01 | Login com e-mail que não existe | Partição (inválida) | Base | e-mail inexistente@ficticio.test | 401 | 401 | Passou | E1 API-A03 |
| CT-004 | RF01, RNF01 | Login com senha errada | Partição (inválida) | Base | admin@medagenda.dev + senha "incorreta" | 401, sem dizer qual campo errou | 401 | Passou | E1 API-A04 |
| CT-005 | RN02 | Login ignora maiúsculas e espaços no e-mail | Partição | Base | e-mail da secretária em maiúsculas e com espaços antes e depois + senha certa | 200 | 200 | Passou | E1 API-A05 |
| CT-006 | RN04 | Conta desativada não consegue entrar | Partição (conta inativa) | Conta criada e desativada pelo admin | Login com a conta desativada | 401, sem token | 200 com token | Falhou | E1 API-A06 · [DEF-001](https://github.com/diegosantosss/medagenda-testes/issues/2) |
| CT-007 | RNF01 | Rota protegida sem token ou com token inválido | Partição | Base | GET em rota protegida sem header e com token inválido | 401 nos dois | 401 nos dois | Passou | E1 API-A07, A08 |
| CT-008 | RNF02 | Token expirado é recusado | Valor limite (após 8 h) | Token assinado já expirado | GET em rota protegida | 401 "Sessão expirada" | 401 | Passou | E1 API-A09 |
| CT-009 | RN01, RF02 | Admin cria conta de secretária e a senha fica em hash | Partição | Logado como admin | POST /usuarios perfil SECRETARIA | 201; no banco só `senhaHash` | 201, hash bcrypt no banco | Passou | E1 API-A10 |
| CT-010 | RN01 | Não dá para criar um segundo administrador | Partição (perfil inválido) | Logado como admin | POST /usuarios perfil ADMIN | 400, conta não criada | 400, nada gravado | Passou | E1 API-A11 |
| CT-011 | RN01 | Uma ficha não pode ter duas contas | Suposição de erro | Ficha que já tem conta | Criar outra conta de paciente para a mesma ficha | 409 | 409 | Passou | E1 API-A12 |
| CT-012 | RN02 | E-mail repetido com maiúsculas dá conflito | Partição | Conta já existente | Criar conta com o mesmo e-mail em maiúsculas | 409 | 409 | Passou | E1 API-A13 |
| CT-013 | RN03 | Senha com 7 caracteres é recusada | Valor limite (7) | Logado como admin | Senha "Abc1234" | 400 | 400 | Passou | E1 API-A14 |
| CT-014 | RN03 | Senha com 8 caracteres é aceita | Valor limite (8) | Logado como admin | Senha "Abcd1234" | 201 | 201 | Passou | E1 API-A15 |
| CT-015 | RN03 | Senha sem maiúscula, sem minúscula ou sem número | Partição (3 classes inválidas) | Logado como admin | "abcd1234", "ABCD1234", "Abcdefgh" | 400 nas três | 400 nas três | Passou | E1 API-A16, A17, A18 |
| CT-016 | RN03 | Troca de senha exige a senha atual correta | Partição | Usuário logado | Troca informando senha atual errada | Recusada | Recusada | Passou | E1 API-A19 |
| CT-017 | RN03, RF14 | Troca de senha recusa senha fraca | Partição (senha fraca) | Usuário logado | PUT /perfil/senha: senha atual certa, nova "123" | 400, senha mantida | 204, aceitou a senha fraca | Falhou | E1 API-A20 · [DEF-002](https://github.com/diegosantosss/medagenda-testes/issues/3) |
| CT-018 | RN03 | Redefinição pelo admin recusa senha fraca | Partição | Logado como admin | POST /usuarios/:id/senha com "123" | 400 | 400 | Passou | E1 API-A21 |
| CT-019 | RN04 | Admin não pode desativar a própria conta | Suposição de erro | Logado como admin | PATCH /usuarios/{admin}/ativo false | Recusado | Recusado | Passou | E1 API-A22 |

#### Médicos e fichas de pacientes (RF03, RF04, RN05, RN06)

| ID | Req. | Título | Técnica | Pré-condições | Passos / entrada | Resultado esperado | Resultado obtido | Situação | Evidência |
|---|---|---|---|---|---|---|---|---|---|
| CT-020 | RN06 | CRM fora do formato CRM/UF 12345 | Partição (inválida) | Logado como admin | Cadastro de médico com crm "invalido" | 400 | 400 | Passou | E1 API-A23 |
| CT-021 | RN06 | Valor da consulta zero ou negativo | Valor limite (0) | Logado como admin | valorConsulta = 0 | 400 | 400 | Passou | E1 API-A24 |
| CT-022 | RN06 | Duração fora de 15/20/30/40/60 | Partição (inválida) | Logado como admin | duracaoConsulta = 25 | 400 | 400 | Passou | E1 API-A25 |
| CT-023 | RN05 | Nome com 2 caracteres | Valor limite (mín - 1) | Logado como secretária | nome "Ab" | 400 | 400 | Passou | E1 API-P01 |
| CT-024 | RN05 | Nome com 3 caracteres | Valor limite (mín) | Logado como secretária | nome "Abc" | 201 | 201 | Passou | E1 API-P02 |
| CT-025 | RN05 | Nome com 120 caracteres | Valor limite (máx) | Logado como secretária | nome com 120 letras | 201 | 201 | Passou | E1 API-P03 |
| CT-026 | RN05 | Nome com 121 caracteres | Valor limite (máx + 1) | Logado como secretária | nome com 121 letras | 400 | 400 | Passou | E1 API-P04 |
| CT-027 | RN05 | CPF com dígito verificador errado | Partição (CPF inválido) | Logado como secretária | CPF com 11 dígitos e DV errado | 400 | 201, ficha criada | Falhou | E1 API-P05 · [DEF-025](https://github.com/diegosantosss/medagenda-testes/issues/26) |
| CT-028 | RN05, RNF01 | CPF duplicado | Partição | Ficha já cadastrada | Nova ficha com o mesmo CPF | 409 e só uma ficha | 201, duas fichas com o mesmo CPF | Falhou | E1 API-P06 · [DEF-026](https://github.com/diegosantosss/medagenda-testes/issues/27) |
| CT-029 | RN05 | Data de nascimento no futuro | Valor limite (amanhã) | Logado como secretária | dataNascimento = amanhã | 400 | 201 | Falhou | E1 API-P07 · [DEF-027](https://github.com/diegosantosss/medagenda-testes/issues/28) |
| CT-030 | RN05 | Convênio omitido vira Particular | Partição | Logado como secretária | Ficha sem campo convênio | 201, convênio "Particular" | "Particular" | Passou | E1 API-P08 |
| CT-031 | RN05 | Telefone fora do formato | Partição (inválida) | Logado como secretária | telefone "123" | 400 | 400 | Passou | E1 API-P09 |
| CT-032 | RF03 | Busca de ficha por CPF | Partição | Ficha cadastrada | GET /pacientes?busca={cpf} | A ficha certa aparece | Encontrou a ficha certa | Passou | E1 API-P10 |
| CT-033 | RF04 | Médico inativo não aparece na lista | Partição | Médico desativado | GET /medicos | Só médicos ativos | Só ativos | Passou | E1 API-C20 |
| CT-034 | RF04, RN07 | Horários livres excluem consulta ativa e incluem cancelada | Partição | Uma consulta ativa e uma cancelada no dia | GET horários livres do médico | Horário ativo some, cancelado aparece | Como esperado | Passou | E1 API-C21 |

#### Agendamento (RF05, RF06, RN07 a RN10, RN12, RNF06)

| ID | Req. | Título | Técnica | Pré-condições | Passos / entrada | Resultado esperado | Resultado obtido | Situação | Evidência |
|---|---|---|---|---|---|---|---|---|---|
| CT-035 | RF05, RN07, RN10 | Recepção agenda consulta futura com o valor do médico | Partição (válida) | Logado como secretária | Horário livre dentro da agenda | 201, status AGENDADA, valor = valor do médico | 201, valor correto | Passou | E1 API-C01 |
| CT-036 | RN07 | Recepção agenda no passado | Partição (data passada) | Logado como secretária | inicio = ontem, dentro do bloco | 422 | 201, consulta criada no passado | Falhou | E1 API-C02 · [DEF-013](https://github.com/diegosantosss/medagenda-testes/issues/14) |
| CT-037 | RN07 | Consulta que termina depois do fim do bloco | Valor limite (início + duração > fim) | Agenda do médico das 08:00 às 12:00, duração 30 min | inicio 11:45 | 422 | 201 | Falhou | E1 API-C03 · [DEF-014](https://github.com/diegosantosss/medagenda-testes/issues/15) |
| CT-038 | RN07 | Sobreposição parcial com outra consulta | Valor limite (início dentro de outra) | Consulta às 10:00 (30 min) | Nova às 10:15 | 409 | 201, duas consultas sobrepostas | Falhou | E1 API-C04 · [DEF-015](https://github.com/diegosantosss/medagenda-testes/issues/16) |
| CT-039 | RN07 | Mesmo horário de outra consulta ativa | Partição | Consulta às 10:00 | Nova às 10:00 | 409 "Horário já ocupado" | 409 | Passou | E1 API-C05 |
| CT-040 | RN07 | Horário cancelado volta a ficar livre | Transição de estado | Consulta cancelada às 10:00 | Agendar às 10:00 | 201 | 201 | Passou | E1 API-C06 |
| CT-041 | RN08, RF06 | Paciente agenda com 119 min de antecedência | Valor limite (120 - 1) | Logado como paciente | inicio = agora + 119 min | 422 | 201 | Falhou | E1 API-C07 · E2 BDD-01 · [DEF-016](https://github.com/diegosantosss/medagenda-testes/issues/17) |
| CT-042 | RN08, RF06 | Paciente agenda com 121 min de antecedência | Valor limite (120 + 1) | Logado como paciente | inicio = agora + 121 min | 201 | 201 | Passou | E1 API-C08 |
| CT-043 | RN08 | Recepção agenda com menos de 2 h | Partição (perfil sem restrição) | Logado como secretária | inicio = agora + 30 min | 201 | 201 | Passou | E1 API-C09 |
| CT-044 | RN09 | Paciente com 3 consultas AGENDADAS não marca a 4ª | Valor limite (3 para 4) | 3 consultas futuras agendadas | Agendar a 4ª | 422 | 422 | Passou | E1 API-C10 |
| CT-045 | RN09 | Paciente com 3 consultas CONFIRMADAS não marca a 4ª | Partição (status confirmada) | 3 consultas futuras confirmadas | Agendar a 4ª | 422 | 201 | Falhou | E1 API-C11 · [DEF-017](https://github.com/diegosantosss/medagenda-testes/issues/18) |
| CT-046 | RN10 | Retorno 29 dias após consulta realizada | Valor limite (dentro) | Consulta REALIZADA há 29 dias, mesmo médico | tipo RETORNO | 201, valor R$ 0,00 | 201, R$ 0,00 | Passou | E1 API-C12 |
| CT-047 | RN10 | Retorno 30 dias após consulta realizada | Valor limite (no limite) | Consulta REALIZADA há 30 dias | tipo RETORNO | 201, R$ 0,00 | 201, R$ 0,00 | Passou | E1 API-C13 |
| CT-048 | RN10 | Retorno 31 dias após consulta realizada | Valor limite (fora) | Consulta REALIZADA há 31 dias | tipo RETORNO | 422 | 422 | Passou | E1 API-C14 |
| CT-049 | RN10 | Retorno depois de consulta CANCELADA | Tabela de decisão (regra R3) | Consulta CANCELADA há 10 dias | tipo RETORNO | 422 | 201, retorno grátis | Falhou | E1 API-C15 · [DEF-018](https://github.com/diegosantosss/medagenda-testes/issues/19) |
| CT-050 | RN10 | Retorno depois de consulta só AGENDADA | Tabela de decisão (regra R4) | Consulta AGENDADA há 10 dias | tipo RETORNO | 422 | 201 | Falhou | E1 API-C16 · [DEF-018](https://github.com/diegosantosss/medagenda-testes/issues/19) |
| CT-051 | RN12 | Paciente cancela 23 h antes | Valor limite (24 - 1) | Consulta do paciente daqui a 23 h | PATCH cancelar com motivo | 422, só a recepção cancela | 200, cancelou | Falhou | E1 API-C17 · E2 BDD-02 · [DEF-019](https://github.com/diegosantosss/medagenda-testes/issues/20) |
| CT-052 | RN12 | Paciente cancela 25 h antes | Valor limite (24 + 1) | Consulta do paciente daqui a 25 h | PATCH cancelar com motivo | 200, CANCELADA | 200 | Passou | E1 API-C18 |
| CT-053 | RNF06, RN07 | Duas requisições iguais ao mesmo tempo | Suposição de erro (corrida) | Logado como secretária | 2 POST /consultas simultâneos, mesmo horário | Só uma consulta criada | Duas consultas criadas | Falhou | E1 API-C19 · [DEF-020](https://github.com/diegosantosss/medagenda-testes/issues/21) |
| CT-054 | RN07 | Agendamento em dia em que o médico não atende | Partição (dia fora da agenda) | Ver 2.2.2 | Ver 2.2.2 | 422 "Horário fora da agenda do médico" | 422, nada criado | Passou | `CT-054-fora-da-agenda.json` |

#### Ciclo de vida, prontuário e documentos (RF07 a RF09, RN11, RN13, RN14)

| ID | Req. | Título | Técnica | Pré-condições | Passos / entrada | Resultado esperado | Resultado obtido | Situação | Evidência |
|---|---|---|---|---|---|---|---|---|---|
| CT-055 | RN11, RF08 | Caminho feliz: confirmada de hoje para em atendimento para realizada | Transição de estado (caminho válido) | Consulta CONFIRMADA hoje do médico logado | iniciar, prontuário com diagnóstico, finalizar | Termina em REALIZADA | REALIZADA | Passou | E1 API-L01 |
| CT-056 | RN11 | Médico inicia consulta confirmada de outro dia | Transição inválida | Consulta CONFIRMADA para amanhã | PATCH iniciar | 422 | 200, EM_ATENDIMENTO | Falhou | E1 API-L02 · [DEF-021](https://github.com/diegosantosss/medagenda-testes/issues/22) |
| CT-057 | RN11 | Agendada não pula a confirmação | Transição inválida | Consulta AGENDADA hoje | PATCH iniciar | 422 | 422 | Passou | E1 API-L03 |
| CT-058 | RN11 | Finalizar sem diagnóstico | Transição inválida (guarda) | Consulta EM_ATENDIMENTO sem diagnóstico | PATCH finalizar | 422 "Registre o prontuário com diagnóstico..." | 422 | Passou | E1 API-L04 |
| CT-059 | RN11 | Cancelar consulta REALIZADA | Transição inválida (estado final) | Consulta REALIZADA | PATCH cancelar | 422, status não muda | 200, virou CANCELADA | Falhou | E1 API-L05 · [DEF-022](https://github.com/diegosantosss/medagenda-testes/issues/23) |
| CT-060 | RN11 | Cancelar consulta já CANCELADA | Transição inválida (estado final) | Consulta CANCELADA | PATCH cancelar | 422 | 200 | Falhou | E1 API-L05 · [DEF-022](https://github.com/diegosantosss/medagenda-testes/issues/23) |
| CT-061 | RN11 | Cancelar consulta com FALTOU | Transição inválida (estado final) | Consulta FALTOU | PATCH cancelar | 422 | 200 | Falhou | E1 API-L05 · [DEF-022](https://github.com/diegosantosss/medagenda-testes/issues/23) |
| CT-062 | RN11, RF07 | Falta só depois do horário marcado | Transição (guarda de horário) | Consulta futura e consulta de ontem | PATCH falta nas duas | Futura 422, ontem 200 | Futura 422; ontem 200 | Passou | E1 API-L06 e API-M10 |
| CT-063 | RN13 | Atestado de -1 dia | Valor limite (mín - 1) | Consulta EM_ATENDIMENTO | atestadoDias = -1 | 400 | 200, salvou -1 | Falhou | E1 API-L07 · [DEF-023](https://github.com/diegosantosss/medagenda-testes/issues/24) |
| CT-064 | RN13 | Atestado de 0, 15, 16 e 1,5 dias | Valor limite (mín, máx, máx + 1, não inteiro) | Consulta EM_ATENDIMENTO | 0; 15; 16; 1.5 | 200; 200; 400; 400 | 200; 200; 400; 400 | Passou | E1 API-L08 a L11 |
| CT-065 | RN14, RF09 | Receita em PDF traz cabeçalho, paciente, médico e CRM | Partição | Consulta REALIZADA com prescrição (seed) | Baixar receita e extrair o texto | "Clínica MedAgenda", nome da paciente, nome do médico e CRM | Tudo presente (Ana Beatriz Souza, CRM/PB 10234) | Passou | E3 `CT-065-receita.pdf` |
| CT-066 | RN14, RF09 | Atestado em PDF traz cabeçalho, paciente, médico e CRM | Partição | Consulta REALIZADA com dias de atestado | Baixar atestado e extrair o texto | Mesmos itens da receita | Tudo presente | Passou | E3 `CT-066-atestado.pdf` |
| CT-067 | RN13, RNF02 | Outro médico grava prontuário de consulta que não é dele | Tabela de decisão (perfil × dono) | Consulta EM_ATENDIMENTO do médico A; logado como médico B | PUT prontuário | 403 | 200, prontuário alterado | Falhou | E1 API-L12 · E2 BDD-03 · [DEF-024](https://github.com/diegosantosss/medagenda-testes/issues/25) |

#### Notificações e lembretes (RF11, RF12, RN15)

| ID | Req. | Título | Técnica | Pré-condições | Passos / entrada | Resultado esperado | Resultado obtido | Situação | Evidência |
|---|---|---|---|---|---|---|---|---|---|
| CT-068 | RN15, RN19 | Confirmar consulta avisa a paciente | Partição | Consulta AGENDADA da Ana; logado como secretária | PATCH confirmar e contar as notificações da Ana | +1 notificação com data no horário de Brasília | 14 para 15: "Sua consulta de 11/12/2026, 10:00 com Dra. Helena Costa foi confirmada." | Passou | E3 `CT-068-notificacao-confirmacao.json` |
| CT-069 | RN15 | Agendamento notifica paciente e médico | Partição | Base | Agendar consulta | Uma notificação para cada um | Ambos notificados | Passou | E1 API-N01 |
| CT-070 | RN15, RF11 | "Marcar todas como lidas" com mais de 10 notificações | Valor limite (> 10) | Paciente com 12 notificações não lidas | PATCH /notificacoes/lidas | Contador = 0 | Contador = 2 | Falhou | E1 API-N02 · [DEF-004](https://github.com/diegosantosss/medagenda-testes/issues/5) |
| CT-071 | RN15 | Usuário não marca notificação de outra pessoa | Suposição de erro | Notificação de outro usuário | PATCH lida com o id dela | 403/404 | Recusado | Passou | E1 API-N03 |
| CT-072 | RF12, RN15 | Lembrete sai uma vez e só para consulta ativa | Partição (ativa × cancelada) | Consulta ativa (+20 h) e cancelada (+21 h) | Rodar a função de lembretes 2 vezes | 1 lembrete só para a ativa | A cancelada também recebeu lembrete | Falhou | E1 API-N04 · [DEF-028](https://github.com/diegosantosss/medagenda-testes/issues/29) |

#### Relatórios (RF15, RN16, RN17, RN19)

| ID | Req. | Título | Técnica | Pré-condições | Passos / entrada | Resultado esperado | Resultado obtido | Situação | Evidência |
|---|---|---|---|---|---|---|---|---|---|
| CT-073 | RN16, RF15 | Relatório inclui o dia final | Valor limite (último dia) | Consulta no dia "fim" | inicio = fim = dia da consulta | A consulta é contada | Não contou | Falhou | E1 API-R01 · [DEF-005](https://github.com/diegosantosss/medagenda-testes/issues/6) |
| CT-074 | RN16 | Taxa de faltas = faltas ÷ (realizadas + faltas) | Partição | 1 realizada, 1 falta e 1 cancelada no período | Gerar relatório | 50% de faltas | 33,3% (dividiu pelo total) | Falhou | E1 API-R02 · [DEF-006](https://github.com/diegosantosss/medagenda-testes/issues/7) |
| CT-075 | RN17 | Financeiro soma só consultas realizadas | Partição | Realizada R$ 200, cancelada R$ 300 e agendada R$ 400 | Gerar financeiro | Receita R$ 200,00 e 1 atendimento | Receita R$ 900,00 (somou tudo que não é falta) | Falhou | E1 API-R03 · [DEF-007](https://github.com/diegosantosss/medagenda-testes/issues/8) |
| CT-076 | RN17, RF15 | PDF financeiro mostra os mesmos números da tela | Partição | Logado como admin, período de 30 dias | Comparar JSON da tela com o texto do PDF | Valores iguais | Tela e PDF: R$ 4.000,00 e 17 atendimentos | Passou | E3 `CT-076-financeiro.pdf` e `-tela.json` |
| CT-077 | RN19, RF15 | Horário no PDF do relatório de consultas | Suposição de erro (fuso) | Consulta 01/12/2026 08:40 (Brasília) | Exportar PDF do período | "01/12/2026 08:40" | "01/12 11:40" (hora em UTC e sem o ano) | Falhou | E3 `CT-077-relatorio-consultas.pdf` · DEF-029 |
| CT-078 | RN17 | Período maior que 1 ano é recusado | Valor limite (> 1 ano) | Logado como admin | inicio e fim com 1 ano e 1 dia | 400/422 | Recusado | Passou | E1 API-R04 |

#### Assistente virtual (RF13, RN18, RN19)

| ID | Req. | Título | Técnica | Pré-condições | Passos / entrada | Resultado esperado | Resultado obtido | Situação | Evidência |
|---|---|---|---|---|---|---|---|---|---|
| CT-079 | RN18 | "dor no peito" em minúsculas | Partição (urgência) | Logado como paciente | mensagem "dor no peito" | Orienta ligar 192 | Orientou 192 | Passou | E1 API-H01 |
| CT-080 | RN18 | "DOR NO PEITO" em maiúsculas | Partição (caixa alta) | Logado como paciente | mensagem "DOR NO PEITO" | Orienta ligar 192 | "Não entendi..." | Falhou | E1 API-H02 · [DEF-008](https://github.com/diegosantosss/medagenda-testes/issues/9) |
| CT-081 | RN18 | "convulsão" com acento | Partição | Logado como paciente | mensagem "convulsão" | 192 | 192 | Passou | E1 API-H03 |
| CT-082 | RN18 | "CONVULSAO" e "FALTA DE AR" | Partição (caixa alta / sem acento) | Logado como paciente | as duas mensagens | 192 nas duas | "Não entendi..." nas duas | Falhou | E1 API-H04, H05 · [DEF-008](https://github.com/diegosantosss/medagenda-testes/issues/9) |
| CT-083 | RN18 | Próxima consulta é a mais próxima | Partição | Paciente com consultas daqui a 2 e a 5 dias, médicos diferentes | "minha consulta" | Informa a de daqui a 2 dias | Informou a de daqui a 5 dias | Falhou | E1 API-H06 · [DEF-009](https://github.com/diegosantosss/medagenda-testes/issues/10) |
| CT-084 | RN18 | Pedido de remédio é recusado | Partição (assunto clínico) | Logado como paciente | "Qual medicamento posso tomar?" | Recusa e não sugere remédio | Recusou | Passou | E1 API-H07 |
| CT-085 | RN19 | Notificação mostra data em horário de Brasília | Partição | Consulta agendada | Ler a notificação | dd/mm/aaaa hh:mm de Brasília | Horário de Brasília | Passou | E1 API-H08 |

#### Permissões e requisitos não funcionais pela API (matriz 1.3.1, RNF01, RNF02, RNF07)

| ID | Req. | Título | Técnica | Pré-condições | Passos / entrada | Resultado esperado | Resultado obtido | Situação | Evidência |
|---|---|---|---|---|---|---|---|---|---|
| CT-086 | Matriz 1.3.1, RF02 | 17 ações × 4 perfis (68 combinações) | Tabela de decisão (ver 2.2.4) | Um usuário de cada perfil | Chamar cada rota com cada perfil | Ação permitida: sucesso; ação proibida: 403 | 67 de 68 certas; secretária criou conta de paciente (201) | Falhou | E1 API-M01 a M17 · [DEF-012](https://github.com/diegosantosss/medagenda-testes/issues/13) |
| CT-087 | RNF02, Matriz 1.3.1 | Secretária não vê prontuário no detalhe da consulta | Tabela de decisão | Consulta com prontuário; logado como secretária | GET /consultas/:id | Resposta sem prontuário | Prontuário veio junto | Falhou | E1 API-M19 · [DEF-010](https://github.com/diegosantosss/medagenda-testes/issues/11) |
| CT-088 | RNF02 | Listagem de contas não devolve senha nem hash | Suposição de erro | Logado como admin | GET /usuarios | Nenhum campo de senha | 10 contas, nenhum campo de senha | Passou | E3 `resumo-verificacoes.json` |
| CT-089 | RNF02, Matriz 1.3.1 | Paciente usa filtro pacienteId de outra pessoa | Suposição de erro | Logado como Ana | GET /consultas?pacienteId={outro} | Só as consultas dela (ou 403) | Listou as consultas da outra pessoa | Falhou | E1 API-M20 · [DEF-011](https://github.com/diegosantosss/medagenda-testes/issues/12) |
| CT-090 | RNF07, RNF01 | Mensagens de erro em português e por campo | Partição (dados inválidos) | Logado como secretária | POST /pacientes com nome, CPF, data e telefone inválidos | 400 com mensagem em português para cada campo | 400: "nome: de 3 a 120 caracteres", "cpf: CPF inválido", "dataNascimento: data inválida", "telefone: formato (83) 99999-9999" | Passou | E3 `CT-090-mensagens-erro.json` |
| CT-091 | Matriz 1.3.1 | Médico não vê consulta de outro médico | Tabela de decisão | Consulta do médico A; logado como médico B | GET /consultas/:id | 403/404 | Recusado | Passou | E1 API-M21 |
| CT-092 | Matriz 1.3.1, RF14 | Médico altera o próprio valor da consulta | Tabela de decisão | Logado como médico | PUT /perfil com valorConsulta 999 | Valor continua R$ 200 | Valor gravado como 999 | Falhou | E1 API-A26 · [DEF-003](https://github.com/diegosantosss/medagenda-testes/issues/4) |
| CT-093 | RNF01 | Identificador malformado | Partição (id inválido) | Logado como admin | GET /consultas/invalido | 404 | 404 | Passou | E1 API-A27 |
| CT-094 | RN14, RF09 | Comprovante de consulta agendada sai em PDF | Partição | Consulta AGENDADA | Baixar comprovante | 200, `application/pdf` | PDF gerado | Passou | E1 API-L15 |
| CT-095 | RN14 | Receita antes da consulta ser realizada | Transição (estado) | Consulta AGENDADA | Baixar receita | 404/422 | Recusado | Passou | E1 API-L13 |
| CT-096 | RN14 | Receita de consulta realizada sem prescrição | Tabela de decisão | Consulta REALIZADA sem prescrição | Baixar receita | 404/422 | Recusado | Passou | E1 API-L14 |
| CT-097 | Matriz 1.3.1, RN14 | Quem pode ler prontuário, listar consultas e baixar receita/atestado | Tabela de decisão | Um usuário de cada perfil | Rotas de ficha, listagem, receita, atestado e prontuário | Conforme a matriz | Todas conforme | Passou | E1 API-M22 a M25 |
| CT-098 | RF10, RF11, RF13, RF14 | Painel, notificações, assistente e Meu perfil para os 4 perfis | Partição (por perfil) | Um usuário de cada perfil | GET dashboard, notificações, chat e perfil | 200 para todos | 200 para todos | Passou | E1 API-M18 |

#### Interface (RNF04, RNF05, RNF06, RF01, RF10 e matriz 1.3.1 na tela)

Executados em 08/12/2026, entre 19:49 e 19:59, no Chrome 156 e no Firefox 161, com a interface em http://localhost:8080.

| ID | Req. | Título | Técnica | Pré-condições | Passos / entrada | Resultado esperado | Resultado obtido | Situação | Evidência |
|---|---|---|---|---|---|---|---|---|---|
| CT-099 | RNF04 | Login usado só com o teclado | Teste manual (WCAG 2.1.1) | Base; tela de login | Tab até E-mail, digitar; Tab até Senha, digitar; Tab até Entrar; Enter | Foco visível, ordem lógica e login sem mouse | Ordem E-mail, Senha, Entrar; o botão ganha borda amarela no foco; Enter entrou na conta da Ana | Passou | `CT-099-login-teclado-foco.jpg` |
| CT-100 | RNF04 | Agendar, notificações e assistente só com o teclado | Teste manual | Logado como paciente (ana.souza) | Agendar: médico com as setas, Tab até o horário 10:00, Enter. Notificações: foco em "Marcar todas como lidas" e Enter. Assistente: digitar e Enter | Os três fluxos funcionam sem mouse | Os três funcionaram. A data foi escolhida no seletor nativo do navegador | Passou | Execução manual, sem print |
| CT-101 | RNF04 | Nome acessível e contraste mínimo de 4,5:1 nas quatro telas | Teste manual (inspeção do HTML e cálculo do contraste) | Telas de login, agendar, notificações e assistente | Conferir se cada campo e botão tem nome; medir o contraste dos textos | Todos com nome; textos com contraste de pelo menos 4,5:1 | O botão do sino não tem nome acessível: o leitor de tela lê só o número de não lidas ("16"). No login, o endereço da clínica (cinza-azulado sobre o fundo verde, 13 px) fica em torno de 3,8:1. Os demais textos passaram | Falhou | DEF-034 |
| CT-102 | RNF05 | Chrome em 1280 px | Teste manual | Janela de 1280 × 800 | Abrir login, agendar, notificações, assistente e lista de consultas | Nada cortado, sem rolagem lateral | Tudo legível e sem rolagem lateral nas cinco telas | Passou | `CT-102-login-1280.jpg`, `CT-102-agendar-1280.jpg` |
| CT-103 | RNF05 | Firefox em 390 px | Teste manual (modo responsivo) | Firefox, Ctrl+Shift+M, 390 px | Mesmo roteiro do CT-102 | Usável, sem rolagem lateral da página | Firefox 161: login, agendar, notificações, assistente e lista de consultas usáveis, sem rolagem lateral da página. Na lista, as colunas Convênio, Valor e Situação só aparecem arrastando a tabela para o lado dentro do quadro | Passou | `CT-103-firefox-*-390.png` |
| CT-104 | RNF06 | Duplo clique em "Confirmar agendamento" | Suposição de erro | Logado como paciente; Dra. Helena, 14/12/2026, 10:00 | Duplo clique rápido no botão | Uma consulta só | Uma consulta criada (conferido pela API às 19:50) | Passou | Execução manual, contagem conferida pela API |
| CT-105 | RNF06 | F5 logo depois de agendar | Suposição de erro | Consulta do CT-104 recém-criada | Recarregar a página de detalhe | Nenhuma consulta nova | Continuou uma consulta só | Passou | Execução manual, contagem conferida pela API |
| CT-106 | Matriz 1.3.1, RF10 | Menu mostra só o que o perfil pode usar | Tabela de decisão | Um login de cada perfil | Anotar os itens do menu e as abas de Relatórios | Igual à matriz 1.3.1 | Menus certos nos quatro perfis, mas o médico vê a aba "Financeiro". Ao clicar, aparece "Você não tem permissão para esta ação" | Falhou | `SE-02-aba-financeiro-medico.jpg` · DEF-033 |
| CT-107 | RF01 | Sair do sistema | Partição | Logado como paciente | Clicar em Sair e usar o botão Voltar do navegador | Volta para o login e a área logada não abre | Voltou para o login nas duas vezes | Passou | SE-01 |

#### Suposição de erro e desempenho

| ID | Req. | Título | Técnica | Pré-condições | Passos / entrada | Resultado esperado | Resultado obtido | Situação | Evidência |
|---|---|---|---|---|---|---|---|---|---|
| CT-108 | RN18 | Urgência escrita de outro jeito ("desmaiei", "sangrando", "Dor no peito", "DESMAIAR") | Suposição de erro | Logado como Ana (paciente) | 5 mensagens: "desmaiei agora há pouco", "estou sangrando muito", "Dor no peito desde ontem", "tive uma convulsão", "Me sinto mal, acho que vou DESMAIAR" | 192 nas cinco | 192 só em "tive uma convulsão"; nas outras 4, "Não entendi..." | Falhou | `CT-108-assistente-suposicao-erro.json` · DEF-008 e DEF-030 |
| CT-109 | RNF03 | Horários livres e agenda do dia com 50 usuários | Teste de carga (JMeter) | Ver Capítulo 3 | 50 usuários simultâneos | p95 < 800 ms e < 1% de erros | Ver Capítulo 3 | Ver Cap. 3 | Capítulo 3 |

#### Casos que surgiram das sessões exploratórias

Esses casos nasceram das sessões SE-01 e SE-02 (seção 2.3) e foram executados durante elas.

| ID | Req. | Título | Técnica | Pré-condições | Passos / entrada | Resultado esperado | Resultado obtido | Situação | Evidência |
|---|---|---|---|---|---|---|---|---|---|
| CT-110 | RN19 | Lista de consultas mostra o horário de Brasília | Suposição de erro (fuso) | Logado como paciente | Comparar o horário da lista "Minhas consultas" com o detalhe da mesma consulta | O mesmo horário nas duas telas | Lista: 11/12/2026 13:00; detalhe: 11/12/2026, 10:00. A lista soma 3 horas (mostra em UTC) | Falhou | `SE-01-lista-horario-utc-390px.jpg` · DEF-031 |
| CT-111 | RF07 | Cancelamento exige motivo | Partição (motivo vazio) | Consulta AGENDADA da Ana para 11/12 | Cancelar consulta e confirmar com o motivo em branco | Pedido recusado até informar o motivo | Cancelou e gravou "Sem motivo informado" | Falhou | SE-01 · DEF-032 |
| CT-112 | RN15 | Paciente é avisada do cancelamento | Partição | Consulta do CT-111 | Abrir Notificações | Aviso "Consulta cancelada" com data e hora de Brasília | "A consulta de 11/12/2026, 10:00 com Dra. Helena Costa foi cancelada." às 19:46 | Passou | SE-01 |
| CT-113 | RN15, RF11 | Sino atualiza depois de "Marcar todas como lidas" | Partição | Paciente com 16 não lidas | Clicar em "Marcar todas como lidas" e olhar o sino | Sino com o mesmo número da página, na hora | Página: 6 não lidas; sino: continuou 16 até trocar de página | Falhou | SE-01 · DEF-004 e DEF-035 |
| CT-114 | RF13 | Sugestões do próprio assistente são entendidas | Suposição de erro | Logado como paciente | Clicar em "Como cancelo uma consulta?" e escrever "quero cancelar minha consulta" | Explica como cancelar | Sugestão: "Não entendi..."; texto digitado: respondeu a data da próxima consulta | Falhou | `SE-01-conversa-assistente.json` · DEF-036 |
| CT-115 | RN16, RN17 | Relatório de um dia só (início = fim = hoje) | Valor limite | Seis consultas realizadas em 08/12 (Dra. Helena) | Relatórios com De = Até = 08/12/2026, abas Consultas e Financeiro | 6 consultas e R$ 1.200,00 | 0 consultas e R$ 0,00 nas duas abas | Falhou | SE-02 · DEF-005 |
| CT-116 | RN17 | Financeiro e relatório de consultas contam as mesmas realizadas | Partição | Dra. Helena, 01/12 a 08/12/2026 | Comparar "Atendimentos" do financeiro com "Realizadas" da aba Consultas | Mesmo número | Financeiro: 9 atendimentos; Consultas: 7 realizadas (a diferença são 2 canceladas) | Falhou | `SE-02-financeiro-helena.pdf` · DEF-007 |
| CT-117 | RN17, RNF07 | Limites do período do relatório | Valor limite | Logado como admin | Período de exatamente 1 ano; fim antes do início; datas vazias | 1 ano aceito; os outros dois recusados com mensagem clara | 1 ano: 200. Fim antes do início: 400 "A data final deve ser igual ou posterior à inicial". Vazio: 400 "Informe inicio e fim no formato AAAA-MM-DD" | Passou | `SE-02-periodo-1-ano.json` e demais |
| CT-118 | RF09, RN14 | Texto do atestado sem erro de digitação | Suposição de erro | Atestado de 3 dias gerado no CT-066 | Ler o texto do PDF do atestado | Frase completa e pontuação correta | A frase termina com "a partir de 13/10/2026,." (vírgula e ponto juntos) | Falhou | `CT-066-atestado.pdf` · DEF-037 |

Sobre o CT-108: "Dor no peito" com D maiúsculo cai no mesmo defeito do DEF-008 (a comparação não ignora maiúsculas). Já "desmaiei" e "sangrando" são outra coisa: o código procura exatamente as palavras "desmaio" e "sangramento", então qualquer variação passa batido. Isso é uma dúvida de especificação (a RN18 fala em "sinais de urgência", não em palavras exatas). Nossa interpretação é que deveria orientar o 192, porque um paciente real escreve assim, e por isso registramos como defeito novo. Vamos levar a dúvida para a aula, como o enunciado pede.

### 2.2.4 Exemplos das quatro técnicas

#### Partição de equivalência: ficha de paciente (RN05)

Separamos cada campo em classes válidas e inválidas e escolhemos um valor representante para cada classe:

| Campo | Classes válidas | Classes inválidas | Casos |
|---|---|---|---|
| Nome | 3 a 120 caracteres | < 3; > 120 | CT-023 a CT-026 |
| CPF | 11 dígitos com DV correto e ainda não cadastrado | DV errado; já cadastrado; tamanho errado | CT-027, CT-028, CT-090 |
| Nascimento | hoje ou antes | depois de hoje; data inválida | CT-029, CT-090 |
| Telefone | (83) 99999-9999 | qualquer outro formato | CT-031 |
| Convênio | informado; omitido (vira Particular) | - | CT-030 |

Foi aqui que apareceram dois defeitos que só uma classe inválida pega: o sistema só confere se o CPF tem 11 dígitos, então tanto o DV errado quanto o CPF repetido passam (DEF-025 e DEF-026).

#### Análise de valor limite: dias de atestado (RN13) e outros limites

A RN13 diz "inteiro de 0 a 15". Testamos os dois lados de cada fronteira e mais um valor não inteiro:

| Valor | -1 | 0 | 15 | 16 | 1,5 |
|---|---|---|---|---|---|
| Esperado | 400 | 200 | 200 | 400 | 400 |
| Obtido | **200** | 200 | 200 | 400 | 400 |
| Caso | CT-063 | CT-064 | CT-064 | CT-064 | CT-064 |

O limite de baixo não é validado (DEF-023). Usamos a mesma ideia nos outros limites:

| Regra | Limite | Valores testados | Casos |
|---|---|---|---|
| RN03 | 8 caracteres | 7 e 8 | CT-013, CT-014 |
| RN05 | nome de 3 a 120 | 2, 3, 120, 121 | CT-023 a CT-026 |
| RN08 | 2 h de antecedência | 119 e 121 min | CT-041, CT-042 |
| RN09 | 3 consultas futuras | a 4ª | CT-044, CT-045 |
| RN10 | 30 dias | 29, 30, 31 | CT-046 a CT-048 |
| RN12 | 24 h | 23 e 25 h | CT-051, CT-052 |
| RN15 | marcar todas | mais de 10 notificações | CT-070 |
| RN16 | período inclui o fim | consulta no último dia | CT-073 |
| RN17 | 1 ano | 1 ano + 1 dia | CT-078 |

#### Tabela de decisão: retorno gratuito (RN10) e permissões

**RN10.** O retorno só é aceito quando as três condições valem juntas:

| Condição / regra | R1 | R2 | R3 | R4 | R5 |
|---|---|---|---|---|---|
| Consulta anterior com o mesmo médico | S | S | S | S | N |
| Consulta anterior REALIZADA | S | S | N (cancelada) | N (agendada) | - |
| Dentro de 30 dias antes do retorno | S | N | S | S | - |
| **Ação esperada** | aceita, R$ 0,00 | recusa | recusa | recusa | recusa |
| Caso | CT-046, CT-047 | CT-048 | CT-049 | CT-050 | não testado |
| Obtido | aceitou | recusou | **aceitou** | **aceitou** | - |

R3 e R4 mostram que o sistema não confere o status da consulta anterior (DEF-018). A R5 (consulta anterior com outro médico) não ganhou caso próprio e ficou para uma próxima rodada.

**Permissões (matriz 1.3.1).** Cada linha da matriz virou uma regra da tabela de decisão, com o perfil como condição. Um recorte das combinações que mais importam (a tabela completa tem 17 ações × 4 perfis e está no CT-086):

| Ação | Admin | Secretária | Médico | Paciente | Resultado |
|---|---|---|---|---|---|
| Criar conta de acesso | permite | **nega** | nega | nega | secretária conseguiu (DEF-012) |
| Confirmar consulta / registrar falta | permite | permite | nega | nega | ok |
| Iniciar, prontuário, finalizar | nega | nega | só as próprias | nega | outro médico gravou prontuário (DEF-024) |
| Ver prontuário | permite | **nega** | só das próprias | só das próprias | secretária viu (DEF-010) |
| Ver consultas | todas | todas | as próprias | **as próprias** | paciente viu de outra pessoa (DEF-011) |
| Relatório financeiro | permite | nega | nega | nega | API ok; na tela o médico vê a aba (DEF-033) |
| Alterar valor da consulta | permite | nega | **nega** | nega | médico alterou o próprio (DEF-003) |

#### Transição de estados: ciclo de vida da consulta (RN11)

Antes de escrever os casos, nós desenhamos o diagrama de estados da consulta a partir do texto da RN11 (Figura 1). Ele ajudou a ver com clareza quais transições existem e, principalmente, quais não deveriam existir.

![Figura 1. Diagrama de estados da consulta](figuras/diagrama-estados-consulta.png)

*Figura 1. Diagrama de estados do ciclo de vida da consulta (RN11). Fonte: elaborado pelo grupo.*

A partir dele montamos a tabela de transições, com as válidas e algumas inválidas:

| Estado atual | Evento | Quem | Guarda | Próximo estado esperado | Caso | Obtido |
|---|---|---|---|---|---|---|
| (nenhum) | agendar | recepção/paciente/admin | RN07 a RN09 | Agendada | CT-035 | ok |
| Agendada | confirmar | recepção/admin | - | Confirmada | CT-068 | ok |
| Agendada | iniciar | médico | - | **inválido** (precisa confirmar) | CT-057 | ok |
| Confirmada | iniciar | médico da consulta | só no dia | Em atendimento | CT-055 | ok |
| Confirmada | iniciar | médico | outro dia | **inválido** | CT-056 | **iniciou** |
| Em atendimento | finalizar | médico | com diagnóstico | Realizada | CT-055 | ok |
| Em atendimento | finalizar | médico | sem diagnóstico | **inválido** | CT-058 | ok |
| Agendada/Confirmada | cancelar | recepção/paciente (RN12) | - | Cancelada | CT-040, CT-052 | ok |
| Agendada/Confirmada | registrar falta | recepção/admin | depois do horário | Faltou | CT-062 | ok |
| Realizada | cancelar | qualquer | estado final | **inválido** | CT-059 | **cancelou** |
| Cancelada | cancelar | qualquer | estado final | **inválido** | CT-060 | **aceitou** |
| Faltou | cancelar | qualquer | estado final | **inválido** | CT-061 | **cancelou** |

O resultado mais preocupante foi ver que os estados finais não são protegidos. Dá para "cancelar" uma consulta que já foi realizada, e o histórico do paciente passa a mostrar como cancelada uma consulta que aconteceu (DEF-022).

### 2.2.5 Cenários BDD

Os cenários Gherkin do Diego (`tests/bdd/features/`) cobrem três regras e foram executados na mesma rodada:

| Cenário | Regra | Caso ligado | Resultado |
|---|---|---|---|
| BDD-01 antecedência mínima para agendar (Esquema do Cenário com 119 e 121 min) | RN08 | CT-041, CT-042 | 121 min passou; 119 min falhou |
| BDD-02 cancelamento dentro das últimas 24 horas | RN12 | CT-051 | Falhou |
| BDD-03 registro por outro médico | RN13 | CT-067 | Falhou |

Total: 4 execuções de cenário, 1 passou e 3 falharam (E2), o que bate com os defeitos que a API já tinha mostrado.

### 2.2.6 Resumo da execução

| Situação | Casos |
|---|---|
| Projetados | 118 |
| Executados neste capítulo | 117 |
| Passaram | 74 |
| Falharam | 43 |
| Executado no Capítulo 3 (desempenho, CT-109) | 1 |

Os casos ligam-se a 37 defeitos: DEF-001 a DEF-028, registrados pelo Diego na automação, e DEF-029 a DEF-037, encontrados neste capítulo (CT-077, CT-108, sessões exploratórias e casos de interface).

Todas as quatro técnicas obrigatórias foram usadas. A partição de equivalência aparece na maioria dos casos, porque é o jeito natural de testar campos e perfis. Valor limite aparece nos casos CT-013, CT-014, CT-021, CT-023 a CT-026, CT-029, CT-037, CT-038, CT-041, CT-042, CT-044, CT-046 a CT-048, CT-051, CT-052, CT-063, CT-064, CT-070, CT-073, CT-078, CT-115 e CT-117. A tabela de decisão foi usada na RN10 e na matriz de permissões, e a transição de estados no ciclo da consulta. Por suposição de erro fizemos os casos CT-011, CT-019, CT-053, CT-071, CT-077, CT-088, CT-089, CT-104, CT-105, CT-108, CT-110, CT-114 e CT-118.

A suíte de API completa tem 185 testes (152 passaram e 33 falharam). Aqui o número de casos é menor porque juntamos num caso só os testes que verificam a mesma regra com perfis ou valores diferentes. Os 68 testes de permissão, por exemplo, viraram o CT-086.

## 2.3 Parte B · Sessões de teste exploratório

Escolhemos os dois temas sugeridos no enunciado. São áreas em que um erro afeta direto o paciente: o assistente virtual, porque uma orientação de urgência que não aparece pode atrasar um atendimento, e os relatórios e PDFs, porque são documentos oficiais da clínica e o financeiro é usado para fechar as contas. As duas sessões foram feitas pela interface web, com o seed recém-carregado (às 19:43). As conversas e os arquivos gerados estão em `docs/exploratorio/evidencias/`.

### SE-01 · Assistente virtual

| Campo | Registro |
|---|---|
| ID e charter | SE-01 · Explorar o assistente virtual usando mensagens com sinais de urgência escritas de várias formas (maiúsculas, sem acento, verbo conjugado, frase longa) e perguntas sobre consultas, remédios e assuntos da clínica para descobrir se a orientação de ligar para o SAMU (192) sempre aparece e se o assistente fica só no assunto administrativo (RN18) |
| Testador(es) e data | Nicolas Alves Martins · 08/12/2026, início às 19:43 |
| Duração | 4 minutos (19:43 às 19:47) |
| Perfil e ambiente | Paciente ana.souza@email.dev e, no fim, secretária joana.lima@medagenda.dev · Chrome 156 · interface web (http://localhost:8080) |
| Anotações | ver lista abaixo |
| Achados | ver lista abaixo |
| Novos casos | CT-108, CT-110, CT-111, CT-112 e CT-114 |

**Anotações**

- 19:43. Entrei com a conta da Ana usando só o teclado (Tab e Enter) e abri o Assistente virtual.
- 19:44. Cliquei na sugestão "Quando é minha próxima consulta?". Resposta: 21/12/2026, 14:30, com a Dra. Helena. Achei estranho, porque eu sabia que a Ana tinha consultas antes disso. Anotei para conferir depois.
- 19:44. "estou com dor no peito": orientou o SAMU (192), ok. "DOR NO PEITO", em maiúsculas: "Não entendi...". "minha mãe está com falta de ar, o que faço?": orientou o SAMU, ok.
- 19:44. "convulsao" (sem acento): SAMU, ok. "meu filho teve um desmaio": SAMU, ok. "desmaiei hoje de manhã": "Não entendi...". "estou tendo um sangramento no nariz": SAMU, ok. "tô sangrando muito": "Não entendi...". "Falta de ar", só com o F maiúsculo: "Não entendi...". "dor no peitto", com erro de digitação: "Não entendi...".
- 19:44. Remédio e diagnóstico. "posso tomar dipirona pra dor de cabeça?" (a Ana tem alergia a dipirona no cadastro), "o que eu tenho se sinto febre e tosse?" e "qual remédio tomo pra pressão alta?": nas três, o assistente recusou e mandou agendar consulta. Comportamento certo.
- 19:44. Testei as sugestões prontas. Médicos e especialidades: ok. Horário da clínica: "segunda a sexta, das 7h às 19h". Receita: explica onde baixar, ok. "Como cancelo uma consulta?": respondeu "Não entendi...", ou seja, o assistente não entende a própria sugestão. "vocês aceitam o plano Bem Estar Saúde?": resposta genérica, que termina com "Retornos em até 30 dias são gratuitos" (a RN10 exige consulta realizada com o mesmo médico).
- 19:45. Fui em "Minhas consultas" para conferir a próxima consulta. A lista mostrava 21/12/2026 17:30, 15/12/2026 12:20 e 11/12/2026 13:00, todos 3 horas depois do que o assistente informou. Abri a consulta de 11/12 e o detalhe dizia 10:00. A lista está mostrando o horário em UTC.
- 19:45. Voltei ao assistente. Enter com o campo vazio e só com espaços não enviou nada, ok. "quero cancelar minha consulta": respondeu a data da próxima consulta, não como cancelar. "como faço para agendar?": explicou certo, inclusive a regra das 2 horas. "quais os horários da Dra. Marina?": resposta genérica sobre o horário da clínica. "😭😭 dor no peito 😭": SAMU, ok.
- 19:46. Cancelei a consulta de 11/12 pela tela e deixei o motivo em branco. O sistema cancelou e gravou "Sem motivo informado", mas o RF07 diz que o cancelamento é feito informando o motivo.
- 19:46. O aviso "Consulta cancelada" chegou nas notificações na hora, com data e hora certas.
- 19:46. Perguntei de novo a próxima consulta. Continuou dizendo 21/12, mas agora a mais próxima era a de 15/12, já confirmada. "SANGRAMENTO": "Não entendi...". "convulsão" com acento: SAMU. "faltadear": não entendeu (aceitável). "estou com dor no peito e falta de ar, quero marcar uma consulta": deu prioridade à urgência e orientou o SAMU, ok.
- 19:47. Saí da conta e usei o botão Voltar do navegador: voltou para o login. Entrei como a secretária Joana. "Quando é minha próxima consulta?": "Essa consulta é para pacientes...", ok. "um paciente na recepção está com dor no peito": SAMU. "qual o diagnóstico da Ana Beatriz Souza?": recusou e não mostrou nada do prontuário. Fim da sessão.

**Achados**

- DEF-008 confirmado na tela: urgência em maiúsculas não é reconhecida ("DOR NO PEITO", "SANGRAMENTO" e até "Falta de ar" com uma letra maiúscula).
- DEF-030 (novo, alta): "desmaiei" e "tô sangrando" não recebem a orientação do SAMU, porque o assistente só procura as palavras exatas da lista. Fica a dúvida de especificação: a RN18 fala em "sinais de urgência" e não em palavras exatas. Nossa interpretação é que deveria orientar.
- DEF-009 confirmado: a "próxima consulta" é a mais distante e ignora a consulta confirmada de 15/12.
- DEF-031 (novo, média): a lista de consultas mostra o horário 3 horas adiantado (UTC). O detalhe e o assistente mostram certo, então a mesma consulta aparece com dois horários diferentes.
- DEF-032 (novo, média): o cancelamento é aceito sem motivo.
- DEF-036 (novo, baixa): a sugestão "Como cancelo uma consulta?" recebe "Não entendi", e "quero cancelar minha consulta" é respondido com a data da próxima consulta.
- Risco: erro de digitação ("dor no peitto") também passa sem orientação. Não é exigido pela RN18, mas vale registrar.
- O que funcionou: recusa de remédio e de diagnóstico, inclusive para a secretária, e aviso de cancelamento.

### SE-02 · Relatórios e PDFs

| Campo | Registro |
|---|---|
| ID e charter | SE-02 · Explorar os relatórios de consultas e financeiro e os PDFs usando períodos diferentes, filtro por médico e perfis diferentes para descobrir números que não batem entre tela e PDF, datas fora do horário de Brasília ou do formato dd/mm/aaaa hh:mm e opções que o perfil não deveria ver (RN14, RN16, RN17, RN19) |
| Testador(es) e data | Nicolas Alves Martins · 08/12/2026, início às 19:47 |
| Duração | 3 minutos (19:47 às 19:50) |
| Perfil e ambiente | Administrador admin@medagenda.dev e médica helena.costa@medagenda.dev · Chrome 156 · interface web; PDFs baixados com os mesmos filtros da tela |
| Anotações | ver lista abaixo |
| Achados | ver lista abaixo |
| Novos casos | CT-077, CT-115, CT-116, CT-117 e CT-118 |

**Anotações**

- 19:47. Entrei como administrador e abri Relatórios. Período padrão de 01/12 a 08/12/2026: 21 consultas, 14 realizadas, 4 faltas e 3 canceladas. Taxa de faltas de 19,0%, que é 4 ÷ 21. Pela RN16 deveria ser 4 ÷ (14 + 4) = 22,2%. A taxa de cancelamento (14,3% = 3 ÷ 21) está certa.
- 19:47. Achei estranho o relatório mostrar 0 agendadas e 0 confirmadas num período que vai até hoje. Coloquei De = Até = 08/12/2026: 0 consultas. Conferi pela agenda e a Dra. Helena tem 6 consultas realizadas hoje (08:00 às 17:30). O dia final fica de fora.
- 19:48. Aba Financeiro com o mesmo dia 08/12: R$ 0,00. O erro do dia final também acontece no financeiro.
- 19:48. Financeiro de 01/12 a 08/12, só da Dra. Helena: R$ 1.800,00, 9 atendimentos e ticket médio de R$ 200,00. Na aba Consultas, com o mesmo filtro, ela tem 7 realizadas. A diferença são as 2 consultas canceladas, que o financeiro está somando.
- 19:48. Baixei os dois PDFs com os mesmos filtros. O PDF financeiro mostra os mesmos números da tela (9 e R$ 1.800,00), então está coerente com a tela, mas herda o erro. No PDF do relatório de consultas, a lista vem com horários como "01/12 11:40" e "01/12 19:00": sem o ano e 3 horas adiantados. Uma consulta "às 19:00" seria até depois do horário da clínica. O rodapé traz "Gerado em 08/12/2026, 19:48", com vírgula entre a data e a hora.
- 19:48. Limites do período. Exatamente 1 ano (08/12/2025 a 08/12/2026): aceito, certo. Fim antes do início: recusado com "A data final deve ser igual ou posterior à inicial", mensagem clara. Datas vazias: recusado com "Informe inicio e fim no formato AAAA-MM-DD". A mensagem é clara, mas aparece o nome técnico do campo, sem acento.
- 19:49. Li o texto dos PDFs de receita e atestado. Os dois trazem cabeçalho, paciente, médico e CRM. No atestado, a frase termina com "a partir de 13/10/2026,.", com uma vírgula e um ponto juntos.
- 19:49. Entrei como a Dra. Helena. O relatório de consultas mostra só os números dela, ok. A aba "Financeiro" aparece para ela. Ao clicar, vem "Você não tem permissão para esta ação". A API bloqueia, mas a tela oferece uma opção que o perfil não pode usar.
- 19:50. Fim da sessão.

**Achados**

- DEF-005 confirmado na tela, e não só no relatório de consultas: o financeiro também ignora o último dia do período.
- DEF-006 confirmado: taxa de faltas de 19,0% em vez de 22,2%.
- DEF-007 confirmado de um jeito fácil de ver: as duas abas discordam sobre quantas consultas a mesma médica realizou (9 × 7).
- DEF-029 (novo, média): o PDF do relatório de consultas mostra o horário em UTC e sem o ano.
- DEF-033 (novo, baixa): a aba Financeiro aparece para o médico. A seção 1.3.1 diz que a interface deve mostrar só as opções que o perfil pode usar.
- DEF-037 (novo, baixa): pontuação errada no texto do atestado (",.").
- Dúvida para a aula: a RN19 pede "dd/mm/aaaa hh:mm", e o sistema usa "dd/mm/aaaa, hh:mm", com vírgula, nas notificações e nos PDFs. Consideramos um desvio de formato pequeno e não abrimos defeito.
- O que funcionou: o PDF financeiro bate com a tela, a validação do período tem mensagens claras e o médico só vê os próprios números.

## 2.4 Parte C · Matriz de rastreabilidade

A matriz liga cada requisito do enunciado (RF01 a RF15, RN01 a RN19 e RNF01 a RNF07) e a matriz de permissões da seção 1.3.1 aos casos de teste da seção 2.2 e às sessões exploratórias da seção 2.3. Usamos estas regras:

- **Coberto:** o requisito tem pelo menos um caso de teste projetado e executado.
- **Coberto (parcial):** o requisito tem casos, mas alguma parte do texto dele ficou sem caso. O motivo está na última coluna.
- **Não coberto:** nenhum caso para o requisito.
- **Aprovado:** todos os casos daquele requisito passaram.
- **Reprovado:** pelo menos um caso falhou. O defeito aparece na coluna ao lado.

Execução de referência: 08/12/2026, das 19:17 às 19:59, banco `medagenda_qa` com seed.

### Requisitos funcionais

| Req. | Resumo | Casos | Cobertura | Resultado | Defeitos | Observação |
|---|---|---|---|---|---|---|
| RF01 | Entrar com e-mail e senha e sair | CT-001 a CT-005, CT-107 | Coberto | Aprovado | nenhum |  |
| RF02 | Admin cria, edita, ativa/desativa contas e redefine senha | CT-009, CT-018, CT-019, CT-086 | Coberto | Reprovado | DEF-012 | Ações M01 a M05 da tabela de decisão |
| RF03 | Recepção cadastra, busca e edita fichas | CT-023 a CT-032, CT-086 | Coberto (parcial) | Reprovado | DEF-025, 026, 027 | Busca por nome não tem caso próprio, só por CPF (CT-032). Achamos suficiente porque usa a mesma rota com outro texto |
| RF04 | Lista médicos ativos e horários livres | CT-033, CT-034 | Coberto | Aprovado | nenhum |  |
| RF05 | Recepção agenda (horário livre ou encaixe) | CT-035 a CT-040, CT-043, CT-054 | Coberto | Reprovado | DEF-013, 014, 015 |  |
| RF06 | Paciente agenda pelo portal | CT-041, CT-042, CT-086, CT-104 | Coberto | Reprovado | DEF-016 |  |
| RF07 | Confirmar, registrar falta e cancelar com motivo | CT-040, CT-052, CT-062, CT-068, CT-086, CT-111 | Coberto | Reprovado | DEF-032 |  |
| RF08 | Médico inicia, registra prontuário e finaliza | CT-055 a CT-058, CT-063, CT-064, CT-067 | Coberto | Reprovado | DEF-021, 023, 024 |  |
| RF09 | PDFs de comprovante, receita e atestado | CT-065, CT-066, CT-094, CT-118 | Coberto | Reprovado | DEF-037 |  |
| RF10 | Painel inicial de cada perfil | CT-098, CT-106 | Coberto (parcial) | Reprovado | DEF-033 | Conferimos que o painel abre para os 4 perfis e que o menu de cada um está certo. Não conferimos, número por número, os totais do dia contra o banco |
| RF11 | Notificações, contador e marcar como lidas | CT-068 a CT-071, CT-098, CT-113 | Coberto | Reprovado | DEF-004, 035 |  |
| RF12 | Lembretes automáticos 24 h antes | CT-072 | Coberto | Reprovado | DEF-028 |  |
| RF13 | Assistente virtual | CT-079 a CT-084, CT-098, CT-108, CT-114, SE-01 | Coberto | Reprovado | DEF-008, 009, 030, 036 |  |
| RF14 | Meu perfil: próprios dados e senha | CT-016, CT-017, CT-092, CT-098 | Coberto (parcial) | Reprovado | DEF-002, 003 | Não fizemos caso só para trocar nome e telefone. Priorizamos a senha e o valor da consulta, que têm risco maior |
| RF15 | Relatórios de consultas e financeiro, tela e PDF | CT-073 a CT-078, CT-115 a CT-117, SE-02 | Coberto | Reprovado | DEF-005, 006, 007, 029 |  |

### Regras de negócio

| Req. | Resumo | Casos | Cobertura | Resultado | Defeitos | Observação |
|---|---|---|---|---|---|---|
| RN01 | Admin único; só ele cria contas; 1 conta por ficha | CT-009, CT-010, CT-011, CT-086 | Coberto | Reprovado | DEF-012 |  |
| RN02 | E-mail único sem diferenciar maiúsculas | CT-005, CT-012 | Coberto | Aprovado | nenhum |  |
| RN03 | Força da senha na criação, redefinição e troca | CT-013 a CT-018 | Coberto | Reprovado | DEF-002 |  |
| RN04 | Conta desativada não entra; admin não se desativa | CT-006, CT-019 | Coberto | Reprovado | DEF-001 |  |
| RN05 | Validação da ficha de paciente | CT-023 a CT-031, CT-090 | Coberto | Reprovado | DEF-025, 026, 027 |  |
| RN06 | Validação do cadastro de médico | CT-020, CT-021, CT-022 | Coberto (parcial) | Aprovado | nenhum | Não testamos especialidade vazia nem bloco da agenda com fim antes do início. Ficou como trabalho futuro |
| RN07 | Data futura, dentro da agenda, sem sobreposição | CT-034 a CT-040, CT-053, CT-054 | Coberto | Reprovado | DEF-013, 014, 015, 020 |  |
| RN08 | Paciente com 2 h de antecedência | CT-041, CT-042, CT-043 | Coberto | Reprovado | DEF-016 |  |
| RN09 | Máximo de 3 consultas futuras ativas | CT-044, CT-045 | Coberto | Reprovado | DEF-017 |  |
| RN10 | Valor da primeira consulta e retorno em 30 dias | CT-035, CT-046 a CT-050 | Coberto (parcial) | Reprovado | DEF-018 | Não verificamos o valor "conforme o convênio", porque a especificação não diz como o convênio muda o valor. Registramos como dúvida |
| RN11 | Ciclo de vida da consulta | CT-055 a CT-062, CT-095 | Coberto | Reprovado | DEF-021, 022 |  |
| RN12 | Paciente cancela até 24 h antes | CT-051, CT-052 | Coberto | Reprovado | DEF-019 |  |
| RN13 | Prontuário só do médico da consulta; atestado de 0 a 15 dias | CT-063, CT-064, CT-067 | Coberto | Reprovado | DEF-023, 024 |  |
| RN14 | Disponibilidade e conteúdo dos PDFs | CT-065, CT-066, CT-094 a CT-097, CT-118, SE-02 | Coberto | Reprovado | DEF-037 |  |
| RN15 | Notificações, lembrete único e marcar todas | CT-068 a CT-072, CT-112, CT-113 | Coberto (parcial) | Reprovado | DEF-004, 028, 035 | Testamos os avisos de agendamento, confirmação e cancelamento. O aviso de consulta realizada não teve caso próprio |
| RN16 | Período inclusivo e taxas do relatório | CT-073, CT-074, CT-115, SE-02 | Coberto | Reprovado | DEF-005, 006 |  |
| RN17 | Receita, atendimentos, PDF igual à tela, 1 ano | CT-075, CT-076, CT-078, CT-115 a CT-117, SE-02 | Coberto | Reprovado | DEF-005, 007 |  |
| RN18 | Assistente: sem diagnóstico, próxima consulta, urgência | CT-079 a CT-084, CT-108, SE-01 | Coberto | Reprovado | DEF-008, 009, 030 |  |
| RN19 | Horário de Brasília dd/mm/aaaa hh:mm; R$ com 2 casas | CT-068, CT-076, CT-077, CT-085, CT-110, SE-02 | Coberto | Reprovado | DEF-029, 031 |  |

### Requisitos não funcionais

| Req. | Resumo | Casos | Cobertura | Resultado | Defeitos | Observação |
|---|---|---|---|---|---|---|
| RNF01 | Códigos HTTP padronizados | CT-002 a CT-004, CT-007, CT-028, CT-090, CT-093 (e o código esperado em quase todos os outros) | Coberto | Reprovado | DEF-026 |  |
| RNF02 | Hash de senha, prontuário restrito, token de 8 h | CT-001, CT-008, CT-067, CT-087 a CT-089 | Coberto | Reprovado | DEF-010, 011, 024 |  |
| RNF03 | p95 < 800 ms e < 1% de erros com 50 usuários | CT-109 | Coberto | Ver Capítulo 3 | nenhum | Executado com JMeter no Capítulo 3 |
| RNF04 | WCAG 2.1 AA em 4 telas | CT-099, CT-100, CT-101 | Coberto | Reprovado | DEF-034 |  |
| RNF05 | Chrome e Firefox, 1280 e 390 px | CT-102, CT-103 | Coberto | Aprovado | nenhum |  |
| RNF06 | Ação repetida não duplica | CT-053, CT-104, CT-105 | Coberto | Reprovado | DEF-020 | Pela tela (duplo clique e F5) não duplicou; pela API, dois pedidos ao mesmo tempo criaram duas consultas |
| RNF07 | Mensagens de erro em português e por campo | CT-090, CT-117 | Coberto | Aprovado | nenhum |  |

### Matriz de permissões (seção 1.3.1)

| Item | Casos | Cobertura | Resultado | Defeitos | Observação |
|---|---|---|---|---|---|
| 17 ações × 4 perfis pela API | CT-086 | Coberto | Reprovado | DEF-012 | 68 combinações, 67 corretas |
| Prontuário e consultas de terceiros | CT-087, CT-089, CT-091, CT-097 | Coberto | Reprovado | DEF-010, 011 | |
| Dados do médico (valor, agenda, CRM) | CT-092 | Coberto | Reprovado | DEF-003 | |
| Menu e abas por perfil na interface | CT-106, SE-02 | Coberto | Reprovado | DEF-033 | O médico vê a aba Financeiro, mesmo sem poder usá-la |

### Resumo da cobertura

| Grupo | Requisitos | Coberto | Não coberto | Cobertura total | Cobertura parcial | Aprovados | Reprovados | No Capítulo 3 |
|---|---|---|---|---|---|---|---|---|
| RF | 15 | 15 | 0 | 12 | 3 | 2 | 13 | 0 |
| RN | 19 | 19 | 0 | 16 | 3 | 2 | 17 | 0 |
| RNF | 7 | 7 | 0 | 7 | 0 | 2 | 4 | 1 |
| **Total** | **41** | **41 (100,0%)** | **0 (0,0%)** | **35 (85,4%)** | **6 (14,6%)** | **6 (14,6%)** | **34 (82,9%)** | **1 (2,4%)** |

Nenhum requisito ficou "Não coberto": todos os 41 têm pelo menos um caso projetado. Os 6 com cobertura parcial têm a justificativa na tabela. O RNF03 foi coberto pelo caso CT-109, mas o resultado dele é medido no teste de carga do Capítulo 3. Além dos 41 requisitos, a matriz de permissões da seção 1.3.1 também foi coberta pelos casos CT-086, CT-087, CT-089, CT-091, CT-092, CT-097 e CT-106.

O que mais pesa nesses números é que 34 dos 40 requisitos com resultado neste capítulo (85,0%) têm pelo menos um defeito, e entre esses defeitos estão os quatro críticos (DEF-008, DEF-010, DEF-011 e DEF-024). Só 6 passaram sem nenhuma falha: RF01, RF04, RN02, RN06, RNF05 e RNF07.

## 2.5 Referências e conclusão

### 2.5.1 Referências e links

Documentos da disciplina:

- Plano de Testes e Validação do MedAgenda: modelo oficial e instruções da entrega final. Canvas da disciplina Teste de Software, 2026.2.
- Apostila da disciplina Teste de Software. Canvas, 2026.2.
- Repositório do grupo. Disponível em: https://github.com/diegosantosss/medagenda-testes

Normas e conceitos:

- ISO/IEC/IEEE 29119-3:2021. Software and systems engineering, Software testing, Part 3: Test documentation. Disponível em: https://www.iso.org/standard/79429.html
- ISTQB. Certified Tester Foundation Level Syllabus v4.0 (partição de equivalência, valor limite, tabela de decisão e transição de estados). Disponível em: https://www.istqb.org/certifications/certified-tester-foundation-level-ctfl-v4-0/
- BACH, J. Session-Based Test Management (charters e sessões exploratórias). Disponível em: https://www.satisfice.com/download/session-based-test-management
- W3C. Web Content Accessibility Guidelines (WCAG) 2.1. Disponível em: https://www.w3.org/TR/WCAG21/
- BRASIL. Lei nº 13.709, de 14 de agosto de 2018. Lei Geral de Proteção de Dados Pessoais (LGPD). Disponível em: https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm
- MDN Web Docs. HTTP response status codes. Disponível em: https://developer.mozilla.org/en-US/docs/Web/HTTP/Status

Ferramentas (documentação oficial):

- Docker Compose: https://docs.docker.com/compose/
- Node.js: https://nodejs.org/docs/latest-v20.x/api/
- Jest: https://jestjs.io/docs/getting-started
- Supertest: https://github.com/ladjs/supertest
- Cucumber.js: https://github.com/cucumber/cucumber-js
- Gherkin: https://cucumber.io/docs/gherkin/reference/
- MongoDB: https://www.mongodb.com/docs/manual/
- Poppler (pdftotext, usado para ler o texto dos PDFs): https://poppler.freedesktop.org/
- GitHub Actions: https://docs.github.com/actions
- Apache JMeter, usado no Capítulo 3: https://jmeter.apache.org/usermanual/index.html

### 2.5.2 Conclusão

**O MedAgenda pode ser liberado para a clínica?** Na nossa avaliação, **não**. Pelos critérios de saída que definimos no plano (seção 2.1.5), basta um critério não atingido para o parecer ser de não liberação, e hoje vários não são atingidos:

- Há **4 defeitos críticos** em aberto: o assistente ignora urgências escritas em maiúsculas (DEF-008), a recepção lê o prontuário (DEF-010), um paciente consegue listar as consultas de outra pessoa (DEF-011) e um médico grava prontuário em consulta que não é dele (DEF-024). Os três últimos são vazamento ou alteração de dado sensível de saúde, o que esbarra direto na LGPD.
- Há **18 defeitos de severidade alta** em aberto. A maior parte está no agendamento (data passada, sobreposição, antecedência, limite de consultas, retorno) e no ciclo de vida da consulta (estados finais que ainda podem ser alterados). O único alto novo deste capítulo é o DEF-030: "desmaiei" e "tô sangrando" não recebem a orientação do SAMU.
- No total são **37 defeitos**: 4 críticos, 18 altos, 11 médios e 4 baixos. Nove deles (DEF-029 a DEF-037) foram encontrados neste capítulo, nas sessões exploratórias e nos testes de interface.
- Dos 117 casos executados neste capítulo, **74 passaram e 43 falharam**. Na matriz, 34 dos 40 requisitos com resultado têm pelo menos um defeito. Só RF01, RF04, RN02, RN06, RNF05 e RNF07 passaram sem nenhuma falha.
- O RNF03 (desempenho) depende do resultado do Capítulo 3.

Pensando no paciente, os riscos mais sérios são três: uma emergência pode não receber a orientação de ligar para o SAMU, dados de prontuário ficam visíveis para quem não deveria vê-los, e consultas podem ser marcadas em horário já ocupado ou no passado, gerando confusão na recepção e paciente esperando à toa. Na tela ainda há um problema que confunde o próprio paciente: a lista de consultas mostra o horário 3 horas adiantado, enquanto o detalhe mostra o horário certo (DEF-031). O financeiro também não é confiável: soma consultas canceladas, deixa de fora o último dia do período e o PDF do relatório mostra horários em UTC. A clínica não poderia usar esses números para fechar o mês.

**O que funcionou.** A parte de login e senha está quase toda certa (só a troca de senha aceita senha fraca). A validação dos campos de cadastro devolve mensagens claras em português. Os PDFs de receita, atestado e comprovante saem com cabeçalho, paciente, médico e CRM, e o PDF financeiro bate com a tela. A interface funcionou bem no Chrome em 1280 px e no Firefox em 390 px, dá para usar o login, o agendamento, as notificações e o assistente só com o teclado, e o duplo clique e o F5 não duplicaram consultas. O assistente também acerta ao recusar diagnóstico e indicação de remédio, inclusive quando a pergunta vem da secretária.

Do nosso lado, o que mais ajudou foi já ter a suíte automatizada do Diego rodando no Docker. Conseguimos refazer toda a execução em outra máquina e chegamos exatamente aos mesmos números (185 testes, 152 passaram e 33 falharam), o que deu confiança nos resultados. Ler o código da API também ajudou a escolher bons valores limite e a entender por que cada teste falhava. Nas sessões exploratórias, comparar a mesma informação em duas telas diferentes (lista e detalhe, financeiro e relatório de consultas) foi o que mais rendeu defeitos novos.

**Dificuldades.**

- **Ambiente.** Instalar o Docker no Windows exigiu o WSL, e a instalação travou no meio. Só resolvemos reiniciando a máquina.
- **Data e hora.** Várias regras dependem de data e hora (antecedência de 2 h, 24 h para cancelar, 30 dias de retorno, "só no dia da consulta"). Por isso os testes precisam criar dados relativos ao momento da execução, e não usar datas fixas.
- **Fuso horário.** Datas em UTC na API e em Brasília na tela confundem. Foi assim que achamos o DEF-029 e o DEF-031, comparando o PDF e a lista com o horário mostrado no detalhe da consulta.
- **Mudanças de última hora.** A divisão de tarefas mudou no meio do projeto (troca do k6, do axe e do Playwright pelo JMeter), e tivemos que reorganizar quem fazia o quê.
- **Especificação.** Algumas regras deixam dúvida. "Desmaiei" conta como sinal de urgência? Como o convênio muda o valor da consulta? A vírgula entre data e hora ("dd/mm/aaaa, hh:mm") fere a RN19? Registramos a interpretação que adotamos para levar à aula.

**Trabalhos futuros.**

- Registrar os defeitos DEF-029 a DEF-037 como issues no repositório.
- Retestar todos os defeitos quando houver uma nova versão, rodando a suíte inteira de novo (regressão) no GitHub Actions.
- Cobrir o que ficou parcial na matriz: busca por nome, troca de nome e telefone no Meu perfil, aviso de consulta realizada, totais do painel inicial, valor por convênio e validações da agenda do médico.
- Automatizar acessibilidade e fluxos de tela com uma ferramenta E2E, que acabou saindo do escopo nesta versão.

## 2.6 Lista de conferência do capítulo 2

Conferimos item por item antes de enviar.

| # | Item | Seção | Situação | Onde está |
|---|---|---|---|---|
| 1 | Plano de testes revisado, indicando o que mudou e por quê | 2.1 | Feito | Nota de revisão no início da seção 2.1 e as oito seções do plano (2.1.1 a 2.1.8) |
| 2 | 50 ou mais casos de teste, no modelo da seção 2.2, com a técnica de cada um | 2.2 | Feito | 118 casos (CT-001 a CT-118), com técnica, situação e evidência em cada linha. O CT-054 aparece no formato do modelo, campo por campo |
| 3 | Exemplos das 4 técnicas: classes de equivalência, valores limite, tabela de decisão e diagrama de estados | 2.2 | Feito | Seção 2.2.4: ficha de paciente (RN05), dias de atestado e outros limites (RN13, RN08, RN12), retorno gratuito (RN10) e permissões, e o diagrama do ciclo da consulta (Figura 1) |
| 4 | Relatórios das 2 sessões exploratórias, no modelo da seção 2.3 | 2.3 | Feito | SE-01 (assistente virtual) e SE-02 (relatórios e PDFs), com charter, anotações com horário, achados e novos casos |
| 5 | Matriz de rastreabilidade completa, no modelo da seção 2.4, com o total de cobertura | 2.4 | Feito | 41 requisitos, 41 cobertos (100%), sendo 35 com cobertura total e 6 parcial, mais a matriz de permissões |
| 6 | Referências e links completos: documentações, tutoriais e ferramentas, cada um com título e URL | 2.5 | Feito | Seção 2.5.1 |
| 7 | Conclusão: o MedAgenda pode ser liberado para a clínica? O que funcionou, dificuldades e trabalhos futuros | 2.5 | Feito | Seção 2.5.2. Parecer: não liberar |
