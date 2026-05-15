# Simulación Logística ISL - AFD + Redes de Petri

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-F7DF1E?logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![SVG](https://img.shields.io/badge/SVG-Dinámico-FF6C37?logo=svg&logoColor=white)](https://www.w3.org/Graphics/SVG/)

## Descripción General

Simulador interactivo en tiempo real del sistema logístico del **Industriepark Höchst** que modela el flujo completo de materiales (Inbound/Outbound) combinando dos formalismos matemáticos complementarios:

- **Autómatas Finitos Deterministas (AFD)** → Controlan la secuencia lógica de estados de cada orden
- **Redes de Petri (RdP)** → Gestionan la concurrencia y los recursos compartidos limitados

La integración de ambos modelos garantiza un sistema libre de interbloqueos (deadlocks), matemáticamente verificable y capaz de simular escenarios de saturación y emergencia.

## Características Principales

### AFD - Procesos
| Tipo | Estados | Flujo |
|------|---------|-------|
| **Inbound** | 12 estados (i0 → i11) | Llegada → Registro → Atraque → Descarga → Almacenaje |
| **Outbound** | 9 estados (o0 → o9) | Preparación → Carga → Atraque → Salida |

### Red de Petri - Recursos Compartidos
| Recurso | Capacidad | Símbolo |
|---------|-----------|---------|
| Portería | 1 unidad | 🔑 |
| Rampas | 12 unidades | 🅿️ |
| Montacargas | 3 unidades | 🚜 |
| Grúas Automatizadas | 2 unidades | 🏗️ |

### Simulador
- Control de simulación (Iniciar/Pausa/Paso/Reset)
- Generación manual de órdenes Inbound/Outbound
- Escenario de saturación (5 órdenes simultáneas)
- Velocidad ajustable (1× a 10×)
- Políticas de despacho: FIFO / Inbound-first / Outbound-first
- Verificación automática de invariantes y deadlocks

## Capturas de Pantalla

![Main](./assets/inicial.png)
![Definiciones](./assets/deformales.png)
![Simulador](./assets/simulador.png)
![Propiedades](./assets/propiedades.png)
