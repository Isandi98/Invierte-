# Invierte

Calculadora de gastos e inversión con interés compuesto (Android, Capacitor 7).

- Código de la app: `www/index.html` (HTML + JS sin dependencias).
- Proyecto Android generado: `android/`.

## Generar el APK

Requisitos: Android Studio (incluye Android SDK y JDK 21).

```bash
npm run sync      # copia www/ al proyecto Android
npm run open      # abre en Android Studio → Run ▶ o Build > Build APK
# o desde terminal, con JAVA_HOME apuntando a JDK 21:
npm run apk       # → android/app/build/outputs/apk/debug/app-debug.apk
```

Después de cada cambio en `www/`, ejecuta `npm run sync`.

## Datos en vivo

La app pide al abrirse, cada 15 min y al volver a primer plano (CapacitorHttp activado para evitar CORS):

- Yahoo Finance (no oficial, sin clave): `^GSPC`, `^SP500TR`, `EURUSD=X`
- Eurostat `prc_hicp_minr`: IPCA de España, tasa anual del último mes
- BCE Data API: tipo de la facilidad de depósito
- Banco Mundial `FP.CPI.TOTL.ZG`: inflación anual de España (añade años nuevos)
- FMI DataMapper `PCPIPCH/ESP`: previsiones de inflación (si responde)

Sin conexión usa la última copia guardada o la foto de datos incluida (`SNAP` en `www/index.html`).
Previsiones fijas a revisar cada trimestre: `FORE0` y `BDE` (Banco de España, dic 2026).
