# NOMA — MVP web app

NOMA è una prima versione web installabile (PWA) per scoprire luoghi vicini, salvare preferiti e comporre un itinerario indicativo.

## Funzioni presenti
- Posizione del dispositivo solo dopo consenso esplicito.
- Ricerca di ristoranti/locali, attrazioni, strutture ricettive e alcune attività entro 6 km.
- Schede essenziali, ricerca testuale, filtri, distanza e preferiti persistenti nel browser.
- Mappa interattiva OpenStreetMap con marcatori.
- Itinerario automatico basato su categorie scelte e vicinanza.
- Collegamenti esterni per controllare recensioni, orari, hotel, tour ed indicazioni.
- Shell offline PWA; i risultati richiedono rete.

## Avvio rapido
Per provare l'app su un computer, dalla cartella del progetto avvia un server statico, ad esempio:

```bash
python3 -m http.server 8000
```

Apri `http://localhost:8000` nel browser e consenti la posizione. Per installarla sul telefono come PWA, pubblica la cartella su un hosting HTTPS e apri il link con Safari; usa Condividi → Aggiungi alla schermata Home.

## Privacy
La posizione viene richiesta solo su azione dell’utente. Per mostrare i luoghi vicini, le coordinate vengono inviate al servizio cartografico Overpass; per ricavare il nome della località viene usato il servizio pubblico Photon. I preferiti e la cache dei risultati restano nel browser. Consulta le informative dei rispettivi servizi prima di un uso continuativo.

## Limiti dichiarati dell'MVP
- La pianificazione è automatica e basata su regole locali: non è ancora collegata a un modello AI.
- I dati cartografici OSM non forniscono in modo uniforme recensioni, punteggi, foto, disponibilità o qualità commerciale. L'ordinamento è per distanza, non una classifica dei “migliori”.
- Hotel, guide e tour si aprono su servizi esterni; non vengono effettuate prenotazioni in-app.
- Nessuna verifica in tempo reale di orari o disponibilità.
- La ricerca geografica usa un’istanza pubblica Overpass e il geocoder demo Photon. Sono risorse senza garanzia di disponibilità; il server Photon è pensato per richieste occasionali. Prima del lancio pubblico vanno sostituiti o gestiti con istanze/provider adatti, cache e limiti di richiesta.

## Fonti e licenze
- Dati: © OpenStreetMap contributors, ODbL.
- Mappa: OpenStreetMap tile layer con attribuzione visibile.
- Ricerca luoghi: istanza Overpass di Private.coffee.
- Nome della località: API demo Photon di Komoot, per uso occasionale.
- Consultare i termini dei servizi prima di un uso pubblico/commerciale.
