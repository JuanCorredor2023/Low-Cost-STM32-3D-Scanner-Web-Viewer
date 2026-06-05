# Estructura recomendada del proyecto

## Estructura propuesta

Cuando se inicialice la app, se recomienda esta organizacion:

```text
3d-scanner/
  README.md
  docs/
    technical-plan.md
    mvp-scope.md
    architecture.md
    serial-protocol.md
    math-model.md
    interface-design.md
    project-structure.md
    types-and-core-logic.md
    visualization-and-export.md
    roadmap.md
    implementation-tasks.md
    risks-and-recommendations.md
  package.json
  index.html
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

## Descripcion de carpetas

### `docs/`

Documentacion tecnica y de producto del MVP. Debe mantenerse alineada con el comportamiento real cuando se implemente codigo.

### `src/components/`

Componentes React visuales. Deben recibir datos por props y delegar logica compleja a hooks o `lib`.

### `src/hooks/`

Hooks de estado y efectos:

- Conexion serial.
- Estado de nube de puntos.
- Sesion de escaneo.

### `src/lib/`

Funciones puras o casi puras:

- Parser.
- Conversion matematica.
- Exportadores.
- Filtros.
- Estadisticas.
- Datos simulados.

### `src/types/`

Interfaces y tipos compartidos.

### `src/tests/`

Pruebas unitarias para la logica que no depende del navegador. El parser y la conversion deben probarse antes de integrar hardware.

## Archivos principales propuestos

### `src/types/scanner.ts`

Define:

- `RawScanPoint`
- `CartesianPoint`
- `ScanPoint`
- `ScannerStatus`
- `ScannerSession`
- `ScannerParseError`
- `ParseResult`

### `src/lib/parser.ts`

Define:

- `parseScannerLine(line: string): ParseResult`

Debe ignorar o reportar lineas invalidas sin lanzar excepciones normales.

### `src/lib/coordinates.ts`

Define:

- `degreesToRadians(degrees: number): number`
- `sphericalToCartesian(point: RawScanPoint): CartesianPoint`
- `createScanPoint(raw: RawScanPoint): ScanPoint`

### `src/lib/exporters.ts`

Define:

- `exportPointsToOBJ(points: ScanPoint[]): string`
- `exportPointsToCSV(points: ScanPoint[]): string`

### `src/lib/download.ts`

Define:

- `downloadTextFile(filename: string, content: string, mimeType: string): void`

### `src/lib/filters.ts`

Define:

- `filterScanPoints(points: ScanPoint[], filters: ScanPointFilters): ScanPoint[]`

### `src/lib/stats.ts`

Define:

- `calculateScanStats(points: ScanPoint[], errors: ScannerParseError[]): ScanStats`

### `src/hooks/useSerialScanner.ts`

Encapsula Web Serial API.

Expone:

- `status`
- `connect`
- `disconnect`
- `lastLine`
- `errors`
- callbacks para lineas recibidas.

### `src/hooks/usePointCloud.ts`

Administra la nube.

Expone:

- `points`
- `addRawPoint`
- `addLine`
- `clear`
- `stats`
- `errors`

### `src/components/PointCloudViewer.tsx`

Renderiza puntos.

Props:

- `points`
- `pointSize`
- `showGrid`
- `showAxes`

### `src/components/ScannerControls.tsx`

Renderiza acciones principales.

Props:

- `status`
- `onConnect`
- `onDisconnect`
- `onStart`
- `onPause`
- `onClear`

### `src/components/StatsPanel.tsx`

Renderiza estadisticas y ultima lectura.

### `src/components/ExportButtons.tsx`

Renderiza descargas OBJ/CSV.

## Archivos que no conviene crear todavia

Para el MVP inicial no se recomienda crear:

- Backend.
- Modelos de base de datos.
- Exportador STL.
- Integracion Open3D.
- Motor de reconstruccion de malla.

Estos elementos pertenecen a fases posteriores y pueden distraer del objetivo de validar captura y nube de puntos.
