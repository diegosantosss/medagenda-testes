# language: pt
Funcionalidade: Proteção do prontuário
  Regra RN13

  Cenário: BDD-03 registro por outro médico
    Dado uma consulta fictícia em atendimento com o primeiro médico
    Quando outro médico tenta registrar seu prontuário
    Então a API responde com o código 403
    E o prontuário permanece sem alteração
