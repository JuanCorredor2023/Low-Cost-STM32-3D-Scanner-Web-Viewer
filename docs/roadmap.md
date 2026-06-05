# Roadmap por fases

## MVP 1: visor y exportacion OBJ/CSV

Objetivo:

Validar el flujo completo desde serial hasta visualizacion y exportacion simple.

Incluye:

- Proyecto React TypeScript.
- Web Serial API.
- Parser `P,distance,theta,phi`.
- Conversion esferica a cartesiana.
- Nube de puntos 3D.
- OrbitControls.
- Grid y ejes.
- Limpiar nube.
- Exportar OBJ con vertices.
- Exportar CSV con datos completos.
- Estadisticas basicas.
- Datos simulados.

No incluye:

- STL.
- Malla.
- Backend.
- Calibracion avanzada.

## MVP 2: filtros, sesiones guardadas y calibracion

Objetivo:

Mejorar calidad de datos y experiencia de uso.

Incluye:

- Filtro por distancia minima.
- Filtro por distancia maxima.
- Ignorar distancia cero.
- Promedio por combinacion `theta/phi`.
- Guardado y carga de sesiones en archivo JSON.
- Configuracion de offsets.
- Configuracion de escala.
- Selector de baud rate.
- Comandos simples al STM32 si el firmware los soporta.

## MVP 3: reconstruccion de malla y exportacion STL

Objetivo:

Convertir nube de puntos en una malla util.

Incluye:

- Estimacion de normales.
- Reconstruccion de superficie.
- Generacion de caras.
- Exportacion STL.
- Vista de malla y vista de puntos.
- Herramientas de limpieza.

Posibles tecnologias:

- Backend Python.
- Open3D.
- Procesamiento offline desde CSV/OBJ.

## MVP 4: procesamiento avanzado con backend Python/Open3D

Objetivo:

Crear un pipeline mas robusto para escaneos repetibles y postprocesamiento.

Incluye:

- API local Python.
- Open3D para filtrado y reconstruccion.
- Eliminacion de outliers.
- Downsampling por voxel.
- Registro de multiples capturas.
- Calibracion asistida.
- Exportacion STL/PLY/OBJ con malla.
- Reportes de calidad de escaneo.

## Principio de avance

Cada fase debe producir una herramienta usable. No se debe bloquear el MVP 1 intentando resolver malla o STL antes de validar captura, conversion y visualizacion.
