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

## Compose, risposta e avanti {#compose-reply-and-forward}

- Uso **Invia la mail** per scegliere il mittente, inserire il destinatario e il soggetto, quindi scrivere in testo normale o HTML.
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
