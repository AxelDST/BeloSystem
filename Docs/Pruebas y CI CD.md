  
**PLAN DE PRUEBAS**

**Y ESTRATEGIA DE CI/CD**



# Tipos de prueba y herramientas

Se adopta el modelo de pirámide de testing (Cohn, 2009): base amplia de pruebas unitarias rápidas y económicas, una capa intermedia de integración, y un vértice reducido de pruebas E2E/aceptación, más lentas y costosas.

## Backend — NestJS

| Nivel | Herramienta | Objetivo |
| :---- | :---- | :---- |
| Unitarias | Jest | Probar servicios, pipes y guards de forma aislada (patrón Arrange-Act-Assert) |
| Integración | Jest \+ Supertest | Probar endpoints REST reales contra una base de datos de test |
| Cobertura | Istanbul (jest \--coverage) | Medir % de líneas, ramas y funciones cubiertas; meta 70-80% |

## Frontend — React / Vite

| Nivel | Herramienta | Objetivo |
| :---- | :---- | :---- |
| Unitarias | Vitest | Probar hooks, utilidades y lógica de componentes, integrado nativamente con Vite |
| Componentes | React Testing Library | Probar componentes por comportamiento visible al usuario, no por implementación |
| E2E / Aceptación | Playwright | Simular flujos completos de usuario (login, venta, cierre de caja) multi-navegador |

## Calidad estática

* **ESLint:** reglas de codificación y detección de errores potenciales antes de ejecutar, integrado al editor y al pipeline de CI.

* **SonarCloud (opcional, gratuito para repos públicos):** dashboard de bugs, code smells, vulnerabilidades y cobertura consolidada de backend y frontend.

