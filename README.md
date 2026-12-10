# DAO Vote — Aprende gobernanza votando en una DAO ficticia

Simulador de votación DAO: 6 propuestas, 100 VP de poder de voto, quórum y regla de aprobación. Para entender la gobernanza jugando con ella, sin tocar ninguna cadena real.

## Qué es

Simulador de gobernanza de una DAO ficticia ("Aurora DAO", nombre inventado, sin relación con ninguna cadena ni proyecto real): propuestas de ejemplo, votación con poder de voto simulado, quórum, resultados y creación de propuestas.

## Qué aprendes / Utilidad

- Qué es el quórum y por qué importa: una propuesta no se aprueba solo con más votos a favor, también tiene que alcanzar el quórum.
- El detalle que más confunde a un novato: las abstenciones cuentan para el quórum, pero no inclinan el resultado.
- Qué pasa en los casos borde: empate, propuesta sin quórum y propuesta rechazada con más votos en contra.
- Para un principiante interesado en DAOs, y como pieza de portafolio: estado, filtros, regla de aprobación implementada y defensa al votar.

## Cómo funciona

- **6 propuestas de ejemplo** (Tesorería, Protocolo, Comunidad, Subvenciones, Seguridad), cada una con título, descripción, categoría, estado (activa/cerrada) y plazo.
- **Resultados en vivo**: votos a favor / en contra / abstención con barra de resultados, total de poder de voto emitido y progreso hacia el quórum, con estado "quórum alcanzado" o "quórum pendiente".
- **Votar**: el usuario dispone de 100 VP simulados. En una propuesta activa puede votar a favor, en contra o abstención — un voto por propuesta; al votar, los resultados se actualizan y el voto queda marcado. Votar en una propuesta cerrada está deshabilitado, con la explicación del cierre.
- **Crear propuesta**: formulario (título, descripción, categoría) que añade una propuesta activa nueva con 0 votos, quórum de 1.000 VP y plazo de 7 días.
- **Filtros** por estado (todas / activas / cerradas) y **resumen** de propuestas aprobadas frente a rechazadas según la regla de votos + quórum.
- **Regla de aprobación**: una propuesta cerrada se aprueba solo si tiene más votos a favor que en contra **y** alcanza el quórum. Las abstenciones cuentan para el quórum, pero no inclinan el resultado.

### Decisión pendiente (D-B7)

El estado de una propuesta (activa/cerrada) es el campo almacenado, no se deriva de su fecha límite. Es una decisión de gobernanza abierta, no un bug: queda pendiente decidir si el estado debe derivarse del plazo o seguir siendo el campo guardado.

## Cómo correrlo

```bash
npm install
npm run dev
```

Y abrir la URL que muestra Vite (normalmente http://localhost:5173).

Para una build de producción:

```bash
npm run build
```

Verificación de invariantes (filtros por estado sobre los datos reales, regla de aprobación y quórum, veredicto de empate veraz, cantidades en USDC marcadas como de ejemplo y defensa al votar):

```bash
npm test
```

### Stack

React + Vite, solo iconos Lucide (`lucide-react`), interfaz en español, diseño mobile-first y responsive.

## Datos simulados

**Todo es simulado y con datos de ejemplo.** No hay wallets reales, ni claves privadas, ni fondos, ni interacción con ninguna cadena, ni gobernanza real: ningún voto tiene efecto fuera de esta página. Las cantidades (por ejemplo, 120.000 USDC) están marcadas como de ejemplo y no tienen valor real. Los votos viven solo en memoria y se pierden al recargar.

## Historia

Parte de un laboratorio de 10 mini-aplicaciones web3 educativas para el portafolio de Antonio. Se mejoró en ciclos de revisión en noviembre de 2026 (2 de noviembre, Fase 2, ciclos 1, 3, 4, 5 y 9: filtros por estado, veredicto de empate, marcas de USDC de ejemplo, defensa al votar y suelo de tests), con triple verificación por cambio (revisión de código, bundle compilado y checklist), y pasó por una pasada de rediseño visual el 3 de noviembre de 2026. El `.gitignore` se añadió al preparar la publicación (antes no existía).

## Laboratorio web3

Esta app es una de las 10 mini-aplicaciones educativas del laboratorio web3. Las otras 9 (los repos se están creando uno por uno; los enlaces apuntan a su ubicación final en GitHub):

- [hash-lab](https://github.com/mieresantonio/hash-lab) — Laboratorio de hash: qué es un hash SHA-256 y por qué una cadena detecta cualquier cambio.
- [wallet-sim](https://github.com/mieresantonio/wallet-sim) — Simulador de una wallet de criptomonedas, con faucet, envíos e historial.
- [gas-calc](https://github.com/mieresantonio/gas-calc) — Calculadora de gas de Ethereum con datos de ejemplo.
- [token-explorer](https://github.com/mieresantonio/token-explorer) — Explorador de tokens inventados, con ficha, gráfica y tenedores.
- [contract-play](https://github.com/mieresantonio/contract-play) — Mini laboratorio de smart contracts con fragmentos de Solidity y simulador require/revert.
- [nft-studio](https://github.com/mieresantonio/nft-studio) — Estudio NFT simulado: crea arte generativo y mintea por pasos.
- [tx-builder](https://github.com/mieresantonio/tx-builder) — Constructor paso a paso de una transacción de ejemplo.
- [block-explorer](https://github.com/mieresantonio/block-explorer) — Explorador de una cadena de ejemplo de 25 bloques.
- [anti-phishing](https://github.com/mieresantonio/anti-phishing) — Juego para aprender a detectar phishing en web3.

## Licencia

MIT — ver [LICENSE](LICENSE).
