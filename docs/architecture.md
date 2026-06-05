# Arquitectura general

## Vista general

La aplicacion se divide en modulos con responsabilidades separadas. La regla principal es mantener la comunicacion serial, el parseo, la matematica, el estado y el render 3D desacoplados.

```text
STM32
  |
  | Serial/UART: "P,distance,theta,phi"
  v
Web Serial API
  |
  v
Line reader / buffer
  |
  v
Parser
  |
  v
Coordinate conversion
  |
  v
Point cloud state
  |
  +--> Three.js viewer
  +--> Stats panel
  +--> OBJ exporter
  +--> CSV exporter
```

## Modulos de la aplicacion

### `useSerialScanner`

Hook responsable de hablar con el navegador y el puerto serial.

Responsabilidades:

- Verificar si `navigator.serial` existe.
- Solicitar puerto con `navigator.serial.requestPort()`.
- Abrir puerto con `port.open({ baudRate })`.
- Crear `TextDecoderStream` o decodificador equivalente.
- Leer chunks de texto.
- Separar lineas completas.
- Conservar lineas incompletas entre chunks.
- Cerrar reader, streams y puerto al desconectar.
- Exponer estado de conexion.

No debe:

- Convertir coordenadas.
- Renderizar puntos.
- Generar OBJ o CSV.

### `parser`

Modulo puro. No depende de React ni del DOM.

Responsabilidades:

- Recibir una linea `string`.
- Normalizar espacios y saltos de linea.
- Dividir por coma.
- Validar prefijo `P`.
- Validar cuatro columnas exactas.
- Convertir `distance`, `theta`, `phi` a numeros.
- Rechazar `NaN`, `Infinity` y valores vacios.
- Devolver un resultado tipado.

### `coordinates`

Modulo puro de matematica.

Responsabilidades:

- Convertir grados a radianes.
- Convertir lectura cruda a punto cartesiano.
- Mantener formulas centralizadas.
- Facilitar pruebas unitarias.

### `usePointCloud`

Hook de estado de sesion.

Responsabilidades:

- Guardar `ScanPoint[]`.
- Agregar puntos validos.
- Guardar errores recientes.
- Limpiar la nube.
- Calcular estadisticas.
- Aplicar filtros simples.
- Preparar datos para exportadores.

### `PointCloudViewer`

Componente visual de Three.js.

Responsabilidades:

- Recibir `ScanPoint[]` o posiciones filtradas.
- Construir `Float32Array` con posiciones.
- Crear o actualizar `BufferGeometry`.
- Renderizar `Points`.
- Mostrar grid y ejes.
- Exponer controles de camara.

No debe:

- Parsear serial.
- Guardar el estado principal de puntos.
- Exportar archivos.

### `ScannerControls`

Panel de control.

Responsabilidades:

- Mostrar botones de conexion y captura.
- Permitir seleccionar baud rate si aplica.
- Mostrar estado actual.
- Disparar acciones: conectar, desconectar, pausar, limpiar.

### `StatsPanel`

Panel de informacion.

Responsabilidades:

- Mostrar conteo de puntos.
- Mostrar ultima lectura.
- Mostrar distancia minima y maxima.
- Mostrar rangos de angulos.
- Mostrar errores recientes.
- Mostrar estado de scanner.

### `ExportButtons`

Componente pequeno para descargas.

Responsabilidades:

- Llamar a `exportToOBJ(points)`.
- Llamar a `exportToCSV(points)`.
- Crear descarga del archivo.
- Deshabilitar botones cuando no hay puntos.

## Modelo de datos de alto nivel

Cada punto valido se guarda como una combinacion de datos crudos y calculados:

```ts
type ScanPoint = {
  distance: number;
  theta: number;
  phi: number;
  x: number;
  y: number;
  z: number;
};
```

Esto permite exportar CSV con informacion completa y OBJ con vertices.

## Manejo de errores

Errores no criticos:

- Linea vacia.
- Prefijo desconocido.
- Columnas faltantes.
- Columnas extra.
- Valores no numericos.
- Distancia cero si el filtro esta activo.

La aplicacion debe registrar estos errores y continuar.

Errores criticos:

- Web Serial API no disponible.
- Usuario cancela seleccion de puerto.
- Puerto no puede abrirse.
- Se pierde conexion durante lectura.
- No se puede liberar el reader o cerrar el puerto.

La aplicacion debe informar estos errores en la UI y permitir reintentar.

## Estrategia de rendimiento

- Mantener puntos en memoria en una estructura simple.
- Renderizar con `BufferGeometry`, no con un mesh por punto.
- Agrupar actualizaciones cuando la tasa de lectura sea alta.
- Usar `Float32Array` para posiciones.
- Evitar recalcular estadisticas completas en cada punto si el conteo crece mucho.
- Considerar downsampling visual solo despues de validar el MVP.

## Decision tecnica inicial

Usar una app frontend local sin backend. El backend Python/Open3D queda para fases posteriores donde se requiera filtrado avanzado, reconstruccion de malla o exportacion STL de mejor calidad.
