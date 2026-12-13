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
