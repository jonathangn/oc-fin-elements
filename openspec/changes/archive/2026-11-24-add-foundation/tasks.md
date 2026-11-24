# Tasks

## 1. i18n núcleo

- [x] 1.1 Crear rama `feature/add-foundation` desde `develop` e instalar `axe-core` como dependencia de desarrollo; verificar que `pnpm install --frozen-lockfile` y `pnpm test` siguen en verde
- [x] 1.2 Implementar `src/core/i18n/lang.js` (resolución de `lang` por árbol compuesto, `<html lang>`, regional → base, fallback `es`) con un observador global; verificar con pruebas de ancestro con `lang`, variante `es-CO` e idioma `fr`
- [x] 1.3 Implementar `FinMessages` (ReactiveController) con prioridad `messages` → resolver externo → idioma → `es` → clave y advertencia en desarrollo; con parámetros `{nombre}` y plurales por sufijo `-one`/`-other` (`Intl.PluralRules`); verificar con pruebas de sobrescritura parcial, texto del consumidor sin traducir, clave inexistente, parámetros y plurales en `es` y `en`
- [x] 1.4 Verificar reactividad: prueba que cambia `document.documentElement.lang` y `lang` de un ancestro y comprueba el nuevo render; documentar el uso en `docs/i18n.md` y verificar que el ejemplo corre como está escrito
- [x] 1.5 Script `scripts/build-locales.js` que genera `dist/locales/locales.json` desde los catálogos, integrado al build, más prueba de paridad `es`/`en`; verificar que el build lo genera y que la prueba falla al quitar una clave

## 2. Base de campos (form-field)

- [x] 2.1 Implementar `FinFieldMixin` con propiedades de campo, ids únicos y `renderField(control)` (label, indicador de obligatorio, hint, error con región `aria-live` persistente); verificar con pruebas de nombre accesible, `aria-describedby`, `aria-invalid` y ids únicos con dos instancias
- [x] 2.2 Añadir estilos del campo con tokens semánticos (estados error, deshabilitado, foco, icono de error); verificar con prueba de que el error no depende solo del color y axe sin violaciones en tema claro y oscuro
- [x] 2.3 Añadir participación en formularios con `ElementInternals` (`FormData`, `reset`, `checkValidity`, `disabled`, `readonly`) y eventos `fin-input`/`fin-change`; verificar con pruebas de `FormData`, `form.reset()` y campo requerido vacío
- [x] 2.4 Documentar la API de la base en JSDoc y en `docs/component-template.md` (cómo crear un campo nuevo); verificar que el ejemplo de la guía compila con `pnpm run build`

## 3. fin-button

- [x] 3.1 Implementar `fin-button` (variantes, `type`, `disabled`, slots, CSS part `button`, estilos con tokens); verificar con pruebas de render por defecto, clic, Enter y Espacio
- [x] 3.2 Implementar `submit`/`reset` vía `ElementInternals` y estado `loading` con `aria-busy` y ancho estable, con mensaje `fin-button.loading` en `es` y `en`; verificar con pruebas de envío de formulario, botón deshabilitado y botón cargando
- [x] 3.3 Story `fin-button.stories.js` con variantes, estados, tema oscuro e idioma, y JSDoc de API pública; verificar `pnpm run build-storybook` y axe sin violaciones; añadir prueba de contraste de las variantes en ambos temas

## 4. fin-input

- [x] 4.1 Implementar `fin-input` sobre `FinFieldMixin` (tipos, `placeholder`, `autocomplete`, `inputmode`, `maxlength`, `pattern`, slots `prefix`/`suffix`, CSS parts); verificar con pruebas de atributos propagados, valor y eventos
- [x] 4.2 Validación nativa (`required`, `pattern`, `maxlength`) con validez de formulario y error solo tras interacción o asignación por el consumidor; verificar con pruebas de `checkValidity()`
- [x] 4.3 Tipo `password` con botón mostrar/ocultar (`aria-pressed`, mensajes `fin-input.show-password`, `fin-input.hide-password`, `fin-input.required`) y re-ocultar al perder foco; verificar con pruebas de teclado y de idioma `en`
- [x] 4.4 Ganchos protegidos `formatValue`/`parseValue` para subclases; verificar con una subclase de prueba que muestra un valor formateado y conserva `value` sin formato
- [x] 4.5 Story `fin-input.stories.js` (hint, error, deshabilitado, password, tema oscuro, idioma) y guía de extensión en JSDoc; verificar `pnpm run build-storybook` y axe sin violaciones

## 5. fin-select

- [x] 5.1 Implementar `fin-select` con `<select>` nativo, `options` por propiedad y por slot (`slotchange`), valor y eventos; verificar con pruebas de render, selección y navegación por teclado
- [x] 5.2 Placeholder deshabilitado con mensaje `fin-select.placeholder`, opciones deshabilitadas y validez `required`; verificar con pruebas de `checkValidity()` y de idioma `en`
- [x] 5.3 Story `fin-select.stories.js` (opciones por propiedad y slot, error, deshabilitado, tema oscuro, idioma); verificar `pnpm run build-storybook` y axe sin violaciones

## 6. fin-alert

- [x] 6.1 Implementar `fin-alert` (variantes, iconos SVG inline, `role` por gravedad, texto accesible del tipo con mensajes `fin-alert.*`); verificar con pruebas de rol, icono distinto por variante e idioma `en`
- [x] 6.2 Implementar `dismissible` con `fin-dismiss` y mensaje `fin-alert.dismiss`; verificar con una prueba de que el evento se emite y el alert se oculta
- [x] 6.3 Story `fin-alert.stories.js` con variantes, descartable, tema oscuro e idioma; verificar `pnpm run build-storybook`, axe y contraste AA en ambos temas

## 7. Adaptador Open Cells

- [x] 7.1 Implementar `setMessageResolver` en el núcleo y el entry `src/open-cells/index.js` que lo conecta con `t` de `@open-cells/localize` (peerDependency opcional), escucha los eventos `app-localize-*` y no solicita recursos por su cuenta; verificar con una prueba que usa la versión instalada de localize, una clave sobrescrita, un cambio de idioma con `setLang` y que no se emite ninguna petición de red
- [x] 7.2 Probar que `import 'fin-elements'` funciona sin instalar `@open-cells/localize` y que una clave ausente usa el mensaje por defecto; verificar con pruebas de ambos escenarios
- [x] 7.3 Declarar el export `fin-elements/open-cells`, `peerDependenciesMeta` y el archivo `locales/locales.json` en `package.json`; documentar la integración en `docs/open-cells.md` con las dos formas de incorporar `locales.json` (fusión en el build de la app o `setUrl` + `setUseBundles(true)`) y el patrón de páginas que enlazan canales con propiedades de los componentes; verificar con `pnpm pack --dry-run`

## 8. Integración

- [x] 8.1 Registrar los cuatro componentes en `src/index.js` y como exports por componente; verificar con una prueba que importa el punto de entrada y comprueba `customElements.get` de los cuatro tags
- [x] 8.2 Actualizar `README.md` con los componentes base, i18n, temas y uso con Open Cells; verificar que los ejemplos del README funcionan en `examples/index.html`
- [x] 8.3 Verificación final: ejecutar `pnpm run lint`, `pnpm run format:check`, `pnpm test`, `pnpm run build` y `pnpm run build-storybook`; verificar que todo termina en verde localmente y en GitHub Actions

## Workflow follow-up

- Resumir lo entregado y las pruebas que lo cubren antes de archivar el cambio.
- Archivar primero `setup-library-tooling` para que sus specs principales existan antes que las de este cambio.
