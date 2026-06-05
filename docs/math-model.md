# Modelo matematico

## Entrada

Cada lectura valida contiene:

```text
distance, theta, phi
```

Donde:

- `distance`: distancia medida desde el sensor hasta el objeto.
- `theta`: angulo de rotacion de la plataforma.
- `phi`: angulo del arco o sensor.

El firmware envia `theta` y `phi` en grados.

## Conversion a radianes

Las funciones trigonometricas de JavaScript usan radianes. Por eso, antes de llamar a `Math.sin` o `Math.cos`, la app debe convertir:

```text
radians = degrees * PI / 180
```

Funciones sugeridas:

```ts
export function degreesToRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}
```

## Formula de conversion

La conversion esperada es:

```text
x = distance * sin(phi) * cos(theta)
y = distance * sin(phi) * sin(theta)
z = distance * cos(phi)
```

En TypeScript:

```ts
export function sphericalToCartesian(point: RawScanPoint): CartesianPoint {
  const thetaRad = degreesToRadians(point.theta);
  const phiRad = degreesToRadians(point.phi);

  return {
    x: point.distance * Math.sin(phiRad) * Math.cos(thetaRad),
    y: point.distance * Math.sin(phiRad) * Math.sin(thetaRad),
    z: point.distance * Math.cos(phiRad),
  };
}
```

## Sistema de coordenadas asumido

Supuesto del MVP:

- El origen esta en el centro geometrico de rotacion o en el punto de referencia definido por la calibracion mecanica.
- `z` representa el eje vertical.
- `theta` rota alrededor del eje `z`.
- `phi` controla la elevacion/inclinacion desde el eje `z`.
- `distance` es el radio desde el origen ideal hacia el punto medido.

Este supuesto coincide con la formula entregada:

```text
x = r * sin(phi) * cos(theta)
y = r * sin(phi) * sin(theta)
z = r * cos(phi)
```

## Punto completo

La app debe conservar datos crudos y calculados:

```ts
export type ScanPoint = {
  distance: number;
  theta: number;
  phi: number;
  x: number;
  y: number;
  z: number;
};
```

Esto permite:

- Validar formulas.
- Exportar CSV completo.
- Depurar lecturas del STM32.
- Reprocesar puntos en fases futuras si cambia la calibracion.

## Casos de prueba manuales

Con `distance = 100`, `theta = 0`, `phi = 0`:

```text
x = 0
y = 0
z = 100
```

Con `distance = 100`, `theta = 0`, `phi = 90`:

```text
x = 100
y = 0
z = 0
```

Con `distance = 100`, `theta = 90`, `phi = 90`:

```text
x = 0
y = 100
z = 0
```

Los resultados pueden tener decimales muy pequenos por precision flotante, por ejemplo `6.123e-15` en vez de `0`.

## Supuestos que deben validarse con hardware

- Si `phi = 0` realmente apunta al eje vertical positivo.
- Si `theta` crece en sentido horario o antihorario.
- Si la distancia medida corresponde al radio desde el origen o desde una posicion desplazada del sensor.
- Si existe un offset mecanico entre el sensor y el centro de rotacion.
- Si se necesita invertir algun eje para que el visor coincida con la geometria fisica.

## Calibracion futura

En MVP 2 se puede extender el modelo con:

- Offset de sensor:

```text
x = x + offsetX
y = y + offsetY
z = z + offsetZ
```

- Correccion de angulos:

```text
thetaCorrected = theta + thetaOffset
phiCorrected = phi + phiOffset
```

- Escala de distancia:

```text
distanceCorrected = distance * distanceScale
```

Estas correcciones no deben mezclarse dentro del parser. Deben vivir en un modulo de calibracion separado.
