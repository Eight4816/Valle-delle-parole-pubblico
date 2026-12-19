"use strict";
/* ======================================================================
   LESSICO
   60 parole di base in tre gruppi tematici, con significati in italiano. Per usare
   un altro vocabolario basta sostituire questo file mantenendo nomi e
   struttura: l'applicazione non richiede altre modifiche.

   DATI     lemmi: k coreano, s significati, n nota, c categoria, u gruppo
   UNITA    gruppi: t nome, v indice della raccolta
   RACCOLTE raccolte di gruppi, nell'ordine in cui compaiono in UNITA
   ORDINE_RACCOLTE  ordine di presentazione delle raccolte
   ORIGINARIE    i primi ORIGINARIE lemmi restano nell'ordine di DATI; gli
                 altri seguono per raccolta e gruppo
   RITIRATI      indici di DATI fuori gioco (doppioni), con il GEMELLO in gioco
                 che ne eredita i progressi
   PARTITA_INCORPORATA  salvataggio adottato al primo avvio (vuoto qui)
   ====================================================================== */

const UNITA = [
  { t:"Persone, casa e cibo", v:0 },
  { t:"Città, tempo e numeri", v:0 },
  { t:"Corpo, natura e stati d'animo", v:0 }
];
const RACCOLTE = ["Parole di base"];
const ORDINE_RACCOLTE = ["Parole di base"];

