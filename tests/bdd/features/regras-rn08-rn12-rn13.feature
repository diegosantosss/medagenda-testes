# language: pt
@complementares
Funcionalidade: Cenários complementares das regras clínicas

  @RN08
  Esquema do Cenário: BDD-04 antecedência por perfil e efeito no banco
    Dado um agendamento novo solicitado pelo perfil "<perfil>"
    Quando esse perfil agenda com <minutos> minutos de antecedência
    Então o agendamento retorna <codigo> e existem <quantidade> consultas do cenário

    Exemplos:
      | perfil     | minutos | codigo | quantidade |
      | PACIENTE   | 119     | 422    | 0          |
      | PACIENTE   | 121     | 201    | 1          |
      | SECRETARIA | 30      | 201    | 1          |

  @RN12
  Esquema do Cenário: BDD-05 cancelamento próximo do limite por perfil
    Dado uma consulta própria para daqui a <minutos> minutos e o perfil "<perfil>"
    Quando esse perfil solicita cancelar com motivo
    Então o cancelamento retorna <codigo> e a situação fica "<situacao>"

    Exemplos:
      | perfil     | minutos | codigo | situacao  |
      | PACIENTE   | 1439    | 422    | AGENDADA  |
      | PACIENTE   | 1441    | 200    | CANCELADA |
      | SECRETARIA | 1439    | 200    | CANCELADA |

  @RN12
  Cenário: BDD-06 paciente não cancela consulta de outra pessoa
    Dado uma consulta de outro paciente para daqui a 1441 minutos
    Quando esse perfil solicita cancelar com motivo
    Então o cancelamento retorna 403 e a situação fica "AGENDADA"

  @RN13
  Esquema do Cenário: BDD-07 limites dos dias de atestado durante o atendimento
    Dado um atendimento de hoje do médico responsável
    Quando ele registra prontuário com <dias> dias de atestado
    Então a gravação responde <codigo> e o prontuário fica "<efeito>"

    Exemplos:
      | dias | codigo | efeito     |
      | -1   | 400    | preservado |
      | 0    | 200    | salvo      |
      | 1    | 200    | salvo      |
      | 14   | 200    | salvo      |
      | 15   | 200    | salvo      |
      | 16   | 400    | preservado |
      | 1.5  | 400    | preservado |

  @RN13
  Esquema do Cenário: BDD-08 prontuário não pode ser alterado fora do atendimento
    Dado uma consulta de hoje do médico responsável na situação "<situacao>"
    Quando ele registra prontuário com 1 dias de atestado
    Então a gravação responde 422 e o prontuário fica "preservado"

    Exemplos:
      | situacao   |
      | AGENDADA   |
      | CONFIRMADA |
      | REALIZADA  |
      | CANCELADA  |
      | FALTOU     |

  @RN13
  Cenário: BDD-09 médico responsável registra lista de prescrições com posologia
    Dado um atendimento de hoje do médico responsável
    Quando ele registra uma prescrição fictícia com posologia
    Então a prescrição e o autor são persistidos sem finalizar a consulta
