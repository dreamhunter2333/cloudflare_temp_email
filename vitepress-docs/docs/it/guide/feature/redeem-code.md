# Codici di redenzione {#redemption-codes}

Impostare `ENABLE_REDEEM_CODE = true` per consentire la pagina standalone `/redeem` per la convalida del codice e l'adempimento dei benefici. Pagamento, ordini, inventario e rilascio della carta soggiorno al di fuori di questo progetto. I codici generati in Admin possono essere esportati in una piattaforma di vendita esterna.

Opzionalmente impostare `REDEEM_CODE_URL` alla pagina esterna in cui gli utenti ottengono i codici. La pagina di redenzione nasconde questo link quando la variabile è disattivata.

## Riscattare un codice {#redeem-a-code}

- Apri la pagina di redenzione del sito, inserisci il codice e cercalo.
- Verificare il beneficio e la destinazione prima di confermare.
- Un codice può concedere un ruolo, mailbox che invia crediti o una casella di posta personalizzata.

[![Modulo di redenzione che mostra i tre tipi di beneficio disponibili](/screenshots/redeem-user-en.webp)](/screenshots/redeem-user-en.webp)

## Database {#database}

Eseguire la migrazione del database dalla pagina del database di Admin dopo l'aggiornamento. I file di migrazione e `db/schema.sql` sono la fonte di verità per la struttura della tabella.

Quando Admin crea i codici, il Worker usi `crypto.randomUUID()` generare codici UUID v4 senza un prefisso fisso. `code` memorizza il codice di redenzione caso-sensibile del testo normale in modo che le esportazioni di Admin possono contenere codici utilizzabili. `redeem_type` seleziona il gestore di affari, e `value` è una semplice stringa parsed da quel gestore. Il sistema mantiene `redeemed`, `result`, e il timestamp di redenzione. `result` negozi il JSON risultato di redenzione crittografato con AES-256-GCM utilizzando una chiave derivata da `JWT_SECRET`. Ogni codice richiede un futuro `expires_at`; redenzione e ricupero dei risultati dopo la sua scadenza. `JWT_SECRET` invalida sia le credenziali di indirizzo esistenti che i risultati di redenzione memorizzati.

La piattaforma esterna vende e distribuisce i codici esportati da Admin. Questo progetto non gestisce il pagamento, gli ordini o l'inventario.

## Prestazioni sostenute {#supported-benefits}

### Benefici del ruolo {#role-benefits}

```text
redeem_type = role
value = vip
```

Il ruolo deve esistere `USER_ROLES` e non può essere uguale `ADMIN_USER_ROLE`. La redenzione applica tutti i prefissi, il dominio, il conto indirizzo e l'invio di privilegi configurati per tale ruolo. `prefix: ""` per indirizzi permanenti senza prefisso.

La redenzione rifiuta di sovrascrivere un ruolo esistente che differisce sia dai ruoli predefiniti che da quelli di destinazione, lasciando il codice inutilizzato.Questo controllo si applica anche ai redentori concomitanti di ruoli diversi.

### Invio di crediti {#sending-credits}

```text
redeem_type = send_balance
value = 100
```

Questo aggiunge a `address_sender.balance` per l'indirizzo di destinazione inserito nella pagina di redenzione. Le caselle di posta senza un record di mittente prima ricevono `DEFAULT_SEND_BALANCE` , poi i crediti riscattati; i record esistenti non ricevono di nuovo crediti predefiniti. I crediti appartengono a un indirizzo e-mail. Redemption non riattiva un indirizzo disabilitato da un amministratore.

### casella di posta personalizzata {#custom-mailbox}

```text
redeem_type = address_prefix_once
value = vip
```

`value` accetta lettere e cifre minuscole, o può essere vuoto, e deve lasciare almeno un carattere sotto `MAX_ADDRESS_LEN` per l'ingresso dell'utente. Il modulo di redenzione lo prepone direttamente all'ingresso dell'utente, quindi crea l'indirizzo con il prefisso del sistema disabilitato; si applica ancora il nome di indirizzo configurato regex e l'elenco dei blocchi. `result` La pagina visualizza solo l'indirizzo e le credenziali; non passa a o lega automaticamente la casella di posta. Ulteriori redenzioni prima della scadenza restituiscono lo stesso risultato completo. Se la pulizia di indirizzo temporaneo rimuove la sua riga, il risultato non è più disponibile e il sistema non ricrea l'indirizzo.

## Amministrazioni {#admin}

La pagina di codice di redenzione Admin filtra per un tipo alla volta e mostra colonne di business specifiche di tipo. La generazione di batch ed esportazione utilizzano entrambi il tipo attualmente selezionato. I codici in un lotto condividono il loro valore di beneficio, lo stato abilitato e la scadenza, con un limite di 500 codici v4 UUID per lotto. Dopo la generazione, la pagina scarica un CSV contenente solo quel lotto.

L'esportazione di CSV è limitata anche a un tipo per operazione e contiene codici a testo normale utilizzabili. La finestra di dialogo di esportazione richiede un limite di riga, incappucciato a 10.000.

L'esportazione CSV ordinario può includere JWT di una casella di posta redenta o password.

## API {#api}

| Punto di arrivo | Oggetto |
| --- | --- |
| `POST /redeem_api/query` | Accostare il tipo, il valore e lo stato di un codice |
| `POST /redeem_api/result` | Recuperare il risultato di un codice riscattato inesplorato |
| `POST /redeem_api/redeem` | Creare un indirizzo, aggiornare un ruolo, o aggiungere crediti di invio |

L'indirizzo di bypass, l'utente e l'autenticazione di Admin; il codice stesso è le credenziali aziendali. Una password configurata di accesso al sito prende ancora la priorità. Gli endpoint utilizzano anche i controlli di limitazione della velocità IP e di accesso. Le scritture di affari di ruolo e di credito sono consumate atomicamente una volta. La prima richiesta di indirizzo speciale di successo fissa il suo risultato completo, che rimane riattivabile fino alla scadenza.

La limitazione della velocità IP si applica quando il binding `RATE_LIMITER` è configurato e Cloudflare fornisce l'IP client.

I risultati di query con `POST /redeem_api/result` mentre il codice è abilitato e inesplorato. Ogni risposta contiene `type` e i campi sottostanti.

- `role`: `user_email`, `role`.
- `send_balance`: `address`, `amount`.
- `address_prefix_once`: `address` , `jwt` , `password` (opzionale). La casella di posta deve ancora esistere. Se è stata rimossa, il punto finale del risultato restituisce HTTP 400.

Una nuova richiesta `POST /redeem_api/redeem` restituisce la risposta completa salvata solo per una casella di posta personalizzata che esiste ancora. Il tentativo di riutilizzare un codice già riscattato per un ruolo o per crediti di invio restituisce HTTP 400.

## Aggiunta di tipi di beneficio {#adding-benefit-types}

Per aggiungere un beneficio, registrare un nuovo `redeem_type` maniglia con rigoroso `value` convalida, un'anteprima sicura e la sua logica aziendale. `redeem_codes` tavolo non ha bisogno di cambiare.