const DATI = [
  /* Persone, casa e cibo */
  { k:"사람", s:["Persona"], n:"", c:"Relazioni e società", u:0 },
  { k:"친구", s:["Amico, amica"], n:"", c:"Relazioni e società", u:0 },
  { k:"가족", s:["Famiglia"], n:"", c:"Relazioni e società", u:0 },
  { k:"어머니", s:["Madre"], n:"Forma familiare: 엄마", c:"Relazioni e società", u:0 },
  { k:"아버지", s:["Padre"], n:"Forma familiare: 아빠", c:"Relazioni e società", u:0 },
  { k:"집", s:["Casa"], n:"", c:"Casa e oggetti", u:0 },
  { k:"방", s:["Stanza"], n:"", c:"Casa e oggetti", u:0 },
  { k:"문", s:["Porta"], n:"", c:"Casa e oggetti", u:0 },
  { k:"연필", s:["Matita"], n:"", c:"Studio e università", u:0 },
  { k:"의자", s:["Sedia"], n:"", c:"Casa e oggetti", u:0 },
  { k:"물", s:["Acqua"], n:"", c:"Cibo e sapori", u:0 },
  { k:"밥", s:["Riso cotto", "Pasto"], n:"", c:"Cibo e sapori", u:0 },
  { k:"빵", s:["Pane"], n:"", c:"Cibo e sapori", u:0 },
  { k:"사과", s:["Mela"], n:"Omografo: scusa (謝過)", c:"Frutta e verdura", u:0 },
  { k:"우유", s:["Latte"], n:"", c:"Cibo e sapori", u:0 },
  { k:"먹다", s:["Mangiare"], n:"", c:"Verbi di base", u:0 },
  { k:"마시다", s:["Bere"], n:"", c:"Verbi di base", u:0 },
  { k:"가다", s:["Andare"], n:"", c:"Verbi di base", u:0 },
  { k:"오다", s:["Venire"], n:"", c:"Verbi di base", u:0 },
  { k:"좋다", s:["Essere buono", "Piacere"], n:"", c:"Qualità e stati", u:0 },

  /* Città, tempo e numeri */
  { k:"학교", s:["Scuola"], n:"", c:"Studio e università", u:1 },
  { k:"병원", s:["Ospedale"], n:"", c:"Salute", u:1 },
  { k:"은행", s:["Banca"], n:"", c:"Banca e posta", u:1 },
  { k:"시장", s:["Mercato"], n:"", c:"Negozi e luoghi", u:1 },
  { k:"버스", s:["Autobus"], n:"", c:"Città e trasporti", u:1 },
  { k:"지하철", s:["Metropolitana"], n:"", c:"Città e trasporti", u:1 },
  { k:"길", s:["Strada", "Via"], n:"", c:"Città e trasporti", u:1 },
  { k:"오늘", s:["Oggi"], n:"", c:"Tempo e date", u:1 },
  { k:"내일", s:["Domani"], n:"", c:"Tempo e date", u:1 },
  { k:"어제", s:["Ieri"], n:"", c:"Tempo e date", u:1 },
  { k:"아침", s:["Mattina", "Colazione"], n:"", c:"Tempo e date", u:1 },
  { k:"저녁", s:["Sera", "Cena"], n:"", c:"Tempo e date", u:1 },
  { k:"하나", s:["Uno (numerale nativo)"], n:"Davanti a un classificatore: 한", c:"Numeri e misure", u:1 },
  { k:"둘", s:["Due (numerale nativo)"], n:"Davanti a un classificatore: 두", c:"Numeri e misure", u:1 },
  { k:"셋", s:["Tre (numerale nativo)"], n:"Davanti a un classificatore: 세", c:"Numeri e misure", u:1 },
  { k:"돈", s:["Denaro"], n:"", c:"Acquisti e denaro", u:1 },
  { k:"사다", s:["Comprare"], n:"", c:"Acquisti e denaro", u:1 },
  { k:"보다", s:["Vedere", "Guardare"], n:"", c:"Verbi di base", u:1 },
  { k:"살다", s:["Vivere", "Abitare"], n:"", c:"Verbi di base", u:1 },
  { k:"멀다", s:["Essere lontano"], n:"", c:"Qualità e stati", u:1 },

  /* Corpo, natura e stati d'animo */
  { k:"눈", s:["Occhio", "Neve"], n:"", c:"Corpo", u:2 },
  { k:"손", s:["Mano"], n:"", c:"Corpo", u:2 },
  { k:"머리", s:["Testa", "Capelli"], n:"", c:"Corpo", u:2 },
  { k:"비", s:["Pioggia"], n:"", c:"Meteo e stagioni", u:2 },
  { k:"봄", s:["Primavera"], n:"", c:"Meteo e stagioni", u:2 },
  { k:"여름", s:["Estate"], n:"", c:"Meteo e stagioni", u:2 },
  { k:"산", s:["Montagna"], n:"", c:"Natura e ambiente", u:2 },
  { k:"바다", s:["Mare"], n:"", c:"Natura e ambiente", u:2 },
  { k:"나무", s:["Albero"], n:"", c:"Natura e ambiente", u:2 },
  { k:"고양이", s:["Gatto"], n:"", c:"Animali", u:2 },
  { k:"개", s:["Cane"], n:"", c:"Animali", u:2 },
  { k:"빨간색", s:["Rosso"], n:"", c:"Colori", u:2 },
  { k:"파란색", s:["Blu, azzurro"], n:"", c:"Colori", u:2 },
  { k:"기쁘다", s:["Essere contento"], n:"", c:"Emozioni e carattere", u:2 },
  { k:"슬프다", s:["Essere triste"], n:"", c:"Emozioni e carattere", u:2 },
  { k:"아프다", s:["Fare male", "Stare male"], n:"", c:"Salute", u:2 },
  { k:"덥다", s:["Fare caldo"], n:"Irregolare in ㅂ: 더워요", c:"Verbi irregolari", u:2 },
  { k:"춥다", s:["Fare freddo"], n:"Irregolare in ㅂ: 추워요", c:"Verbi irregolari", u:2 },
  { k:"자주", s:["Spesso"], n:"", c:"Avverbi e connettivi", u:2 },
  { k:"그리고", s:["E", "Inoltre"], n:"Connette frasi", c:"Avverbi e connettivi", u:2 }
];

const ORIGINARIE = DATI.length;
const RITIRATI = new Set();
const GEMELLO = {};
let PARTITA_INCORPORATA = {};
