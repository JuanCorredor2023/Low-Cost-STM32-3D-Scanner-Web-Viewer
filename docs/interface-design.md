# Diseno de interfaz

## Objetivo de la UI

La interfaz debe ser una herramienta de trabajo para operar y validar el escaner. Debe priorizar claridad, estado de conexion, lectura en tiempo real, inspeccion 3D y exportacion rapida.

No debe sentirse como landing page. La primera pantalla debe ser la aplicacion operativa.

## Layout propuesto

Estructura de escritorio:

```text
+--------------------------------------------------------------+
| Header: 3D Scanner MVP | estado | baud rate | acciones       |
+-------------------+------------------------------+-----------+
| Panel izquierdo   | Visor 3D                     | Panel     |
| controles         | nube de puntos               | derecho   |
|                   | grid + ejes + orbit controls | stats     |
+-------------------+------------------------------+-----------+
| Barra inferior opcional: logs recientes / errores             |
+--------------------------------------------------------------+
```

Estructura responsive:

- En escritorio: tres columnas.
- En tablet: controles arriba, visor al centro, estadisticas abajo o lateral.
- En movil: layout vertical; el visor mantiene altura minima util.

## Header

Contenido recomendado:

- Nombre: `3D Scanner MVP`.
- Estado de conexion.
- Indicador de captura.
- Selector o texto de baud rate.
- Accion primaria: `Conectar` o `Desconectar`.

Estados visibles:

- `Desconectado`
- `Conectando`
- `Conectado`
- `Capturando`
- `Pausado`
- `Error`

## Panel izquierdo de control

Controles principales:

- Boton `Conectar`.
- Boton `Desconectar`.
- Boton `Iniciar`.
- Boton `Pausar`.
- Boton `Limpiar`.
- Boton `Cargar datos simulados`.
- Selector de baud rate si se decide exponerlo.
- Checkboxes de filtros basicos:
  - Ignorar distancia `0`.
  - Aplicar distancia minima.
  - Aplicar distancia maxima.

Inputs sugeridos:

- `Distancia minima`.
- `Distancia maxima`.
- `Tamano de punto` para el visor.

Reglas:

- `Conectar` se deshabilita si ya hay puerto abierto.
- `Desconectar` se deshabilita si no hay puerto.
- `Exportar` se deshabilita si no hay puntos.
- `Limpiar` debe pedir confirmacion si hay una captura activa con muchos puntos.

## Visor 3D central

Elementos:

- Nube de puntos.
- Grid de referencia.
- Ejes XYZ.
- Controles tipo `OrbitControls`.
- Color de fondo neutro.
- Indicador discreto cuando no hay datos.

Comportamiento:

- Rotar con click y arrastre.
- Zoom con rueda o gesto.
- Pan con boton secundario o gesto configurado.
- Recentrar camara si se agrega despues como accion.

El visor no debe mostrar un componente separado por punto. Debe usar geometria bufferizada.

## Panel derecho de estadisticas

Datos minimos:

- Puntos validos.
- Lineas invalidas.
- Ultima linea recibida.
- Ultima lectura:

```text
distance: 134
theta: 45
phi: 20
x: 32.40
y: 32.40
z: 125.93
```

- Distancia minima.
- Distancia maxima.
- Rango de theta.
- Rango de phi.
- Duracion de sesion.
- Estado del puerto.

Errores recientes:

- Mostrar las ultimas 5 a 20 lineas invalidas.
- No saturar la pantalla con miles de errores.

## Botones de exportacion

Ubicacion recomendada:

- Panel izquierdo debajo de controles.
- O header si se quiere acceso rapido.

Botones:

- `Exportar OBJ`
- `Exportar CSV`

Estados:

- Deshabilitados si `points.length === 0`.
- Mostrar conteo de puntos que se exportaran.
- Usar timestamp en nombre de archivo.

Ejemplos:

```text
scan-2026-06-05-123000.obj
scan-2026-06-05-123000.csv
```

## Estados vacios

Sin conexion:

```text
Selecciona un puerto serial para comenzar.
```

Conectado sin puntos:

```text
Esperando lecturas del STM32.
```

Modo simulado:

```text
Datos simulados activos.
```

## Estados de error

Errores comunes:

- Navegador no compatible con Web Serial API.
- Permiso de puerto cancelado.
- Puerto ocupado por otro programa.
- Lectura interrumpida.
- Linea serial invalida.

La UI debe distinguir entre:

- Error de conexion: requiere accion del usuario.
- Error de dato: se registra y continua.

## Estilo visual recomendado

- Interfaz sobria de herramienta tecnica.
- Alto contraste para estados importantes.
- Paneles compactos.
- Botones con iconos cuando se implemente una libreria de iconos.
- Tablas o listas densas para estadisticas.
- Evitar secciones promocionales.

## Accesibilidad basica

- Botones con labels claros.
- Estados no dependientes solo del color.
- Foco visible para navegacion con teclado.
- Inputs con labels.
- Textos que no se desborden en paneles estrechos.
