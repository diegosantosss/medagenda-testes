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

![Figura 1. Diagrama de estados da consulta](../figuras/diagrama-estados-consulta.png)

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
