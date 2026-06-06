# Plan tecnico de la pagina

## Objetivo

Construir una pagina web local que conecte con el STM32 por puerto serial, reciba lecturas del sensor ToF, convierta cada punto a coordenadas cartesianas, dibuje una nube de puntos 3D y permita exportar la captura.

El MVP debe validar el flujo completo:

```text
STM32 -> Serial/UART -> Web Serial API -> Parser -> Conversion 3D -> Three.js -> Exportacion
```

## Flujo esperado de usuario

1. El usuario abre la aplicacion en el navegador local.
2. La aplicacion muestra estado `desconectado`.
3. El usuario presiona `Conectar`.
4. El navegador solicita seleccionar el puerto serial del STM32.
5. La aplicacion abre el puerto con la configuracion definida.
6. La app empieza a leer texto por streaming.
7. Cada linea completa se valida con el parser.
8. Las lineas validas se convierten a puntos 3D.
9. El visor actualiza la nube en tiempo real.
10. El panel de estadisticas muestra conteo, ultima lectura, minimos, maximos y errores.
11. El usuario puede pausar, limpiar, reanudar o exportar.

## Responsabilidades principales

### Web Serial

- Solicitar permiso del puerto.
- Abrir y cerrar la conexion.
- Leer bytes y decodificarlos como texto.
- Mantener un buffer de lineas incompletas.
- Emitir lineas completas al parser.
- Reportar errores de conexion y lectura.

### Parser

- Recibir lineas de texto.
- Aceptar solo lineas con formato `P,distance,theta,phi`.
- Validar cantidad de columnas.
- Validar que `distance`, `theta` y `phi` sean numeros finitos.
- Ignorar lineas invalidas sin romper la captura.
- Devolver un resultado estructurado con punto valido o error.

### Conversion 3D

- Convertir `theta` y `phi` de grados a radianes.
- Calcular:

```text
x = distance * sin(phi) * cos(theta)
y = distance * sin(phi) * sin(theta)
z = distance * cos(phi)
```

- Guardar datos crudos y calculados en el mismo objeto `ScanPoint`.
- Mantener la logica matematica fuera del componente visual.

### Estado de nube de puntos

- Guardar la lista de puntos validos.
- Guardar errores recientes de parseo o lectura.
- Calcular estadisticas derivadas.
- Aplicar filtros basicos cuando existan.
- Exponer acciones: agregar punto, limpiar, pausar, reanudar, exportar.

### Visor 3D

- Renderizar puntos con `BufferGeometry`.
- Usar un material optimizado para nube de puntos.
- Incluir grid, ejes y controles de camara.
- Actualizar geometria cuando ingresen nuevos puntos.
- Evitar recrear objetos pesados en cada render.

### Exportacion

- OBJ: generar marcadores pequenos con vertices y caras triangulares para que la nube sea visible en visores OBJ comunes.
- CSV: generar encabezado `distance,theta,phi,x,y,z`.
- Descargar archivos desde el navegador con `Blob` y URL temporal.
- No generar STL en el MVP.

## Tecnologias recomendadas

Opcion preferida para el MVP:

- `Vite + React + TypeScript` para una app local simple.
- `Three.js` o `@react-three/fiber` para render 3D.
- `@react-three/drei` si se usa React Three Fiber para `OrbitControls`, grid y helpers.
- CSS Modules o Tailwind CSS para estilos.

Alternativa:

- `Next.js + TypeScript` si el proyecto necesitara rutas, SSR futuro o integracion mas amplia.

Para este MVP, `Vite + React` es suficiente y reduce complejidad porque todo ocurre en el navegador.

## Orden de construccion recomendado

1. Crear proyecto React TypeScript.
2. Definir tipos de datos.
3. Implementar `parseScannerLine`.
4. Implementar `sphericalToCartesian`.
5. Implementar exportadores OBJ y CSV.
6. Crear datos simulados.
7. Crear visor 3D con datos simulados.
8. Crear estado de nube de puntos.
9. Integrar Web Serial API.
10. Crear controles y paneles.
11. Probar con STM32 real.
12. Optimizar para al menos 10,000 puntos.

## Supuestos iniciales

- `distance` llega en milimetros, salvo que el firmware documente otra unidad.
- `theta` y `phi` llegan en grados.
- Cada linea termina con `\n` o `\r\n`.
- El STM32 solo envia puntos validos con prefijo `P`.
- La app puede ignorar lineas invalidas y continuar.
- El usuario ejecutara la pagina en un navegador compatible con Web Serial API.

## Fuera de esta etapa

- Reconstruccion de malla.
- Exportacion STL real.
- Backend Python.
- Calibracion automatica.
- Correccion avanzada de ruido.
- Sincronizacion de comandos bidireccionales complejos con el STM32.
