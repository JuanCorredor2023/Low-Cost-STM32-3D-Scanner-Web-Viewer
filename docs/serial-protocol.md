# Formato de comunicacion serial

## Formato de entrada

Cada punto valido enviado por el STM32 debe llegar como una linea de texto:

```text
P,distance,theta,phi
```

Campos:

- `P`: prefijo que indica punto valido.
- `distance`: distancia medida por el VL53L0X.
- `theta`: angulo de la plataforma giratoria en grados.
- `phi`: angulo del arco o sensor en grados.

Ejemplo:

```text
P,134,45,20
```

## Unidad recomendada

Se recomienda que el firmware documente explicitamente la unidad de `distance`.

Supuesto inicial del MVP:

- `distance` se interpreta como milimetros.
- `theta` y `phi` se interpretan como grados.

La app no debe cambiar unidades implicitamente. Si mas adelante el visor necesita metros, la conversion debe estar documentada y centralizada.

## Final de linea

La app debe aceptar:

```text
\n
\r\n
```

El lector serial debe conservar un buffer con texto incompleto. Si un chunk termina en:

```text
P,134,45
```

la app no debe parsearlo hasta recibir el resto de la linea.

## Ejemplos validos

```text
P,134,45,20
P,0,0,0
P,250.5,90,45
P,180,360,90
P,180,-10,15
```

Notas:

- `P,0,0,0` puede ser sintacticamente valido, pero el filtro del MVP puede ignorar distancia `0` si se activa.
- Angulos negativos o mayores a `360` pueden aceptarse matematicamente. Si el firmware garantiza rangos cerrados, se puede agregar validacion adicional.

## Ejemplos invalidos

```text
134,45,20
P,134,45
P,134,45,20,extra
P,abc,45,20
P,134,theta,20
P,134,45,phi
P,,45,20
P,NaN,45,20
P,Infinity,45,20
E,Sensor timeout
```

## Politica de manejo de lineas invalidas

El parser debe:

- Ignorar lineas vacias.
- Rechazar lineas sin prefijo `P`.
- Rechazar lineas con columnas faltantes o extra.
- Rechazar valores no numericos.
- Rechazar `NaN` e infinitos.
- Devolver un error estructurado para que la UI pueda mostrar diagnostico.
- No lanzar excepciones para errores normales de datos.

## Manejo de errores de firmware

Si el STM32 envia lineas de error con otro prefijo, por ejemplo:

```text
E,Sensor timeout
```

el MVP puede registrarlas como lineas ignoradas o errores de protocolo. En una fase posterior se puede definir un protocolo mas rico:

```text
S,READY
S,SCANNING
S,DONE
E,code,message
```

Para el MVP, el contrato obligatorio es solo `P,distance,theta,phi`.

## Configuracion serial sugerida

Valores iniciales propuestos:

- Baud rate: `115200`.
- Data bits: `8`.
- Stop bits: `1`.
- Parity: `none`.
- Flow control: `none`.

La UI puede empezar con baud rate fijo y agregar selector despues si se necesita.

## Parser como contrato

El parser debe tratar cada linea como entrada no confiable. Aunque el firmware este controlado, el stream serial puede entregar datos cortados, ruido o lineas parciales.

Resultado esperado del parser:

```ts
type ParseResult =
  | { ok: true; point: RawScanPoint }
  | { ok: false; error: ScannerParseError };
```

Esto evita que errores de comunicacion rompan el ciclo de captura.
