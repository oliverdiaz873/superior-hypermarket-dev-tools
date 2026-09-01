# superior-hypermarket-dev-tools

Herramient local mínima para levantar y administrar el ecosistema de Superior Hypermarket sin convertir los repositorios en monorepo.

## Qué administra

Esta herramienta levanta y controla estos servicios locales:

- MongoDB en `27017`
- API en `3000`
- Next storefront en `3001`
- Angular storefront en `4200`
- Dashboard en `4201`

## Requisitos

- Node.js >= 22
- MongoDB local disponible en `localhost:27017`
- Repositorios del ecosistema presentes junto a esta carpeta:
  - `superior-hypermarket-api`
  - `superior-hypermarket-storefront-next`
  - `superior-hypermarket-storefront-angular`
  - `superior-hypermarket-dashboard`
  - `superior-hypermarket-e2e`

## Instalación

```bash
cd superior-hypermarket-dev-tools
npm install
```

## Uso

```bash
dev up
dev status
dev down
```

## Qué hace

- valida que los repositorios existan;
- comprueba MongoDB y los puertos esperados;
- inicia solo los servicios faltantes;
- espera health checks reales antes de marcar un servicio como listo;
- mantiene un lifecycle sencillo y controlado para `up`, `down`, `status` y `Ctrl+C`.

## Limitación intencionada

`dev down` gestiona los procesos registrados por la instancia actual de `dev-tools`; el estado no persiste entre ejecuciones independientes del CLI.

Esto es una decisión explícita para mantener la herramienta mínima y evitar introducir:

- persistencia de PIDs;
- daemon;
- PM2;
- Docker;
- base de datos de estado;
- más complejidad de gestión de procesos.

## Importante

Esta herramienta no reemplaza:

- `superior-hypermarket-e2e`
- GitHub Actions
- los scripts individuales de cada repositorio

Su propósito es únicamente facilitar el desarrollo local del ecosistema.
