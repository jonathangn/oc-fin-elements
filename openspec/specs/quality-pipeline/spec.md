# quality-pipeline Specification

## Purpose
Garantizar calidad reproducible mediante lint, formato, pruebas unitarias, convención de commits y CI/CD en GitHub Actions, incluyendo el deploy del Storybook.

## Requirements

### Requirement: Lint y formato
El proyecto SHALL exponer `pnpm run lint` y `pnpm run format:check`, y ambos MUST fallar con código distinto de 0 ante infracciones.

#### Scenario: Código con infracción
- **WHEN** un archivo de `src/` incumple una regla de lint o de formato
- **THEN** el comando correspondiente termina con código distinto de 0 e indica archivo y regla

#### Scenario: Código conforme
- **WHEN** todo el código cumple las reglas
- **THEN** ambos comandos terminan con código 0

### Requirement: Pruebas unitarias de componentes
El proyecto SHALL ejecutar con `pnpm test` pruebas `*.test.js` que monten custom elements en un entorno de DOM y MUST reportar cobertura con `pnpm run test:coverage`.

#### Scenario: Prueba de humo del andamiaje
- **WHEN** se ejecuta `pnpm test`
- **THEN** una prueba monta un elemento de ejemplo, verifica que su Shadow DOM se renderiza y pasa

#### Scenario: Reporte de cobertura
- **WHEN** se ejecuta `pnpm run test:coverage`
- **THEN** se genera un reporte en `coverage/`

### Requirement: Conventional Commits
El repositorio SHALL rechazar mensajes de commit que no sigan Conventional Commits (`feat`, `fix`, `test`, `docs`, `chore`, `ci`).

#### Scenario: Mensaje inválido
- **WHEN** se intenta hacer commit con el mensaje "cambios varios"
- **THEN** el hook de commit lo rechaza e indica el formato esperado

#### Scenario: Mensaje válido
- **WHEN** se hace commit con "chore: add eslint config"
- **THEN** el commit se acepta

### Requirement: CI en cada pull request
GitHub Actions SHALL ejecutar lint, formato, pruebas y build en cada pull request hacia `develop` y `main`, y un fallo en cualquiera MUST marcar el check como fallido.

#### Scenario: PR con pruebas rotas
- **WHEN** se abre un pull request con una prueba unitaria fallida
- **THEN** el workflow de CI falla en el paso de pruebas

#### Scenario: PR conforme
- **WHEN** se abre un pull request que pasa lint, pruebas y build
- **THEN** el workflow de CI termina en verde

### Requirement: Deploy de Storybook a GitHub Pages
GitHub Actions SHALL publicar el Storybook estático en GitHub Pages en cada push a `main`, y MUST NOT publicar desde ramas distintas.

#### Scenario: Merge a main
- **WHEN** se hace push a `main`
- **THEN** el workflow construye Storybook y lo despliega a GitHub Pages

#### Scenario: Push a una rama feature
- **WHEN** se hace push a `feature/*`
- **THEN** no se ejecuta ningún deploy

### Requirement: Documentación de contribución
El README SHALL describir en inglés los comandos de desarrollo, el flujo Gitflow y la convención de commits.

#### Scenario: Onboarding
- **WHEN** una persona nueva sigue el README en un checkout limpio
- **THEN** puede instalar, ejecutar pruebas, levantar Storybook y construir sin pasos no documentados
