# Validação de API e BDD

## Execução conferida

Em 05/12/2026, duas execuções independentes do commit `d159f0e721d10c94303bc560a306dd88c7e5a99e` produziram os mesmos resultados. A rodada anterior tinha 164 testes de API. A extensão acrescentou 21 verificações de leitura, horários e acesso a documentos, todas aprovadas nas duas execuções.

| Suíte | Executados | Aprovados | Reprovados | Pendentes |
| --- | --- | --- | --- | --- |
| API com Jest e Supertest | 185 | 152 | 33 | 0 |
| BDD com Cucumber | 4 | 1 | 3 | 0 cenários pendentes |

No BDD, dois passos de verificação posteriores ficaram sem execução porque a asserção anterior do cenário falhou. Os quatro cenários foram iniciados e classificados. O Esquema do Cenário de RN08 gera duas execuções, além dos cenários RN12 e RN13.

Os 33 casos reprovados foram agrupados em 28 defeitos, unificando variações da mesma falha. A classificação de severidade e prioridade está sujeita à revisão da equipe. O objeto avaliado é a aplicação fornecida. O código dela foi preservado e conferido por SHA-256.

- [Execução por push](https://github.com/diegosantosss/medagenda-testes/actions/runs/47537461360)
- [Execução do Pull Request](https://github.com/diegosantosss/medagenda-testes/actions/runs/47537463908)
- [Evidências da execução por push](https://github.com/diegosantosss/medagenda-testes/actions/runs/47537461360/artifacts/15940191420)

As execuções da cobertura ampliada estão disponíveis abaixo.

- [185 casos — execução por push](https://github.com/diegosantosss/medagenda-testes/actions/runs/47538071200)
- [185 casos — execução do Pull Request](https://github.com/diegosantosss/medagenda-testes/actions/runs/47538075262)
- [Evidências completas da cobertura ampliada](https://github.com/diegosantosss/medagenda-testes/actions/runs/47538071200/artifacts/15940366865)

## Defeitos confirmados

| Defeito | Casos | Requisito | Severidade proposta | Comportamento observado |
| --- | --- | --- | --- | --- |
| [DEF-001](https://github.com/diegosantosss/medagenda-testes/issues/2) | API-A06 | RN04 | Alta | Conta desativada consegue autenticar |
| [DEF-002](https://github.com/diegosantosss/medagenda-testes/issues/3) | API-A20 | RN03 | Alta | Troca de senha aceita senha fraca |
| [DEF-003](https://github.com/diegosantosss/medagenda-testes/issues/4) | API-A26 | Matriz 3.1 e RF14 | Alta | Médico altera o próprio valor de consulta |
| [DEF-004](https://github.com/diegosantosss/medagenda-testes/issues/5) | API-N02 | RN15 e RF11 | Média | Marcar todas deixa notificações não lidas |
| [DEF-005](https://github.com/diegosantosss/medagenda-testes/issues/6) | API-R01 | RN16 e RF15 | Alta | Relatório exclui consultas do dia final |
| [DEF-006](https://github.com/diegosantosss/medagenda-testes/issues/7) | API-R02 | RN16 | Média | Taxa de faltas utiliza denominador incorreto |
| [DEF-007](https://github.com/diegosantosss/medagenda-testes/issues/8) | API-R03 | RN17 | Alta | Financeiro soma consultas que não foram realizadas |
| [DEF-008](https://github.com/diegosantosss/medagenda-testes/issues/9) | API-H02, API-H04, API-H05 | RN18 | Crítica | Assistente ignora urgências escritas em maiúsculas |
| [DEF-009](https://github.com/diegosantosss/medagenda-testes/issues/10) | API-H06 | RN18 | Média | Assistente informa a consulta mais distante como próxima |
| [DEF-010](https://github.com/diegosantosss/medagenda-testes/issues/11) | API-M19 | RNF02 e matriz 3.1 | Crítica | Recepção lê prontuário no detalhe da consulta |
| [DEF-011](https://github.com/diegosantosss/medagenda-testes/issues/12) | API-M20 | RNF02 e matriz 3.1 | Crítica | Paciente lista consultas de outra pessoa por filtro |
| [DEF-012](https://github.com/diegosantosss/medagenda-testes/issues/13) | API-M02 | RN01 e matriz 3.1 | Alta | Recepção cria conta de acesso de paciente |
| [DEF-013](https://github.com/diegosantosss/medagenda-testes/issues/14) | API-C02 | RN07 | Alta | Recepção agenda consulta em data passada |
| [DEF-014](https://github.com/diegosantosss/medagenda-testes/issues/15) | API-C03 | RN07 | Alta | Consulta pode terminar depois do bloco da agenda |
| [DEF-015](https://github.com/diegosantosss/medagenda-testes/issues/16) | API-C04 | RN07 | Alta | Agendamento aceita sobreposição parcial |
| [DEF-016](https://github.com/diegosantosss/medagenda-testes/issues/17) | API-C07 | RN08 | Alta | Portal aceita agendamento com menos de duas horas |
| [DEF-017](https://github.com/diegosantosss/medagenda-testes/issues/18) | API-C11 | RN09 | Alta | Limite de consultas futuras ignora confirmadas |
| [DEF-018](https://github.com/diegosantosss/medagenda-testes/issues/19) | API-C15, API-C16 | RN10 | Alta | Retorno gratuito aceita consulta anterior não realizada |
| [DEF-019](https://github.com/diegosantosss/medagenda-testes/issues/20) | API-C17 | RN12 | Alta | Paciente cancela com menos de 24 horas |
| [DEF-020](https://github.com/diegosantosss/medagenda-testes/issues/21) | API-C19 | RNF06 e RN07 | Alta | Requisições simultâneas criam agendamento duplicado |
| [DEF-021](https://github.com/diegosantosss/medagenda-testes/issues/22) | API-L02 | RN11 | Alta | Médico inicia atendimento fora do dia da consulta |
| [DEF-022](https://github.com/diegosantosss/medagenda-testes/issues/23) | API-L05 | RN11 | Alta | Cancelamento altera estados finais da consulta |
| [DEF-023](https://github.com/diegosantosss/medagenda-testes/issues/24) | API-L07 | RN13 | Média | Prontuário aceita atestado com dias negativos |
| [DEF-024](https://github.com/diegosantosss/medagenda-testes/issues/25) | API-L12 | RN13 e RNF02 | Crítica | Outro médico consegue registrar prontuário |
| [DEF-025](https://github.com/diegosantosss/medagenda-testes/issues/26) | API-P05 | RN05 | Média | Cadastro aceita CPF com dígitos inválidos |
| [DEF-026](https://github.com/diegosantosss/medagenda-testes/issues/27) | API-P06 | RN05 e RNF01 | Alta | Cadastro permite duplicação de CPF |
| [DEF-027](https://github.com/diegosantosss/medagenda-testes/issues/28) | API-P07 | RN05 | Média | Cadastro aceita nascimento futuro |
| [DEF-028](https://github.com/diegosantosss/medagenda-testes/issues/29) | API-N04 | RF12 e RN15 | Média | Lembretes são enviados para consulta cancelada |

## Interpretação do resultado

O workflow concluiu a construção do ambiente, a execução das duas suítes e a publicação das evidências. O estado final ficou reprovado porque as asserções identificaram descumprimentos da especificação. Os testes não foram alterados para aceitar esses descumprimentos.

Há quatro defeitos classificados como críticos nesta rodada, relacionados à exposição ou alteração de prontuário, isolamento entre pacientes e orientação de urgência no assistente. O parecer final precisa considerar esses riscos e os critérios de saída aprovados no plano.

## Limites da rodada

Esta validação cobre a automação de API e BDD. As verificações de interface em todos os perfis, os cinco E2E, o conteúdo dos PDFs, o desempenho, a acessibilidade, a compatibilidade e as duas sessões exploratórias dependem das demais partes do grupo.

Os registros abaixo são artefatos de execução, não substituem o preenchimento do catálogo de casos no modelo oficial 7.1. Juan deve relacionar cada caso aos passos, técnica, pré-condições, resultado esperado, resultado obtido e evidência. Os IDs de automação podem ser mantidos como vínculo adicional aos CTs do catálogo.

A execução local ficou bloqueada pela rede do ambiente de automação e pelo serviço Docker indisponível. As evidências reportadas vieram das execuções reais no GitHub Actions. As fixtures utilizam dados fictícios e banco exclusivo `medagenda_qa`.

