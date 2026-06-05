# 3D Scanner Web MVP

Este repositorio documenta y preparara una aplicacion web local para operar un escaner 3D de bajo costo para objetos pequenos, inspirado en el paper "Low-cost 3D LIDAR-based scanning system".

La primera etapa del proyecto no implementa todavia el visor completo. El objetivo de esta base es definir el plan tecnico, los contratos de datos, la arquitectura del frontend y los criterios de aceptacion antes de crear codigo de produccion.

## Resumen del sistema

El sistema fisico usa un STM32 Nucleo-F401 para controlar dos grados de libertad:

- `theta`: angulo de rotacion de la plataforma giratoria.
- `phi`: angulo del sensor ToF sobre una estructura tipo arco.

Ambos movimientos se accionan con motores paso a paso. La distancia se mide con un sensor ToF `VL53L0X` por `I2C`. El STM32 envia cada lectura valida a la PC mediante `Serial/UART` con el formato:

```text
P,distance,theta,phi
```

Ejemplo:

```text
P,134,45,20
```

La aplicacion web recibe esas lineas con la `Web Serial API`, parsea los datos, convierte cada lectura de coordenadas esfericas a cartesianas, renderiza una nube de puntos 3D con `Three.js` y permite exportar los resultados en `OBJ` y `CSV`.

## Problema que resuelve

El proyecto busca convertir un sistema fisico de escaneo economico en una herramienta local usable desde el navegador. La pagina debe permitir validar rapidamente el hardware, observar la nube de puntos en tiempo real, limpiar sesiones y exportar datos sin depender todavia de un backend ni de reconstruccion de malla avanzada.

## Componentes principales

Componentes fisicos:

- STM32 Nucleo-F401.
- Sensor ToF VL53L0X.
- Plataforma giratoria.
- Arco o soporte movil para el sensor.
- Dos motores paso a paso y sus drivers.
- Conexion USB/Serial hacia la PC.

Componentes digitales:

- Aplicacion web local.
- Web Serial API.
- Parser de lineas seriales.
- Modulo de conversion matematica.
- Estado interno de nube de puntos.
- Visor 3D con Three.js o React Three Fiber.
- Exportadores OBJ y CSV.

## Documentacion base

- [Plan tecnico](docs/technical-plan.md)
- [Alcance del MVP](docs/mvp-scope.md)
- [Arquitectura general](docs/architecture.md)
- [Protocolo serial](docs/serial-protocol.md)
- [Modelo matematico](docs/math-model.md)
- [Diseno de interfaz](docs/interface-design.md)
- [Estructura recomendada](docs/project-structure.md)
- [Tipos y logica base](docs/types-and-core-logic.md)
- [Visualizacion y exportacion](docs/visualization-and-export.md)
- [Roadmap](docs/roadmap.md)
- [Tareas de implementacion](docs/implementation-tasks.md)
- [Riesgos y recomendaciones](docs/risks-and-recommendations.md)

## Estado actual

Estado: documentacion y plan tecnico inicial.

No hay todavia una aplicacion React/Next.js creada en este directorio. La siguiente etapa recomendada es inicializar el frontend y crear primero las utilidades puras (`parser`, `coordinates`, `exporters`) con pruebas o datos simulados antes de conectar el STM32 real.
