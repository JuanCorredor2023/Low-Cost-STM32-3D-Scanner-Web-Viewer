# Lista de tareas para implementar el MVP

## Fase 0: preparacion

- [ ] Confirmar unidad de `distance` enviada por firmware.
- [ ] Confirmar baud rate inicial.
- [ ] Confirmar si el firmware envia solo puntos `P` o tambien estados/errores.
- [ ] Confirmar rangos esperados de `theta` y `phi`.
- [ ] Inicializar proyecto frontend.
- [ ] Instalar dependencias de React, TypeScript y Three.js.

## Fase 1: tipos y utilidades puras

- [ ] Crear `src/types/scanner.ts`.
- [ ] Crear `src/lib/parser.ts`.
- [ ] Crear `src/lib/coordinates.ts`.
- [ ] Crear `src/lib/exporters.ts`.
- [ ] Crear `src/lib/filters.ts`.
- [ ] Crear `src/lib/stats.ts`.
- [ ] Crear datos simulados en `src/lib/mockData.ts`.
- [ ] Probar manualmente el parser con ejemplos validos e invalidos.
- [ ] Probar conversion con casos conocidos.

## Fase 2: estado de nube de puntos

- [ ] Crear `src/hooks/usePointCloud.ts`.
- [ ] Agregar puntos validos.
- [ ] Guardar errores de parseo.
- [ ] Guardar ultima linea recibida.
- [ ] Guardar ultima lectura valida.
- [ ] Implementar limpiar nube.
- [ ] Calcular estadisticas basicas.

## Fase 3: visor 3D

- [ ] Crear `src/components/PointCloudViewer.tsx`.
- [ ] Renderizar nube con `BufferGeometry`.
- [ ] Agregar camara perspectiva.
- [ ] Agregar `OrbitControls`.
- [ ] Agregar grid.
- [ ] Agregar ejes.
- [ ] Probar con datos simulados.
- [ ] Validar 10,000 puntos.

## Fase 4: UI principal

- [ ] Crear `src/components/ScannerControls.tsx`.
- [ ] Crear `src/components/StatsPanel.tsx`.
- [ ] Crear `src/components/ExportButtons.tsx`.
- [ ] Crear `src/components/ConnectionStatus.tsx`.
- [ ] Crear `src/components/ErrorLog.tsx`.
- [ ] Integrar layout de tres zonas.
- [ ] Deshabilitar acciones no disponibles segun estado.

## Fase 5: Web Serial API

- [ ] Crear `src/hooks/useSerialScanner.ts`.
- [ ] Detectar compatibilidad de `navigator.serial`.
- [ ] Solicitar puerto.
- [ ] Abrir puerto.
- [ ] Leer stream como texto.
- [ ] Separar lineas completas.
- [ ] Manejar lineas incompletas.
- [ ] Cerrar puerto correctamente.
- [ ] Reportar errores.
- [ ] Integrar parser con puntos entrantes.

## Fase 6: exportacion

- [ ] Exportar OBJ visual con marcadores pequenos por punto.
- [ ] Exportar CSV con encabezado `distance,theta,phi,x,y,z`.
- [ ] Crear nombres de archivo con timestamp.
- [ ] Deshabilitar exportacion sin puntos.
- [ ] Validar que los archivos descargados abran como texto correcto.

## Fase 7: validacion con hardware

- [ ] Conectar STM32.
- [ ] Confirmar que el navegador detecta el puerto.
- [ ] Recibir lineas reales.
- [ ] Verificar que no se pierden lineas completas.
- [ ] Comparar varias lecturas contra valores esperados.
- [ ] Ajustar orientacion de ejes si el visor se ve invertido.
- [ ] Documentar cualquier offset mecanico encontrado.

## Archivos que se deberian crear al implementar

```text
src/
  App.tsx
  main.tsx
  styles/
    globals.css
  components/
    ScannerControls.tsx
    PointCloudViewer.tsx
    StatsPanel.tsx
    ExportButtons.tsx
    ConnectionStatus.tsx
    ErrorLog.tsx
  hooks/
    useSerialScanner.ts
    usePointCloud.ts
    useScannerSession.ts
  lib/
    parser.ts
    coordinates.ts
    exporters.ts
    filters.ts
    mockData.ts
    download.ts
    stats.ts
  types/
    scanner.ts
  tests/
    parser.test.ts
    coordinates.test.ts
    exporters.test.ts
```

## Checklist de aceptacion tecnica

- [ ] `parseScannerLine("P,134,45,20")` devuelve punto valido.
- [ ] `parseScannerLine("P,134,45")` devuelve error.
- [ ] `parseScannerLine("P,abc,45,20")` devuelve error.
- [ ] La conversion usa radianes.
- [ ] El punto completo conserva `distance`, `theta`, `phi`, `x`, `y`, `z`.
- [ ] El visor usa `BufferGeometry`.
- [ ] La camara permite rotar, mover y hacer zoom.
- [ ] `Exportar OBJ` genera marcadores visibles sin reconstruir una superficie.
- [ ] `Exportar CSV` genera encabezado y datos completos.
- [ ] `Limpiar` borra puntos y estadisticas derivadas.
- [ ] La UI muestra estado de conexion.
- [ ] La UI muestra ultima lectura.
- [ ] La UI muestra minimos y maximos de distancia.
- [ ] La app puede probarse con datos simulados.
- [ ] La app puede recibir datos reales del STM32.
- [ ] La app maneja lineas incompletas sin parsearlas prematuramente.
- [ ] La app mantiene respuesta aceptable con 10,000 puntos.

## Orden recomendado de commits futuros

1. Scaffold React TypeScript.
2. Tipos y utilidades puras.
3. Pruebas de parser/conversion/exportacion.
4. Mock data y visor 3D.
5. Estado de nube y estadisticas.
6. Web Serial API.
7. UI final del MVP.
8. Validacion con hardware.
