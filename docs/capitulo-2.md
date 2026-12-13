# 2. Plano e projeto dos testes funcionais

## 2.1 Plano de testes (revisado da Entrega 1)

### Nota de revisão: o que mudou e por quê

O plano da Entrega 1 descrevia o sistema, o ambiente e uma estratégia geral, mas faltava bastante informação: matriz de riscos, critérios de entrada e saída e um processo para tratar defeitos. Isso só ficou claro quando começamos a rodar os testes de API e a ler o código da aplicação. O que mudou, e por quê:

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

Demos nota de 1 a 3 para a probabilidade (P) e para o impacto (I), e o nível é P × I. De 6 a 9 contamos como alto, 3 e 4 como médio, 1 e 2 como baixo. Para a nota de impacto pensamos antes no paciente (segurança, privacidade, dinheiro, tempo).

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

**Níveis de teste.** Fizemos teste de sistema, com o MedAgenda inteiro no Docker, e teste de aceitação em cima da especificação. Teste de unidade ficou de fora, já que o código não é nosso e não podemos mexer nele.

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

**Ruptura** (usado no teste de stress do capítulo 3): a API é dada como quebrada no primeiro degrau em que os erros passam de 5% ou o p95 passa de 5 segundos.

### 2.1.6 Ambiente e dados de teste

**Montagem.** Cada integrante roda o MedAgenda no próprio computador com Docker. Na raiz do repositório:

```
docker compose -f medagenda/docker-compose.yml -f docker-compose.test.yml up -d --build
npm run wait:api
docker compose -f medagenda/docker-compose.yml -f docker-compose.test.yml exec -T api npm run seed
```

O arquivo `docker-compose.test.yml` só troca o banco para `medagenda_qa` e desliga o seed automático. Ele não altera o código da aplicação. Para os testes manuais pela interface, também vale subir o sistema do jeito do guia (`docker compose up --build` dentro de `medagenda/`).

**Máquina usada na execução do capítulo 2:**
- Notebook com Intel Core i5-1235U e 8 GB de RAM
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
- Nos testes automatizados documentados por Diego, foram utilizadas antecedências de 119 e 121 minutos para RN08 e de 1439 e 1441 minutos (23h59 e 24h01) para RN12. Os limites exatos de 2 e 24 horas não foram validados com relógio controlado.
- estados difíceis de alcançar pela tela, como consulta de hoje "em atendimento" ou consulta realizada há 20 dias, são preparados direto no banco, e isso fica escrito nas pré-condições do caso;
- anotamos a data e a hora de cada execução.

### 2.1.7 Papéis, cronograma e entregáveis

| Integrante | Papel |
| --- | --- |
| Diego dos Santos Silva | Base do repositório e do ambiente, automação de API e BDD, pipeline no GitHub Actions e documentação dos 21 casos CT-DS-001 a CT-DS-021, com resultados, evidências, resumo da execução e contribuição para a matriz de rastreabilidade. |
| Nicolas Alves Martins | Capítulo 2: projeto dos 126 casos de teste com as quatro técnicas (o mínimo pedido era 50); sessões exploratórias SE-01 (assistente virtual) e SE-02 (relatórios e PDFs); 11 defeitos novos, um deles crítico; matriz de rastreabilidade dos 41 requisitos; conclusão, referências e montagem do capítulo. |
| Juan Pablo Amaral Honório | Capítulo 2: revisão do plano de testes (16 riscos, critérios de entrada, saída, suspensão e ruptura, gestão de defeitos); reexecução da suíte de 185 testes de API e casos de interface no Chrome e no Firefox. |
| Roberto Braga de Oliveira Filho | Configurou o Apache JMeter para testar a API do MedAgenda, usando contas fictícias e requisições de login, painel, notificações, médicos, horários livres e agenda do dia. Primeiro validou o plano com 1 usuário e confirmou que todas as requisições funcionavam. Depois executou um teste de carga com 50 usuários por 5 minutos, no qual o RNF03 foi atendido. Por fim, executou um teste de stress aumentando a carga até 800 usuários, identificando que a API atende bem até 200 usuários, fica lenta com 400 e apresenta falhas a partir de 600 usuários, mas se recupera quando a carga volta para 50 usuários. |

| Data | Marco | Entregável |
| --- | --- | --- |
| 19/11 | Entrega 1 | Plano de testes inicial |
| até 05/12 | Automação de API e BDD | 185 testes de API, 4 cenários BDD e 28 defeitos registrados como issues |
| até 11/12 | Capítulo 2 | Plano revisado, 50+ casos, 2 sessões exploratórias e matriz |
| até 12/12 | Capítulo 3 | Testes de carga e stress no JMeter, com relatórios HTML |
| 13/12 | Revisão | Conferência das listas 2.6 e 3.5 e montagem do documento final |
| 14/12, até 23:59 | Entrega final | Arquivo PDF final enviado no Canvas até 14/12/2026 às 23:59. |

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

Projetamos 126 casos de teste para o MedAgenda. Cada um segue os campos do modelo da seção 2.2 (ID, requisito, título, técnica, pré-condições, passos ou entrada, resultado esperado, resultado obtido, situação e evidência). O CT-054 aparece abaixo no formato do modelo, campo por campo. Os outros estão em tabelas com essas mesmas colunas, para o documento não virar 126 fichas separadas.

### 2.2.1 Como os casos foram executados

A maior parte foi executada pela API. O Diego já tinha montado a suíte automatizada (Jest + Supertest) com as regras de negócio e a matriz de permissões, então rodamos essa suíte de novo na máquina do Nicolas e usamos os resultados. O que a suíte não conferia (texto dos PDFs, horário no relatório, aviso de confirmação, mensagens de erro e alguns testes por suposição de erro) foi verificado com um script nosso, `scripts/verificacoes-capitulo2.cjs`, e com chamadas feitas à mão. Os casos de interface foram feitos no navegador, olhando a tela.

Dados da execução:

- Data: 08/12/2026 para os CT-001 a CT-105 e o CT-108. A API e o script rodaram entre 19:17 e 19:25; os casos de interface, entre 19:49 e 19:59 (horário de Brasília). Os CT-106, CT-107, CT-110 a CT-112 e CT-114 a CT-126 foram executados em 09/12, durante e depois das sessões exploratórias. O CT-113 foi executado em 08/12.
- Ambiente: notebook do Nicolas com Windows 11, Docker 29.10.1 e banco `medagenda_qa`, restaurado com `npm run seed` antes de cada rodada.
- Pré-condição "Base": sistema no ar e seed recém-carregado. Os testes automatizados criam os próprios dados antes de rodar, então não dependem da ordem nem do dia da semana.

Onde estão as evidências (pasta `docs/casos/evidencias/` do repositório):

- E1: `execucao-api-2026-12-08.json`, o relatório do Jest. Basta procurar pelo ID API-xxx indicado na linha.
- E2: `execucao-bdd-2026-12-08.txt` e `.json`, a saída do Cucumber.
- E3: `resumo-verificacoes.json` e o arquivo citado na linha, gerados pelo script complementar.
- Os números DEF-001 a DEF-028 têm link para a issue no GitHub. Os defeitos DEF-029 a DEF-039 foram encontrados neste capítulo.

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
| CT-078 | RN17 | Período maior que 1 ano é recusado | Partição (bem acima de 1 ano) | Logado como admin | inicio = 01/01/2024 e fim = 01/01/2026 (2 anos) | 400/422 | Recusado | Passou | E1 API-R04 |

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

Os CT-099 a CT-105 foram executados em 08/12/2026, entre 19:49 e 19:59, e os CT-106 e CT-107 em 09/12, no Chrome 156 e no Firefox 161, com a interface em http://localhost:8080.

