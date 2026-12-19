package it.cenerini.valledelleparole;

import android.content.Intent;
import android.os.Bundle;
import android.speech.tts.TextToSpeech;
import android.view.Window;
import android.webkit.JavascriptInterface;

import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsControllerCompat;

import com.getcapacitor.BridgeActivity;

import java.util.Locale;

/**
 * La WebView di Android non implementa la Web Speech API: dentro
 * l'applicazione window.speechSynthesis non esiste e la pronuncia resterebbe
 * muta. Il motore di sintesi però è nel framework, non in una libreria
 * esterna: basta esporlo alla pagina con un ponte, senza dipendenze da
 * installare e senza artefatti da scaricare in fase di compilazione.
 *
 * L'oggetto compare alla pagina come window.ValleVoce. L'esposizione è
 * innocua perché la WebView carica soltanto gli asset compilati
 * nell'applicazione: nessun codice di terzi gira in questo contesto.
 */
public class MainActivity extends BridgeActivity {

    private TextToSpeech sintesi;
    private volatile boolean avviata = false;
    private volatile boolean coreanoPronto = false;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        sintesi = new TextToSpeech(this, new TextToSpeech.OnInitListener() {
            @Override
            public void onInit(int stato) {
                if (stato != TextToSpeech.SUCCESS) {
                    avviata = true;
                    return;
                }
                int esito = sintesi.setLanguage(Locale.KOREA);
                coreanoPronto = esito != TextToSpeech.LANG_MISSING_DATA
                             && esito != TextToSpeech.LANG_NOT_SUPPORTED;
                sintesi.setSpeechRate(0.85f);
                avviata = true;
            }
        });

        getBridge().getWebView().addJavascriptInterface(new PonteVoce(), "ValleVoce");
    }

    @Override
    public void onDestroy() {
        if (sintesi != null) {
            sintesi.stop();
            sintesi.shutdown();
            sintesi = null;
        }
        super.onDestroy();
    }

    /** Superficie esposta alla pagina. I metodi girano su un thread di binder. */
    public class PonteVoce {

        /** "avvio" · "assente" · "senza-coreano" · "pronto" */
        @JavascriptInterface
        public String stato() {
            if (sintesi == null) return "assente";
            if (!avviata) return "avvio";
            return coreanoPronto ? "pronto" : "senza-coreano";
        }

        @JavascriptInterface
        public boolean parla(String testo) {
            if (sintesi == null || !avviata || !coreanoPronto || testo == null) return false;
            sintesi.stop();
            return sintesi.speak(testo, TextToSpeech.QUEUE_FLUSH, null, "valle") == TextToSpeech.SUCCESS;
        }

        /**
         * Accorda le barre di sistema al tema della pagina ("giorno" o "notte"):
         * di notte fondo scuro e icone chiare, di giorno il cielo con icone scure.
         * Il nome del ponte resta ValleVoce per non toccare le versioni precedenti.
         */
        @JavascriptInterface
        public void barre(final String tema) {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    boolean notte = "notte".equals(tema);
                    Window finestra = getWindow();
                    int cielo = notte ? 0xFF0D1820 : 0xFFCFE6EE;
                    int carta = notte ? 0xFF1A2420 : 0xFFFDF8EC;
                    try {
                        finestra.setStatusBarColor(cielo);
                        finestra.setNavigationBarColor(carta);
                        finestra.getDecorView().setBackgroundColor(cielo);
                        WindowInsetsControllerCompat barre =
                            WindowCompat.getInsetsController(finestra, finestra.getDecorView());
                        barre.setAppearanceLightStatusBars(!notte);
                        barre.setAppearanceLightNavigationBars(!notte);
                    } catch (Exception ignorata) {
                        // sistemi che non consentono di ritoccare le barre: resta il tema del manifest
                    }
                }
            });
        }

        /** Apre la schermata di Android che scarica i dati vocali mancanti. */
        @JavascriptInterface
        public void installa() {
            runOnUiThread(new Runnable() {
                @Override
                public void run() {
                    try {
                        Intent i = new Intent(TextToSpeech.Engine.ACTION_INSTALL_TTS_DATA);
                        i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                        startActivity(i);
                    } catch (Exception ignorata) {
                        // nessun motore capace di installare le voci: si tace
                    }
                }
            });
        }
    }
}
