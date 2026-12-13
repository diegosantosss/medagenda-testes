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
