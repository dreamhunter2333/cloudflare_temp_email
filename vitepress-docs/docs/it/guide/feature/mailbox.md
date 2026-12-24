# Passaggio della casella di posta {#mailbox-walkthrough}

## Leggere e trovare la posta {#read-and-find-mail}

- Aprire **Mailbox → Posta in arrivo** e selezionare un messaggio.
- Il mittente, soggetto e anteprima aiutano a distinguere messaggi simili.
- La casella di ricerca filtra la pagina corrente.
- Utilizzare l'impaginazione per posta più vecchia, abilitare l'auto-refresh per i messaggi in arrivo, o selezionare più messaggi per le azioni batch.
- Quando il monitoraggio delle letture è abilitato, il menu del messaggio consente di contrassegnare la posta come letto o non letto.

[![Elenco delle caselle di posta, messaggi selezionati e controlli di lettura](/screenshots/inbox-en.webp)](/screenshots/inbox-en.webp)

- Aprire **Altro** per vedere le azioni dei messaggi disponibili.
- Quando abilitato, **Summarize** produce un riassunto e **Traduttore** traduce il messaggio in atto.
- Uso **Mostra originale** per tornare alla fonte.
- L'estrazione automatica dei codici e dei link è configurata separatamente.

[Estrazione, sintesi e traduzione dell'IA](./ai-extract)

## Notifiche per nuove email {#web-push}

Il permesso viene richiesto solo quando attivi le notifiche nelle impostazioni della casella tramite HTTPS. Su iOS/iPadOS 16.4 o successivi aggiungi il sito alla schermata Home e aprilo da lì. Solo l’ultimo dispositivo attivato per ogni casella riceve le notifiche. L’oggetto, il mittente e il codice estratto o un’anteprima possono apparire sulla schermata di blocco. Tocca per aprire il messaggio. Gli avvisi non recapitati scadono dopo un’ora.

Aggiorna D1 a `v0.0.13`. Genera le chiavi con `npx web-push generate-vapid-keys` e salva la chiave privata con `wrangler secret put VAPID_PRIVATE_KEY`. `ENABLE_WEB_PUSH=true` · `VAPID_PUBLIC_KEY` · `VAPID_SUBJECT=mailto:admin@example.com`

Il collegamento dura fino a 180 giorni, entro la scadenza della casella e dell’abbonamento del browser. Si rinnova aprendo la casella negli ultimi 30 giorni. La disattivazione non riguarda le altre caselle.

## Compose, risposta e avanti {#compose-reply-and-forward}

- Prima di aggiornare, copia le bozze che vuoi conservare. Le versioni precedenti non indicavano a quale casella appartenessero, quindi l’editor non può ripristinarle automaticamente in modo sicuro.
- Uso **Invia la mail** per scegliere il mittente, inserire il destinatario e il soggetto, quindi scrivere in testo normale o HTML.
- Apri **Modelli**, inserisci un nome e seleziona **Salva modello**. Usa lo stesso nome per aggiornare un modello. Quando lo applichi, il mittente e il destinatario rimangono invariati.
  - Le operazioni sui modelli richiedono una verifica online dei permessi. Se il sito disabilita l’invio, puoi eliminare i modelli dalle impostazioni della casella o dalla riga corrispondente nel centro utenti.
  - Oggetto, messaggio e formato vengono salvati solo in questo browser, separatamente per ogni casella. Una casella ricreata con lo stesso indirizzo non eredita i vecchi modelli. I modelli della console di amministrazione sono separati.
  - Se il modello cambia in un’altra scheda mentre confermi la sovrascrittura o l’eliminazione, controlla l’elenco aggiornato e riprova.
  - Le copie locali rimangono dopo la disconnessione o l’eliminazione della casella sul server. Usa **Elimina modello** per rimuoverne una. Cancellando i dati di questo sito nel browser si eliminano tutti i modelli, inclusi quelli delle caselle eliminate, e gli altri dati locali del sito.
- Uso **Rispondi** o **Avanti** nel lettore per iniziare con il messaggio selezionato.
- Check **Inviato** dopo l'invio.
- Il sito ha bisogno di un metodo di invio configurato e la casella di posta ha bisogno di inviare l'accesso.

[Invio della configurazione](../config-send-mail) · [Inviare API](./send-mail-api)

[![Modulo composto che mostra il mittente, crediti rimanenti e redattore](/screenshots/compose-en.webp)](/screenshots/compose-en.webp)

## Attacchi {#attachments}

- Aprire un messaggio per visualizzare i suoi allegati e visualizzare in anteprima le immagini supportate.
- Se l'amministratore configurato S3 o R2, salvare l'allegato dal messaggio, quindi aprire **S3 Attaccamento** per scaricare o eliminare la copia memorizzata.

[Configurazione di archiviazione e esempio illustrato](./s3-attachment)

[![Archiviato l'allegato con il download ed eliminare i controlli](/screenshots/attachments-en.webp)](/screenshots/attachments-en.webp)

## Risposte automatiche {#automatic-replies}

- Aprire **Autorizzante**, abilitare la regola, inserire il nome del display, l'oggetto e la risposta, quindi salvare.
- Lasciare il filtro del mittente vuoto per abbinare tutti i mittenti, o inserire il prefisso richiesto o l'espressione regolare.
- I nuovi messaggi corrispondenti attivano la risposta.

Abilitare `ENABLE_AUTO_REPLY` sulla Worker prima di configurare la regola della casella di posta. Avvolare espressioni regolari in slashes, ad esempio `/@example\.com$/` .

Le risposte automatiche richiedono un Message-ID. Le copie inoltrate internamente saltano la regola di risposta automatica della casella di posta di destinazione.

[![Modulo di risposta automatico e filtro mittente](/screenshots/auto-reply-en.webp)](/screenshots/auto-reply-en.webp)

## Aspetto e layout di lettura {#appearance-and-reading-layout}

- Utilizzare l'intestazione per cambiare il tema o la lingua.
- **Aspetto** controlla la larghezza della divisa, la modalità di elenco a tutta larghezza, le linee di anteprima e l'intervallo di aggiornamento.
- La casella principale e la modalità semplice usano «Precedente» e «Il prossimo» per impostazione predefinita. Attiva **Mostra il numero totale di pagine** in **Aspetto** per richiedere il totale esatto. La casella principale mostra pulsanti numerati su desktop e un campo per il numero di pagina con il totale delle pagine su mobile; la modalità semplice mantiene i pulsanti e mostra la posizione e il totale quando c’è più di un messaggio. Lo stesso comportamento si applica se un Worker precedente restituisce `count`. La preferenza viene salvata nel browser corrente.
- **Modalità semplice** apre un lettore compatto.
- La posta HTML viene visualizzata separatamente dagli stili di pagina.

[![layout Mailbox, anteprime e controlli di aggiornamento](/screenshots/appearance-en.webp)](/screenshots/appearance-en.webp)

[![Vista compatta di un singolo messaggio](/screenshots/simple-en.webp)](/screenshots/simple-en.webp)
