import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
app.use(express.json({limit:'1mb'}));
app.use(express.static(__dirname));

app.get('/api/health', (_req,res) => res.json({ok:true, aiConfigured:Boolean(process.env.OPENAI_API_KEY), placesRatingsConfigured:Boolean(process.env.GOOGLE_PLACES_API_KEY), version:'1.1.0'}));

app.post('/api/plan', async (req,res) => {
  const {prompt='',location='destinazione indicata',hours=4,preferences=[],places=[]} = req.body || {};
  if (!process.env.OPENAI_API_KEY) return res.status(503).json({error:'AI non configurata'});
  if (!Array.isArray(places) || places.length===0) return res.status(400).json({error:'Nessun luogo disponibile'});
  const safePlaces = places.slice(0,45).map(p=>({id:String(p.id),name:String(p.name||'').slice(0,160),category:p.category,distance_km:Number(p.distance_km)||0,tags:p.tags||{}}));
  const instructions = `Sei NOMA, assistente di viaggio pratico e onesto. Crea un itinerario in italiano. Usa SOLO i luoghi forniti, non inventare attività, prezzi, orari, recensioni o disponibilità. Se la richiesta nomina una città diversa dalla posizione, segnala che i luoghi passati potrebbero non corrispondere e non fingere di aver cercato lì. Ordina tappe sensate, evita spostamenti inutili, rispetta budget/interessi/durata. Restituisci SOLO JSON valido con: title (string), summary (string), stops (array di oggetti {name,time,reason,maps_url}), disclaimer (string). maps_url deve essere un URL Google Maps search costruito dal nome del luogo. Max 7 tappe.`;
  const input = `Richiesta: ${String(prompt).slice(0,1500)}\nPosizione rilevata: ${String(location).slice(0,160)}\nDurata: ${hours} ore\nPreferenze: ${preferences.join(', ')}\nLuoghi candidati: ${JSON.stringify(safePlaces)}`;
  try {
    const response = await fetch('https://api.openai.com/v1/responses', {
      method:'POST', headers:{'Authorization':`Bearer ${process.env.OPENAI_API_KEY}`,'Content-Type':'application/json'},
      body:JSON.stringify({model:process.env.OPENAI_MODEL||'gpt-5.4-mini',instructions,input,text:{format:{type:'json_object'}},max_output_tokens:1400}), signal:AbortSignal.timeout(45000)
    });
    const payload = await response.json();
    if (!response.ok) return res.status(502).json({error:'Il servizio AI non ha risposto correttamente',detail:payload.error?.message||'Errore provider'});
    const output = (payload.output||[]).flatMap(x=>x.content||[]).filter(x=>x.type==='output_text').map(x=>x.text).join('\n');
    const parsed = JSON.parse(output);
    parsed.stops = (parsed.stops||[]).slice(0,7).map(s=>({...s,maps_url:s.maps_url||`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(s.name||'')}`}));
    res.json(parsed);
  } catch (e) { res.status(502).json({error:'Errore durante la creazione del piano',detail:e.message}); }
});

// Google Places is optional: keys remain on the server and are never sent to the browser.
app.post('/api/places', async (req,res) => {
  const {lat,lon,category='all',radius=6000}=req.body||{};
  if (!process.env.GOOGLE_PLACES_API_KEY) return res.status(503).json({error:'Google Places non configurato'});
  if (!Number.isFinite(lat)||!Number.isFinite(lon)) return res.status(400).json({error:'Coordinate non valide'});
  const typeMap={food:'restaurant',see:'tourist_attraction',stay:'lodging',do:'park'};
  const includedType=typeMap[category];
  try {
    const r=await fetch('https://places.googleapis.com/v1/places:searchNearby',{method:'POST',headers:{'Content-Type':'application/json','X-Goog-Api-Key':process.env.GOOGLE_PLACES_API_KEY,'X-Goog-FieldMask':'places.id,places.displayName,places.location,places.rating,places.userRatingCount,places.googleMapsUri,places.primaryTypeDisplayName'},body:JSON.stringify({includedTypes:includedType?[includedType]:['restaurant','tourist_attraction','lodging','park'],maxResultCount:20,locationRestriction:{circle:{center:{latitude:lat,longitude:lon},radius:Math.min(Math.max(radius,500),50000)}}}),signal:AbortSignal.timeout(20000)});
    const data=await r.json(); if(!r.ok)return res.status(502).json({error:'Google Places non disponibile'});
    res.json({places:(data.places||[]).map(p=>({id:p.id,name:p.displayName?.text||'Luogo',lat:p.location?.latitude,lon:p.location?.longitude,rating:p.rating??null,ratingCount:p.userRatingCount??0,mapsUrl:p.googleMapsUri||'',type:p.primaryTypeDisplayName?.text||''}))});
  } catch(e){res.status(502).json({error:e.message});}
});

const port=process.env.PORT||3000;
app.listen(port,()=>console.log(`NOMA listening on :${port}`));
