# NOMA — travel assistant (MVP 1.1)

NOMA è una PWA con backend Node/Express. Include esplorazione dei luoghi OpenStreetMap, mappa, preferiti, link a servizi di prenotazione e un endpoint AI server-side per costruire itinerari da richieste in linguaggio naturale.

## Avvio locale

Requisiti: Node.js 20+.

```bash
cp .env.example .env
# Inserisci OPENAI_API_KEY nel file .env per attivare la pianificazione AI.
npm install
npm start
```

Apri http://localhost:3000. Senza OPENAI_API_KEY l'esplorazione continua a funzionare e il planner mostra un percorso automatico locale; l'AI richiede la chiave.

## Funzioni e stato reale

- **Itinerari AI**: `POST /api/plan`, usa OpenAI Responses API lato server. La chiave non viene esposta nel browser. L'AI può selezionare solo luoghi forniti dal client e non deve inventare orari, prezzi o recensioni.
- **Luoghi e mappa**: ricerca OSM/Overpass esistente, dati aperti con copertura variabile.
- **Recensioni**: link a Google Maps per consultare le recensioni originali. Endpoint `POST /api/places` opzionale integra Google Places con rating e conteggio recensioni quando è configurata `GOOGLE_PLACES_API_KEY`; il frontend MVP continua a usare OSM e non mostra punteggi non verificati.
- **Hotel**: link di ricerca Booking.com con completamento della prenotazione sul sito partner. Disponibilità e prezzi si vedono sul partner; NOMA non conclude la prenotazione.
- **Guide**: link di ricerca GetYourGuide; acquisto sul partner. La loro API richiede accesso partner/tecnico e condizioni di idoneità.
- **Backend e hosting**: Express, endpoint health, configurazione Render inclusa.

## Pubblicazione su Render

1. Carica la cartella su un repository Git (non committare `.env`).
2. Crea un Web Service su Render collegando il repository; Render può usare `render.yaml`.
3. Imposta `OPENAI_API_KEY` e, facoltativamente, `GOOGLE_PLACES_API_KEY` nelle Environment Variables del servizio.
4. Pubblica e apri l'URL HTTPS fornito da Render. Da Safari su iPhone: Condividi → Aggiungi alla schermata Home.

## Integrazioni che richiedono approvazione

Booking.com Demand API richiede registrazione come Managed Affiliate Partner, credenziali API e accordo; il flusso di booking in-app richiede approvazione specifica. GetYourGuide API richiede un account partner e i livelli di accesso dipendono dai requisiti del programma. Per questo la MVP usa link esterni invece di fingere prenotazioni integrate.

## Sicurezza e produzione

- Non mettere mai chiavi API in `index.html`, repository pubblico o app client.
- Prima del lancio: aggiungere rate limiting, logging, privacy policy/GDPR, gestione consenso, monitoraggio costi, cache e provider dati con SLA; sostituire l'istanza pubblica Overpass/Photon con servizi adatti al traffico.
- OSM: © OpenStreetMap contributors, ODbL. Controllare i termini dei provider esterni.
