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
