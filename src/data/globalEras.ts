import { GlobalEraEssay } from './types';

export const GLOBAL_ERAS: Record<'ww1' | 'ww2' | 'modern', GlobalEraEssay> = {
  ww1: {
    id: 'ww1',
    shortLabel: 'Prima Guerra Mondiale',
    title: 'La Politica Mondiale nella Prima Guerra Mondiale',
    years: '1914–1918',
    subtitle: 'Crisi del concerto europeo, dissoluzione dei quattro imperi continentali e frattura ideologica del Novecento',
    imagePath: './src/assets/images/era_ww1_archive_1797500090397.jpg',
    imageCaption: 'Fig. 1 — Documentazione diplomatica, cartografia dei confini e archivi dei trattati del periodo 1914–1918.',
    leadParagraph:
      'Tra il luglio 1914 e il novembre 1918 il sistema internazionale costruito nel XIX secolo subì una trasformazione strutturale irreversibile. Secondo la storiografia consolidata (Encyclopædia Britannica; Christopher Clark; Eric Hobsbawm), il conflitto contrappose inizialmente blocchi di potenze imperiali — la Triplice Intesa e gli Imperi Centrali — ma finì per ridefinire la legittimità stessa dello Stato, accelerando il passaggio dalle monarchie dinastiche e dai regimi liberal-censitari alla politica di massa, al suffragio universale e allo scontro fra ideologie universaliste.',
    geopoliticalArchitecture:
      'Il sistema diplomatico del 1914 poggiava su alleanze rigide e rivalità coloniali, navali e balcaniche: Francia, Regno Unito e Impero Russo (raggiunti poi da Giappone, Italia nel 1915, Romania nel 1916, Stati Uniti e Grecia nel 1917 e da numerosi Stati latinoamericani e asiatici) affrontarono l’Impero Tedesco, l’Impero Austro-Ungarico, l’Impero Ottomano e il Regno di Bulgaria. La mobilitazione totale trasformò l’economia liberale ottocentesca in economia diretta dallo Stato, accrescendo il peso degli apparati militari e dei governi di «unione sacra» (Union sacrée in Francia, Burgfrieden in Germania). Al termine del conflitto scomparvero quattro imperi — tedesco, austro-ungarico, russo e ottomano — aprendo il riassetto della Conferenza di Parigi (1919–1920), il sistema dei mandati della Società delle Nazioni in Medio Oriente e Africa, e il principio di autodeterminazione nazionale.',
    ideologicalLandscape:
      'La Grande Guerra spezzò l’internazionalismo socialista della Seconda Internazionale: la maggioranza dei partiti socialdemocratici europei votò i crediti di guerra in nome della difesa nazionale, mentre le minoranze internazionaliste riunite nelle conferenze di Zimmerwald (1915) e Kienthal (1916) radicalizzarono la rottura sfociata nella Rivoluzione d’Ottobre del 1917 e nella nascita del marxismo-leninismo di Stato. Parallelamente, il liberalismo ottocentesco entrò in tensione tra il modello costituzionale britannico-francese, l’internazionalismo wilsoniano statunitense e l’ascesa del nazionalismo integrale, dell’irredentismo, del sindacalismo rivoluzionario interventista e delle prime forme di corporativismo autoritario. Nel mondo coloniale, l’arruolamento di milioni di soldati da India, Africa e Indocina alimentò movimenti nazionalisti anticoloniali strutturati.',
    diplomaticMilestones: [
      {
        year: '1914',
        event: 'Crisi di luglio e mobilitazione delle alleanze',
        significance: 'L’attentato di Sarajevo innesca il sistema automatico delle alleanze tra Imperi Centrali e Triplice Intesa.',
      },
      {
        year: '1915',
        event: 'Patto di Londra e Conferenza di Zimmerwald',
        significance: 'L’Italia abbandona la Triplice Alleanza per l’Intesa; la sinistra socialista europea si spacca sulla prosecuzione della guerra.',
      },
      {
        year: '1916',
        event: 'Accordi Sykes-Picot e Rivolta Araba',
        significance: 'Francia e Regno Unito progettano le sfere d’influenza nel Medio Oriente post-ottomano, gettando le basi dei confini contemporanei.',
      },
      {
        year: '1917',
        event: 'Rivoluzioni Russe, ingresso USA e Dichiarazione Balfour',
        significance: 'Caduta dello zarismo, presa del potere bolscevica, ingresso statunitense con retorica democratica e svolta geopolitica globale.',
      },
      {
        year: '1918–1919',
        event: 'Quattordici Punti di Wilson, Armistizio e Trattato di Versailles',
        significance: 'Nascita della Società delle Nazioni, ridisegno dell’Europa centro-orientale e instaurazione del sistema dei mandati.',
      },
    ],
    axes: [
      {
        title: 'Triplice Intesa e Potenze Associate',
        description:
          'Coalizione eterogenea di democrazie parlamentari liberali (Regno Unito, Francia, Stati Uniti dal 1917), monarchie costituzionali (Italia, Giappone, Belgio, Serbia) e inizialmente l’autocrazia zarista russa, unita dal contenimento dell’egemonia tedesco-asburgica.',
        keyPowers: ['Regno Unito', 'Francia', 'Impero Russo (fino al 1917)', 'Italia (dal 1915)', 'Stati Uniti (dal 1917)', 'Giappone', 'Serbia', 'Belgio'],
        ideologiesInvolved: ['liberalismo', 'conservatorismo', 'socialdemocrazia', 'nazionalismo'],
      },
      {
        title: 'Imperi Centrali',
        description:
          'Blocco guidato da Germania e Austria-Ungheria con l’Impero Ottomano e la Bulgaria, caratterizzato da costituzionalismo autoritario o dinastico, forte autonomia degli Stati Maggiori militari e progetti geopolitici di Mitteleuropa.',
        keyPowers: ['Impero Tedesco', 'Impero Austro-Ungarico', 'Impero Ottomano', 'Regno di Bulgaria'],
        ideologiesInvolved: ['conservatorismo', 'nazionalismo', 'fascismo_autoritarismo'],
      },
      {
        title: 'Rottura Rivoluzionaria e Anticolonialismo Nascente',
        description:
          'Correnti trasversali che contestarono l’ordine imperiale: il bolscevismo russo, il pacifismo radicale di Zimmerwald, il repubblicanesimo irlandese (Rivolta di Pasqua 1916), il Congresso Nazionale Indiano e il nazionalismo arabo ed egiziano.',
        keyPowers: ['Russia Sovietica (dal 1917)', 'Movimento Nazionalista Indiano', 'Repubblicanesimo Irlandese', 'Rivolta Araba'],
        ideologiesInvolved: ['comunismo', 'nazionalismo', 'anarchismo_sindacalismo'],
      },
    ],
    keyGlobalExponents: [
      {
        name: 'Woodrow Wilson',
        role: 'Presidente degli Stati Uniti',
        years: '1856–1924',
        notes: 'Teorico dell’internazionalismo liberale e dei Quattordici Punti, promotore della Società delle Nazioni.',
      },
      {
        name: 'Vladimir Il’ič Ul’janov (Lenin)',
        role: 'Leader del Partito Bolscevico e Presidente del Consiglio dei Commissari del Popolo',
        years: '1870–1924',
        notes: 'Articolò la tesi della guerra come fase imperialista del capitalismo e guidò la Rivoluzione d’Ottobre.',
      },
      {
        name: 'Georges Clemenceau',
        role: 'Presidente del Consiglio francese',
        years: '1841–1929',
        notes: 'Esponente del radicalismo repubblicano francese e protagonista della linea di sicurezza verso la Germania a Versailles.',
      },
      {
        name: 'David Lloyd George',
        role: 'Primo Ministro britannico',
        years: '1863–1945',
        notes: 'Leader del Partito Liberale britannico, architetto della coalizione di guerra e dei negoziati di pace.',
      },
      {
        name: 'Guglielmo II di Hohenzollern',
        role: 'Imperatore di Germania e Re di Prussia',
        years: '1859–1941',
        notes: 'Simbolo della Weltpolitik imperiale tedesca fino all’abdicazione del novembre 1918.',
      },
    ],
    sources: [
      'Encyclopædia Britannica — World War I Political and Diplomatic History',
      'Enciclopedia Treccani — Prima guerra mondiale e Dopoguerra',
      'Christopher Clark, The Sleepwalkers (2012); Hew Strachan, The First World War (2001)',
      'Archivi della Società delle Nazioni e testi ufficiali dei Trattati di Parigi (1919–1920)',
    ],
  },
  ww2: {
    id: 'ww2',
    shortLabel: 'Seconda Guerra Mondiale',
    title: 'La Politica Mondiale nella Seconda Guerra Mondiale',
    years: '1939–1945',
    subtitle: 'Scontro globale tra democrazie liberali, comunismo sovietico e regimi fascisti, nazionalsocialisti e militaristi',
    imagePath: './src/assets/images/era_ww2_archive_1797500091367.jpg',
    imageCaption: 'Fig. 2 — Cartografia strategica continentale e volumi archivistici della geopolitica 1939–1945.',
    leadParagraph:
      'A differenza del primo conflitto mondiale, la Seconda Guerra Mondiale fu in modo esplicito una guerra ideologica totale su scala planetaria. Come documentato dalla storiografia internazionale (Antony Beevor; Ian Kershaw; Richard Overy; Enciclopedia Treccani), il conflitto intrecciò tre grandi visioni antagoniste dell’ordine politico: le democrazie costituzionali occidentali, il totalitarismo nazionalsocialista, fascista e imperial-militarista dell’Asse, e il socialismo di Stato staliniano dell’Unione Sovietica, temporaneamente alleato con le potenze democratiche nella Grande Alleanza antifascista.',
    geopoliticalArchitecture:
      'L’espansionismo della Germania nazista in Europa, dell’Italia fascista nel Mediterraneo e in Africa orientale e dell’Impero Giapponese in Cina e nel Pacifico distrusse l’assetto di Versailles. Dopo la fase iniziale segnata dal Patto Molotov-Ribbentrop (1939–1941) e dalla caduta della Francia (1940), l’invasione dell’URSS (Operazione Barbarossa, giugno 1941) e l’attacco a Pearl Harbor (dicembre 1941) consolidarono la coalizione delle Nazioni Unite (Stati Uniti, Regno Unito e Commonwealth, Unione Sovietica, Repubblica di Cina e decine di Stati alleati e governi in esilio). Sotto le occupazioni dell’Asse sorsero regimi collaborazionisti (Vichy, Slovacchia, Croazia ustaša, Repubblica Sociale Italiana, Manchukuo) contrapposti a movimenti di Resistenza politicamente plurali. Le conferenze di Teheran (1943), Bretton Woods (1944), Yalta e Potsdam (1945) e la Carta di San Francisco inaugurarono l’architettura bipolare e le istituzioni multilaterali del secondo dopoguerra.',
    ideologicalLandscape:
      'L’era 1939–1945 rappresentò il culmine e il crollo militare dei fascismi europei e del militarismo ultranazionalista nipponico, responsabili di politiche razziali di sterminio (Shoah) e di occupazione imperiale. Sul fronte opposto, le democrazie occidentali integrarono il costituzionalismo liberale con l’interventismo keynesiano e il progetto dello Stato sociale (Rapporto Beveridge 1942, Quattro Libertà di Roosevelt). Nei movimenti di Resistenza europei maturarono nuove sintesi politiche — democrazia cristiana, socialdemocrazia rinnovata, azionismo liberal-socialista, federalismo europeo (Manifesto di Ventotene, 1941) e partiti comunisti di massa — mentre in Asia e Africa la sconfitta degli imperi coloniali europei da parte del Giappone e la mobilitazione alleata resero irreversibile la spinta alla decolonizzazione.',
    diplomaticMilestones: [
      {
        year: '1939',
        event: 'Patto d’Acciaio, Patto Molotov-Ribbentrop e invasione della Polonia',
        significance: 'Inizio del conflitto europeo e crollo definitivo della sicurezza collettiva di Versailles.',
      },
      {
        year: '1940',
        event: 'Patto Tripartito e caduta della Francia',
        significance: 'Saldatura politica fra Germania, Italia e Giappone; nascita della Francia Libera di De Gaulle e del regime di Vichy.',
      },
      {
        year: '1941',
        event: 'Carta Atlantica, Operazione Barbarossa e Pearl Harbor',
        significance: 'Globalizzazione totale della guerra e fissazione dei principi democratici e anticoloniali della Carta Atlantica.',
      },
      {
        year: '1943',
        event: 'Caduta del fascismo in Italia e Conferenza di Teheran',
        significance: 'Prima frattura dell’Asse e primo vertice dei «Tre Grandi» (Roosevelt, Churchill, Stalin).',
      },
      {
        year: '1944–1945',
        event: 'Bretton Woods, Yalta, Potsdam e Carta delle Nazioni Unite',
        significance: 'Definizione dell’ordine monetario internazionale, delle zone di influenza europee e nascita dell’ONU.',
      },
    ],
    axes: [
      {
        title: 'Potenze Alleate (Nazioni Unite)',
        description:
          'Alleanza strategica fra democrazie liberali (USA, Regno Unito, Canada, Australia, Francia Libera), l’Unione Sovietica comunista e la Repubblica di Cina nazionalista, con il contributo militare e diplomatico di oltre quaranta Stati.',
        keyPowers: ['Stati Uniti', 'Unione Sovietica', 'Regno Unito e Commonwealth', 'Repubblica di Cina', 'Francia Libera', 'Polonia (esilio)', 'Brasile'],
        ideologiesInvolved: ['liberalismo', 'conservatorismo', 'socialdemocrazia', 'comunismo', 'cristianesimo_politico'],
      },
      {
        title: 'Potenze dell’Asse e Regimi Collaborazionisti',
        description:
          'Blocco fondato su nazionalsocialismo razziale tedesco, fascismo corporativo italiano, ultranazionalismo militarista giapponese e regimi alleati o satelliti in Europa centro-orientale e Asia orientale.',
        keyPowers: ['Germania Nazista', 'Regno d’Italia (fino al 1943) / RSI', 'Impero del Giappone', 'Ungheria', 'Romania (fino al 1944)', 'Bulgaria', 'Francia di Vichy'],
        ideologiesInvolved: ['fascismo_autoritarismo', 'nazionalismo', 'conservatorismo'],
      },
      {
        title: 'Stati Neutrali e Movimenti di Liberazione Anticoloniale',
        description:
          'Stati rimasti formalmente non belligeranti (Svizzera, Svezia, Irlanda, Portogallo, Spagna franchista, Turchia fino al 1945) e movimenti anticoloniali in India, Indocina, Indonesia e Nord Africa.',
        keyPowers: ['Svizzera', 'Svezia', 'Irlanda', 'Spagna', 'Portogallo', 'Movimento Quit India', 'Viet Minh'],
        ideologiesInvolved: ['liberalismo', 'socialdemocrazia', 'nazionalismo', 'fascismo_autoritarismo', 'comunismo'],
      },
    ],
    keyGlobalExponents: [
      {
        name: 'Franklin Delano Roosevelt',
        role: 'Presidente degli Stati Uniti',
        years: '1882–1945',
        notes: 'Esponente del liberalismo progressista del New Deal, coautore della Carta Atlantica e architetto dell’ONU.',
      },
      {
        name: 'Winston Churchill',
        role: 'Primo Ministro del Regno Unito',
        years: '1874–1965',
        notes: 'Leader conservatore a capo del governo di coalizione nazionale britannico contro l’egemonia nazista.',
      },
      {
        name: 'Iosif Vissarionovič Stalin',
        role: 'Segretario Generale del PCUS e Presidente del Consiglio dei Commissari del Popolo',
        years: '1878–1953',
        notes: 'Guida del regime totalitario sovietico e artefice della sfera d’influenza dell’URSS in Europa orientale.',
      },
      {
        name: 'Adolf Hitler',
        role: 'Führer e Cancelliere del Reich tedesco',
        years: '1889–1945',
        notes: 'Fondatore della dittatura totalitaria nazionalsocialista, responsabile della guerra d’aggressione e della Shoah.',
      },
      {
        name: 'Charles de Gaulle',
        role: 'Capo della Francia Libera e del Governo Provvisorio',
        years: '1890–1970',
        notes: 'Esponente del repubblicanesimo nazionale e della resistenza politica francese.',
      },
    ],
    sources: [
      'Encyclopædia Britannica — World War II Political, Ideological and Diplomatic Overview',
      'Enciclopedia Treccani — Seconda guerra mondiale e Resistenza europea',
      'Richard Overy, Why the Allies Won (1995); Ian Kershaw, Fateful Choices (2007)',
      'Documenti della Carta Atlantica (1941), Conferenze di Teheran, Yalta e Potsdam (1943–1945)',
    ],
  },
  modern: {
    id: 'modern',
    shortLabel: 'Era Moderna',
    title: 'La Politica Mondiale nell’Era Moderna e Contemporanea',
    years: '1945–2026',
    subtitle: 'Dalla Guerra Fredda e decolonizzazione all’ordine multipolare, integrazione regionale e riallineamenti ideologici del XXI secolo',
    imagePath: './src/assets/images/era_modern_assembly_1797500090693.jpg',
    imageCaption: 'Fig. 3 — Architettura istituzionale contemporanea e sedi del multilateralismo politico del XXI secolo.',
    leadParagraph:
      'L’architettura politica moderna si è formata attraverso tre grandi cicli storici analizzati dalla politologia internazionale (ONU, IISS, V-Dem Institute, Enciclopedia Treccani): il bipolarismo della Guerra Fredda e la decolonizzazione di Asia e Africa (1945–1991), la fase di globalizzazione liberale e allargamento multilaterale post-sovietica (1991–2008), e l’attuale sistema multipolare segnato da competizione strategica tra grandi potenze, ascesa del Sud Globale, transizione climatica e tecnologica, e profonda trasformazione dei sistemi partitici interni.',
    geopoliticalArchitecture:
      'Oggi la comunità internazionale comprende 193 Stati membri dell’ONU e 2 Stati osservatori permanenti (Santa Sede e Stato di Palestina), oltre a entità a riconoscimento parziale come Taiwan e Kosovo. Il sistema è strutturato in reti regionali e geoeconomiche parzialmente sovrapposte: l’Unione Europea, la NATO e le democrazie indo-pacifiche; il blocco eurasiatico e l’espansione dei BRICS+ (Brasile, Russia, India, Cina, Sudafrica, Egitto, Etiopia, Iran, Emirati Arabi Uniti, Indonesia); l’Unione Africana, l’ASEAN, il Mercosur e il Consiglio di Cooperazione del Golfo. Secondo i rapporti comparati (IISS Strategic Survey; V-Dem Democracy Report), coesistono democrazie parlamentari e presidenziali consolidate, democrazie elettorali in tensione istituzionale, regimi ibridi, monarchie costituzionali o assolute e sistemi a partito unico o autoritari.',
    ideologicalLandscape:
      'Lo spettro ideologico contemporaneo ha superato la sola frattura capitale-lavoro del Novecento, articolandosi lungo assi multipli: economia di mercato regolata contro dirigismo statale o liberismo radicale; integrazione sovranazionale contro sovranismo nazionale; diritti civili progressisti contro conservatorismo culturale o religioso; priorità ecologica e transizione energetica contro industrialismo tradizionale. Nelle democrazie occidentali coesistono centro-destra conservatore e cristiano-democratico, destra nazional-conservatrice e sovranista, centro liberale, centro-sinistra socialdemocratico, sinistra radicale e partiti Verdi. Fuori dall’Occidente assumono peso determinante il socialismo con caratteristiche cinesi, il nazionalismo civico e culturale (es. Hindutva in India), il capitalismo di Stato, il costituzionalismo islamico e movimenti regionalisti o panafricanisti.',
    diplomaticMilestones: [
      {
        year: '1945–1960',
        event: 'Nascita ONU, Piano Marshall, Conferenza di Bandung e decolonizzazione',
        significance: 'Istituzionalizzazione del multilateralismo, formazione del Movimento dei Non Allineati e indipendenza di gran parte di Asia e Africa.',
      },
      {
        year: '1989–1993',
        event: 'Caduta del Muro di Berlino, dissoluzione URSS e Trattato di Maastricht',
        significance: 'Fine del bipolarismo sovietico, nascita dell’Unione Europea e diffusione globale delle costituzioni multipartitiche.',
      },
      {
        year: '2001–2008',
        event: 'Ingresso della Cina nel WTO e crisi finanziaria globale',
        significance: 'Spostamento del baricentro economico verso l’Asia e crisi di legittimità del consenso neoliberista occidentale.',
      },
      {
        year: '2015–2020',
        event: 'Accordo di Parigi sul clima e riallineamenti sovranisti',
        significance: 'Centralità politica della transizione energetica e crescita dei movimenti nazional-conservatori e populisti.',
      },
      {
        year: '2022–2026',
        event: 'Guerra in Ucraina, crisi mediorientali e ampliamento BRICS+',
        significance: 'Consolidamento di un ordine multipolare frammentato con nuove politiche industriali, difesa europea e diplomazia del Sud Globale.',
      },
    ],
    axes: [
      {
        title: 'Democrazie Costituzionali Occidentali e Alleati Indo-Pacifici',
        description:
          'Sistemi multipartitici con separazione dei poteri (UE, USA, Regno Unito, Canada, Giappone, Corea del Sud, Australia, Nuova Zelanda), caratterizzati da alternanza fra liberalismo, conservatorismo, socialdemocrazia, ecologismo e nuove destre sovraniste.',
        keyPowers: ['Stati Uniti', 'Unione Europea', 'Regno Unito', 'Giappone', 'Corea del Sud', 'Canada', 'Australia'],
        ideologiesInvolved: ['liberalismo', 'conservatorismo', 'socialdemocrazia', 'cristianesimo_politico', 'ecologismo', 'populismo_riformismo'],
      },
      {
        title: 'Potenze Eurasiatiche e Sistemi a Partito Unico / Centralizzati',
        description:
          'Modelli fondati sul primato dello Stato, del partito egemone o di esecutivi fortemente centralizzati con dottrine di sovranità multipolare e capitalismo di Stato.',
        keyPowers: ['Repubblica Popolare Cinese', 'Federazione Russa', 'Iran', 'Corea del Nord', 'Bielorussia'],
        ideologiesInvolved: ['comunismo', 'nazionalismo', 'fascismo_autoritarismo', 'islamismo_religioso'],
      },
      {
        title: 'Grandi Democrazie Emergenti e Sud Globale (Multi-allineamento)',
        description:
          'Stati protagonisti del multi-allineamento diplomatico (India, Brasile, Indonesia, Sudafrica, Messico, Turchia, Nigeria, Arabia Saudita), con sistemi politici diversi uniti dalla ricerca di autonomia strategica.',
        keyPowers: ['India', 'Brasile', 'Indonesia', 'Sudafrica', 'Messico', 'Turchia', 'Arabia Saudita', 'Nigeria'],
        ideologiesInvolved: ['nazionalismo', 'conservatorismo', 'socialdemocrazia', 'liberalismo', 'islamismo_religioso', 'populismo_riformismo'],
      },
    ],
    keyGlobalExponents: [
      {
        name: 'António Guterres',
        role: 'Segretario Generale delle Nazioni Unite',
        years: 'n. 1949',
        notes: 'Già primo ministro socialista portoghese, voce del multilateralismo climatico e diplomatico ONU.',
      },
      {
        name: 'Ursula von der Leyen',
        role: 'Presidente della Commissione Europea',
        years: 'n. 1958',
        notes: 'Esponente del Partito Popolare Europeo (CDU), guida dell’agenda industriale, verde e di difesa dell’UE.',
      },
      {
        name: 'Xi Jinping',
        role: 'Segretario Generale del PCC e Presidente della RPC',
        years: 'n. 1953',
        notes: 'Architetto del «Socialismo con caratteristiche cinesi per una nuova era» e della Belt and Road Initiative.',
      },
      {
        name: 'Narendra Modi',
        role: 'Primo Ministro dell’India',
        years: 'n. 1950',
        notes: 'Leader del Bharatiya Janata Party (BJP), fautore del nazionalismo culturale Hindutva e del multi-allineamento indiano.',
      },
      {
        name: 'Donald Trump',
        role: 'Presidente degli Stati Uniti',
        years: 'n. 1946',
        notes: 'Esponente del nazional-conservatorismo e del protezionismo «America First» nel Partito Repubblicano.',
      },
    ],
    sources: [
      'Nazioni Unite — Elenco Stati Membri e Rapporti Assemblea Generale (2025–2026)',
      'V-Dem Institute (University of Gothenburg) — Democracy Report; Freedom House — Freedom in the World',
      'IISS (International Institute for Strategic Studies) — Strategic Survey; Enciclopedia Treccani — Geopolitica contemporanea',
      'Archivi costituzionali e risultati elettorali ufficiali (IFES Election Guide, Inter-Parliamentary Union)',
    ],
  },
};
