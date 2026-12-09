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
