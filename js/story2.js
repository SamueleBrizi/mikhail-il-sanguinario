/* story2.js — Capitolo II "Sangue Korsak": prologo (diverso per i due finali del primo capitolo), atti, livelli, eventi.
   Formato come story.js. In più: { take: [...], sink: [...] } inserisce battute diverse secondo il finale scelto. */
(function (G) {
  const S = {};

  const deck = { theme: 'deck_dusk', actors: [{ look: 'ivanCap', x: 270, face: -1 }, { look: 'mikhail', x: 232, face: 1 }, { look: 'kolya', x: 208, face: 1 }, { look: 'isabela', x: 300, face: -1 }] };
  const tail = [
    { scene: { theme: 'port_night', actors: [{ look: 'ivanCap', x: 250, face: 1 }, { look: 'mikhail', x: 222, face: 1 }, { look: 'kolya', x: 200, face: 1 }, { look: 'pepe', x: 290, face: -1 }] } },
    ['narr', 'Sal\'Morra. Il porto dove tutto era cominciato. Ivan non lo vedeva da quindici anni.'],
    ['ivanCap', 'La casa è ancora lì. Il tetto no, ma la casa sì.'],
    ['kolya', 'Papà... domani la rimettiamo in piedi. Tutti insieme.'],
    ['narr', 'Ma quella notte, all\'orizzonte, si accesero cento lanterne bianche e rosse.'],
    ['isabela', 'Vele bianche, croce rossa. La Marina Reale.'],
    ['pepe', 'Non vengono a portarci i fiori, ragazzo.']
  ];
  S.prologue = {
    take: [
      { scene: deck },
      ['narr', 'Tre mesi dopo la caduta di Morgrave.'],
      ['narr', 'Il Forziere del Leviatano è stato aperto. L\'oro dei Korsak riempie la stiva, e il nome di Mikhail fa tremare i porti di sette mari.'],
      ['mikhail', 'Il pirata più temuto dei mari. Suona bene, no?'],
      ['ivanCap', 'Suona come una corda al collo, figlio. Più oro hai, più gente ti vuole morto.'],
      ['isabela', 'Ha ragione. Ho visto i manifesti: la tua taglia è la più alta mai offerta dalla Corona.'],
      ['kolya', 'E la Leviatana è ancora mezza rotta dalla battaglia col Requiem. Le toppe tengono per miracolo.'],
      ['ivanCap', 'Allora l\'oro servirà a qualcosa. Ho fatto l\'apprendista maestro d\'ascia, prima di diventare pirata. Vi costruirò una nave come non se ne sono mai viste.']
    ].concat(tail),
    sink: [
      { scene: deck },
      ['narr', 'Tre mesi dopo la caduta di Morgrave.'],
      ['narr', 'Il Forziere del Leviatano giace in fondo all\'Abisso. Mikhail l\'ha affondato con le sue mani.'],
      ['mikhail', 'Nessuno ci crede, papà. Dicono che l\'abbiamo nascosto. Che siamo ricchi sfondati.'],
      ['ivanCap', 'Il mare ama le leggende più della verità. E una leggenda vale una taglia enorme.'],
      ['isabela', 'Ho visto i manifesti: la tua taglia è la più alta mai offerta dalla Corona. Per un tesoro che non abbiamo.'],
      ['kolya', 'E la Leviatana è mezza rotta dalla battaglia col Requiem. Non abbiamo nemmeno i soldi per le toppe.'],
      ['ivanCap', 'I soldi non servono, se sai lavorare il legno. Ho fatto l\'apprendista maestro d\'ascia, prima di diventare pirata. Una nave ve la costruisco io.']
    ].concat(tail)
  };

  S.acts = {
    1: [['narr', 'ATTO II — La figlia di Morgrave.']],
    2: [['narr', 'ATTO III — La Corona Nera.']],
    3: [['narr', 'ATTO IV — Sangue Korsak.']],
    4: [['narr', 'ATTO V — L\'ultima flotta.']]
  };

  S.levels = {
    1: { l: [['narr', 'ATTO I — Il prezzo del tesoro.'], ['ufficialeM', 'Per ordine della Corona: chi ha dato rifugio ai Korsak sarà impiccato all\'alba!'], ['mikhail', 'Stanno legando i pescatori. Gente che ci ha dato da mangiare quando eravamo bambini.'], ['ivanCap', 'Allora andiamo a slegarli. Uno per uno. Poi tutti alla Leviatana.']],
      o: [['narr', 'La Leviatana scivola fuori dal porto di Sal\'Morra, tra le palle di cannone.'], ['ivanCap', 'Quindici anni per tornare a casa, e una notte sola per perderla di nuovo.'], ['mikhail', 'Non l\'abbiamo persa. L\'abbiamo solo lasciata indietro. Ci torneremo.']] },
    2: { l: [['yara', 'Tre cutter a dritta, un brigantino dietro di loro. E più in là... una fregata.'], ['tobias', 'La Leviatana non regge una battaglia lunga, capitano. Le toppe di Kolya si staccano già.'], ['kolya', 'Ehi! Le mie toppe sono perfette. È il resto della nave che cade a pezzi.'], ['mikhail', 'Allora apriamoci un varco in fretta. Fuoco a volontà!']],
      o: [['tobias', 'Siamo fuori dal blocco. Ma la nave imbarca acqua da tre falle.'], ['yara', 'C\'è un\'isola di pescatori a mezza giornata. Possiamo fermarci lì a riparare.']] },
    3: { l: [['narr', 'L\'isola dei pescatori. Un villaggio di capanne, reti stese ad asciugare... e troppe facce nuove al porto.'], ['isabela', 'Quelli non sono pescatori. Guardate le armi. Cacciatori di taglie.'], ['ivanCap', 'Il villaggio è oltre la scogliera. Se arrivano prima loro, bruciano tutto per stanarci.']],
      o: [{ scene: { theme: 'beach_night', actors: [{ look: 'yara', x: 280, face: -1 }, { look: 'ivanCap', x: 236, face: 1 }, { look: 'mikhail', x: 210, face: 1 }] } },
        ['yara', 'Ivan. Adesso che non c\'è nessuno da ammazzare... parliamo.'],
        ['ivanCap', 'Sei la figlia di Selma. Hai i suoi occhi.'],
        ['yara', 'Non pronunciare il suo nome. Mia madre ti ha seguito fino all\'Abisso e tu sei tornato. Lei no.'],
        ['ivanCap', 'Ho cercato di riportarla indietro. Morgrave ci ha presi tutti e due. Io sono sopravvissuto. Non so perché io e non lei.'],
        ['yara', 'Credevo che mi sarebbe bastato vederti in faccia. Invece no. Non riesco a stare sulla stessa nave con te.'],
        ['mikhail', 'Yara... sei parte di questa ciurma. Sei mia amica.'],
        ['yara', 'Lo so, capitano. Per questo me ne vado prima di fare qualcosa di cui mi pentirei.'],
        ['yara', 'Le correnti mi riporteranno da voi, prima o poi. Le correnti riportano sempre tutto.'],
        ['narr', 'Yara prese una barca dei pescatori e sparì nella notte. Nessuno provò a fermarla.']] },
    4: { l: [['ivanCap', 'Questa baia... la conosco. Qui c\'era il cantiere del vecchio Hamsun. Ci ho imparato il mestiere, a quindici anni.'], ['kolya', 'Adesso c\'è una banda di contrabbandieri. E stanno usando i tuoi attrezzi come legna da ardere.'], ['ivanCap', 'Le mie pialle. I miei scalpelli. Recuperiamoli, prima che li brucino.']],
      o: [['ivanCap', 'Bacini, gru, una forgia ancora buona. Con un po\' di lavoro, questo posto torna a vivere.'], ['mikhail', 'Un covo. Il nostro covo.'], ['ivanCap', 'E un cantiere. Portatemi legname, ferro, tela e polvere, e la Leviatana diventerà la nave più temuta dei sette mari.'], ['tobias', 'Ti do una mano io, vecchio. Ho rattoppato navi per tutta la vita.'], ['ivanCap', 'Allora mettiamoci al lavoro, gigante.']] },
    5: { l: [['pepe', 'Ragazzo... c\'è una cosa che devo fare. Da solo, con tuo padre. Ma prima ho bisogno di un posto dove farla.'], ['mikhail', 'Dove ci porti, Pepe?'], ['pepe', 'A Tarsa. Ho comprato una taverna lì, anni fa, coi soldi di... beh. Coi soldi sbagliati. Adesso la vogliono i cacciatori di taglie.']],
      o: [{ scene: { theme: 'desert_night', actors: [{ look: 'pepe', x: 268, face: -1 }, { look: 'ivanCap', x: 232, face: 1 }] } },
        ['ivanCap', 'Bella taverna, Pepe. Profuma di brodo, come la cambusa della mia vecchia nave.'],
        ['pepe', 'L\'ho chiamata «Il Vento Nero». Per non dimenticare quello che ti ho fatto.'],
        ['ivanCap', 'Hai detto a Morgrave dove trovarmi. Lo so da quindici anni. Ho avuto tempo per pensarci, in quella cella.'],
        ['ivanCap', 'E ho capito una cosa: avevi paura. La paura fa fare cose orribili anche agli uomini buoni.'],
        ['pepe', 'Non merito il tuo perdono, Ivan.'],
        ['ivanCap', 'No. Ma te lo do lo stesso. Hai protetto i miei figli quando io non c\'ero. Siamo pari, vecchio amico.'],
        ['pepe', '...Allora resto qui. La mia guerra è finita, ragazzo. Ma questa taverna sarà sempre il vostro porto.'],
        ['mikhail', 'Ci mancherà il tuo brodo, Pepe.'],
        ['pepe', 'E chi ha detto che non lo avrete? Passate quando volete: per voi la cucina è sempre aperta.']] },
    6: { l: [['isabela', 'Convoglio della Marina in rotta verso l\'arsenale. Brigantini, una fregata... e un vascello a tre ponti di scorta.'], ['ivanCap', 'Quelle stive sono piene di legname reale. Il migliore rovere del regno.'], ['mikhail', 'Sarebbe un peccato lasciarlo alla Marina. All\'arrembaggio... dei loro rifornimenti!']],
      o: [['kolya', 'Guardate qua! Nella cabina del capitano c\'erano dei disegni. Cannoni corti, grossi così!'], ['ivanCap', 'Carronate. A bruciapelo spaccano uno scafo in due. Con questi progetti posso montarle sulla nostra nave.']] },
    7: { l: [['narr', 'Una spiaggia nera. Fuochi accesi. E un uomo enorme seduto ad aspettarli.'], ['grimm', 'Mikhail Korsak. Ti ho seguito da Sal\'Morra fin qui. Non scappa nessuno a Grimm il Segugio.'], ['mikhail', 'Non sto scappando. Sono venuto a cercarti io.'], ['grimm', 'Bene. La tua testa vale centomila dobloni. Quella di tuo padre... beh, quella me l\'hanno chiesta gratis.'], ['ivanCap', 'Gratis? E chi te l\'ha chiesta?'], ['grimm', 'Battimi, vecchio, e forse te lo dico.']],
      o: [['grimm', 'Basta... basta. Hai vinto. Prendi la lettera, è nella mia giacca.'], ['mikhail', '«Trova Ivan Korsak. Portamelo vivo. Il figlio puoi ucciderlo.» Firmato... L.K.'], ['ivanCap', '...No. Non può essere.'], ['kolya', 'Papà? Chi è L.K.?'], ['ivanCap', 'Grimm, dove dovevi consegnarmi?'], ['grimm', 'Al faro di Capo Nero. Lì aspetta la sua gente. Le vele nere della Corona Nera.']] },
    8: { l: [['ivanCap', 'Il faro di Capo Nero. Da ragazzi ci arrampicavamo lassù, io e...'], ['isabela', 'Ivan, ci stai nascondendo qualcosa. Da quando hai letto quella lettera non parli più.'], ['ivanCap', 'Prima voglio vedere con i miei occhi. Poi vi dirò tutto. Promesso.']],
      o: [{ scene: { theme: 'deck_dusk', actors: [{ look: 'ivanCap', x: 250, face: 1 }, { look: 'mikhail', x: 222, face: 1 }, { look: 'kolya', x: 200, face: 1 }, { look: 'lev', x: 320, face: -1 }] } },
        ['narr', 'Dalla cima del faro, sul mare, si vede una nave nera con le vele orlate d\'oro. Sul ponte, un uomo alza il cannocchiale.'],
        ['lev', 'Ivan. Fratellino. Sapevo che saresti uscito dall\'Abisso, prima o poi. Sei sempre stato testardo.'],
        ['ivanCap', 'Lev.'],
        ['mikhail', 'Fratello?! Papà, questo è...'],
        ['ivanCap', 'Lev Korsak. Mio fratello maggiore. Vostro zio.'],
        ['ivanCap', 'Quindici anni fa non fu Pepe a vendermi a Morgrave. Pepe disse solo dove trovarmi. Fu Lev a pagare Morgrave perché mi prendesse.'],
        ['lev', 'E avrei pagato il doppio. Il Forziere spettava a me, Ivan. La mappa l\'avevo trovata io. Tu mi hai rubato tutto: la mappa, la nave... e lei.'],
        ['kolya', 'Lei chi?'],
        ['lev', 'Chiedilo a tuo padre, ragazzino. Ci vediamo presto, nipoti. La Corona Nera e la Marina Reale vi stanno già cercando. Insieme.'],
        ['narr', 'La nave nera vira e scompare oltre il capo.'],
        ['mikhail', 'Papà. Ci devi delle risposte.'],
        ['ivanCap', 'Le avrete. Tutte. Ma prima prepariamo la nave: Lev non combatte mai da solo.']] },
    // ================= ATTO II =================
    9: { l: [['narr', 'Le carte di Ivan parlano di un\'isola dove la nebbia non si alza mai. Lev ci passa per rifornirsi.'], ['isabela', 'Silenzio. Avete sentito? Una campana. In mezzo alla nebbia.'], ['ivanCap', 'È la campana del Requiem. L\'ho sentita per quindici anni in cella. Non può essere.'], ['mikhail', 'Il Requiem è in fondo al mare. Chiunque la stia suonando, vuole farci paura.'], ['kolya', 'Beh, ci sta riuscendo benissimo.']],
      o: [['narr', 'Una bomba di fumo. Quando la nebbia si dirada, la donna dai capelli bianchi è sparita.'], ['isabela', 'Quella maschera d\'argento... l\'aveva Morgrave.'], ['ivanCap', 'Morgrave aveva una figlia. Lo diceva sempre, in cella: «Un giorno Saskia vendicherà ogni torto fatto ai Vane».'], ['mikhail', 'Allora ce la ritroveremo davanti. E la prossima volta non scapperà.']] },
    10: { l: [['narr', 'Porto Salice. La Marina ha chiuso il quartiere basso: dicono che ci sia la febbre gialla.'], ['tobias', 'Hanno rinchiuso i malati nelle gabbie come bestie. E là, sul patibolo...'], ['isabela', 'Un uomo col camice. Lo impiccano perché ha curato dei pirati feriti. Lo conosco di nome: il dottor Abel Fenn. Il miglior medico della flotta.'], ['ivanCap', 'Un medico a bordo vale più di dieci cannoni. Ma prima i malati: non lasceremo morire nessuno in gabbia.']],
      o: [{ scene: { theme: 'deck_day', actors: [{ look: 'fenn', x: 270, face: -1 }, { look: 'mikhail', x: 232, face: 1 }, { look: 'ivanCap', x: 208, face: 1 }] } },
        ['fenn', 'Avete liberato i malati prima di venire a prendere me. Strani pirati, voi Korsak.'],
        ['mikhail', 'Ci serve un medico. E a te serve una nave che non ti impicchi.'],
        ['fenn', 'Condizioni, capitano: niente torture, niente prigionieri lasciati a morire. E le mie medicine non si toccano.'],
        ['ivanCap', 'Mi sembrano condizioni da uomo onesto.'],
        ['fenn', 'Onesto? No, signor Korsak. Solo uno che ha visto morire troppa gente. Affare fatto.']] },
    11: { l: [['narr', 'Al largo, nella nebbia, una nave nera con le vele grigie. Sulla prua, una polena a forma di donna che piange.'], ['ivanCap', 'Il Lamento. La nave gemella del Requiem. Morgrave la costruì per la moglie.'], ['saskia', 'Korsak! Mio padre è affondato per colpa vostra. Adesso affonderete voi!'], ['mikhail', 'Tuo padre affondava navi piene di innocenti. Ma se vuoi combattere... combattiamo!']],
      o: [['narr', 'Il Lamento si inclina, brucia, e affonda. Una scialuppa si allontana nella nebbia.'], ['kolya', 'È scappata di nuovo! Ma come fa?!'], ['fenn', 'Ha perso la nave. Una donna senza nave è una donna senza casa. Tornerà, e sarà ancora più arrabbiata.'], ['kolya', 'Nella stiva del Lamento c\'erano dei progetti: mortai da nave! Papà, li sai costruire?'], ['ivanCap', 'Dammi una forgia e una settimana.']] },
    12: { l: [['narr', 'Porto Balena, nel Nord. Qui si cacciano i leviatani piccoli e si beve grappa di foca.'], ['ivanCap', 'Ci serve un uomo forte, ora che le battaglie si fanno dure. Qui c\'è il più forte del Nord.'], ['tobias', 'Più forte di me? Voglio proprio vederlo.'], ['narr', 'In fondo al porto, su una piattaforma di ghiaccio, un gigante dai capelli rossi aspetta. Intorno, i suoi fratelli di caccia.'], ['mikhail', 'Bram l\'Arpione. Dicono che salga solo sulla nave di chi lo batte.']],
      o: [['bram', 'Ahahah! Da vent\'anni nessuno mi metteva a terra! Mi avete battuto in tanti, ma vi siete battuti insieme. Come una vera ciurma.'], ['bram', 'Bram va dove va la ciurma che lo batte. Questa è la legge del Nord.'], ['tobias', 'Benvenuto, gigante. Finalmente qualcuno che non devo guardare dall\'alto.'], ['bram', 'E tu sei il piccoletto? Mi piaci.']] },
    13: { l: [['narr', 'Ras Kalé. Il mercato degli schiavi più grande del Sud. Le voci della taverna di Pepe erano vere.'], ['tobias', 'Quella gente in catene... parlano la mia lingua. Vengono dal mio villaggio.'], ['tobias', 'Capitano. Ricordi la mia condizione, il giorno che sono salito sulla tua nave? Niente catene.'], ['mikhail', 'Me la ricordo. Oggi non ne resterà neanche una.']],
      o: [{ scene: { theme: 'beach_night', actors: [{ look: 'tobias', x: 270, face: -1 }, { look: 'mikhail', x: 232, face: 1 }, { look: 'schiavoT', x: 300, face: -1 }] } },
        ['tobias', 'Duecento persone, capitano. Bambini, vecchi. La mia gente. Qualcuno deve riportarli a casa.'],
        ['mikhail', 'E quel qualcuno sei tu.'],
        ['tobias', 'Prendo la nave di Krell. La chiamerò «Catena Spezzata». Il viaggio è lungo: mesi, forse un anno.'],
        ['ivanCap', 'Prendi anche questi attrezzi. Una nave senza carpentiere affonda al primo temporale.'],
        ['tobias', 'Grazie, vecchio. Capitano... quando avrai bisogno di me, manda a dire. Verrò. Lo giuro sulle catene che mi hai tolto.'],
        ['narr', 'All\'alba, la Catena Spezzata salpò verso sud. Bram restò a guardarla finché non fu un puntino.']] },
    14: { l: [['isabela', 'Il forte di San Elmo. Qui la Marina tiene gli ordini di flotta. Se scopriamo chi comanda la caccia, sapremo come ci muoveranno contro.'], ['isabela', 'Conosco il forte. Ci ho prestato servizio, da cadetta.'], ['mikhail', 'Allora guidaci tu.']],
      o: [['isabela', '«Per ordine dell\'Ammiraglio Rodrigo Ortega: la Flotta Reale collaborerà con il signor L. K. fino alla cattura dei fratelli Korsak.»'], ['isabela', 'Ortega... Rodrigo Ortega.'], ['mikhail', 'Isabela? Lo conosci?'], ['isabela', 'È mio padre.'], ['narr', 'Nessuno parlò per un lungo momento.'], ['isabela', 'Mi ha mandata all\'accademia a dieci anni. Quando ho disertato ha detto che sua figlia era morta. E ora prende ordini da un pirata.'], ['ivanCap', 'Da Lev nessuno prende ordini, ragazza. Lev compra le persone, una alla volta. Bisogna solo capire che prezzo ha pagato per tuo padre.']] },
    15: { l: [['narr', 'La fregata Intrepida guida il blocco intorno alle isole del Sud. Finché resta a galla, nessuno passa.'], ['bram', 'Una nave grossa. Bram ama le prede grosse.'], ['fenn', 'Io amo restare vivo. Cercate di non farmi fare troppi punti di sutura oggi.']],
      o: [['narr', 'L\'Intrepida affonda. Fra i rottami, un baule di ufficiale con dentro una mappa.'], ['kolya', 'C\'è un\'isola segnata con una croce nera e una scritta: «V.»... Vane?'], ['ivanCap', 'L\'isola dove Morgrave diceva di voler essere sepolto. Se Saskia è da qualche parte, è lì.']] },
    16: { l: [['narr', 'Un\'isola di rocce viola, battuta dal vento. In cima, una tomba senza corpo: il mare non l\'ha mai restituito.'], ['saskia', 'Siete venuti fin qui. Sulla tomba di mio padre.'], ['mikhail', 'Siamo venuti a parlarti, Saskia. Non a combattere.'], ['saskia', 'Io invece sono venuta a combattere. Prendete le armi!']],
      o: [{ scene: { theme: 'abyss_isle', actors: [{ look: 'saskia', x: 280, face: -1 }, { look: 'mikhail', x: 236, face: 1 }, { look: 'ivanCap', x: 210, face: 1 }] } },
        ['saskia', 'Avanti. Finitemi. È quello che fate voi Korsak, no?'],
        ['ivanCap', 'Tuo padre teneva un diario, in cella. Me lo leggeva per tormentarmi. Sai cosa c\'era scritto? «L.K. paga bene. L.K. vuole Ivan vivo.»'],
        ['ivanCap', 'Fu mio fratello Lev a pagare tuo padre. Morgrave era un mostro, sì. Ma era il mostro di Lev.'],
        ['saskia', '...Dentro la tomba ci sono le sue lettere. Non le ho mai lette. Non ci riuscivo.'],
        ['narr', 'Saskia aprì la tomba. Le lettere erano lì, legate con un nastro nero. Tutte firmate L.K.'],
        ['saskia', 'Ha usato mio padre come un cane. E quando il cane è morto, ha comprato la Marina.'],
        ['saskia', 'Va bene, Korsak. Navigo con voi. Ma ho due condizioni.'],
        ['saskia', 'La prima: non chiamatemi mai «la figlia di Morgrave». La seconda: quando Lev cadrà, l\'ultimo colpo è mio.'],
        ['mikhail', 'La prima te la concedo subito. Sulla seconda... ne parleremo quel giorno.'],
        ['saskia', 'Mi basta. Per ora.']] },
    // ================= ATTO III =================
    17: { l: [['narr', 'ATTO III — La Corona Nera.'], ['saskia', 'Conosco i rifugi di Lev: mio padre ci portava i suoi prigionieri. Il primo è nella giungla di Mabura.'], ['ivanCap', 'Colpiamolo dove fa male: le scorte. Senza viveri e polvere, la Corona Nera non salpa.'], ['bram', 'Bruciare? A Bram piace bruciare.']],
      o: [['fenn', 'Bel falò. Lev non ne sarà contento.'], ['saskia', 'Lev non è mai contento. Ma stavolta sarà anche preoccupato.'], ['narr', 'Quella notte, Fenn restò a lungo a guardare il fumo all\'orizzonte. Non disse una parola.']] },
    18: { l: [['narr', 'Le vele nere della Corona escono dalla nebbia. Una flotta intera, a caccia di chi ha bruciato le scorte.'], ['ivanCap', 'Brigantini, fregate... Lev ha speso una fortuna.'], ['mikhail', 'Allora facciamogliela perdere tutta.']],
      o: [['kolya', 'Nella stiva della fregata c\'erano dei barili di olio di balena e dei progetti: palle incendiarie!'], ['bram', 'Olio di balena! Puzza di casa.'], ['ivanCap', 'Con queste, le vele nere bruceranno come carta.']] },
    19: { l: [['saskia', 'Il vulcano di Ignar. Lev ci tiene la sua polveriera: abbastanza polvere per armare cento navi.'], ['fenn', 'Un vulcano e una polveriera. Chi è il genio che ha avuto questa idea?'], ['kolya', 'Io dico che è un\'idea fantastica. Per farla saltare.']],
      o: [['narr', 'Le esplosioni si sentono fino al mare. Metà dell\'arsenale di Lev è sparita in una notte.'], ['kolya', 'Nel deposito c\'erano i progetti di un galeone! Tre alberi, papà!'], ['ivanCap', 'Questi sono i disegni della Corona Nera, la nave di Lev. Ora so come è fatta. E so come costruirne una migliore.']] },
    20: { l: [['narr', 'L\'isola delle Lanterne. Si sono fermati per la notte a fare acqua.'], ['saskia', 'Mikhail. Il dottore è sceso dalla nave mezz\'ora fa. Da solo. Con una lanterna.'], ['mikhail', 'Fenn? Dove va a quest\'ora?'], ['isabela', 'Seguiamolo. Senza farci vedere.']],
      o: [{ scene: { theme: 'jungle_dusk', actors: [{ look: 'mikhail', x: 220, face: 1 }, { look: 'saskia', x: 196, face: 1 }] } },
        ['narr', 'Dal molo, nella notte, si vede una scialuppa con le bandiere della Corona Nera. Fenn sale a bordo senza voltarsi.'],
        ['saskia', 'Lo sapevo. Un medico della Marina che finisce sul patibolo proprio quando passate voi... troppo comodo.'],
        ['mikhail', 'No. Non ci credo. Ci ha curati per mesi. Ha salvato Bram due volte.'],
        ['saskia', 'Anche mio padre era gentile, quando gli conveniva.'],
        ['mikhail', 'Torniamo al covo. Subito. Se Fenn sa dov\'è il cantiere... lo sa anche Lev.']] },
    21: { l: [['narr', 'All\'alba, nella baia del covo. Troppo silenzio.'], ['ivanCap', 'I gabbiani non volano. Brutto segno.'], ['kolya', 'Navi! Navi all\'imboccatura della baia! La Marina... e le vele nere!']],
      o: [['narr', 'Il cantiere è salvo. Ma la baia è chiusa da due flotte, e la nave è ferita.'], ['ivanCap', 'Non reggeremo un assedio. Dobbiamo uscire stanotte, con il buio.'], ['mikhail', 'Passando in mezzo a loro?'], ['ivanCap', 'Passando in mezzo a loro. E pregando che il vento sia dalla nostra.']] },
    22: { l: [['narr', 'Notte. La nave scivola fuori dalla baia a vele spiegate. Poi un razzo illumina il cielo.'], ['saskia', 'Ci hanno visti! È la Corona Nera, la nave di Lev in persona!'], ['ivanCap', 'Non combattere, Mika. Corri. Quella nave ha il doppio dei nostri cannoni.']],
      o: [['narr', 'La Corona Nera resta indietro. Ma la nave imbarca acqua, e c\'è un solo approdo vicino: Porto Varo.'], ['kolya', 'Se attracchiamo lì ci troveranno in un giorno.'], ['ivanCap', 'Lo so. Ma da Porto Varo parte un sentiero verso le montagne. Con un ponte di pietra. Se passiamo il ponte, siamo salvi.']] },
    23: { l: [['narr', 'Porto Varo. Gli uomini della Corona sono già nelle strade.'], ['ivanCap', 'Il ponte di pietra è in fondo alla città. Dobbiamo arrivarci tutti insieme. E nessuno si ferma, qualunque cosa succeda.'], ['mikhail', 'Papà, perché lo dici così?'], ['ivanCap', 'Perché sono vecchio, figlio. E i vecchi sanno quando arriva la tempesta.']],
      o: [{ scene: { theme: 'port_night', actors: [{ look: 'ivanCap', x: 250, face: 1 }, { look: 'mikhail', x: 206, face: 1 }, { look: 'lev', x: 310, face: -1 }] } },
        ['narr', 'Sul ponte, gli uomini della Corona arrivano da ogni lato. Troppi.'],
        ['ivanCap', 'Mika, porta tutti dall\'altra parte. Io tengo il ponte.'],
        ['mikhail', 'No! Non ti lascio un\'altra volta!'],
        ['ivanCap', 'Mi hai già ritrovato una volta. Mi ritroverai ancora. Vai!'],
        ['narr', 'Ivan taglia le corde del ponte alle spalle dei figli. Il ponte crolla nel burrone. Ivan resta dall\'altra parte, solo.'],
        ['lev', 'Fratellino. Quanto tempo.'],
        ['ivanCap', 'Lev. Sei invecchiato male.'],
        ['lev', 'Portatelo alla Rocca. E tenetelo vivo: voglio che veda i suoi figli morire.'],
        ['kolya', 'PAPÀ!'],
        ['narr', 'Dall\'altra parte del burrone, la ciurma guarda le torce della Corona allontanarsi nella notte.']] },
    24: { l: [['narr', 'La giungla di Mabura. Saskia ha seguito le tracce della Corona fino a un vecchio accampamento.'], ['saskia', 'Qualcuno è rimasto indietro. Qualcuno che Lev non vuole più tra i piedi.'], ['fenn', 'Speravo che sareste stati voi a trovarmi. Lev mi ha pagato e poi mi ha lasciato qui a marcire. Non sa che ho ancora le mie medicine. E i miei veleni.'], ['mikhail', 'Perché, Fenn? Ti fidavi di noi. Noi ci fidavamo di te.'], ['fenn', 'Il villaggio di Porto Salice, quello che avete liberato. Avevano bisogno di medicine che solo la Corona poteva comprare. Ho fatto un patto. Un patto sbagliato.'], ['bram', 'Bram ti ha fatto ridere tutte le sere. E tu lo hai venduto.'], ['fenn', 'Allora finiamola, gigante.']],
      o: [['fenn', '...Basta. Avete vinto. Come sempre, voi Korsak.'], ['mikhail', 'Dov\'è mio padre?'], ['fenn', 'Alla Rocca Nera, sull\'isola di Korsgrad. La fortezza di Lev. Nessuno ne è mai uscito.'], ['fenn', 'Lev non vuole solo il tesoro, ragazzo. Vuole che vostro padre gli dica dove ha nascosto... lei. Vostra madre.'], ['kolya', 'Nostra madre è morta. Ce l\'ha detto papà.'], ['fenn', 'Sì? Allora chiedetevi perché Lev la cerca ancora.'], ['narr', 'Lasciarono Fenn nella giungla, con le sue medicine e i suoi rimorsi. Davanti a loro, una sola rotta: la Rocca Nera.'], ['mikhail', 'Arriviamo, papà.']] }
  };

  S.events = {
    saskiaFog: [
      ['saskia', 'Benvenuti, Korsak. La campana suonava per voi.'],
      ['ivanCap', 'Quella maschera... Morgrave?'],
      ['saskia', 'Morgrave è morto. Io sono quella che lo vendicherà.']],
    saskiaFlees: [
      ['saskia', 'Non è finita! Il mare è grande, e io non dimentico.']],
    fennFreed: [
      ['fenn', 'Avete liberato quei poveretti dalle gabbie? Allora non siete come dicono i manifesti.'],
      ['mikhail', 'Neanche tu sembri uno che merita la corda. Puoi camminare?'],
      ['fenn', 'Posso correre, se serve. E mi pare che serva. Andiamo alla barca!']],
    bramMeet: [
      ['bram', 'Altri sfidanti! Bene, bene. I miei fratelli vi hanno scaldati per bene, vedo.'],
      ['mikhail', 'Ci serve un uomo forte, Bram. Dicono che sali solo sulla nave di chi ti batte.'],
      ['bram', 'Si dice giusto. Avanti, tutti insieme! Bram non ha paura di nessuno!']],
    bramDown: [
      ['bram', 'Uff... uff... va bene, va bene! Basta così! Bram si arrende!']],
    slavesFreed: [
      ['schiavoT', 'Tobias? Tobias figlio di Nduka? Ti credevamo morto in miniera!'],
      ['tobias', 'Ero morto, fratello. Poi è arrivato un pirata e mi ha ridato la vita. Ora tocca a me ridarla a voi.'],
      ['negriero', 'Chi ha aperto le gabbie?! Prendeteli! Valgono il doppio da vivi!']],
    ortegaOrders: [
      ['isabela', 'Lo studio del comandante. Gli ordini della flotta sono qui.'],
      ['isabela', 'Questa firma... no. Non può essere.'],
      ['kolya', 'Isabela? Arrivano le guardie!']],
    powderBoom: [
      ['kolya', 'Correte! Correte! Fra dieci secondi salta tutta la montagna!'],
      ['bram', 'Bram corre! Bram corre!']],
    fennTrail: [
      ['isabela', 'È salito sulla collina. Va verso il molo dall\'altra parte dell\'isola.'],
      ['saskia', 'Non avvicinatevi troppo. Se ci vede, è finita.']],
    betrayal: [
      ['ufficialeM', 'Arrendetevi, Korsak! Il dottore ci ha dato la posizione del vostro covo. Siete in trappola!'],
      ['bram', 'Il dottore... Fenn ci ha venduti?!'],
      ['ivanCap', 'Ne parleremo dopo. Ora difendete la nave! Senza nave siamo morti!']],
    bridgeStand: [
      ['saskia', 'Il ponte! Ce l\'abbiamo quasi fatta!'],
      ['isabela', 'Ci sono addosso! Da tutte le parti!'],
      ['ivanCap', 'Tenete duro! Nessuno attraversa finché non attraversiamo tutti!']],

    homeDock: [
      ['popolano', 'Ivan Korsak?! Per tutti i santi del mare... allora le voci erano vere!'],
      ['ivanCap', 'Vecchio Brenn. Sei ingrassato.'],
      ['popolano', 'E tu sei diventato bianco come la schiuma. Andate, presto! Ci pensiamo noi a nasconderci.'],
      { take: [['popolano', 'E grazie per l\'oro che avete mandato al villaggio, capitano Mikhail. Abbiamo rifatto il molo coi vostri dobloni.']],
        sink: [['popolano', 'E non ascoltate quello che dicono, capitano. Io lo so che quel tesoro l\'avete affondato. Si vede dalle vostre scarpe bucate.']] },
      ['mikhail', 'Tutti a bordo! Leviatana, si salpa!']],
    huntersCamp: [
      ['popolano', 'Siete voi i Korsak? Quelli là sono arrivati ieri. Hanno detto che se non vi consegniamo bruciano le barche.'],
      ['ivanCap', 'Nessuno brucia niente. Mettetevi al riparo.'],
      ['yara', '...Lo dici come se ti importasse davvero della gente.']],
    yardFound: [
      ['ivanCap', 'La mia vecchia pialla. Guarda qui, c\'è ancora il mio nome inciso sul manico.'],
      ['kolya', '«I.K., 15 anni, apprendista». Papà... eri più piccolo di me!']],
    pepeIvan: [
      ['pepe', 'La mia taverna! Ehi, voi! Giù le mani dal mio bancone!'],
      ['mikhail', 'Arrivano da tutte le parti. Ciurma, in cerchio attorno alla taverna!'],
      ['ivanCap', 'Pepe, dietro di me. Stavolta ti copro io le spalle.']],
    lighthouse: [
      ['kolya', 'Il fuoco del faro è acceso. Qualcuno sta facendo segnali al largo.'],
      ['isabela', 'Uomini con bandane nere e oro. Non sono della Marina.'],
      ['ivanCap', 'La Corona Nera. Allora è proprio lui.']]
  };

  S.endings = {};
  G.CH2.STORY = S;
})(window.G);
