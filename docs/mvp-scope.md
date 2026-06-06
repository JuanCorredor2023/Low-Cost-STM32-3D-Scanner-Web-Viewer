# Alcance del MVP

## Objetivo del MVP

El MVP debe demostrar que el escaner puede enviar puntos al navegador, que la pagina los puede convertir correctamente y que el usuario puede inspeccionar y exportar la nube de puntos.

## Debe incluir

- Conexion y desconexion de puerto serial con Web Serial API.
- Lectura continua de datos desde el STM32.
- Parser para lineas `P,distance,theta,phi`.
- Conversion de coordenadas esfericas a cartesianas.
- Almacenamiento de datos crudos y calculados:

```ts
{
  distance,
  theta,
  phi,
  x,
  y,
  z
}
```

- Visualizacion 3D de nube de puntos.
- Controles de camara para rotar, mover y hacer zoom.
- Boton para limpiar la nube de puntos.
- Boton para exportar OBJ.
- Boton para exportar CSV.
- Panel de estadisticas basicas.
- Manejo de errores de lineas invalidas.
- Modo de datos simulados para desarrollo sin hardware.

## Funcionalidades de captura

El MVP puede manejar estos estados:

- `disconnected`: no hay puerto abierto.
- `connecting`: el usuario esta seleccionando o abriendo puerto.
- `connected`: puerto abierto y listo.
- `capturing`: recibiendo puntos y actualizando nube.
- `paused`: puerto abierto, pero la UI no agrega nuevos puntos a la nube.
- `error`: ocurrio un problema de permiso, conexion, lectura o parseo critico.

Botones minimos:

- `Conectar`
- `Desconectar`
- `Iniciar`
- `Pausar`
- `Limpiar`
- `Exportar OBJ`
- `Exportar CSV`

Nota: si el firmware no soporta comandos para iniciar o detener fisicamente el escaneo, `Iniciar` y `Pausar` pueden controlar solo si la app agrega puntos entrantes al estado visual.

## Fuera del MVP

- Generacion de caras trianguladas.
- Exportacion STL.
- Reconstruccion de superficie.
- Registro o login.
- Guardado persistente en base de datos.
- Backend obligatorio.
- Calibracion automatica del sensor y motores.
- Compensacion avanzada de offsets mecanicos.
- Procesamiento con Open3D.
- Promediado espacial complejo.
- Control completo de motores desde la UI, salvo comandos simples si el firmware ya los soporta.

## Estadisticas minimas

- Numero total de puntos validos.
- Numero de lineas invalidas.
- Ultima lectura cruda.
- Ultimo punto cartesiano.
- Distancia minima.
- Distancia maxima.
- Rango de `theta` recibido.
- Rango de `phi` recibido.
- Estado de conexion.
- Tiempo de sesion.

## Criterios de aceptacion

El MVP se considera terminado cuando:

- La pagina abre en un navegador local compatible.
- La pagina solicita y abre un puerto serial.
- Recibe lineas con formato `P,distance,theta,phi`.
- Ignora lineas invalidas sin detener la captura.
- Convierte correctamente `theta` y `phi` de grados a radianes.
- Calcula `x`, `y`, `z` con la formula documentada.
- Muestra una nube de puntos 3D.
- Permite rotar, mover y hacer zoom en la camara.
- Muestra al menos 10,000 puntos sin congelarse en un equipo de desarrollo razonable.
- Exporta un archivo OBJ valido y visible como nube de puntos con marcadores pequenos.
- Exporta un CSV valido con columnas `distance,theta,phi,x,y,z`.
- Permite limpiar la nube y reiniciar una captura.
- Incluye un modo simulado para probar sin STM32.

## Definicion de no listo

El MVP no debe considerarse listo si:

- El parser acepta silenciosamente columnas incompletas.
- La conversion usa grados directamente en `sin` o `cos`.
- El visor recrea toda la escena de forma costosa en cada punto.
- La exportacion pierde datos crudos.
- La UI se bloquea con capturas medianas.
- El usuario no puede saber si esta conectado, pausado o en error.
