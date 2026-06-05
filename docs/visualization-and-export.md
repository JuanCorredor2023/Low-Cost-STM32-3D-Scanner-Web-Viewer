# Visualizacion 3D y exportacion

## Visualizacion con Three.js

La nube de puntos debe representarse como una sola geometria bufferizada.

Concepto:

```ts
const positions = new Float32Array(points.length * 3);

points.forEach((point, index) => {
  positions[index * 3 + 0] = point.x;
  positions[index * 3 + 1] = point.y;
  positions[index * 3 + 2] = point.z;
});

const geometry = new THREE.BufferGeometry();
geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
```

Esto evita crear miles de objetos separados y permite renderizar muchas lecturas con mejor rendimiento.

## Con React Three Fiber

Si se usa `@react-three/fiber`, el componente puede recibir `points` y construir el buffer con `useMemo`.

Pseudocodigo:

```tsx
function PointCloud({ points, pointSize }: PointCloudProps) {
  const positions = useMemo(() => {
    const data = new Float32Array(points.length * 3);

    points.forEach((point, index) => {
      data[index * 3] = point.x;
      data[index * 3 + 1] = point.y;
      data[index * 3 + 2] = point.z;
    });

    return data;
  }, [points]);

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
      </bufferGeometry>
      <pointsMaterial size={pointSize} color="#38bdf8" />
    </points>
  );
}
```

## Elementos del visor

El visor debe incluir:

- Camara perspectiva.
- `OrbitControls`.
- Grid en plano de referencia.
- Ejes XYZ.
- Nube de puntos.
- Fondo neutro.
- Opcion futura para centrar camara en la nube.

## Actualizacion en tiempo real

Para el MVP se puede actualizar el array de puntos cada vez que llegue una lectura. Si la tasa serial es alta, conviene agrupar:

```text
buffer incoming points
every animation frame or every 50 ms:
  append batch to state
  update geometry
```

Esto reduce renders excesivos.

## Rendimiento esperado

Objetivo de aceptacion:

- Mostrar al menos 10,000 puntos sin congelarse.

Recomendaciones:

- Usar `Float32Array`.
- Evitar meshes individuales.
- Evitar recalcular exportaciones hasta que el usuario haga click.
- Limitar logs visibles.
- Usar memoizacion para posiciones.
- Considerar batches si el stream llega muy rapido.

## Exportacion OBJ

El MVP exporta solo vertices. No genera caras.

Formato:

```text
v x y z
v x y z
v x y z
```

Ejemplo:

```text
v 32.404 32.404 125.932
v 41.232 39.000 118.442
```

Funcion sugerida:

```ts
export function exportPointsToOBJ(points: ScanPoint[]): string {
  return points
    .map((point) => `v ${point.x} ${point.y} ${point.z}`)
    .join("\n");
}
```

Nombre de archivo sugerido:

```text
scan-YYYY-MM-DD-HHMMSS.obj
```

## Exportacion CSV

Formato:

```text
distance,theta,phi,x,y,z
134,45,20,32.404,32.404,125.932
```

El CSV conserva datos crudos y calculados para auditoria, reprocesamiento y comparacion con firmware.

Funcion sugerida:

```ts
export function exportPointsToCSV(points: ScanPoint[]): string {
  const header = "distance,theta,phi,x,y,z";
  const rows = points.map((point) =>
    `${point.distance},${point.theta},${point.phi},${point.x},${point.y},${point.z}`
  );

  return [header, ...rows].join("\n");
}
```

## Descarga en navegador

Pseudocodigo:

```ts
export function downloadTextFile(
  filename: string,
  content: string,
  mimeType: string
): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");

  anchor.href = url;
  anchor.download = filename;
  anchor.click();

  URL.revokeObjectURL(url);
}
```

## STL queda fuera del MVP

STL requiere una malla con caras triangulares. La nube de puntos OBJ solo contiene vertices. Para STL se necesitara una fase de reconstruccion:

- Filtrado.
- Estimacion de normales.
- Triangulacion.
- Limpieza de malla.
- Validacion de superficies cerradas si se quiere imprimir en 3D.

Por eso STL debe quedar para MVP 3 o MVP 4.