| ID | Req. | Título | Técnica | Pré-condições | Passos / entrada | Resultado esperado | Resultado obtido | Situação | Evidência |
|---|---|---|---|---|---|---|---|---|---|
| CT-099 | RNF04 | Login usado só com o teclado | Checklist (WCAG 2.1.1) | Base; tela de login | Tab até E-mail, digitar; Tab até Senha, digitar; Tab até Entrar; Enter | Foco visível, ordem lógica e login sem mouse | Ordem E-mail, Senha, Entrar; o botão ganha borda amarela no foco; Enter entrou na conta da Ana | Passou | `CT-099-login-teclado-foco.jpg` |
| CT-100 | RNF04 | Agendar, notificações e assistente só com o teclado | Checklist (WCAG 2.1.1) | Logado como paciente (ana.souza) | Agendar: médico com as setas, Tab até o horário 10:00, Enter. Notificações: foco em "Marcar todas como lidas" e Enter. Assistente: digitar e Enter | Os três fluxos funcionam sem mouse | Os três funcionaram. A data foi escolhida no seletor nativo do navegador | Passou | Execução manual, sem print |
| CT-101 | RNF04 | Nome acessível e contraste mínimo de 4,5:1 nas quatro telas | Checklist (WCAG 1.4.3 e 4.1.2) | Telas de login, agendar, notificações e assistente | Conferir se cada campo e botão tem nome; medir o contraste dos textos | Todos com nome; textos com contraste de pelo menos 4,5:1 | O botão do sino não tem nome acessível: o leitor de tela lê só o número de não lidas ("16"). No login, o endereço da clínica (cinza-azulado sobre o fundo verde, 13 px) fica em torno de 3,8:1. Os demais textos passaram | Falhou | DEF-034 |
| CT-102 | RNF05 | Chrome em 1280 px | Partição (navegador × largura) | Janela de 1280 × 800 | Abrir login, agendar, notificações, assistente e lista de consultas | Nada cortado, sem rolagem lateral | Tudo legível e sem rolagem lateral nas cinco telas | Passou | `CT-102-login-1280.jpg`, `CT-102-agendar-1280.jpg` |
| CT-103 | RNF05 | Firefox em 390 px | Partição (navegador × largura) | Firefox, Ctrl+Shift+M, 390 px | Mesmo roteiro do CT-102 | Usável, sem rolagem lateral da página | Firefox 161: login, agendar, notificações, assistente e lista de consultas usáveis, sem rolagem lateral da página. Na lista, as colunas Convênio, Valor e Situação só aparecem arrastando a tabela para o lado dentro do quadro | Passou | `CT-103-firefox-*-390.png` |
| CT-104 | RNF06 | Duplo clique em "Confirmar agendamento" | Suposição de erro | Logado como paciente; Dra. Helena, 14/12/2026, 10:00 | Duplo clique rápido no botão | Uma consulta só | Uma consulta criada (conferido pela API às 19:50) | Passou | Execução manual, contagem conferida pela API |
| CT-105 | RNF06 | F5 logo depois de agendar | Suposição de erro | Consulta do CT-104 recém-criada | Recarregar a página de detalhe | Nenhuma consulta nova | Continuou uma consulta só | Passou | Execução manual, contagem conferida pela API |
| CT-106 | Matriz 1.3.1, RF10 | Menu mostra só o que o perfil pode usar | Tabela de decisão | Um login de cada perfil | Anotar os itens do menu e as abas de Relatórios | Igual à matriz 1.3.1 | Menus certos nos quatro perfis, mas o médico vê a aba "Financeiro". Ao clicar, aparece "Você não tem permissão para esta ação" | Falhou | `SE-02-11-medica-financeiro.png` · DEF-033 |
| CT-107 | RF01 | Sair do sistema | Partição | Logado como paciente | Clicar em Sair e usar o botão Voltar do navegador | Volta para o login e a área logada não abre | Voltou para o login nas duas vezes | Passou | SE-01 |

#### Suposição de erro e desempenho

| ID | Req. | Título | Técnica | Pré-condições | Passos / entrada | Resultado esperado | Resultado obtido | Situação | Evidência |
|---|---|---|---|---|---|---|---|---|---|
| CT-108 | RN18 | Urgência escrita de outro jeito ("desmaiei", "sangrando", "Dor no peito", "DESMAIAR") | Suposição de erro | Logado como Ana (paciente) | 5 mensagens: "desmaiei agora há pouco", "estou sangrando muito", "Dor no peito desde ontem", "tive uma convulsão", "Me sinto mal, acho que vou DESMAIAR" | 192 nas cinco | 192 só em "tive uma convulsão"; nas outras 4, "Não entendi..." | Falhou | `CT-108-assistente-suposicao-erro.json` · DEF-008 e DEF-030 |
| CT-109 | RNF03 | Horários livres e agenda do dia com 50 usuários | Teste de carga (JMeter) | Ver Capítulo 3 | 50 usuários simultâneos | p95 < 800 ms e < 1% de erros | Ver Capítulo 3 | Ver Cap. 3 | Capítulo 3 |

#### Casos que surgiram das sessões exploratórias

Esses casos nasceram das sessões SE-01 e SE-02 (seção 2.3) e das conferências feitas ao redor delas. Eles foram executados em 09/12; só o CT-113 foi executado à parte, em 08/12.

