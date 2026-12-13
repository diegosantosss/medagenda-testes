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

![Figura 2. "dor no peito" recebe a orientação do SAMU; "DOR NO PEITO" recebe "Não entendi" (DEF-008), em print tirado às 10:15, 19 minutos depois do fim da sessão](evidencias/SE-01-chat-maiusculas-10h15.png)

*Figura 2. "dor no peito" recebe a orientação do SAMU; "DOR NO PEITO" recebe "Não entendi" (DEF-008), em print tirado às 10:15, 19 minutos depois do fim da sessão. Fonte: print da sessão.*

![Figura 3. "estou passando mal" e "vou desmaiar" sem orientação de urgência (DEF-030)](evidencias/SE-01-chat-vou-desmaiar.png)

*Figura 3. "estou passando mal" e "vou desmaiar" sem orientação de urgência (DEF-030). Fonte: print da sessão.*

![Figura 4. Detalhe da consulta agendada para 10/12/2026, 08:00](evidencias/SE-01-detalhe-nova-consulta-10-12.png)

*Figura 4. Detalhe da consulta agendada para 10/12/2026, 08:00. Fonte: print da sessão.*

![Figura 5. A mesma consulta aparece às 11:00 na lista "Minhas consultas" (DEF-031)](evidencias/SE-01-lista-nova-consulta-10-12.png)

*Figura 5. A mesma consulta aparece às 11:00 na lista "Minhas consultas" (DEF-031). Fonte: print da sessão.*

![Figura 6. Consulta cancelada com "Sem motivo informado" (DEF-032)](evidencias/SE-01-consulta-cancelada-sem-motivo.png)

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

![Figura 7. Relatório de 01/12 a 09/12: taxa de faltas de 32,0%, quando a RN16 dá 40,0% (DEF-006)](evidencias/SE-02-02-consultas-periodo.png)

*Figura 7. Relatório de 01/12 a 09/12: taxa de faltas de 32,0%, quando a RN16 dá 40,0% (DEF-006). Fonte: print da sessão.*

![Figura 8. Relatório só de 09/12 com 0 consultas, com 7 na agenda do dia (DEF-005)](evidencias/SE-02-03-consultas-hoje.png)

*Figura 8. Relatório só de 09/12 com 0 consultas, com 7 na agenda do dia (DEF-005). Fonte: print da sessão.*

![Figura 9. Financeiro da Dra. Helena: 7 atendimentos (DEF-007)](evidencias/SE-02-05-financeiro-helena.png)

*Figura 9. Financeiro da Dra. Helena: 7 atendimentos (DEF-007). Fonte: print da sessão.*

![Figura 10. Consultas da Dra. Helena no mesmo período: 5 realizadas e 2 canceladas](evidencias/SE-02-06-consultas-helena.png)

*Figura 10. Consultas da Dra. Helena no mesmo período: 5 realizadas e 2 canceladas. Fonte: print da sessão.*

![Figura 11. Detalhe da consulta às 11:30 e o PDF mostrando 14:30, sem o ano (DEF-029)](evidencias/SE-02-08-pdf-consultas-e-detalhe.png)

*Figura 11. Detalhe da consulta às 11:30 e o PDF mostrando 14:30, sem o ano (DEF-029). Fonte: print da sessão.*

![Figura 12. Período recusado, mas com os números do filtro anterior na tela (DEF-039)](evidencias/SE-02-10-fim-antes-do-inicio.png)

*Figura 12. Período recusado, mas com os números do filtro anterior na tela (DEF-039). Fonte: print da sessão.*

Evidências: `SE-02-01-inicio.png`, `SE-02-01b-agenda-hoje.png`, `SE-02-02-consultas-periodo.png`, `SE-02-03-consultas-hoje.png`, `SE-02-04-financeiro-hoje.png`, `SE-02-05-financeiro-helena.png`, `SE-02-06-consultas-helena.png`, `SE-02-07-pdf-financeiro.png`, `SE-02-08-pdf-consultas-e-detalhe.png`, `SE-02-10-fim-antes-do-inicio.png`, `SE-02-10b-datas-vazias.png`, `SE-02-11-medica-financeiro.png`, `SE-02-11b-medica-consultas.png`, `SE-02-12-receita-pdf.png`, `SE-02-12b-consulta-sem-atestado.png`, e os PDFs baixados na sessão: `SE-02-relatorio-financeiro-helena.pdf`, `SE-02-relatorio-consultas-helena.pdf` e `SE-02-receita-thiago.pdf`. Os resultados de 1 ano, de 1 ano e 1 dia e do financeiro do mês com todos os médicos ficaram anotados no formulário, sem print.
