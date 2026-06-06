# Riesgos tecnicos y recomendaciones

## Riesgos tecnicos

### Compatibilidad de Web Serial API

Riesgo:

No todos los navegadores soportan Web Serial API.

Mitigacion:

- Detectar `navigator.serial`.
- Mostrar mensaje claro si no esta disponible.
- Ejecutar localmente en un navegador compatible.
- Mantener modo de datos simulados para desarrollo.

### Permisos y puerto ocupado

Riesgo:

El usuario puede cancelar el permiso o el puerto puede estar ocupado por otro programa como monitor serial, IDE o herramienta de firmware.

Mitigacion:

- Manejar cancelacion sin romper la app.
- Mostrar error recuperable.
- Permitir reintentar.
- Documentar que el puerto no debe estar abierto en otra herramienta.

### Ruido del sensor VL53L0X

Riesgo:

El sensor puede producir lecturas inestables, ceros o outliers por material, iluminacion, distancia o superficie.

Mitigacion:

- Ignorar distancia `0` si se activa el filtro.
- Permitir distancia minima y maxima.
- Guardar CSV para analizar ruido.
- Agregar promedio por `theta/phi` en MVP 2.

### Sincronizacion motor/sensor

Riesgo:

La lectura puede no corresponder exactamente al angulo reportado si el motor todavia se mueve o hay latencia.

Mitigacion:

- En firmware, medir despues de estabilizar el motor.
- Enviar solo puntos cuando la posicion este confirmada.
- Registrar `theta` y `phi` en cada linea.
- Agregar estados de firmware en una fase posterior.

### Lecturas incompletas por serial

Riesgo:

Los chunks del stream no coinciden necesariamente con lineas completas.

Mitigacion:

- Mantener buffer de texto.
- Parsear solo al encontrar final de linea.
- No asumir que cada `read()` trae una linea completa.

### Rendimiento con muchos puntos

Riesgo:

React puede renderizar demasiadas veces o Three.js puede actualizar geometria de forma costosa.

Mitigacion:

- Usar `BufferGeometry`.
- Agrupar puntos por batch si la tasa es alta.
- Limitar logs visibles.
- Evitar componentes individuales por punto.
- Probar con 10,000 puntos simulados.

### Diferencia entre nube de puntos y STL

Riesgo:

Un OBJ de vertices no es una malla imprimible. El usuario podria esperar STL directo.

Mitigacion:

- Documentar que MVP exporta nube de puntos.
- Dejar STL para fase de reconstruccion.
- Planear Open3D en MVP 4.

### Supuestos geometricos incorrectos

Riesgo:

La formula puede necesitar offsets o inversiones de eje por la geometria real del montaje.

Mitigacion:

- Mantener datos crudos.
- Separar conversion y calibracion.
- Validar con objetos simples.
- Agregar configuracion de offset en MVP 2.

## Recomendaciones de implementacion

### Empezar con datos simulados

Antes de conectar el STM32, crear un generador de puntos:

```text
for theta 0..360
  for phi 0..90
    emit P,distance,theta,phi
```

Esto permite validar parser, conversion, visor y exportacion sin depender del hardware.

### Validar parser antes del render

El parser debe tener pruebas con:

- Lineas validas.
- Lineas vacias.
- Prefijos invalidos.
- Columnas faltantes.
- Columnas extra.
- Numeros invalidos.
- `NaN` e infinitos.

### Separar matematica de UI

La conversion no debe vivir en componentes React. Debe estar en `src/lib/coordinates.ts` para que sea facil probarla y corregirla.

### No intentar STL en MVP

STL implica malla, normales, triangulacion y limpieza. Implementarlo antes de validar captura y nube de puntos aumenta mucho el riesgo.

### Mantener exportacion OBJ simple

El OBJ del MVP debe ser:

```text
# 3D Scanner MVP point cloud
v x y z+size
v x y z-size
v x+size y z
f 1 3 5
```

Las caras son solo marcadores visuales por punto, no una superficie reconstruida.
Esto evita que los visores OBJ muestren un archivo aparentemente vacio.

### Guardar errores de forma acotada

La UI no debe acumular miles de errores visibles. Guardar un contador total y solo las ultimas N lineas invalidas.

### Documentar firmware y app juntos

Aunque este repo sea frontend, debe documentar el contrato con firmware:

- Baud rate.
- Formato de linea.
- Unidades.
- Rangos.
- Estados futuros.

### Probar con objetos simples

Para validar la geometria:

- Plano.
- Cilindro.
- Esfera o objeto redondeado.
- Caja pequena.

Comparar si la nube visual se parece al objeto real antes de agregar filtros complejos.