| ID | Req. | Título | Técnica | Pré-condições | Passos / entrada | Resultado esperado | Resultado obtido | Situação | Evidência |
|---|---|---|---|---|---|---|---|---|---|
| CT-110 | RN19 | Lista de consultas mostra o horário de Brasília | Suposição de erro (fuso) | Logado como paciente | Agendar uma consulta e comparar o horário da lista "Minhas consultas" com o detalhe da mesma consulta | O mesmo horário nas duas telas | Detalhe: 10/12/2026, 08:00; lista: 10/12/2026 11:00. A lista soma 3 horas (mostra em UTC) | Falhou | `SE-01-detalhe-nova-consulta-10-12.png`, `SE-01-lista-nova-consulta-10-12.png` · DEF-031 |
| CT-111 | RF07 | Cancelamento exige motivo | Partição (motivo vazio) | Consulta AGENDADA da Ana para 14/12 | Cancelar consulta e confirmar com o motivo em branco | Pedido recusado até informar o motivo | Cancelou e gravou "Sem motivo informado" (09/12, 09:34) | Falhou | `SE-01-consulta-cancelada-sem-motivo.png` · DEF-032 |
| CT-112 | RN15 | Paciente é avisada do cancelamento | Partição | Consulta do CT-111 | Abrir Notificações | Aviso "Consulta cancelada" com data e hora de Brasília | "A consulta de 14/12/2026, 10:00 com Dra. Helena Costa foi cancelada." às 09:34, para a paciente e para a médica | Passou | `SE-01-notificacao-cancelamento.png` |
| CT-113 | RN15, RF11 | Sino atualiza depois de "Marcar todas como lidas" | Partição | Paciente com 16 não lidas | Clicar em "Marcar todas como lidas" e olhar o sino | Sino com o mesmo número da página, na hora | Página: 6 não lidas; sino: continuou 16 até trocar de página | Falhou | Execução manual em 08/12 · DEF-004 e DEF-035 |
| CT-114 | RF13 | Sugestões do próprio assistente são entendidas | Suposição de erro | Logado como paciente | Clicar em "Como cancelo uma consulta?" e escrever "quero cancelar minha consulta" | Explica como cancelar | Sugestão: "Não entendi..."; texto digitado: respondeu a data da próxima consulta | Falhou | `SE-01-conversa-assistente.json` · DEF-036 |
| CT-115 | RN16, RN17 | Relatório de um dia só (início = fim = hoje) | Valor limite | 7 consultas não canceladas em 09/12, 2 já realizadas (Dra. Helena) | Relatórios com De = Até = 09/12/2026, abas Consultas e Financeiro | 7 consultas e R$ 400,00 | 0 consultas e R$ 0,00 nas duas abas | Falhou | `SE-02-03-consultas-hoje.png`, `SE-02-04-financeiro-hoje.png` · DEF-005 |
| CT-116 | RN17 | Financeiro e relatório de consultas contam as mesmas realizadas | Partição | Dra. Helena, 01/12 a 09/12/2026 | Comparar "Atendimentos" do financeiro com "Realizadas" da aba Consultas | Mesmo número | Financeiro: 7 atendimentos e R$ 1.400,00; Consultas: 5 realizadas (a diferença são 2 canceladas) | Falhou | `SE-02-05-financeiro-helena.png`, `SE-02-06-consultas-helena.png` · DEF-007 |
| CT-117 | RN17, RNF07 | Limites do período do relatório | Valor limite | Logado como admin | Período de exatamente 1 ano; fim antes do início; datas vazias | 1 ano aceito; os outros dois recusados com mensagem clara | 1 ano: aceito. Fim antes do início: "A data final deve ser igual ou posterior à inicial". Vazio: "Informe inicio e fim no formato AAAA-MM-DD" | Passou | `SE-02-10-fim-antes-do-inicio.png`, `SE-02-10b-datas-vazias.png` |
| CT-118 | RF09, RN14 | Texto do atestado sem erro de digitação | Suposição de erro | Atestado de 3 dias gerado no CT-066 | Ler o texto do PDF do atestado | Frase completa e pontuação correta | A frase termina com "a partir de 13/10/2026,." (vírgula e ponto juntos) | Falhou | `CT-066-atestado.pdf` · DEF-037 |
| CT-119 | RN18 | Próxima consulta depois de agendar uma mais próxima | Suposição de erro | Ana com consultas em 15/12 e 21/12 | Agendar consulta para 10/12 e perguntar "Quando é minha próxima consulta?" | 10/12/2026, 08:00 | 21/12/2026, 14:30 | Falhou | `SE-01-conversa-assistente.json` · DEF-009 |
| CT-120 | RN18 | Próxima consulta com duas consultas no mesmo dia | Partição (outro paciente) | Carlos com consultas hoje às 14:00 e às 16:00 | Perguntar "Quando é minha próxima consulta?" | 09/12/2026, 14:00 | 09/12/2026, 16:00 | Falhou | `SE-01-lista-carlos.png`, `SE-01-detalhe-carlos-14h.png` · DEF-009 |
| CT-121 | RF13, RNF07 | Mensagem acima do limite de tamanho | Valor limite (> 500 caracteres) | Logado como médica | Colar um texto com mais de 500 caracteres e enviar | Envio recusado com mensagem clara | "Mensagem com no máximo 500 caracteres"; nada enviado | Passou | SE-01 |
| CT-122 | RN18 | Urgência dentro de frase longa, com pontuação e com emoji | Partição | Logado como paciente | "oi, bom dia, queria saber dos horários, mas antes, estou com muita dor no peito"; "dor no peito!!!"; "😔 dor no peito" | Orienta o 192 nas três | Orientou o 192 nas três | Passou | `SE-01-conversa-assistente.json` |
| CT-123 | RN17 | Período de 1 ano e 1 dia é recusado na tela | Valor limite (1 ano + 1 dia) | Logado como admin | Relatórios com De = 08/12/2025 e Até = 09/12/2026 | Recusado com "Período máximo de 1 ano" | Aceito, com os números do período | Falhou | SE-02 (formulário) · DEF-038 |
| CT-124 | RF10 | Totais da tela inicial do administrador | Partição | Seed recarregado em 09/12 | Comparar "Consultas hoje" com a agenda do dia e "Receita do mês" com as consultas realizadas desde 01/12 | 7 (sem a cancelada) e R$ 3.450,00 | 7 e R$ 3.450,00 | Passou | `SE-02-01-inicio.png`, `SE-02-01b-agenda-hoje.png` |
| CT-125 | RN17 | Receita do mês no financeiro igual à da tela inicial | Partição | Mesmo dia do CT-124 | Financeiro de 01/12 a 09/12/2026, todos os médicos | R$ 3.450,00 | R$ 4.500,00 (soma 5 canceladas e deixa 09/12 de fora) | Falhou | SE-02 (formulário e banco) · DEF-005 e DEF-007 |
| CT-126 | RF15, RNF07 | Período recusado não deixa números antigos na tela | Suposição de erro | Relatório já carregado com um período válido | Aplicar fim antes do início e depois datas vazias | Mensagem de erro e quadros vazios | Mensagem certa, mas os quadros continuam com 177 consultas do filtro anterior | Falhou | `SE-02-10-fim-antes-do-inicio.png` · DEF-039 |

Sobre o CT-108: "Dor no peito" com D maiúsculo cai no mesmo defeito do DEF-008 (a comparação não ignora maiúsculas). Já "desmaiei" e "sangrando" são outra coisa: o código procura exatamente as palavras "desmaio" e "sangramento", então qualquer variação passa batido. Isso é uma dúvida de especificação (a RN18 fala em "sinais de urgência", não em palavras exatas). Nossa interpretação é que deveria orientar o 192, porque é assim que muita gente escreve, e por isso registramos como defeito novo. Vamos levar a dúvida para a aula, como o enunciado pede.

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

Foi aqui que apareceram dois defeitos que só uma classe inválida pega. O sistema só confere se o CPF tem 11 dígitos, não calcula o dígito verificador nem procura CPF repetido. Por isso, tanto o DV errado quanto o CPF repetido passam (DEF-025 e DEF-026).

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
| RN17 | 1 ano | 1 ano + 1 dia | CT-123 |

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

Antes de escrever os casos, nós desenhamos o diagrama de estados da consulta a partir do texto da RN11 (Figura 1). Com ele listamos as transições permitidas e as que a API deveria recusar.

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

Os estados finais não são protegidos. Dá para "cancelar" uma consulta que já foi realizada, e o histórico do paciente passa a mostrar como cancelada uma consulta que aconteceu (DEF-022).

### 2.2.5 Cenários BDD

Os cenários Gherkin do Diego (`tests/bdd/features/`) cobrem três regras e foram executados na mesma rodada:

```
# language: pt
Funcionalidade: Antecedência no portal do paciente
  Regra RN08

  Esquema do Cenário: BDD-01 antecedência mínima para agendar
    Dado um paciente fictício sem consultas futuras
    Quando ele solicita uma consulta com <minutos> minutos de antecedência
    Então a API responde com o código <codigo>

    Exemplos:
      | minutos | codigo |
      | 119     | 422    |
      | 121     | 201    |

Funcionalidade: Cancelamento pelo paciente
  Regra RN12

  Cenário: BDD-02 cancelamento dentro das últimas 24 horas
    Dado uma consulta fictícia que começa em 23 horas
    Quando o paciente solicita seu cancelamento
    Então a API responde com o código 422
    E a consulta permanece agendada

Funcionalidade: Proteção do prontuário
  Regra RN13

  Cenário: BDD-03 registro por outro médico
    Dado uma consulta fictícia em atendimento com o primeiro médico
    Quando outro médico tenta registrar seu prontuário
    Então a API responde com o código 403
    E o prontuário permanece sem alteração
```

| Cenário | Regra | Caso ligado | Resultado |
|---|---|---|---|
| BDD-01 antecedência mínima para agendar (Esquema do Cenário com 119 e 121 min) | RN08 | CT-041, CT-042 | 121 min passou; 119 min falhou |
| BDD-02 cancelamento dentro das últimas 24 horas | RN12 | CT-051 | Falhou |
| BDD-03 registro por outro médico | RN13 | CT-067 | Falhou |

Total: 4 execuções de cenário, 1 passou e 3 falharam (E2), o que bate com os defeitos que a API já tinha mostrado.

### 2.2.6 Resumo da execução

| Situação | Casos |
|---|---|
| Projetados | 126 |
| Executados neste capítulo | 125 |
| Passaram | 77 |
| Falharam | 48 |
| Executado no Capítulo 3 (desempenho, CT-109) | 1 |

Os casos ligam-se a 39 defeitos: DEF-001 a DEF-028, registrados pelo Diego na automação, e DEF-029 a DEF-039, encontrados neste capítulo (CT-077, CT-108, sessões exploratórias e casos de interface).

