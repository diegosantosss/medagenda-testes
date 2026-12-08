# Organização da Fase 2

A aplicação do professor está em `medagenda/`. O manifesto `source-sha256.json` permite verificar que os arquivos foram preservados. Os testes ficam fora da aplicação.

## Divisão proposta

| Responsável | Parte | Pastas | Evidência para concluir |
| --- | --- | --- | --- |
| Diego | Base, API, BDD e CI | `tests/api/`, `tests/bdd/`, `tests/support/`, `.github/workflows/` | Execução no Actions com relatórios e falhas classificadas |
| Roberto | Cinco fluxos E2E com Page Objects e conteúdo de PDFs | `tests/e2e/`, `tests/pages/`, `tests/pdf/` | Relatórios, capturas e PDF validado |
| Juan | Plano atualizado, riscos, casos manuais e duas sessões exploratórias | `docs/plano/`, `docs/casos/`, `docs/exploratorio/` | Casos completos, anotações reais e resultados com evidência |
| Nicolas | Desempenho, acessibilidade e compatibilidade | `tests/performance/`, `tests/accessibility/`, `docs/nao-funcionais/` | k6 com 50 usuários e thresholds, axe e teclado, Chrome/Firefox em 1280/390 px |

Cada pessoa confirma seu escopo antes de iniciar. Esta tabela organiza responsabilidades futuras e não declara contribuições já realizadas.

As tarefas estão registradas para acompanhamento.

- [Diego — base, API, BDD e CI](https://github.com/diegosantosss/medagenda-testes/issues/33)
- [Roberto — E2E e PDFs](https://github.com/diegosantosss/medagenda-testes/issues/30)
- [Juan — plano, casos e exploração](https://github.com/diegosantosss/medagenda-testes/issues/31)
- [Nicolas — testes não funcionais](https://github.com/diegosantosss/medagenda-testes/issues/32)

## Fluxo de trabalho

1. Integrar primeiro a base compartilhada na `develop`, pelo Pull Request da implementação inicial.
2. Cada integrante cria sua branch a partir da `develop` atualizada, como `feature/roberto-e2e`, `feature/juan-plano` e `feature/nicolas-nao-funcionais`.
3. Trabalhar nas pastas combinadas, preservando a aplicação original e as alterações dos colegas.
4. Abrir Pull Request da branch individual para `develop`, com descrição da alteração, comando executado e link de evidência. Revisar os requisitos e a execução antes de integrar. Preservar a branch após a integração.
5. Atualizar as branches individuais a partir da `develop` quando houver alterações compartilhadas necessárias.
6. Depois das quatro partes integradas, executar a validação conjunta na `develop` e conferir relatórios, rastreabilidade, evidências e defeitos conhecidos.
7. Abrir um Pull Request final de `develop` para `main`, com os resultados consolidados. A equipe revisa essa versão antes da integração final.

Use o prefixo `MERGE:` no título dos commits de integração. Exemplo: `MERGE: integra os testes E2E e a validação de PDFs na develop`. Na integração final, descreva o conjunto entregue na `main`. Preserve os commits individuais e as branches.

`develop` reúne as entregas durante o trabalho. `main` recebe a versão consolidada para a entrega. Cada Pull Request registra a contribuição e sua revisão. Falhas da aplicação fornecida precisam estar reproduzidas e documentadas; falhas na infraestrutura ou nos próprios testes precisam ser resolvidas antes da integração.

As suítes usam um ambiente local por pessoa. Executar o seed apenas entre rodadas, com todas as suítes paradas. Os testes de API e BDD devem rodar em sequência porque usam dados no mesmo banco e os relatórios podem abranger consultas de outros cenários.

## Contrato para integrar novas suítes

- API em `API_URL`, por padrão `http://localhost:3000`; a interface fica em `http://localhost:8080`.
- Banco exclusivo de teste `medagenda_qa`, acessível por `TEST_MONGO_URL`.
- Evidências locais em `reports/`; o pipeline publica essa pasta como artefato.
- Cada nova suíte expõe um comando npm, registra resultado real e devolve código diferente de zero ao encontrar falhas.
- Antes da execução de cada suíte, restaurar o seed quando necessário. Nunca restaurar enquanto outra suíte estiver rodando.
- Fixtures diretas no banco preparam estados difíceis de obter pela interface. A ação avaliada deve passar pelo endpoint ou interface real. Esse preparo precisa aparecer nas pré-condições.

## Pendências do grupo

- Confirmar a divisão com os quatro integrantes.
- Completar o catálogo oficial com pelo menos 50 casos no modelo 7.1 e mapear RF01–RF15, RN01–RN19, RNF01–RNF07 e matriz 3.1.
- Conferir fronteiras exatas de duas e 24 horas com controle de relógio documentado. Os testes iniciais usam 119/121 minutos e 23/25 horas para evitar instabilidade de rede.
- Executar as duas sessões exploratórias e os testes manuais, incluindo navegação por teclado.
- Integrar E2E, PDFs, desempenho e acessibilidade ao CI quando as suítes estiverem disponíveis.
- Registrar uma issue por defeito confirmado, vinculando todos os casos afetados.
- Consolidar os resultados no documento final, gravar vídeo e preparar apresentação com participação dos quatro.
- Fazer cópia do documento da Fase 1, liberar acesso ao professor e enviar somente o novo link no Canvas até 11/12 às 23h59, conforme a atividade apresentada.
