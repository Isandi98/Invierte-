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

## Modelo de cálculo

- Rentabilidades por defecto prudentes (S&P 500 y MSCI World 6,5 %, Nasdaq 100 8 %, IBEX 5 %) y comisión del fondo (TER 0,2 %) restada cada año. Referencia real: S&P 500 en euros, 5,4 % real anual 2001–2025 y 5,9 % 1960–2025.
- Probabilidad de llegar al objetivo: Monte Carlo (400 trayectorias) que remuestrea los años reales 1960–hoy del S&P 500 en euros, deflactados con el IPC de España, centradas en la rentabilidad elegida; la inflación sigue la previsión oficial. «Ajustar mi inversión» apunta a la seguridad elegida (50/80/90 %, por defecto 80 %).
- Nómina (2026): escala estatal + autonómica de Madrid (8,5–20,5 %, mínimo personal autonómico 5.956,65 €) o Cataluña (9,5–25,5 %, mínimo 5.550 €); reducción art. 20; deducción DA 61ª (RDL 5/2026); deducción autonómica por alquiler (Madrid: menores de 40, 30 % hasta 1.237,20 €; Cataluña: hasta 35 años, 10 % hasta 500 €), detectada por el gasto «Alquiler»; Seguridad Social 6,5 % y cuota de solidaridad por encima de la base máxima.
- Ahorro: 19/21/23/27/30 % igual en toda España. Los intereses tributan cada año; la inversión solo al vender. El objetivo «tener X» se compara con el patrimonio antes de vender.
- «Retirar»: una venta o una renta anual; FIFO (art. 37.2 LIRPF), base del ahorro conjunta con los intereses del año, compensación de pérdidas (art. 49: 25 % y 4 años), tramos no indexados.
