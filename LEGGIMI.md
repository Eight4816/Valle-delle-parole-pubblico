# La valle delle parole — applicazione Android

Impacchettamento nativo della pagina `index.html` tramite [Capacitor 7](https://capacitorjs.com):
la valle gira dentro una WebView di sistema servita da `https://localhost`, con gli asset
compilati dentro l'APK. Nessuna connessione è necessaria dopo l'installazione.

- **Identificativo**: `app.valledelleparole`
- **Nome visibile**: La valle delle parole
- **Android minimo**: 6.0 (API 23) · **compilato per** API 35

Il vocabolario è in `www/lessico.js`: 60 parole di base, divise in tre gruppi tematici.

---

## 1. Compilare

Ogni push su `main` avvia `.github/workflows/main.yml`, che installa le
dipendenze, ricopia la pagina nel progetto nativo e compila l'APK di collaudo:
lo si scarica dall'esecuzione, alla voce **Artifacts → valle-delle-parole-apk**.

In locale, Android Studio **2021 non è sufficiente**: il progetto usa Android Gradle Plugin
8.7, introdotto nel 2024, che Arctic Fox e Bumblebee non riconoscono. Serve una
versione recente di Android Studio (gratuita, comprende JDK e SDK) oppure, da
riga di comando, JDK 17 o 21 con `ANDROID_HOME` impostata:

```bash
npm install
npx cap sync android
cd android && ./gradlew assembleDebug
# → android/app/build/outputs/apk/debug/app-debug.apk
```

---

## 2. Il lessico

`www/lessico.js` è caricato prima dello script principale e definisce:

| Nome | Contenuto |
|---|---|
| `DATI` | lemmi: `k` coreano, `s` significati, `n` nota, `c` categoria, `u` indice del gruppo |
| `UNITA` | gruppi: `t` nome, `v` indice della raccolta |
| `RACCOLTE`, `ORDINE_RACCOLTE` | raccolte di gruppi, nell'ordine di `UNITA` e in quello di presentazione |
| `ORIGINARIE` | i primi `ORIGINARIE` lemmi restano nell'ordine di `DATI`; gli altri seguono per raccolta e gruppo |
| `RITIRATI`, `GEMELLO` | doppioni fuori gioco e carta gemella che ne eredita i progressi |
| `PARTITA_INCORPORATA` | salvataggio adottato al primo avvio (vuoto in questo lessico) |

Per usare un altro lessico basta sostituire il file mantenendo nomi e struttura.
I lemmi nuovi vanno sempre accodati: gli indici di `DATI` sono le chiavi dei
progressi (`"i|v"`) e non devono spostarsi.

---

## 3. Modificare l'applicazione

La sorgente della valle è `www/index.html`: una pagina web con sette innesti
per l'ambiente nativo, tutti inerti nel browser.

### Cosa cambia nell'applicazione nativa

| Punto | Ragione |
|---|---|
| Google Fonts sostituiti da `fonts/fonts.css` e dai woff2 in `fonts/files/` | Un'applicazione offline non può dipendere da un CDN. Quattordici file, 1,08 MB, con `unicode-range` per pesi e alfabeti. Entrambi i font sono sotto SIL Open Font License 1.1: i testi della licenza sono in `fonts/OFL-GowunBatang.txt` e `fonts/OFL-Nunito.txt`. |
| `esportaPartita` sdoppiata | Nella WebView di Android l'attributo `download` non produce alcun file. In nativo il salvataggio viene scritto con Capacitor Filesystem nella cartella privata dell'applicazione e consegnato al foglio di condivisione, da cui si sceglie dove riporlo (Drive, File, posta). Nel browser resta il vecchio percorso col blob. |
| Registrazione del service worker saltata sotto Capacitor | Gli asset sono già locali: un service worker aggiungerebbe solo una cache da invalidare a ogni aggiornamento. |
| `installata()` vera in nativo | Il pannello del Santuario che propone l'installazione come PWA non ha senso dentro un'applicazione già installata. |
| Tasto *indietro* governato | Chiude la soglia, poi risale alla valle; solo una seconda pressione ravvicinata congeda l'applicazione. La partita viene scritta quando l'applicazione passa in secondo piano. |
| `parla()` sdoppiata | La WebView di Android non implementa la Web Speech API: `window.speechSynthesis` non esiste e la voce resterebbe muta. In nativo la pronuncia passa al motore di sintesi del sistema tramite un ponte Java in `MainActivity.java` (`window.ValleVoce`), senza plugin esterni; se il coreano non è installato, l'applicazione lo dice una volta sola e offre di aprire la schermata di Android che lo aggiunge. |
| Interfaccia stretta e stato compatto | A 360 px di larghezza (Galaxy S26 e simili) corpi e spaziature scendono di un gradino. Soprattutto: su Android 15 la finestra non si ridimensiona più all'apertura della tastiera — `adjustResize` è ignorato in modalità a tutto schermo — così la tastiera copriva lo stimolo mentre si digitava la risposta. Col campo a fuoco, testata, sentiero e riga di contesto spariscono e la carta si stringe; il fondo del guscio si solleva dell'altezza misurata da `visualViewport`. Sul calcolatore nulla cambia. |
| Margini di sicurezza | `adjustMarginsForEdgeToEdge: "auto"` più `env(safe-area-inset-*)` nel CSS, perché su Android 15 le finestre sono a tutto schermo per obbligo. |

Il caricamento del salvataggio (`<input type="file">`) funziona senza modifiche:
il ponte di Capacitor apre il selettore di sistema.


### Funzioni del quaderno e del sentiero
  ripristinabili: `DATI` non viene mai riscritto.
- **Sospensione** (`S.sosp`): dal sentiero o dal quaderno, anche per tutte le
  parole filtrate; i progressi restano e la carta riprende da dove era.
- **«Non la so»** (`S.segn`): dal quaderno la parola va in cima al sentiero, come
  carta nuova o come lacuna se era già in ripasso. Filtro *Segnalate*.
- **Tema** diurno, notturno o come il sistema (regole del cammino e pulsante in
  testata); in nativo anche le barre di Android cambiano colore
  (`ValleVoce.barre`).
- **Annulla l'ultimo giudizio** nel sentiero (tasto `Z`).
- **Chiave di collaudo fissa** (`android/app/valle-debug.keystore`, password pubblica
  `android`): gli APK dell'Action si installano uno sopra l'altro senza perdere la partita.

### Progressi delle carte ritirate

La mappa `GEMELLO` associa ogni carta di `RITIRATI` al gemello in gioco. Al
caricamento (avvio o «Carica salvataggio») `riportaGemelli()` passa al gemello,
una volta sola per ritirata (`S.riportate`), la scheda della ritirata se il
gemello non ne ha o ne ha una con intervallo minore. Le schede delle ritirate
restano nel salvataggio.

---

## 4. Icone e schermata d'avvio

I sorgenti stanno in `arte/` e si rigenerano con:

```bash
npm install --no-save playwright-core
node arte/rendi.js
```

L'icona adattiva ha tre livelli — fondo, primo piano e monocromatico per le
icone a tema di Android 13 — e la schermata d'avvio è un `layer-list`
vettoriale, non una bitmap: `res/` pesa così 444 kB invece di 3,6 MB.

---

## 5. Da collaudo a distribuzione

L'APK prodotto è firmato con la chiave di *debug* fissa del deposito: si
installa, si aggiorna sopra la versione precedente e funziona, ma non è
pubblicabile sul Play Store. Per una versione di distribuzione:

```bash
keytool -genkey -v -keystore valle.keystore -alias valle \
        -keyalg RSA -keysize 2048 -validity 10000
```

poi in `android/app/build.gradle`:

```gradle
android {
    signingConfigs {
        release {
            storeFile file("../../valle.keystore")
            storePassword System.getenv("VALLE_STORE_PASSWORD")
            keyAlias "valle"
            keyPassword System.getenv("VALLE_KEY_PASSWORD")
        }
    }
    buildTypes {
        release {
            signingConfig signingConfigs.release
            minifyEnabled false
        }
    }
}
```

e `./gradlew assembleRelease`. Il keystore non va versionato: su GitHub Actions
si trasmette come segreto codificato in base64 e si ricostruisce nel flusso.

---

## 6. Note

- L'orientamento non è bloccato: la valle si adatta anche in orizzontale. Per
  fissarlo, aggiungere `android:screenOrientation="portrait"` all'`activity` in
  `AndroidManifest.xml`.
- Il permesso `INTERNET` resta dichiarato perché la WebView carica da
  `https://localhost`; nessuna richiesta esce dal dispositivo.
- `www/` resta una PWA valida (manifest e service worker inclusi): la stessa
  cartella, pubblicata su un sito in https, si installa da browser.