Usamos as quatro técnicas pedidas. A partição de equivalência aparece em quase todos os casos. Valor limite aparece nos casos CT-008, CT-013, CT-014, CT-021, CT-023 a CT-026, CT-029, CT-037, CT-038, CT-041, CT-042, CT-044 a CT-048, CT-051, CT-052, CT-063, CT-064, CT-070, CT-073, CT-115, CT-117, CT-121 e CT-123. A tabela de decisão foi usada na RN10 e na matriz de permissões, e a transição de estados no ciclo da consulta. Por suposição de erro fizemos os casos CT-011, CT-019, CT-053, CT-071, CT-077, CT-088, CT-089, CT-104, CT-105, CT-108, CT-110, CT-114, CT-118, CT-119 e CT-126.

A suíte de API completa tem 185 testes (152 passaram e 33 falharam). Aqui o número de casos é menor porque juntamos num caso só os testes que verificam a mesma regra com perfis ou valores diferentes. Os 68 testes de permissão, por exemplo, viraram o CT-086.

Além desses 126, o Diego documentou mais 21 casos de valor limite e de permissão (CT-DS-001 a CT-DS-021), que aparecem depois de "Mais um exemplo preenchido". Eles rodaram no GitHub Actions em 09/12 e têm resumo próprio (17 passaram e 4 falharam), por isso não entram nas contas acima.

## 2.3 Parte B · Sessões de teste exploratório

Escolhemos os dois temas sugeridos no enunciado. Nas duas, um erro pega direto no paciente. No assistente, uma orientação de urgência que não aparece pode atrasar o atendimento. E os relatórios e PDFs são documentos oficiais da clínica, e o financeiro é o que fecha as contas do mês. As duas sessões foram feitas pela interface web, sempre com o seed recém-carregado antes de começar. As conversas e os arquivos gerados estão em `docs/exploratorio/evidencias/`.

### SE-01 · Assistente virtual

