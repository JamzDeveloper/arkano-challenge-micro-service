# Plataforma Bancaria — Microservicios con NestJS

Plataforma bancaria simplificada con 3 microservicios NestJS comunicados vía Apache Kafka.

## Arquitectura General

```
┌─────────────┐     ┌──────────────────┐     ┌─────────────┐
│ MS Clientes │     │ MS Transacciones │     │   MS LLM    │
│   :3001     │     │      :3002       │     │   :3003     │
│             │     │                  │     │             │
│ - Registro  │     │ - Depósitos      │     │ - Explicar  │
│ - Login JWT │     │ - Retiros        │     │   transacc. │
│ - Cuentas   │     │ - Transferencias │     │ - Resúmenes │
│ - Saldos    │     │ - Historial      │     │             │
└──────┬──────┘     └────────┬─────────┘     └──────┬──────┘
       │                     │                      │
       └─────────┬───────────┴──────────────────────┘
                 │
          ┌──────┴──────┐
          │ Apache Kafka│
          │    :9092    │
          └─────────────┘
```

Cada microservicio tiene su propia base de datos PostgreSQL y se comunica con los demás exclusivamente a través de eventos en Kafka.

## Stack Tecnológico

- NestJS 11 + TypeScript 5
- Clean Architecture + DDD + CQRS
- PostgreSQL (TypeORM) — una BD por servicio
- Apache Kafka (kafkajs) — bus de eventos
- JWT para autenticación
- neverthrow para manejo de errores (Result type)
- class-validator + Swagger
- Docker + Docker Compose
- Jest para testing

## Bus de Servicios

Se utiliza Apache Kafka como bus de eventos. Los topics son:

| Topic | Productor | Consumidor(es) |
|-------|-----------|----------------|
| `client-created` | MS Clientes | MS Transacciones |
| `account-created` | MS Clientes | MS Transacciones |
| `transaction-requested` | MS Transacciones | MS Clientes |
| `transaction-result` | MS Clientes | MS Transacciones |
| `balance-updated` | MS Clientes | — |
| `transaction-completed` | MS Transacciones | MS LLM |
| `transaction-rejected` | MS Transacciones | MS LLM |

Cada evento incluye un `eventId` único para garantizar procesamiento idempotente. Los consumidores verifican en la tabla `processed_events` antes de procesar.

## Flujo de una Transferencia

```
1. Cliente HTTP → POST /v1/transactions/transfer (JWT)
   → MS Transacciones crea transacción en estado PENDING
   → Publica evento TransactionRequested en Kafka

2. MS Clientes consume TransactionRequested
   → Valida que las cuentas existan
   → Valida fondos suficientes en cuenta origen
   → Debita cuenta origen, acredita cuenta destino
   → Publica BalanceUpdated + TransactionResult(success: true)

3. MS Transacciones consume TransactionResult
   → Cambia estado de la transacción a COMPLETED
   → Publica TransactionCompleted

4. MS LLM consume TransactionCompleted
   → Genera explicación en lenguaje natural vía LLM (mock)
   → Almacena la explicación en su BD

5. Cliente HTTP → GET /v1/transactions/:id
   → Retorna la transacción con estado COMPLETED

6. Cliente HTTP → GET /v1/explanations/transaction/:id (MS LLM)
   → Retorna la explicación en lenguaje natural
```

Si la transferencia falla (fondos insuficientes, cuenta no existe), el flujo es similar pero MS Clientes publica `TransactionResult(success: false)`, MS Transacciones cambia a REJECTED, y MS LLM genera una explicación del rechazo.

## Rol del Microservicio LLM

MS LLM es un servicio de inteligencia artificial que:

- Consume eventos `TransactionCompleted` y `TransactionRejected` de Kafka
- Genera explicaciones en lenguaje natural de cada transacción
- Genera resúmenes financieros por cuenta
- No ejecuta lógica bancaria, solo analiza información

La integración con el proveedor LLM es intercambiable gracias a la abstracción `LlmProvider`. Actualmente usa `MockLlmProvider` que genera respuestas basadas en templates. Se puede reemplazar por Gemini, OpenAI u otro proveedor cambiando solo el binding en el módulo.

## Instrucciones para Ejecutar

### Prerrequisitos

- Node.js >= 20
- pnpm >= 9
- Docker + Docker Compose

### 1. Clonar e instalar dependencias

```bash
git clone <repo-url>
cd arkano
pnpm install
```

### 2. Levantar infraestructura (Kafka + PgAdmin + Kafka UI)

```bash
docker-compose up -d
```

Esto levanta:
- Kafka en `localhost:9092`
- Kafka UI en `http://localhost:8080`
- PgAdmin en `http://localhost:5050` (admin@arkano.com / admin)

### 3. Levantar las bases de datos

```bash
# En terminales separadas o con -d
docker-compose -f services/ms-clientes/docker-compose.yml up -d
docker-compose -f services/ms-transacciones/docker-compose.yml up -d
docker-compose -f services/ms-llm/docker-compose.yml up -d
```

### 4. Levantar los microservicios

```bash
# Terminal 1
cd services/ms-clientes && pnpm start:dev

# Terminal 2
cd services/ms-transacciones && pnpm start:dev

# Terminal 3
cd services/ms-llm && pnpm start:dev
```

### 5. Acceder a Swagger

- MS Clientes: http://localhost:3001/docs
- MS Transacciones: http://localhost:3002/docs
- MS LLM: http://localhost:3003/docs

### 6. Ejecutar tests

```bash
# Todos los servicios
pnpm -r test

# Un servicio específico
pnpm --filter ms-clientes test
pnpm --filter ms-transacciones test
pnpm --filter ms-llm test
```

## Estructura del Proyecto

```
arkano/
├── services/
│   ├── ms-clientes/          # Puerto 3001 — Clientes y cuentas
│   ├── ms-transacciones/     # Puerto 3002 — Transacciones financieras
│   └── ms-llm/               # Puerto 3003 — Explicaciones con LLM
├── docker-compose.yml        # Kafka + PgAdmin + Kafka UI
├── pnpm-workspace.yaml
├── tsconfig.base.json
└── README.md
```

Cada microservicio sigue Clean Architecture:

```
src/
├── {bounded-context}/
│   ├── domain/           # Entidades, excepciones, repositorios abstractos
│   ├── application/      # Commands, queries, handlers, servicios
│   ├── infrastructure/   # TypeORM, Kafka, JWT, módulo NestJS
│   └── interfaces/       # Controllers HTTP, DTOs
├── shared/               # Código compartido (DB, Kafka)
└── main.ts
```
