# Configurare Webhook {#configure-webhook}

> [!NOTE]
> Se si desidera utilizzare webhook, si prega di legare `KV` prima e configurare la variabile `worker` `ENABLE_WEBHOOK = true`
>
> Se si desidera webhook per avere più forti capacità di analisi e-mail, fare riferimento [Configurare il lavoratore a utilizzare wasm per la parasing email](./mail_parser_wasm_worker)

## Presupposti {#prerequisites}

È necessario configurare il proprio `webhook service` o utilizzare un `third-party platform` . Questo servizio deve essere in grado di ricevere richieste `POST` e dati di parse `json`.

Questo progetto utilizza [songquanpeng/message-pusher](https://github.com/songquanpeng/message-pusher) come un esempio webhook servizio.

- È possibile utilizzare il servizio fornito da [msgpusher.com](https://msgpusher.com)
- Si può anche self-host il `message-pusher` servizio, fare riferimento al [songquanpeng/message-pusher](https://github.com/songquanpeng/message-pusher)

## Configurazione di Admin Global Webhook {#admin-configure-global-webhook}

![telegramma](/feature/admin-mail-webhook.png)

## Consentire Email per utilizzare Webhook {#admin-allow-email-to-use-webhook}

![telegramma](/feature/admin-webhook-settings.png)

## Configurare Webhook per un'email specifica {#configure-webhook-for-a-specific-email}

![telegramma](/feature/address-webhook.png)

## Filtri postali {#mail-filters}

![Webhook filtro editor](/feature/webhook-filter.webp)

Ogni webhook valuta il proprio filtro in modo indipendente. Un errore ignora solo che webhook; mail storage, blacklist, forwarding e Telegram notifiche non sono influenzate. Non sono necessarie nuove variabili di ambiente o migrazione del database.

L'espressione viene memorizzata in un optional `filter` proprietà a fianco `url`, `headers` e `body`, non all'interno del modello del corpo. `null` filtri preservare il comportamento esistente: inviare ogni messaggio. JSON gli editor utilizzano la stessa struttura:

```json
{
  "filter": {
    "operator": "and",
    "children": [
      { "field": "from", "operator": "regex", "value": "@example\\.com>$", "options": { "flags": "i" } },
      {
        "operator": "and",
        "children": [
          {
            "operator": "or",
            "children": [
              { "field": "subject", "operator": "contains", "value": "ALERT" },
              { "field": "subject", "operator": "regex", "value": "^DOWN\\b", "options": { "flags": "i" } }
            ]
          },
          {
            "operator": "not",
            "children": [{ "field": "text", "operator": "contains", "value": "maintenance" }]
          }
        ]
      }
    ]
  }
}
```

Nell'editor JSON della pagina, inserire solo l'espressione all'interno di `filter` , senza l'involucro esterno `filter`.

La radice e ogni bambino condividono lo stesso tipo di regola selettore: Condizione, E, O, NON. E/O hanno esattamente due slot e NON ne ha uno; i bambini possono essere annidati. I nodi logici iniziano con slot vuoti e le regole incomplete non possono essere salvati.

Disabilitare il webhook conserva l'ultimo filtro salvato, o nessun filtro se non esistesse. Toggling non scarta JSON o bozze visive sulla pagina corrente; riabilitabile per correggere e salvare la bozza.

### Campi e operatori {#fields-and-operators}

| Campo di applicazione | Significato |
| --- | --- |
| `from` | Mittente Parsed, identico a `${from}` in Body, ad esempio `GitHub <notifications@github.com>`; l'uso contiene per corrispondere a un nome o un indirizzo email |
| `to` | Indirizzo di consegna effettivo, non l'Intestazione A |
| `subject` | Argomento principale |
| `text` / `html` | testo normale / HTML; il contenuto assente è una stringa vuota. MIME o contenuti di allegato |
| `header.List-ID`, ecc. | Tutti i valori di un intestazione denominata; i nomi delle intestazioni sono insensibili al caso. |

- `and` / `or` richiedono esattamente due bambini; `not` richiede esattamente uno. I bambini possono essere nidificati, e la radice può anche essere una condizione di campo singola. I bambini non possono essere `null`; utilizzare la nidificazione per combinare tre o più condizioni.
- `regex` utilizza JavaScript nativo `RegExp`, caso sensibile per impostazione predefinita. Opzionale `options.flags`: `i` (caso ignorare), `m` (ancoraggio multilinea), `s` (dot match newline). JavaScript lookahead e backreferences sono supportati; il backend compila e convalida le espressioni su save.
- Il regex nativo non garantisce tempi di esecuzione lineari; i limiti di lunghezza e nodo di regola non eliminano i rischi di backtracking. Worker CPU.
- Per le intestazioni ripetute, qualsiasi valore corrispondente soddisfa la condizione; avvolgerla in `not` richiede tutti i valori da non corrispondere. Le intestazioni mancanti sono liste vuote e non corrispondono ai valori. Dal filtraggio non è l'autenticazione del mittente e non sostituisce SPF/ DKIM /DMARC.
- Limiti: 8 livelli, 100 nodi, 100 caratteri per nome di campo, 500 caratteri per valore. Il frontend controlla solo la struttura, i campi e i tasti di opzione supportati dall'editor; non compila regexes. Il backend convalida la sintassi regex e le bandiere quando salva o controlla le regole.
- I guasti di analisi/valutazione saltano che webhook e registrano un errore; `not` non può trasformare i guasti in partite. Le configurazioni senza filtri mantengono il vecchio percorso. Le variabili e il rendering del corpo esistenti sono invariate.

La rimozione dell'allegato ricostruisce la posta utilizzando il flusso esistente, quindi ripristina tutti gli originali Dalle intestazioni nel loro ordine originale invece di sostituire il SMTP Se il messaggio originale non ha l'intestazione, la linea generata viene rimossa. Manca o non valida Da non impedisce la rimozione dell'allegato, e il filtro di consegna e i controlli di posta memorizzata utilizzano lo stesso `from` e `header.From`. Altre intestazioni, materie e codifica corporea mantengono la loro elaborazione esistente, senza garantire l'uguaglianza byte-for-byte prima e dopo la rimozione; `to` significa sempre l'indirizzo di consegna effettivo.

### Operatori di testo e sensibilità dei casi {#text-operators-and-case-sensitivity}

Scegliere il comportamento corrispondente direttamente dal selettore dell'operatore del filtro; non c'è la casella di controllo separata della sensibilità del caso:

| Case-insensibile (default) | Prestazioni di cassa | Significato |
| --- | --- | --- |
| Parimenti `equals` | Pari (Case sensitive) `equalsCaseSensitive` | Abbina l'intero campo |
| Contiene `contains` | Contiene (Case sensibile) `containsCaseSensitive` | Trova il testo ovunque nel campo |
| Inizia con `startsWith` | Inizia con (Case sensibile) `startsWithCaseSensitive` | Abbina l'inizio del campo |
| Fine con `endsWith` | Termina con (Case sensibile) `endsWithCaseSensitive` | Abbina la fine del campo |

Per esempio, un soggetto di `DOWN service` corrisponde al valore `down` con **Contiene**ma non con **Contiene (Case sensibile)**. Cambiare il valore a `DOWN` corrisponde a entrambi. **Controllare solo → Specificare ID → Controllare solo** nell'area filtro per verificare senza inviare una richiesta webhook.

JSON e il selettore utilizzare gli stessi operatori, senza opzione caso-sensibilità extra. **Contiene (Case sensibile)** condizione direttamente nel JSON editore:

```json
{ "field": "subject", "operator": "containsCaseSensitive", "value": "DOWN" }
```

Gli operatori di testo non accettano `options`. I valori vuoti sono consentiti; per esempio, **Parità** con una stringa vuota corrisponde a un corpo vuoto. `options.flags`Articolo `i` ignorare il caso.

### Test e riutilizzo {#testing-and-reuse}

**Controlla solo** Viene visualizzata una finestra di dialogo dedicata nell'area filtro, con e-mail casuale / selezione ID specificata. Valuta la bozza corrente senza inviare un webhook. È necessario un'email reale e i controlli di proprietà della casella di posta si applicano agli ID selezionati.

L'originale **Test di prova** pulsante e dialogo mantengono il loro comportamento: selezionare in modo indipendente la posta e inviare il webhook configurato **senza applicare filtri**, anche quando il filtro non funziona correttamente o la sua bozza non è valida. Utilizzalo per testare la connettività e il rendering del corpo. Le due azioni hanno la selezione e lo stato di caricamento della posta indipendente. La posta in entrata utilizza ancora il filtro salvato per decidere la consegna.

POST dedicato `/api/webhook/check_filter` e `/admin/mail_webhook/check_filter` accettare solo `{ "filter": expression, "mail_id": optionalMailId }` e ritorno `{ "success": true, "matched": true/false }`. Non è richiesto alcun URL, intestazioni o corpo; non viene inviata alcuna richiesta e non vengono generati link di allegati. `filter` corrisponde a tutta la posta. È richiesta una vera e-mail, e i controlli della casella di posta possono solo leggere le e-mail di quella casella di posta.

Gli errori di parsing JSON nelle impostazioni salvano, regolano i controlli e le prove di consegna utilizzano il gestore di errore globale esistente e restituiscono 500. Valida JSON con una struttura di richiesta non valida restituisce 400.

Esistente `/api/webhook/test` e `/admin/mail_webhook/test` accettare le impostazioni più opzionali `mail_id` e mantenere le loro domande originali e il flusso di consegna, senza leggere o convalidare `filter`. Ritorni di successo `{ "success": true }`; le risposte di guasto di consegna sono invariate. `check_only` parametro. I test casuali senza posta mantengono il contenuto originale del campione; `${to}` nei test di amministrazione rimane `admin@test.com`.

Il modulo backend generico `worker/src/utils/filter.ts` esibizioni `compileFilter(expression, isFieldAllowed, operators)`, convalidare/compilare un'espressione in una funzione che accetta campi string/string-array. Registrare un compilatore di parametri per estendere gli operatori. `common.ts`; controllare i gestori in diretta nelle loro impostazioni webhook esistenti API file e sono recisi direttamente da percorsi. Il frontend generico `FilterEditor.vue` accetta `v-model`, `fields` e `operators` (comprese le definizioni dell'editor di opzioni), senza dipendere dalle API di webhook. `WebhookComponent.vue` configura i campi, gli operatori e la finestra di dialogo di controllo indipendente direttamente, senza un wrapper filtro specifico per webhook. La funzione di test di consegna e la finestra di dialogo esistenti rimangono invariate.

## Esempi di modello Webhook {#webhook-template-examples}

### Spinta Telegram Bot {#telegram-bot-push}

Spingere le notifiche via e-mail chiamando Telegram Bot API direttamente tramite webhook. Adatto per scenari in cui non si desidera implementare l'integrazione completa Telegram Bot o bisogno di un formato di spinta personalizzato.

- **URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL**: `https://api.telegram.org/bot<YOUR_BOT_TOKEN>/sendMessage`
- **Metodo**: `POST`
- **Intestazioni**:

```json
{
    "Content-Type": "application/json"
}
```

- **Corpo**:

```json
{
    "chat_id": "YOUR_CHAT_ID",
    "text": "New Email\nFrom: ${from}\nTo: ${to}\nSubject: ${subject}\nURL: ${url}"
}
```

> [!TIP]
> Per ottenere il vostro `chat_id`: inviare un messaggio al Bot, quindi visitare `https://api.telegram.org/bot<YOUR_BOT_TOKEN>/getUpdates` e cercare il campo `chat.id` nella risposta

### Pulsante di lavoro WeChat {#wechat-work-bot-push}

- **URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL**: `https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=YOUR_KEY`
- **Metodo**: `POST`
- **Intestazioni**:

```json
{
    "Content-Type": "application/json"
}
```

- **Corpo**:

```json
{
    "msgtype": "text",
    "text": {
        "content": "New Email\nFrom: ${from}\nTo: ${to}\nSubject: ${subject}\nURL: ${url}"
    }
}
```

### Discord Webhook Push {#discord-webhook-push}

- **URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL URL**: `https://discord.com/api/webhooks/YOUR_WEBHOOK_ID/YOUR_WEBHOOK_TOKEN`
- **Metodo**: `POST`
- **Intestazioni**:

```json
{
    "Content-Type": "application/json"
}
```

- **Corpo**:

```json
{
    "content": "**New Email**\nFrom: ${from}\nTo: ${to}\nSubject: ${subject}\nURL: ${url}"
}
```

## Formato dati Webhook {#webhook-data-format}

Inserire i link di collegamento direttamente nel testo finale del corpo:

- `${attachmentLinks}`: URL di pianura per tutti gli allegati, uno per linea, senza filtraggio di tipo file.
- `${attachmentMarkdownLinks}`: Link di marcatura `[filename](URL)` per tutti gli allegati, uno per linea, senza filtraggio di tipo file.

Per esempio, `{"content":"Attachments:\n${attachmentMarkdownLinks}"}` . Le liste espanse sono vuote senza allegati o un URL di backend. Il rendering dei collegamenti è determinato dalla piattaforma di ricezione. I pulsanti di prova Webhook supportano anche queste variabili utilizzando gli allegati della email di prova selezionata.

`${attachments}` fornisce un JSON array di tutti gli allegati, ciascuno con `filename`, `mimeType`e `url`. Inserire questo segnaposto direttamente come JSON valore, **senza preventivi**:

```json
{"attachments": ${attachments}}
```

Emissione di esempio: `{"attachments":[{"filename":"a.png","mimeType":"image/png","url":"https://temp-email-api.example.com/open_api/a/123/0/..."}]}` . E-mail senza allegati producono `[]` . Gli URL di aggancio utilizzano BACKEND_URL e possono essere utilizzati direttamente. Gli indici di inserimento sono inclusi nella firma, quindi la modifica di un indice non può concedere l'accesso a un altro allegato. I link sono credenziali di accesso temporanei: utilizzare HTTPS ed evitare di condividerli pubblicamente.

Per ottenere l'url, è necessario configurare lo `FRONTEND_URL` del lavoratore al tuo indirizzo di frontend, o è possibile costruire l'url utilizzando `id` = `FRONTEND_URL + "?mail_id=" + id`

```json
{
    "id": "${id}",
    "url": "${url}",
    "from": "${from}",
    "to": "${to}",
    "subject": "${subject}",
    "raw": "${raw}",
    "parsedText": "${parsedText}",
    "parsedHtml": "${parsedHtml}",
    "attachments": ${attachments},
    "aiExtractType": "${aiExtractType}",
    "aiExtractResult": "${aiExtractResult}",
    "aiExtractResultText": "${aiExtractResultText}"
}
```

Quando è attivata l'estrazione e-mail dell'AI, i modelli webhook possono utilizzare i segnaposto `aiExtractType`, `aiExtractResult` e `aiExtractResultText`.

Fare clic su **Test di prova** per scegliere un'email casuale (default) o specificare un ID e-mail. Mancando le email specificate restituiscono un errore senza cadere indietro a un'email casuale. I test di mailbox possono usare solo le email di quella casella di posta; gli amministratori possono selezionare qualsiasi e-mail. `/api/webhook/test` e `/admin/mail_webhook/test` gli endpoint accettano un intero positivo opzionale `mail_id` nell'organismo di richiesta. Omettendolo conserva selezione casuale. L'interfaccia utente invia questo campo solo per la prova, senza salvarlo nel Webhook configurazione.

Ogni `url` accede direttamente all'endpoint dell'allegato backend. È firmato con `JWT_SECRET` e scade dopo 24 ore. Le firme utilizzano la minuscola di 52 caratteri Base32 con la verifica della firma insensibile e nessuna tronca HMAC-SHA256. I file diversi da PNG, JPEG, GIF o WebP recuperano le immagini vengono servite come download.

Impostare `BACKEND_URL = "https://temp-email-api.example.com"` nella Worker al suo URL di base pubblica (è supportato uno slash di trailing). Non è necessario alcun proxy di frontend. Gli URL di inserimento sono vuoti quando si disattiva; i link di mail-page continuano a utilizzare `FRONTEND_URL` .

Quando `ENABLE_WEBHOOK` è disabilitato, i download degli allegati ritornano 403 anche se la firma non è scaduta. Le richieste non raggiungono la ricerca del database di posta elettronica o i passaggi di analisi. I download di allegati non richiedono KV; il salvataggio e la lettura della configurazione Webhook richiedono ancora KV .
