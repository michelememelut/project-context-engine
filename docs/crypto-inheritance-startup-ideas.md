# Eredità crypto: 10 ipotesi di startup con sicurezza open-source verificabile

> Brainstorm — 2026-08-20
> Punto di partenza: "una mail programmata con le chiavi segrete ogni 12 mesi; se non la rischeduli, sei morto".
> Obiettivo: 10 concept distinti, ciascuno con meccanismo crittografico reale, motivo per cui è sicuro,
> motivo per cui può diventare virale, modello di business e rischio principale.

---

## 0. Perché l'idea della mail è giusta nel pattern e sbagliata nel trasporto

Il **pattern** (dead man's switch: se smetti di dare segni di vita, l'eredità si sblocca) è la fondazione
corretta di tutta la categoria. Il **trasporto** (email con le chiavi in chiaro) rompe ogni garanzia:

1. **Le chiavi viaggiano e riposano in chiaro** sui server del provider: chiunque acceda alla casella
   (breach, subpoena, dipendente, phishing dell'erede) svuota il wallet.
2. **Nessuna revoca**: una volta partita la mail, la chiave è compromessa per sempre — anche se eri
   solo in coma, in viaggio, o ti eri dimenticato di rischedulare.
3. **Falso positivo catastrofico**: "ho dimenticato di rischedulare" non significa "sono morto".
   Con questo schema l'errore umano più banale equivale alla perdita totale dei fondi.
4. **Il dead man's switch stesso può morire prima di te**: Google cancella gli account inattivi dopo
   2 anni, i servizi di scheduled email chiudono, il cron job è custodito da qualcuno che devi
   comunque fidarti.

La versione corretta dello stesso identico gesto: quello che viaggia **non è mai la chiave**, ma un
frammento cifrato inutile da solo (Shamir share, ciphertext timelock), e il "timer" è imposto dalla
matematica o dal consenso della chain, non da un cron job su un server altrui. Le idee 3, 4 e 9 qui
sotto sono upgrade diretti della tua intuizione.

---

## Invarianti di sicurezza (ogni idea deve rispettarli tutti)

| # | Invariante | Cosa impedisce |
|---|-----------|----------------|
| I1 | **La startup non può rubare** — mai custodia di materiale sufficiente a spendere | Exit scam, breach interno, subpoena |
| I2 | **La startup può morire senza perdere i fondi** — exit garantito in self-custody, standard aperti | Il paradosso "chi mi garantisce che la startup viva più di me?" |
| I3 | **Un falso segnale di morte non perde fondi** — sempre finestra di veto/challenge che il vivo può annullare con una firma | Eredi impazienti, oracoli corrotti, coma/prigione/telefono perso |
| I4 | **Le chiavi non viaggiano mai in chiaro** — gli eredi ricevono *capacità* (share, ciphertext, quorum), non chiavi, fino all'ultimo istante | L'errore fatale della mail programmata |
| I5 | **Tutto verificabile** — codice FOSS, build riproducibili, descrittori/contratti leggibili on-chain, audit pubblici | "Fidati di noi" |
| I6 | **Rotazione possibile** — cambiare eredi, quote e tempi senza toccare i fondi | Divorzi, litigi, figli che nascono |

---

## Le 10 ipotesi

### 1. Heartbeat — eredità nativa Bitcoin, zero intermediari

**Meccanismo.** Wallet Taproot/miniscript con due percorsi di spesa: (a) il proprietario spende
quando vuole; (b) le chiavi degli eredi diventano valide solo dopo N blocchi di inattività
dell'UTXO (`OP_CHECKSEQUENCEVERIFY`, relative timelock fino a ~455 giorni). Qualsiasi movimento
del proprietario — anche un invio a sé stesso — resetta il timer. Variante avanzata: **multisig a
decadimento** — oggi serve solo la tua chiave; dopo 12 mesi di inattività basta 2-di-3 tra gli
eredi; dopo 24 mesi 1-di-3 più un notaio.

**Perché è sicura e verificabile.** Non c'è azienda, server, oracolo o email: il timer è applicato
dalle regole di consenso di Bitcoin. Il descriptor è uno standard aperto leggibile da qualunque
wallet; l'app è FOSS con build riproducibili. Se la startup sparisce, i fondi restano spendibili
con qualunque software compatibile (Liana di Wizardsardine dimostra già che il meccanismo funziona
— lo spazio per una startup è la UX consumer).

**Perché è virale.** "Il tuo wallet ha un battito cardiaco." Il check-in è letteralmente una
transazione: l'app lo trasforma in un rituale annuale ("rinnova il patto") con notifiche a
escalation. Pitch da una riga: *se non ti muovi per 12 mesi, i tuoi BTC vanno a chi ami — e in
mezzo non c'è nessuno.*

**Business.** App gratuita, fee una tantum sulla configurazione del vault, subscription per
monitoraggio/promemoria multi-canale e per i reset assistiti.

**Rischio killer.** Solo Bitcoin (per asset EVM serve l'idea 4). Il reset richiede una transazione
on-chain: costo e attrito ricorrenti. Utente che dimentica il reset ma è vivo → mitigato dalla
finestra lunga e dall'escalation di notifiche (I3).

---

### 2. Chiavi di Famiglia — Shamir come rituale domestico (SLIP-39)

**Meccanismo.** La seed viene divisa con Shamir Secret Sharing (standard SLIP-39, lo stesso di
Trezor) in 5 share con soglia 3: due agli eredi, una all'avvocato/notaio, una su piastra d'acciaio
in cassetta di sicurezza, una (opzionale e mai sufficiente) alla startup. Nessuna share da sola
rivela un solo bit della chiave. La startup vende il **kit fisico**: carte in acciaio numerate,
buste a prova di manomissione, e una "cerimonia guidata" in app che genera tutto offline/air-gapped.

**Perché è sicura e verificabile.** SLIP-39 è uno standard aperto con test vector pubblici:
qualunque implementazione indipendente ricostruisce la seed, per sempre (I2). La startup non tocca
mai materiale sufficiente (I1). Feature chiave: **fire drill** annuale — l'app guida la famiglia a
verificare che le share siano ancora leggibili e ricostruibili *senza* mai ricomporre la seed su un
device online (verifica su device air-gapped usa-e-getta o via checksum).

**Perché è virale.** È un oggetto fisico, fotografabile, regalabile: "il kit dell'eredità" per la
festa del papà. La cerimonia di consegna delle share è un momento familiare che la gente racconta.
Unboxing su YouTube garantito.

**Business.** Hardware kit (€149–€399), refill, fire drill premium, canale B2B via notai e
private banker.

**Rischio killer.** Collusione di 3 detentori mentre sei vivo → mitigata scegliendo detentori con
interessi non allineati e mettendo una share in banca. Perdita di 3 share su 5 = fondi persi: il
fire drill esiste esattamente per questo.

---

### 3. Lettera del Tempo — la busta che si apre da sola (timelock encryption)

**Meccanismo.** L'upgrade matematico della tua mail programmata. Con la **timelock encryption**
(tlock su drand, il beacon di casualità distribuito della League of Entropy — Cloudflare, EPFL,
Protocol Labs e altri) cifri un file *verso una data futura*: è matematicamente indecifrabile prima,
e si "apre da solo" dopo, senza che nessuno debba inviare nulla. Il flusso: ogni anno cifri una
Shamir share (mai la chiave intera, I4) verso "oggi + 18 mesi" e la consegni agli eredi con
qualunque mezzo, anche insicuro — tanto è un blob cifrato. Se sei vivo, l'anno dopo ruoti il wallet
e consegni una nuova lettera: quella vecchia, quando si aprirà, conterrà una share di una chiave
ormai vuota. Se muori, smetti di ruotare: l'ultima lettera in mano agli eredi si apre alla scadenza.

**Perché è sicura e verificabile.** Niente server da tenere vivo, niente cron job, niente
provider email di cui fidarsi: la segretezza fino alla data X è garantita da crittografia
identity-based sulla soglia del network drand. tlock è open-source con paper pubblico. Il
contenuto è comunque solo una share: anche una decifratura anticipata (drand compromesso) da sola
non spende nulla.

**Perché è virale.** "Una lettera che si apre da sola quando muori" è poesia pura — il marketing
si scrive da solo. Estensione naturale oltre le chiavi: video-messaggi, lettere ai figli per i
loro 18 anni. Il prodotto emotivo trascina quello finanziario.

**Business.** Freemium (1 lettera), subscription per rotazione assistita e lettere illimitate,
API per gli altri player della categoria.

**Rischio killer.** Dipendenza dalla sopravvivenza e onestà di soglia del network drand
(trust-minimized, non trustless) → mitigata combinando con l'idea 2: la lettera contiene 1 share
su 3 necessarie. Richiede disciplina di rotazione annuale → è la stessa UX del "rischedulare la
mail", ma l'errore non è più catastrofico: dimenticare = anticipo, non perdita.

---

### 4. Fontana — il rilascio diluito: eredità come flusso, non come assegno

**Meccanismo.** Il tuo "rilascio diluito", preso sul serio. Vault smart contract (FOSS, audit
pubblici, idealmente verifica formale) con proof-of-life: qualunque transazione del proprietario
resetta il timer. Timer scaduto → si apre una **finestra di challenge di 90 giorni** (notifiche
ovunque; il vivo annulla tutto con una firma, anche da chiave di backup — I3). Solo dopo, il
contratto **non versa un centesimo in blocco**: apre uno *stream* programmabile stile
Sablier/Superfluid — es. 2% al mese a ciascun erede, cliff per età ("niente prima dei 18, flusso
fino ai 30, saldo ai 30"), quote diverse per erede, guardiani familiari (multisig) che possono
mettere in pausa lo stream se un erede è compromesso o sotto ricatto. Beneficiario di fallback
(es. charity) se nessuno reclama entro 10 anni: le monete non muoiono mai.

**Perché è sicura e verificabile.** Il contratto è pubblico: chiunque può leggere on-chain
esattamente chi prende cosa, quando, e che il deployer non ha backdoor. Il rilascio diluito è
anche un **meccanismo di sicurezza**, non solo di buon senso: un attaccante che compromette un
erede ottiene al massimo il flusso di un mese, non il patrimonio; e un diciannovenne non può
bruciarsi tutto in una settimana o farselo rubare da uno scammer in un colpo solo.

**Perché è virale.** "Il tuo testamento ti fa genitore anche dopo." Il configuratore dello stream
(slider: quanto, a chi, da che età, per quanti anni) è uno screenshot che si condivide da solo.

**Business.** Fee percentuale una tantum sul deposito o piccola fee sul flusso; white-label per
wallet e exchange.

**Rischio killer.** Bug nel contratto = perdita totale → serve verifica formale, bounty
massicci, e un design "boring": zero upgradability o upgrade solo via timelock pubblico di 6 mesi.
Copre asset EVM/L2; per Bitcoin nativo resta l'idea 1.

---

### 5. Ultimo Oracolo — la rete che certifica la morte (infrastruttura)

**Meccanismo.** Il problema più duro della categoria non è custodire chiavi: è **provare la morte**
senza fidarsi di una singola azienda. Rete di attestatori indipendenti (notai, anagrafi dove
esistono API, professionisti verificati) che mettono uno **stake** in collaterale. Una claim
"X è deceduto" richiede K-di-N attestazioni con evidenza verificabile (estratto del registro di
morte, hash dell'atto); attestazione falsa → stake bruciato + taglia al whistleblower. L'output è
un "certificato di morte firmato" che qualunque contratto (idea 4), wallet (idea 6) o schema
timelock può consumare. E comunque, sempre, la finestra di veto (I3): il vivo annulla con una
firma, quindi la frode dell'oracolo è economicamente quasi inutile — rischi lo stake per innescare
un timer che la vittima viva spegne con un click.

**Perché è sicura e verificabile.** Incentivi on-chain leggibili da chiunque: quanto stake copre
quale claim, chi ha attestato cosa, storico pubblico di slashing. Protocollo e client FOSS.

**Perché è virale.** Non è virale per i consumatori — è virale per gli *sviluppatori*: è il
"Chainlink della morte", l'infrastruttura che ogni altro player della categoria (incluse le idee
4, 6, 7) integra invece di costruirsi il proprio oracolo.

**Business.** B2B2C: fee per query/attestazione, pagata dai prodotti consumer che la integrano.

**Rischio killer.** Registri di morte con accesso e formati diversissimi per giurisdizione;
partire da 2–3 paesi con anagrafi digitali (con l'Italia e ANPR tra i primi banchi di prova) e
coprire il resto con quorum di attestatori umani professionali.

---

### 6. Quorum Dormiente — MPC dove gli eredi sono co-firmatari latenti

**Meccanismo.** Wallet a firma soglia (MPC/TSS: FROST per Schnorr/Taproot, CGGMP per ECDSA — quindi
funziona su BTC, ETH, SOL, tutto): per l'uso quotidiano firmi 2-di-3 tra device, cloud personale e
share della startup. In parallelo esiste un **quorum ereditario dormiente** (es. 2 eredi +
avvocato) che non può spendere nulla: può solo avviare una **cerimonia di resharing** della chiave
verso di sé — richiesta pubblica, con ritardo obbligatorio di 60–90 giorni, che il proprietario
vivo annulla con una firma qualsiasi (I3). La chiave privata **non esiste mai intera da nessuna
parte**: non alla creazione, non durante la vita, non alla successione.

**Perché è sicura e verificabile.** Protocolli MPC pubblicati e peer-reviewed, client FOSS, share
della startup insufficiente da sola (I1) e rigenerabile se la startup muore: il quorum ereditario +
l'utente possono sempre re-sharare verso un nuovo provider o verso self-custody pura (I2).
Attestazione remota per i nodi server.

**Perché è virale.** "I tuoi eredi sono già dentro il wallet — ma non possono toccarlo finché
respiri." Onboarding degli eredi = ogni cliente ne porta 2–4 (K-factor strutturale). È la social
recovery alla Argent/Vitalik, applicata alla morte.

**Business.** SaaS mensile (è un wallet completo, non solo eredità), tier famiglia, B2B per fondi
e tesorerie con founder-risk.

**Rischio killer.** Complessità: MPC è difficile da implementare bene e difficile da spiegare.
L'audit e la semplicità dei parametri (pochi preset, niente configuratore infinito) sono il
prodotto.

---

### 7. Testamento Ibrido — il layer legale che rende tutto il resto sensato

**Meccanismo.** Verità scomoda: **la successione non la decide lo smart contract, la decide la
legge**. In Italia la quota di legittima è indisponibile: un vault perfetto che dà tutto al gatto
viene impugnato (azione di riduzione) e trasforma gli eredi in nemici del tuo bel contratto — e
l'imposta di successione si applica comunque. La startup: genera automaticamente, per
giurisdizione, il **testamento legalmente valido** (olografo o pubblico via rete di notai
convenzionati) che referenzia descrittori e vault on-chain, istruisce l'esecutore, produce i
documenti per la dichiarazione di successione, e verifica *prima* che lo split programmato nel
contratto rispetti le quote di legittima ("compliance by construction").

**Perché è sicura e verificabile.** Il codice (generatore, template, integrazione vault) è FOSS;
il valore legale sta nei template giurisdizionali validati da studi legali partner e nella rete
notarile. È il pezzo che protegge gli eredi dal rischio peggiore di tutti: avere le chiavi ma
essere fuorilegge, o avere la legge dalla propria parte ma non le chiavi.

**Perché è virale.** Non virale-consumer: virale nel canale professionale. Notai e commercialisti
hanno già oggi clienti con crypto e zero strumenti: dai loro il tool e diventano la tua forza
vendita.

**Business.** Pratiche a ticket alto (€500–€3.000), revenue share con i notai, subscription per
tenere allineati testamento e vault a ogni modifica.

**Rischio killer.** Scala paese-per-paese, lentamente. È il complemento ad alto margine delle
idee 1/4/6, non il prodotto di massa.

---

### 8. Le Tre Chiavi — l'eredità come oggetto fisico open-hardware

**Meccanismo.** Tre (o cinque) dispositivi air-gapped economici e **open-hardware** — niente radio,
niente batteria critica, schema e firmware pubblici e riproducibili — ciascuno custodisce una share
(Shamir o chiave di un multisig 3-di-5), distribuiti geograficamente: casa dell'erede, cassetta di
sicurezza, notaio. Per ricostituire, i dispositivi vanno riuniti fisicamente e il protocollo
on-device impone un **ritardo obbligatorio** pubblicando (via QR relay da un telefono qualsiasi)
un hash-avviso su chain: se qualcuno tenta la ricostituzione mentre sei vivo, ricevi l'allarme e
ruoti il wallet con calma.

**Perché è sicura e verificabile.** Open-hardware = chiunque può verificare che il dispositivo
faccia solo quello che dichiara; nessun singolo luogo, persona o azienda è un punto di
compromissione; l'anti-tamper è la geografia stessa. La startup vende oggetti, non custodisce
nulla (I1); i formati sono standard, ricostruibili senza la startup (I2).

**Perché è virale.** È un **cimelio di famiglia** by design: tre chiavi fisiche, estetica da
heirloom, incisione personalizzata. Si regala, si fotografa, si tramanda. "Le tre chiavi della
famiglia" è un concetto che i nonni capiscono meglio di chiunque.

**Business.** Hardware (€299–€799 il set), edizioni premium, canale banche private e family office.

**Rischio killer.** Logistica hardware = capitale e margini da hardware. Il ritardo-con-allarme
richiede che almeno un erede segua la procedura onestamente → il multisig con quota in banca/notaio
tiene il quorum onesto.

---

### 9. Streak of Life — il dead man's switch gamificato (il cuneo virale)

**Meccanismo.** La tua idea, ripulita di ogni difetto e resa prodotto consumer. App: check-in di
10 secondi al mese (passkey + liveness biometrica sul device, niente biometria sul server). Salti
il check-in → scala di escalation: push → email → SMS → chiamata ai contatti fidati → 60 giorni di
grazia → trigger. Il trigger **non rilascia mai chiavi** — l'app non le ha mai viste (I1, I4):
rilascia i **payload cifrati pre-depositati** (share Shamir dell'idea 2, lettere del tempo
dell'idea 3, istruzioni, la posizione delle Tre Chiavi dell'idea 8) e notifica gli eredi, ciascuno
dei quali decifra il proprio payload con la propria chiave, generata alla loro iscrizione. Tutta la
crittografia è client-side, E2E, codice FOSS.

**Perché è sicura e verificabile.** Zero custody: il server è un timer glorificato che al massimo
consegna blob cifrati a chi erano già destinati. Il breach peggiore possibile = qualcuno riceve in
anticipo dei ciphertext che non può aprire. Confrontalo con la mail programmata: stesso gesto,
danno massimo ridotto da "perdi tutto" a "zero".

**Perché è virale.** Meccanica da streak: "847 giorni vivo 🔥" è morbosamente condivisibile. Ogni
utente **deve** onboardare i propri eredi per configurarsi → K-factor incorporato nel setup, non
appiccicato dopo. Prezzo consumer, tono leggero su un tema pesante: è il TikTok-ready della
categoria.

**Business.** Freemium (1 erede, 1 payload), family plan, upsell verso i vault veri (idee 1/4/6):
è il **prodotto d'ingresso** dell'intero stack.

**Rischio killer.** Da solo è "solo" un layer di consegna: la sicurezza vera sta nei payload
(Shamir/timelock). Va detto onestamente nel prodotto — ed è esattamente il motivo per cui fa da
funnel alle idee più profonde.

---

### 10. Protocollo Aperto — il "Let's Encrypt dell'eredità" (la mossa di categoria)

**Meccanismo.** Il paradosso finale della categoria: *ogni soluzione proprietaria promette di
sopravviverti, ma nessuna startup può prometterlo onestamente* (I2 è il requisito più duro di
tutti). Quindi la mossa più ambiziosa non è un prodotto: è **lo standard**. Un formato aperto di
"inheritance descriptor" — un file portabile e firmato che dichiara eredi, quorum, timelock,
oracoli di morte, stream di rilascio — implementabile da qualunque wallet (Ledger, Trezor, Sparrow,
MetaMask), con reference implementation FOSS, test vector, suite di conformità e un programma di
certificazione gestito da una fondazione no-profit. Come SLIP-39 ha standardizzato il backup, e
Let's Encrypt ha standardizzato TLS, questo standardizza la successione.

**Perché è sicura e verificabile.** È l'unico modello in cui I2 vale *per costruzione*: se lo
standard è ovunque, la morte di qualunque azienda — inclusa la tua — non tocca nessuna eredità.
La verifica è il prodotto: certificazione, audit, test di conformità pubblici.

**Perché è virale.** Virale nell'ecosistema: ogni wallet che lo adotta è distribuzione gratuita;
ogni startup delle idee 1–9 diventa cliente della certificazione invece che concorrente.

**Business.** Modello Linux Foundation/Let's Encrypt: certificazione ai vendor, membership,
coordinatore hosted opzionale e non-custodial come servizio commerciale sopra lo standard gratuito.

**Rischio killer.** Gli standard vincono lentamente e richiedono credibilità tecnica e neutralità.
Si parte con 2–3 wallet partner e i test vector, non con gli annunci.

---

## Tabella comparativa

| # | Idea | Meccanismo core | Trust necessario | Asset | Ruolo nel portafoglio |
|---|------|-----------------|------------------|-------|----------------------|
| 1 | Heartbeat | Timelock consenso Bitcoin | Zero (solo la chain) | BTC | Prodotto core BTC |
| 2 | Chiavi di Famiglia | Shamir SLIP-39 + kit fisico | Detentori delle share | Tutti | Prodotto core universale |
| 3 | Lettera del Tempo | Timelock encryption (drand/tlock) | Soglia del network drand | Tutti | Feature emotiva + upgrade della mail |
| 4 | Fontana | Smart contract + streaming | Correttezza del contratto | EVM/L2 | Prodotto core EVM, "rilascio diluito" |
| 5 | Ultimo Oracolo | Attestatori con stake/slashing | Quorum economico | Tutti | Infrastruttura B2B |
| 6 | Quorum Dormiente | MPC/TSS + resharing con veto | Quorum di share | Tutti | Wallet completo premium |
| 7 | Testamento Ibrido | Template legali + rete notarile | Sistema legale | Tutti | Layer compliance alto margine |
| 8 | Le Tre Chiavi | Open-hardware + geografia + allarme | Quorum fisico | Tutti | Hardware/heirloom |
| 9 | Streak of Life | Dead-man switch zero-custody | Solo per il *timing*, mai per i fondi | Tutti | Cuneo virale / funnel |
| 10 | Protocollo Aperto | Standard + certificazione | Per costruzione: nessuno | Tutti | Mossa di categoria |

## Se dovessi sceglierne una (cioè tre)

La startup vera non è una delle dieci: è una **sequenza**.

1. **Anno 1 — Streak of Life (9)**: costo di build minimo, zero custody quindi zero licenze,
   K-factor strutturale. Compra distribuzione e fiducia.
2. **Anno 2 — Heartbeat (1) + Fontana (4)** come upsell: i soldi veri si spostano nei vault
   non-custodial, BTC ed EVM. La Lettera del Tempo (3) è la feature emotiva che li differenzia.
3. **Anno 3 — Testamento Ibrido (7)** sui clienti alto patrimonio, e pubblicazione del
   **Protocollo Aperto (10)** come strategia open-source: trasforma i concorrenti in
   implementatori e risolve I2 davanti a tutti.

L'Ultimo Oracolo (5) e il Quorum Dormiente (6) sono i due business separati più grandi, da
compagnia infrastrutturale più che da consumer startup.

## Rischi dell'intera categoria (da non rimuovere mai dal pitch)

- **Attacco della chiave inglese da 5$**: la coercizione fisica batte la crittografia. Il rilascio
  diluito (4), i ritardi obbligatori (6, 8) e i guardiani che possono mettere in pausa sono le
  uniche difese reali: rendono il rapimento economicamente stupido.
- **La legge vince sempre** (7): quota di legittima, imposta di successione, AML sugli eredi.
  Ignorarla non è "decentralizzato", è consegnare agli eredi un contenzioso.
- **Falsi positivi**: coma, carcere, burnout, telefono perso non sono morte. Ogni trigger deve
  avere grazia lunga, canali multipli e veto a costo zero per il vivo (I3, sempre).
- **MiCA/custodia**: appena detieni materiale sufficiente a spendere sei un custode con obblighi
  di licenza. Il design non-custodial non è solo etica: è la strategia regolatoria.
- **Longevità**: la domanda che uccide ogni pitch della categoria è "e se fallite?". L'unica
  risposta onesta è I2 + idea 10: standard aperti, exit in self-custody, mai lock-in.
