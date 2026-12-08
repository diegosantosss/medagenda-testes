# MedAgenda — plano de testes e validação

Trabalho de Teste de Software da Unifacisa, semestre 2026.2. O grupo valida a aplicação de referência fornecida pelo professor, registra os defeitos observados e fundamenta o parecer final com resultados de execução.

## Escopo

- Autenticação e permissões de administrador, recepção, médico e paciente.
- Cadastro de pacientes, horários disponíveis, agendamento e ciclo da consulta.
- Atendimento, prontuário, notificações, PDFs, relatórios e assistente virtual.
- Segurança, desempenho, acessibilidade, compatibilidade e tratamento de erros.

O código fornecido está em `medagenda/`. Os testes e a configuração do ambiente de QA ficam fora dessa pasta. `npm run verify:source` compara os arquivos originais com o manifesto SHA-256.

## Estrutura e localização dos arquivos

A pasta da aplicação indicada no guia é [medagenda/](medagenda/). Abra essa pasta para encontrar a estrutura original:

| Caminho no repositório | Conteúdo do pacote do professor |
| --- | --- |
| [medagenda/docker-compose.yml](medagenda/docker-compose.yml) | Configuração original para subir o sistema |
| [medagenda/README.md](medagenda/README.md) | README original |
| [medagenda/api/](medagenda/api/) | API Node.js e Express |
| [medagenda/web/](medagenda/web/) | Interface React |

`medagenda-testes` é o nome do repositório da equipe e da pasta criada pelo clone padrão. A pasta `medagenda` está dentro dele. No VS Code, expanda `medagenda` para visualizar os arquivos apresentados no guia.

Na raiz, `docker-compose.test.yml` contém apenas os ajustes do ambiente de testes. Ele é usado junto com `medagenda/docker-compose.yml` pelos comandos abaixo. Para executar somente a aplicação conforme o guia, use o Compose original dentro de `medagenda`.

## Executar a aplicação conforme o guia

A pasta `medagenda/` contém o projeto original, incluindo `docker-compose.yml`, `api/`, `web/` e o README fornecido. Para executar somente a aplicação, a partir da raiz:

```sh
cd medagenda
docker compose up --build
```

Antes de executar os testes abaixo, encerre essa execução com Ctrl+C e `docker compose down`, e retorne à raiz com `cd ..`. Os ambientes usam as mesmas portas.

## Ambiente de teste

Pré-requisitos: Node.js 20 ou superior e Docker com Compose em execução. Execute os comandos na raiz do repositório.

```sh
npm install
docker compose -f medagenda/docker-compose.yml -f docker-compose.test.yml up -d --build
npm run wait:api
docker compose -f medagenda/docker-compose.yml -f docker-compose.test.yml exec -T api npm run seed
```

| Serviço | Endereço |
| --- | --- |
| Interface React | http://localhost:8080 |
| API | http://localhost:3000/api |
| Saúde | http://localhost:3000/api/saude |
| Banco exclusivo de testes | mongodb://localhost:27017/medagenda_qa |

Use as contas fictícias do guia. O arquivo adicional `docker-compose.test.yml` complementa o Compose original, sem substituí-lo. O ambiente de testes usa o banco `medagenda_qa`, o assistente local e a carga de dados explícita. O seed automático fica desativado para que a restauração ocorra uma única vez, pelo comando acima. A aplicação permanece com o comportamento fornecido.

### Executar API e BDD

No PowerShell:

```powershell
$env:API_URL = 'http://localhost:3000'
$env:TEST_MONGO_URL = 'mongodb://localhost:27017/medagenda_qa'
$env:ALLOW_TEST_FIXTURES = 'medagenda_qa'
npm run test:api
npm run test:bdd
```

No Linux ou macOS:

```sh
export API_URL=http://localhost:3000
export TEST_MONGO_URL=mongodb://localhost:27017/medagenda_qa
export ALLOW_TEST_FIXTURES=medagenda_qa
npm run test:api
npm run test:bdd
```

As fixtures recusam qualquer outro nome de banco e conferem se a API enxerga os registros preparados. Cada caso cria seus próprios usuários, pacientes e consultas e remove esses dados ao terminar. Estados como consulta realizada ou prontuário em atendimento são preparados diretamente no banco, conforme as pré-condições do teste. As ações avaliadas são chamadas pela API real com Supertest.

Os horários são calculados a partir do dia da execução no fuso de Brasília. Os testes de antecedência usam margem de um minuto ou uma hora ao redor da fronteira para reduzir instabilidade de rede.

Execute as suítes sequencialmente. Não rode o seed enquanto uma suíte estiver em execução. Para restaurar os dados entre rodadas, use o comando de seed acima. Para encerrar os serviços, preservando os dados:

```sh
docker compose -f medagenda/docker-compose.yml -f docker-compose.test.yml down
```

## Resultados e CI

O workflow **Validação do MedAgenda** sobe os três serviços, restaura o seed, executa API e BDD e publica `reports/` como artefato em cada push e Pull Request.

| Arquivo | Conteúdo |
| --- | --- |
| `reports/api/jest.json` | Resultado e asserções de cada teste de API |
| `reports/bdd/cucumber.html` e `.json` | Cenários, passos e resultados BDD |
| `reports/http/*.json` | Requisições e respostas com data, IDs de preparação e credenciais omitidas |
| `reports/compose.log` | Logs dos serviços |
| `reports/environment.json` e `commit.txt` | Ambiente e versão executada |

Uma falha de conformidade mantém o teste reprovado e faz o workflow terminar com falha. Os relatórios são publicados mesmo quando um teste reprova. Diferencie defeito da aplicação, erro do teste e problema de infraestrutura antes de classificar o resultado. O status do pipeline não substitui o parecer de validação.

Os [resultados conferidos de API e BDD](docs/validacao-api-bdd.md) registram duas execuções, os limites da rodada e as issues dos defeitos confirmados.

## Organização da equipe

A [divisão proposta e o fluxo de integração](docs/equipe.md) descrevem as pastas, os responsáveis e as pendências. E2E, conteúdo de PDFs, desempenho, acessibilidade, compatibilidade e sessões exploratórias precisam de suas respectivas execuções e evidências antes da entrega final.

Cada integrante cria sua branch a partir da `develop` atualizada e abre Pull Request para `develop`. A base compartilhada entra primeiro nessa branch. Depois que as quatro partes estiverem integradas e validadas em conjunto, um Pull Request final leva `develop` para `main`. Use o prefixo `MERGE:` no título dos commits de integração, incluindo a integração final em `main`, com uma descrição concreta do conteúdo. Preserve o histórico e as branches dos integrantes. Resultados só entram no documento final depois de executados e conferidos.

## Registro de defeitos

Use o formulário **Defeito do MedAgenda** nas issues. Informe requisito, caso, ambiente, data, perfil, pré-condições, passos, resultado esperado e obtido, frequência, severidade, prioridade e evidência. Use dados fictícios e remova tokens e credenciais das evidências.

## Referências

- [Modelo oficial do MedAgenda](https://unifacisa.instructure.com/courses/17141/files/4636543?wrap=1)
- [Guia de execução](https://unifacisa.instructure.com/courses/17141/files/4636544?wrap=1)
- [Instruções das duas entregas](https://unifacisa.instructure.com/courses/17141/files/4636674?wrap=1)