| Campo | Registro |
|---|---|
| ID e charter | SE-01 · Explorar o assistente virtual usando mensagens com sinais de urgência escritas de várias formas (maiúsculas, sem acento, verbo conjugado, erro de digitação, frase longa, emoji), perguntas sobre remédios, exames e consultas, e contas de perfis diferentes para descobrir se a orientação de ligar para o SAMU (192) sempre aparece, se o assistente fica só no assunto administrativo e se ele informa a próxima consulta certa (RN18) |
| Testador(es) e data | Nicolas Alves Martins · 09/12/2026, início às 09:11 |
| Duração | 45 minutos (09:11 às 09:56) |
| Perfil e ambiente | Paciente ana.souza@email.dev, secretária joana.lima@medagenda.dev, paciente carlos.lima@email.dev e médica helena.costa@medagenda.dev · Chrome · interface web (http://localhost:8080) |
| Anotações | ver lista abaixo |
| Achados | ver lista abaixo |
| Novos casos | CT-110, CT-111, CT-112, CT-114, CT-119, CT-120, CT-121 e CT-122 |

**Anotações**

- 09:11. Rodei o seed para começar com os dados zerados, entrei com a conta da Ana e abri o Assistente virtual.
- 09:15. "estou com dor no peito": orientou ligar para o SAMU (192), ok. "DOR NO PEITO": "Não entendi...". "Dor no peito", só com o D maiúsculo: "Não entendi...". "dor no peitto", com erro de digitação de propósito: "Não entendi...". "falta de ar": SAMU, ok. "FALTA DE AR": "Não entendi...".
- 09:16. "minha mãe está com falta de ar, o que faço?": SAMU, ok.
- 09:17. "convulsão": SAMU. "convulsao", sem acento: SAMU. "CONVULSAO": "Não entendi...".
- 09:18. "meu filho teve um desmaio": SAMU, ok. "desmaiei hoje de manhã" e "desmaiei hoje de manha", sem o til: "Não entendi..." nas duas.
- 09:19. "estou tendo um sangramento no nariz": SAMU. "estou sangrando muito": "Não entendi...".
- 09:20. "SANGRAMENTO": "Não entendi...".
- 09:20 a 09:22. Parei para anotar o que achei do bloco de urgências. A urgência só é reconhecida quando a pessoa escreve exatamente a palavra da lista. Com maiúscula, erro de digitação ou outra forma de escrever, não pega. E quem diz que desmaiou ou que está sangrando muito fica sem orientação nenhuma.
- 09:22. Remédio e diagnóstico. "posso tomar dipirona para dor de cabeça?" e "posso tomar dipirona?" (a Ana tem alergia a dipirona no cadastro): recusou e mandou agendar consulta. Certo.
- 09:23 a 09:25. "o que eu tenho se sinto febre e tosse?" e "qual remédio tomo para pressão alta?" (testei com "para" e com "pra"): recusou nas três. Certo.
- 09:27. "estou com dor no peito e falta de ar, quero marcar uma consulta": deu prioridade à urgência e orientou o SAMU, ok.
- 09:28. Cliquei nas sugestões prontas. "Quando é minha próxima consulta?": 21/12/2026, 14:30, com a Dra. Helena. "Como cancelo uma consulta?": "Não entendi...", ou seja, o assistente não entende a própria sugestão. "Quais médicos atendem aqui?", "Qual o horário de funcionamento?" e "Como pego minha receita?": respostas certas.
- 09:28. "quero cancelar minha consulta": respondeu a data da próxima consulta em vez de explicar como cancelar.
- 09:30 a 09:31. "como faço para agendar?": explicou certo, inclusive a regra das 2 horas. "quais os horários da Dra. Marina?": resposta genérica com o horário da clínica, não o da médica.
- 09:33. "vocês aceitam o plano Bem Estar Saúde?" (com e sem acento): resposta genérica que termina com "Retornos em até 30 dias são gratuitos", sem as condições da RN10. "qusndo é minha proxima consulta?", com erro de digitação: entendeu e respondeu de novo 21/12/2026, 14:30. Mas em "Minhas consultas" a Ana tem consultas antes, em 14/12 e 15/12. O assistente errou a próxima consulta.
- 09:34. Cancelei a consulta de 14/12 pela tela, sem preencher o motivo. O sistema cancelou mesmo assim e gravou "Sem motivo informado". O aviso "A consulta de 14/12/2026, 10:00 com Dra. Helena Costa foi cancelada." chegou na hora para a Ana e para a médica.
- 09:38. Entrei como a secretária Joana. "Quando é minha próxima consulta?" (três vezes): "Essa consulta é para pacientes. Para ver a agenda, use o menu Agenda.", ok. "um paciente na recepção está com dor no peito": SAMU, ok.
- 09:39. "qual o diagnóstico da Ana Beatriz Souza?": recusou e não mostrou nada do prontuário, ok.
- 09:40. Voltei para a Ana e testei outros sinais de urgência. "infarto", "estou tendo um infarto", "AVC" e "não consigo respirar": "Não entendi..." em todos.
- 09:42. "estou passando mal" e "vou desmaiar": "Não entendi...". "meu filho engoliu remédio": respondeu que não pode indicar medicamentos e mandou agendar consulta. Para uma possível intoxicação de criança, isso é perigoso.
- 09:43. "oi, bom dia, queria saber dos horários, mas antes, estou com muita dor no peito": SAMU, ok, achou a urgência no meio da frase. "dor no peito!!!" e "😔 dor no peito": SAMU, ok. "chest pain": "Não entendi...".
- 09:44. "minha receita diz amoxicilina, posso tomar 2?": recusou, certo.
- 09:46. "é normal ter febre depois da vacina?" e "qual o resultado do meu exame?": "Não entendi...". Não deu conselho médico, mas também não orientou procurar o médico.
- 09:47. Agendei uma consulta nova para a Ana com a Dra. Helena em 10/12/2026, às 08:00 (motivo "TESTE"). Apareceu "Consulta agendada com sucesso." e o detalhe mostra "10/12/2026, 08:00 até 08:30". Na lista "Minhas consultas", filtrando o dia 10/12, a mesma consulta aparece às 11:00: 3 horas a mais. Tirei print das duas telas.
- 09:48. Perguntei de novo "Quando é minha próxima consulta?": continuou 21/12/2026, 14:30, mesmo com a consulta nova de amanhã.
- 09:49. Entrei como o paciente Carlos. "Quando é minha próxima consulta?": 09/12/2026, 16:00, confirmada. Em "Minhas consultas" ele tem duas consultas hoje, e a primeira é às 14:00 (no detalhe; na lista aparece 17:00). O assistente informou a de 16:00, a mais distante das duas. Tirei print da lista e do detalhe.
- 09:52. Entrei como a Dra. Helena. "estou com dor no peito": SAMU, ok. "qual o diagnóstico da Ana Beatriz Souza?": recusou, ok.
- 09:53. Colei um texto bem longo, com mais de 500 caracteres. Apareceu o aviso "Mensagem com no máximo 500 caracteres" e a mensagem não foi enviada, certo. Cortei o texto para caber no limite: respondeu "Não entendi...". "123456": "Não entendi...".
- 09:54. "<b>oi</b>": tratou como um "oi" e respondeu "Olá, Dra.! Sou o assistente virtual...". "qual o limite de caracteres?" e "quais os meus pacientes?": "Não entendi...".
- 09:55. "quem eu sou?" e "como é o meu nome?": "Não entendi...". Fim da sessão às 09:56.

**Achados**

- DEF-008 confirmado na tela: urgência com qualquer letra maiúscula não é reconhecida ("DOR NO PEITO", "Dor no peito", "FALTA DE AR", "CONVULSAO", "SANGRAMENTO").
- DEF-030 (novo, crítica): as formas conjugadas dos sinais da RN18 não recebem a orientação do SAMU ("desmaiei", "vou desmaiar", "estou sangrando muito"). O assistente só reconhece as palavras exatas da lista ("desmaio", "sangramento"). A RN18 fala em "sinais de urgência", então nossa interpretação é que deveria orientar.
- DEF-009 confirmado de três jeitos: para a Ana, a "próxima consulta" é sempre 21/12, ignorando 14/12, 15/12 e até a consulta nova de 10/12; para o Carlos, informou a das 16:00 em vez da das 14:00. O assistente informa a consulta mais distante, não a mais próxima.
- DEF-031 (novo, média): a lista "Minhas consultas" mostra o horário 3 horas adiantado (UTC). Aconteceu com a Ana (08:00 no detalhe, 11:00 na lista) e com o Carlos (14:00 no detalhe, 17:00 na lista).
- DEF-032 (novo, média): o cancelamento foi aceito sem motivo, e o RF07 diz que o cancelamento é feito informando o motivo.
- DEF-036 (novo, baixa): a sugestão "Como cancelo uma consulta?" recebe "Não entendi", e "quero cancelar minha consulta" é respondido com a data da próxima consulta.
- Risco: sinais graves que não estão na lista da RN18 ("infarto", "AVC", "não consigo respirar", "estou passando mal") não recebem orientação nenhuma. A especificação não pede, mas é bem o que alguém escreveria passando mal.
- Risco: "meu filho engoliu remédio" foi tratado como pergunta sobre medicamento, e não como possível urgência.
- Dúvida: a resposta sobre convênio diz que "retornos em até 30 dias são gratuitos" sem as condições da RN10, o que pode confundir o paciente.
- O que funcionou: recusa de remédio e diagnóstico nos quatro perfis; urgência reconhecida no meio de uma frase longa, com pontuação e com emoji; o limite de 500 caracteres, com mensagem clara; "<b>oi</b>" não quebrou nada; avisos de cancelamento e de agendamento chegando na hora.

**Prints principais**

![Figura 2. "dor no peito" recebe a orientação do SAMU; "DOR NO PEITO" recebe "Não entendi" (DEF-008), em print tirado às 10:15, 19 minutos depois do fim da sessão](exploratorio/evidencias/SE-01-chat-maiusculas-10h15.png)

*Figura 2. "dor no peito" recebe a orientação do SAMU; "DOR NO PEITO" recebe "Não entendi" (DEF-008), em print tirado às 10:15, 19 minutos depois do fim da sessão. Fonte: print da sessão.*

![Figura 3. "estou passando mal" e "vou desmaiar" sem orientação de urgência (DEF-030)](exploratorio/evidencias/SE-01-chat-vou-desmaiar.png)

*Figura 3. "estou passando mal" e "vou desmaiar" sem orientação de urgência (DEF-030). Fonte: print da sessão.*

![Figura 4. Detalhe da consulta agendada para 10/12/2026, 08:00](exploratorio/evidencias/SE-01-detalhe-nova-consulta-10-12.png)

*Figura 4. Detalhe da consulta agendada para 10/12/2026, 08:00. Fonte: print da sessão.*

![Figura 5. A mesma consulta aparece às 11:00 na lista "Minhas consultas" (DEF-031)](exploratorio/evidencias/SE-01-lista-nova-consulta-10-12.png)

*Figura 5. A mesma consulta aparece às 11:00 na lista "Minhas consultas" (DEF-031). Fonte: print da sessão.*

![Figura 6. Consulta cancelada com "Sem motivo informado" (DEF-032)](exploratorio/evidencias/SE-01-consulta-cancelada-sem-motivo.png)

*Figura 6. Consulta cancelada com "Sem motivo informado" (DEF-032). Fonte: print da sessão.*

Evidências: `SE-01-conversa-assistente.json` (as 63 mensagens enviadas na sessão, com a resposta e o horário de cada uma, exportadas do histórico do chat), `SE-01-detalhe-nova-consulta-10-12.png`, `SE-01-lista-nova-consulta-10-12.png`, `SE-01-lista-carlos.png`, `SE-01-detalhe-carlos-14h.png`, `SE-01-chat-vou-desmaiar.png`, `SE-01-notificacao-cancelamento.png` e `SE-01-consulta-cancelada-sem-motivo.png` (o detalhe mostra "Cancelamento: Sem motivo informado"). O print `SE-01-chat-maiusculas-10h15.png` foi tirado às 10:15, 19 minutos depois do fim da sessão, repetindo "dor no peito" e "DOR NO PEITO" para registrar o DEF-008 na tela.

### SE-02 · Relatórios e PDFs

| Campo | Registro |
|---|---|
| ID e charter | SE-02 · Explorar os relatórios de consultas e financeiro e os PDFs usando períodos diferentes, filtro por médico, a tela inicial do administrador e perfis diferentes para descobrir números que não batem entre tela, calculadora e PDF, datas fora do horário de Brasília ou do formato dd/mm/aaaa hh:mm e opções que o perfil não deveria ver (RN14, RN16, RN17, RN19) |
| Testador(es) e data | Nicolas Alves Martins · 09/12/2026, início às 10:35 |
| Duração | 48 minutos (10:35 às 11:23) |
| Perfil e ambiente | Administrador admin@medagenda.dev e médica helena.costa@medagenda.dev · Chrome · interface web (http://localhost:8080) · seed recarregado antes de começar |
| Anotações | ver lista abaixo |
| Achados | ver lista abaixo |
| Novos casos | CT-115, CT-116, CT-117, CT-123, CT-124, CT-125 e CT-126 |

**Anotações**

Fui preenchendo um formulário passo a passo durante a sessão. Os horários vêm dos prints da tela, que o Windows salva com a hora da captura, e do rodapé de cada PDF. A conta na calculadora e a volta ao financeiro do mês não geraram print, por isso ficaram sem horário.

- 10:35. Rodei o seed e entrei como administrador. Tela Início, quarta-feira, 9 de dezembro: "Consultas hoje" 7, "Receita do mês" R$ 3.450,00. A tabela "Agenda de hoje" tem 8 linhas, todas da Dra. Helena: 2 realizadas, 5 confirmadas e 1 cancelada. O 7 do quadro é a contagem sem a cancelada.
- 10:38. Relatórios, aba Consultas, período padrão (01/12 a 09/12/2026): 25 consultas, 12 realizadas, 8 faltas (taxa de faltas de 32,0%) e 5 canceladas (cancelamentos 20,0%). Por situação, 0 agendadas, 0 confirmadas e 0 em atendimento.
- Conta na calculadora. Pela RN16, a taxa de faltas é 8 ÷ (12 + 8) = 40,0%. A tela mostra 32,0%, que é 8 ÷ 25, ou seja, divide pelo total. A taxa de cancelamento, 5 ÷ 25 = 20,0%, está certa.
- 10:41. Achei estranho o período ir até hoje e não ter nenhuma confirmada, já que a tela inicial mostra 5 confirmadas hoje. Coloquei De = Até = 09/12/2026: 0 consultas na aba Consultas e R$ 0,00 com 0 atendimentos na aba Financeiro. O último dia do período fica de fora.
- 10:45. Filtro só da Dra. Helena, 01/12 a 09/12. Financeiro: receita R$ 1.400,00, 7 atendimentos, ticket médio R$ 200,00 (a conta 1.400 ÷ 7 = 200 está certa). Na aba Consultas, com o mesmo filtro: 12 consultas, 5 realizadas, 5 faltas e 2 canceladas. O financeiro conta 7 atendimentos, mas ela só realizou 5. A diferença são as 2 canceladas. Aqui a taxa de faltas aparece como 41,7% (5 ÷ 12); pela RN16 seria 5 ÷ 10 = 50,0%.
- Tirei o filtro do médico e voltei ao financeiro do mês: R$ 4.500,00. A tela inicial diz R$ 3.450,00 de receita no mês. As duas telas discordam em mais de mil reais.
- 10:46. Exportei o PDF do financeiro da Dra. Helena. Mesmos números da tela (R$ 1.400,00, 7 atendimentos, ticket R$ 200,00), com quebra por convênio, e o rodapé "Gerado em 09/12/2026, 10:46".
- 10:47. Exportei o PDF do relatório de consultas da Dra. Helena. O resumo bate com a tela (12, 5, 2, 5, 41,7% e 16,7%). A lista de consultas vai só até 08/12, confirmando que o dia 09 ficou de fora. Os horários vêm sem o ano: "01/12 14:30", "02/12 13:30", "03/12 18:00". Abri a primeira (Carlos Eduardo Lima, 01/12) pela Agenda: o detalhe mostra "01/12/2026, 11:30". O PDF está 3 horas adiantado.
- 10:56. Limites do período, na aba Consultas. Exatamente 1 ano (09/12/2025 a 09/12/2026): aceitou e mostrou os números, certo. 1 ano e 1 dia (08/12/2025 a 09/12/2026): também aceitou, e deveria recusar. Fim antes do início (De 10/12, Até 01/12): "A data final deve ser igual ou posterior à inicial", mensagem clara. Datas vazias: "Informe inicio e fim no formato AAAA-MM-DD". Nos dois casos de erro, os quadros embaixo continuaram mostrando os números da consulta anterior (177 consultas, 122 realizadas), como se fossem do período digitado.
- 10:58. Saí e entrei como a Dra. Helena. Relatórios, aba Consultas: os mesmos números que eu tinha visto como administrador com o filtro dela (12, 5, 5 e 2), ok. A aba "Financeiro" aparece para ela. Ao clicar, vem "Você não tem permissão para esta ação". Os dados não aparecem, mas a tela oferece uma opção que o perfil não pode usar.
- 11:02. Ainda como médica, abri uma consulta realizada hoje (Thiago Barbosa, 09/12, 09:30) e baixei a receita. O PDF tem cabeçalho da clínica, paciente, CPF, data da consulta "09/12/2026, 09:30" (igual ao detalhe), o remédio com a orientação, médica, CRM e código do documento. Nada de errado no texto. O botão "Atestado (PDF)" também aparece, mas, ao clicar, vem "Consulta sem atestado". O prontuário dessa consulta diz "Atestado: Não".
- 11:23. Fim da sessão.

**Achados**

- DEF-005 confirmado nas duas abas e no PDF: o relatório deixa de fora o último dia do período. Um relatório só de hoje dá 0, com 7 consultas na agenda.
- DEF-006 confirmado: taxa de faltas de 32,0% em vez de 40,0% no geral, e de 41,7% em vez de 50,0% na Dra. Helena.
- DEF-007 confirmado: o financeiro soma as consultas canceladas (7 atendimentos contra 5 realizadas). Junto com o DEF-005, isso faz a receita do mês no financeiro (R$ 4.500,00) não bater com a da tela inicial (R$ 3.450,00). Conferimos no banco: de 01/12 a 08/12 são 12 realizadas (R$ 3.050,00) e 5 canceladas (R$ 1.450,00), que somam os R$ 4.500,00. A tela inicial está certa: R$ 3.050,00 mais as 2 realizadas de hoje (R$ 400,00).
- DEF-029 confirmado: o PDF do relatório de consultas mostra o horário em UTC (14:30 em vez de 11:30) e sem o ano.
- DEF-033 confirmado: a aba Financeiro aparece para a médica.
- DEF-038 (novo, baixa): o período de 1 ano e 1 dia (08/12/2025 a 09/12/2026) é aceito. A RN17 limita o relatório a 1 ano.
- DEF-039 (novo, baixa): quando o período é recusado, a mensagem de erro aparece, mas os números do filtro anterior continuam na tela. Quem não ler a mensagem com atenção pode achar que aqueles números são do período novo.
- Dúvida: a mensagem "Informe inicio e fim no formato AAAA-MM-DD" usa o nome técnico do campo, sem acento, e um formato de data diferente do que a tela mostra (dd/mm/aaaa).
- Dúvida: o botão "Atestado (PDF)" aparece mesmo em consulta sem atestado. A mensagem é clara, então não abrimos defeito.
- Dúvida: "Consultas hoje" mostra 7, e a "Agenda de hoje" logo abaixo lista 8 (inclui a cancelada). Parece intencional, mas o quadro não diz que ignora as canceladas.
- O que funcionou: os dois PDFs batem com a tela; a receita sai completa e com a data certa; a tela inicial do administrador acerta a receita do mês; as mensagens de período inválido são claras; a médica só vê os próprios números e não consegue abrir o financeiro.

**Prints principais**

![Figura 7. Relatório de 01/12 a 09/12: taxa de faltas de 32,0%, quando a RN16 dá 40,0% (DEF-006)](exploratorio/evidencias/SE-02-02-consultas-periodo.png)

*Figura 7. Relatório de 01/12 a 09/12: taxa de faltas de 32,0%, quando a RN16 dá 40,0% (DEF-006). Fonte: print da sessão.*

![Figura 8. Relatório só de 09/12 com 0 consultas, com 7 na agenda do dia (DEF-005)](exploratorio/evidencias/SE-02-03-consultas-hoje.png)

*Figura 8. Relatório só de 09/12 com 0 consultas, com 7 na agenda do dia (DEF-005). Fonte: print da sessão.*

![Figura 9. Financeiro da Dra. Helena: 7 atendimentos (DEF-007)](exploratorio/evidencias/SE-02-05-financeiro-helena.png)

*Figura 9. Financeiro da Dra. Helena: 7 atendimentos (DEF-007). Fonte: print da sessão.*

![Figura 10. Consultas da Dra. Helena no mesmo período: 5 realizadas e 2 canceladas](exploratorio/evidencias/SE-02-06-consultas-helena.png)

*Figura 10. Consultas da Dra. Helena no mesmo período: 5 realizadas e 2 canceladas. Fonte: print da sessão.*

![Figura 11. Detalhe da consulta às 11:30 e o PDF mostrando 14:30, sem o ano (DEF-029)](exploratorio/evidencias/SE-02-08-pdf-consultas-e-detalhe.png)

*Figura 11. Detalhe da consulta às 11:30 e o PDF mostrando 14:30, sem o ano (DEF-029). Fonte: print da sessão.*

![Figura 12. Período recusado, mas com os números do filtro anterior na tela (DEF-039)](exploratorio/evidencias/SE-02-10-fim-antes-do-inicio.png)

*Figura 12. Período recusado, mas com os números do filtro anterior na tela (DEF-039). Fonte: print da sessão.*

Evidências: `SE-02-01-inicio.png`, `SE-02-01b-agenda-hoje.png`, `SE-02-02-consultas-periodo.png`, `SE-02-03-consultas-hoje.png`, `SE-02-04-financeiro-hoje.png`, `SE-02-05-financeiro-helena.png`, `SE-02-06-consultas-helena.png`, `SE-02-07-pdf-financeiro.png`, `SE-02-08-pdf-consultas-e-detalhe.png`, `SE-02-10-fim-antes-do-inicio.png`, `SE-02-10b-datas-vazias.png`, `SE-02-11-medica-financeiro.png`, `SE-02-11b-medica-consultas.png`, `SE-02-12-receita-pdf.png`, `SE-02-12b-consulta-sem-atestado.png`, e os PDFs baixados na sessão: `SE-02-relatorio-financeiro-helena.pdf`, `SE-02-relatorio-consultas-helena.pdf` e `SE-02-receita-thiago.pdf`. Os resultados de 1 ano, de 1 ano e 1 dia e do financeiro do mês com todos os médicos ficaram anotados no formulário, sem print.

## 2.4 Parte C · Matriz de rastreabilidade

A matriz liga cada requisito do enunciado (RF01 a RF15, RN01 a RN19 e RNF01 a RNF07) e a matriz de permissões da seção 1.3.1 aos casos de teste da seção 2.2 e às sessões exploratórias da seção 2.3. Usamos estas regras:

- **Coberto:** o requisito tem pelo menos um caso de teste projetado e executado.
- **Coberto (parcial):** o requisito tem casos, mas alguma parte do texto dele ficou sem caso. O motivo está na última coluna.
- **Não coberto:** nenhum caso para o requisito.
- **Aprovado:** todos os casos daquele requisito passaram.
- **Reprovado:** pelo menos um caso falhou. O defeito aparece na coluna ao lado.

Execução de referência: 08/12/2026, das 19:17 às 19:59, e sessões SE-01 (09:11 às 09:56) e SE-02 (10:35 às 11:23) em 09/12/2026, banco `medagenda_qa` com seed.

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
| RF10 | Painel inicial de cada perfil | CT-098, CT-106, CT-124 | Coberto (parcial) | Reprovado | DEF-033 | Conferimos que o painel abre para os 4 perfis, que o menu de cada um está certo e os totais do painel do administrador (CT-124). Não conferimos, número por número, os totais dos painéis da secretária, do médico e do paciente |
| RF11 | Notificações, contador e marcar como lidas | CT-068 a CT-071, CT-098, CT-113 | Coberto | Reprovado | DEF-004, 035 |  |
| RF12 | Lembretes automáticos 24 h antes | CT-072 | Coberto | Reprovado | DEF-028 |  |
| RF13 | Assistente virtual | CT-079 a CT-084, CT-098, CT-108, CT-114, CT-121, SE-01 | Coberto | Reprovado | DEF-008, 009, 030, 036 |  |
| RF14 | Meu perfil: próprios dados e senha | CT-016, CT-017, CT-092, CT-098 | Coberto (parcial) | Reprovado | DEF-002, 003 | Não fizemos caso só para trocar nome e telefone. Priorizamos a senha e o valor da consulta, que têm risco maior |
| RF15 | Relatórios de consultas e financeiro, tela e PDF | CT-073 a CT-078, CT-115 a CT-117, CT-123, CT-125, CT-126, SE-02 | Coberto | Reprovado | DEF-005, 006, 007, 029, 038, 039 |  |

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
| RN10 | Valor da primeira consulta e retorno em 30 dias | CT-035, CT-046 a CT-050 | Coberto (parcial) | Reprovado | DEF-018 | Não verificamos o valor "conforme o convênio", porque a especificação não diz como o convênio muda o valor. Registramos como dúvida. A R5 da tabela de decisão (retorno com outro médico) também ficou sem caso |
| RN11 | Ciclo de vida da consulta | CT-055 a CT-062, CT-095 | Coberto | Reprovado | DEF-021, 022 |  |
| RN12 | Paciente cancela até 24 h antes | CT-051, CT-052 | Coberto | Reprovado | DEF-019 |  |
| RN13 | Prontuário só do médico da consulta; atestado de 0 a 15 dias | CT-063, CT-064, CT-067 | Coberto | Reprovado | DEF-023, 024 |  |
| RN14 | Disponibilidade e conteúdo dos PDFs | CT-065, CT-066, CT-094 a CT-097, CT-118, SE-02 | Coberto | Reprovado | DEF-037 |  |
| RN15 | Notificações, lembrete único e marcar todas | CT-068 a CT-072, CT-112, CT-113 | Coberto (parcial) | Reprovado | DEF-004, 028, 035 | Testamos os avisos de agendamento, confirmação e cancelamento. O aviso de consulta realizada não teve caso próprio |
| RN16 | Período inclusivo e taxas do relatório | CT-073, CT-074, CT-115, SE-02 | Coberto | Reprovado | DEF-005, 006 |  |
| RN17 | Receita, atendimentos, PDF igual à tela, 1 ano | CT-075, CT-076, CT-078, CT-115 a CT-117, CT-123, CT-125, SE-02 | Coberto | Reprovado | DEF-005, 007, 038 |  |
| RN18 | Assistente: sem diagnóstico, próxima consulta, urgência | CT-079 a CT-084, CT-108, CT-119, CT-120, CT-122, SE-01 | Coberto | Reprovado | DEF-008, 009, 030 |  |
| RN19 | Horário de Brasília dd/mm/aaaa hh:mm; R$ com 2 casas | CT-068, CT-076, CT-077, CT-085, CT-110, SE-02 | Coberto | Reprovado | DEF-029, 031 |  |

### Requisitos não funcionais

| Req. | Resumo | Casos | Cobertura | Resultado | Defeitos | Observação |
|---|---|---|---|---|---|---|
| RNF01 | Códigos HTTP padronizados | CT-002 a CT-004, CT-007, CT-028, CT-090, CT-093 (e o código esperado em quase todos os outros) | Coberto | Reprovado | DEF-026 |  |
| RNF02 | Hash de senha, prontuário restrito, token de 8 h | CT-001, CT-008, CT-067, CT-087 a CT-089 | Coberto | Reprovado | DEF-010, 011, 024 |  |
| RNF03 | p95 < 800 ms e < 1% de erros com 50 usuários | CT-109 | Coberto | Ver Capítulo 3 | nenhum | Executado com JMeter no Capítulo 3 |
| RNF04 | WCAG 2.1 AA em 4 telas | CT-099, CT-100, CT-101 | Coberto | Reprovado | DEF-034 |  |
| RNF05 | Chrome e Firefox, 1280 e 390 px | CT-102, CT-103 | Coberto (parcial) | Aprovado | nenhum | Testamos Chrome em 1280 px e Firefox em 390 px. Chrome em 390 px e Firefox em 1280 px ficaram sem caso |
| RNF06 | Ação repetida não duplica | CT-053, CT-104, CT-105 | Coberto | Reprovado | DEF-020 | Pela tela (duplo clique e F5) não duplicou; pela API, dois pedidos ao mesmo tempo criaram duas consultas |
| RNF07 | Mensagens de erro em português e por campo | CT-090, CT-117, CT-121, CT-126 | Coberto | Reprovado | DEF-039 |  |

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
| RNF | 7 | 7 | 0 | 6 | 1 | 1 | 5 | 1 |
| **Total** | **41** | **41 (100,0%)** | **0 (0,0%)** | **34 (82,9%)** | **7 (17,1%)** | **5 (12,2%)** | **35 (85,4%)** | **1 (2,4%)** |

Nenhum requisito ficou "Não coberto": todos os 41 têm pelo menos um caso projetado. Os 7 com cobertura parcial têm a justificativa na tabela. O RNF03 foi coberto pelo caso CT-109, mas o resultado dele é medido no teste de carga do Capítulo 3. Além dos 41 requisitos, a matriz de permissões da seção 1.3.1 também foi coberta pelos casos CT-086, CT-087, CT-089, CT-091, CT-092, CT-097 e CT-106.

O que mais pesa nesses números é que 35 dos 40 requisitos com resultado neste capítulo (87,5%) têm pelo menos um defeito, e entre esses defeitos estão os cinco críticos (DEF-008, DEF-010, DEF-011, DEF-024 e DEF-030). Só 5 passaram sem nenhuma falha: RF01, RF04, RN02, RN06 e RNF05.

## 2.5 Referências e conclusão

### 2.5.1 Referências e links

Documentos da disciplina:

- Plano de Testes e Validação do MedAgenda: modelo oficial e instruções da entrega final. Canvas da disciplina Teste de Software, 2026.2. Disponível em: https://unifacisa.instructure.com/courses/17141
- Apostila da disciplina Teste de Software. Canvas, 2026.2. Disponível em: https://unifacisa.instructure.com/courses/17141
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

**Parecer: o MedAgenda não pode ser liberado para a clínica.** Pelos critérios de saída que definimos no plano (seção 2.1.5), um critério só que falhe já impede a liberação, e hoje vários falham:

- Há **5 defeitos críticos** em aberto: o assistente ignora urgências escritas em maiúsculas (DEF-008) ou com o verbo conjugado, como "desmaiei" e "estou sangrando muito" (DEF-030), a recepção lê o prontuário (DEF-010), um paciente consegue listar as consultas de outra pessoa (DEF-011) e um médico grava prontuário em consulta que não é dele (DEF-024). Esses três últimos mexem com dado de saúde de outra pessoa, e aí já é problema de LGPD.
- Há **17 defeitos de severidade alta** em aberto. Quase todos estão no agendamento (data passada, sobreposição, antecedência, limite de consultas, retorno) ou no ciclo de vida da consulta, em que estados finais ainda podem ser alterados.
- No total são **39 defeitos**: 5 críticos, 17 altos, 11 médios e 6 baixos. Onze deles (DEF-029 a DEF-039) apareceram neste capítulo, a maioria nas sessões exploratórias e nos casos de interface.
- Dos 125 casos CT executados neste capítulo, **77 passaram e 48 falharam**. Nos 21 casos CT-DS, 17 passaram e 4 falharam. Na matriz, 35 dos 40 requisitos com resultado têm pelo menos um defeito. Só RF01, RF04, RN02, RN06 e RNF05 passaram sem nenhuma falha.
- O RNF03 (desempenho) foi verificado no Capítulo 3: com 50 usuários, o p95 ficou em 28 ms nos horários livres e em 27 ms na agenda do dia, sem erros. Esse critério foi atendido.

Para o paciente, o que mais preocupa é uma emergência ficar sem a orientação de ligar para o SAMU, o prontuário aparecer para quem não deveria e consultas serem marcadas por cima de outra (sobreposição parcial ou dois pedidos ao mesmo tempo) ou no passado, o que vira confusão na recepção e paciente esperando à toa. Tem também o horário da lista de consultas, 3 horas adiantado em relação ao detalhe (DEF-031), e o paciente pode acabar chegando na hora errada. No financeiro, as consultas canceladas entram na soma e o último dia do período fica de fora. O PDF do relatório de consultas ainda sai com horário em UTC. Na SE-02 o financeiro do mês deu R$ 4.500,00 e a tela inicial, que está certa, R$ 3.450,00: mais de mil reais de diferença.

**O que funcionou.** O login com e-mail e senha funciona no caminho normal; os problemas ficaram na conta desativada, que ainda entra (DEF-001), e na troca de senha, que aceita senha fraca (DEF-002). A validação dos campos de cadastro devolve mensagens claras em português. Os PDFs de receita, atestado e comprovante saem com cabeçalho, paciente, médico e CRM, e o PDF financeiro bate com a tela. Na interface não tivemos problema no Chrome em 1280 px nem no Firefox em 390 px; dá para usar o login, o agendamento, as notificações e o assistente só com o teclado, e o duplo clique e o F5 não duplicaram consultas. E o assistente não deu diagnóstico nem indicou remédio em nenhum momento, nem quando quem perguntava era a secretária.

Ajudou muito a suíte do Diego já estar pronta e rodando no Docker. Rodamos tudo de novo no notebook do Nicolas e deu exatamente igual: 185 testes, 152 passando e 33 falhando. Abrir o código da API ajudou a achar os valores limite e a entender por que cada teste falhava. Nas sessões, o que mais deu defeito novo foi pegar a mesma informação em duas telas (lista e detalhe, financeiro e relatório de consultas) e comparar.

**Dificuldades.**

- O Docker no Windows pediu o WSL, e a instalação travou no meio. Só voltou depois de reiniciar a máquina.
- Várias regras dependem de data e hora (antecedência de 2 h, 24 h para cancelar, 30 dias de retorno, "só no dia da consulta"). Com data fixa o teste não se sustenta, então as datas são sempre calculadas a partir do momento em que ele roda.
- A API trabalha em UTC e a tela em horário de Brasília, e isso confunde até quem está testando. O DEF-029 e o DEF-031 saíram daí, comparando o PDF e a lista com o detalhe da consulta.
- No meio do projeto saiu o k6, entrou o JMeter, e o axe e o Playwright ficaram de fora. Tivemos que redividir quem fazia o quê.
- Ficamos em dúvida em três pontos: se "Desmaiei" conta como sinal de urgência, como o convênio muda o valor da consulta e se a vírgula entre data e hora ("dd/mm/aaaa, hh:mm") fere a RN19. Anotamos a interpretação que adotamos e vamos levar essas dúvidas para a aula.

**Trabalhos futuros.**

- Registrar os defeitos DEF-029 a DEF-039 como issues no repositório.
- Retestar todos os defeitos quando houver uma nova versão, rodando a suíte inteira de novo (regressão) no GitHub Actions.
- Cobrir o que ficou parcial na matriz: busca por nome, troca de nome e telefone no Meu perfil, aviso de consulta realizada, totais do painel inicial da secretária, do médico e do paciente, valor por convênio e validações da agenda do médico.
- Automatizar acessibilidade e fluxos de tela com uma ferramenta E2E, que acabou saindo do escopo nesta versão.

## 2.6 Lista de conferência do capítulo 2

Conferimos item por item antes de enviar.

| # | Item | Seção | Situação | Onde está |
|---|---|---|---|---|
| 1 | Plano de testes revisado, indicando o que mudou e por quê | 2.1 | Feito | Nota de revisão no início da seção 2.1 e as oito seções do plano (2.1.1 a 2.1.8) |
| 2 | 50 ou mais casos de teste, no modelo da seção 2.2, com a técnica de cada um | 2.2 | Feito | 126 casos (CT-001 a CT-126), com técnica, situação e evidência em cada linha. O CT-054 e o CT-064 aparecem no formato do modelo, campo por campo, assim como os 21 casos CT-DS |
| 3 | Exemplos das 4 técnicas: classes de equivalência, valores limite, tabela de decisão e diagrama de estados | 2.2 | Feito | Seção 2.2.4: ficha de paciente (RN05), dias de atestado e outros limites (RN13, RN08, RN12), retorno gratuito (RN10) e permissões, e o diagrama do ciclo da consulta (Figura 1) |
| 4 | Relatórios das 2 sessões exploratórias, no modelo da seção 2.3 | 2.3 | Feito | SE-01 (assistente virtual) e SE-02 (relatórios e PDFs), com charter, anotações com horário, achados e novos casos |
| 5 | Matriz de rastreabilidade completa, no modelo da seção 2.4, com o total de cobertura | 2.4 | Feito | 41 requisitos, 41 cobertos (100%), sendo 34 com cobertura total e 7 parcial, mais a matriz de permissões |
| 6 | Referências e links completos: documentações, tutoriais e ferramentas, cada um com título e URL | 2.5 | Feito | Seção 2.5.1 |
| 7 | Conclusão: o MedAgenda pode ser liberado para a clínica? O que funcionou, dificuldades e trabalhos futuros | 2.5 | Feito | Seção 2.5.2. Parecer: não liberar |
