# language: pt
Funcionalidade: Cancelamento pelo paciente
  Regra RN12

  Cenário: BDD-02 cancelamento dentro das últimas 24 horas
    Dado uma consulta fictícia que começa em 23 horas
    Quando o paciente solicita seu cancelamento
    Então a API responde com o código 422
    E a consulta permanece agendada
