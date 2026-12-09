# Cenários BDD de RN08, RN12 e RN13

A ampliação adiciona 20 cenários executáveis aos quatro já existentes, preservando a aplicação original.

| Regra | Cenários acrescentados |
| --- | --- |
| RN08 · BDD-04 | Paciente com 119 e 121 minutos de antecedência; recepção com 30 minutos. Confere HTTP e a criação ou ausência de consulta. |
| RN12 · BDD-05 e BDD-06 | Paciente com 1439 e 1441 minutos; recepção com 1439 minutos; tentativa de cancelar a consulta de outro paciente. Confere HTTP, situação e motivo; nas recusas, preservação dos dados. |
| RN13 · BDD-07 | Atestado com -1, 0, 1, 14, 15, 16 e 1,5 dias. Confere validação, persistência e autor. |
| RN13 · BDD-08 | Recusa de prontuário em AGENDADA, CONFIRMADA, REALIZADA, CANCELADA e FALTOU. |
| RN13 · BDD-09 | Médico responsável registra prescrição com posologia durante o atendimento; confere autor e manutenção do estado. |

O cenário anterior BDD-03 já verifica a tentativa de registro por outro médico. As técnicas usadas são valor limite, partição de equivalência, decisão por perfil e transição de estados.

## Execução conferida

- Data: 09/12/2026, 11h49, horário de Brasília.
- Código executado: `4af909b23ff15e1dcc5a32cad12f11f2d2849c70`.
- [Execução no Actions](https://github.com/diegosantosss/medagenda-testes/actions/runs/48328345965).
- [Relatórios Cucumber, Jest e registros HTTP](https://github.com/diegosantosss/medagenda-testes/actions/runs/48328345965/artifacts/16297746849).
- BDD completo: 24 cenários, 18 passaram e 6 falharam.
- Dos 20 cenários acrescentados: 17 passaram e 3 falharam.
- API: 185 testes, 152 passaram e 33 falharam, mesmos totais anteriores.
- Os 55 arquivos originais passaram na comparação SHA-256.

As três falhas novas reproduzem defeitos já registrados: [RN08, antecedência menor que duas horas](https://github.com/diegosantosss/medagenda-testes/issues/17), [RN12, cancelamento a menos de 24 horas](https://github.com/diegosantosss/medagenda-testes/issues/20) e [RN13, atestado negativo](https://github.com/diegosantosss/medagenda-testes/issues/24). Não houve passos indefinidos ou ambíguos. Os dois passos não executados pertencem aos cenários antigos, interrompidos pelas asserções anteriores.

## Ambiente e limites

Os cenários usam o banco exclusivo `medagenda_qa` e as fixtures existentes; cada cenário prepara seus dados fictícios, chama a API real e remove seus registros ao terminar. Estados clínicos são pré-condições inseridas diretamente no banco, e não transições executadas pela interface. Os atendimentos novos usam a data de hoje em Brasília.

Os tempos são relativos ao momento da execução, sem controle do relógio da API. Os pontos exatos de 120 e 1440 minutos não foram validados nesta ampliação; os cenários cobrem valores antes e depois dessas fronteiras. A antecedência usada no cenário antigo de cancelamento continua sendo 23 horas.

Estes arquivos apoiam o trabalho da equipe e não substituem o catálogo de casos no modelo oficial nem as sessões exploratórias reais.
