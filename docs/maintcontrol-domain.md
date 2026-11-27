# MaintControl — domínio e arquitetura

## Problema e público-alvo

O MaintControl organiza a manutenção preventiva e corretiva de equipamentos
industriais e de informática. O público-alvo são equipes pequenas de operação,
suporte e manutenção que precisam saber quais equipamentos existem, quais
intervenções estão abertas e qual solução foi aplicada em cada ocorrência.

O sistema prioriza rastreabilidade simples: cada equipamento possui um código
único e cada ordem de manutenção permanece vinculada a ele.

## Objetivos do sistema

- Cadastrar e consultar equipamentos.
- Atualizar as informações operacionais de um equipamento.
- Abrir ordens preventivas ou corretivas.
- Acompanhar o atendimento por status e prioridade.
- Registrar responsável, problema e solução aplicada.
- Concluir intervenções com data de conclusão automática.
- Consultar o histórico de manutenção por equipamento.
- Exibir indicadores operacionais no dashboard.

## Entidades e relacionamento

### Equipment

Representa um ativo mantido pela organização. Seus dados planejados são `code`,
`name`, `category`, `manufacturer`, `model`, `sector`,
`operational_status` e `created_at`. `code` será obrigatório, normalizado e
único.

### MaintenanceOrder

Representa uma intervenção preventiva ou corretiva. A ordem terá
`equipment_id`, `maintenance_type`, `priority`, `status`,
`problem_description`, `assigned_to`, `resolution_description`, `opened_at` e
`completed_at`.

Um equipamento pode possuir várias ordens; uma ordem pertence a exatamente um
equipamento. A integridade será garantida por uma chave estrangeira no banco.

## Regras de negócio planejadas

1. Códigos de equipamento não podem se repetir.
2. Código e nome do equipamento devem ser válidos após normalização.
3. Uma ordem só pode ser aberta para um equipamento existente.
4. Toda ordem recebe a data de abertura no servidor e começa como `open`.
5. As transições permitidas são `open` → `in_progress` ou `cancelled`, e
   `in_progress` → `completed` ou `cancelled`.
6. `completed` e `cancelled` são estados terminais.
7. Uma ordem só pode ser concluída com uma solução informada.
8. A data de conclusão é definida pelo servidor ao concluir a ordem.
9. Equipamentos com histórico de manutenção não podem ser excluídos.
10. Falhas de persistência devem realizar rollback da transação.

## Fluxo principal

1. O operador cadastra o equipamento e seu código.
2. A equipe consulta o equipamento na listagem.
3. Um problema gera uma ordem preventiva ou corretiva.
4. A ordem é atribuída a um responsável e passa para atendimento.
5. O responsável registra a solução e conclui a ordem.
6. O histórico do equipamento passa a exibir a intervenção concluída.
7. O dashboard consolida os totais reais da API.

## Organização técnica

O backend manterá a arquitetura em camadas existente:

```text
Routes → Schemas → Services → Repositories → Models → PostgreSQL
```

- **Routes** recebem requisições HTTP e definem os contratos REST.
- **Schemas** validam entradas e serializam respostas.
- **Services** concentram regras de negócio e transações.
- **Repositories** encapsulam consultas e persistência SQLAlchemy.
- **Models** representam tabelas e constraints.
- **Migrations** evoluem o banco sem reescrever o histórico.

O frontend continuará em React com JavaScript, Vite e Tailwind, usando clientes
HTTP para consumir somente dados reais da API.

## Endpoints planejados

```text
GET    /equipments/
GET    /equipments/{id}
POST   /equipments/
PUT    /equipments/{id}
DELETE /equipments/{id}

GET    /maintenance-orders/
GET    /maintenance-orders/{id}
POST   /maintenance-orders/
PUT    /maintenance-orders/{id}
PATCH  /maintenance-orders/{id}
GET    /equipments/{id}/maintenance-orders/

GET    /dashboard/summary
```

Os recursos anteriores de tasks e items serão preservados para compatibilidade
com as práticas do semestre.

## Decisões de implementação

- Novas tabelas serão criadas por migrations Alembic incrementais.
- As migrations `0001_create_tasks` e `0002_create_items` não serão alteradas.
- O código de equipamento será normalizado com `strip` e letras maiúsculas.
- CORS permanecerá configurável e restrito às origens do frontend.
- O Compose de desenvolvimento conservará o volume PostgreSQL existente.
- O ambiente E2E continuará usando banco isolado e sem volumes persistentes.
- Não serão adicionados autenticação, filas ou microsserviços nesta entrega.

Este documento descreve decisões e comportamento planejados. Uma funcionalidade
só será considerada implementada depois de existir no código e possuir testes
correspondentes.
