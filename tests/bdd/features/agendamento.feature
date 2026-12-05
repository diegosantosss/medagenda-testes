# language: pt
Funcionalidade: Antecedência no portal do paciente
  Regra RN08

  Esquema do Cenário: BDD-01 antecedência mínima para agendar
    Dado um paciente fictício sem consultas futuras
    Quando ele solicita uma consulta com <minutos> minutos de antecedência
    Então a API responde com o código <codigo>

    Exemplos:
      | minutos | codigo |
      | 119     | 422    |
      | 121     | 201    |
