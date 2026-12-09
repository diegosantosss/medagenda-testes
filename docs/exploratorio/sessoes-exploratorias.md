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
