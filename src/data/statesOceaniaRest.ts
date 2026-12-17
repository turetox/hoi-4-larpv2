import { buildCompactStates } from './stateBuilder';
import { StateRecord } from './types';

export const STATES_OCEANIA_REST: StateRecord[] = buildCompactStates([
  {
    slug: 'figi',
    name: 'Figi',
    officialName: 'Repubblica delle Figi',
    isoCode: 'FJ',
    region: 'oceania',
    subRegion: 'Melanesia',
    capital: 'Suva',
    overview:
      'Colonia britannica nel cuore del Pacifico meridionale, indipendente nel 1970, attraversata da tensioni etnico-costituzionali tra comunità indigena iTaukei e indo-figiana e tornata all’alternanza democratica nel 2022 con Sitiveni Rabuka.',
    ww1: {
      stateTitle: 'Colonia delle Figi (Impero Britannico)',
      regime: 'Colonia della Corona Britannica con Consiglio dei Capi (Great Council of Chiefs)',
      alliance: 'Impero Britannico / Triplice Intesa (Fiji Labour Corps in Francia e Italia)',
      leaders: 'Sir Ernest Bickham Sweet-Escott (Governatore); Ratu Sir Lala Sukuna',
      summary: 'Mobilitazione di volontari figiani (tra cui il giovane Ratu Sukuna, decorato nella Legione Straniera) e fine del sistema di lavoro a contratto indiano (girmit) nel 1916–1920.',
      ideologies: [
        { name: 'Conservatorismo tradizionale iTaukei e rivendicazioni civili indo-figiane', family: 'conservatorismo', party: 'Great Council of Chiefs e associazioni indo-figiane', exponents: 'Ratu Sir Lala Sukuna (Statista figiano); Manilal Doctor (Difensore indo-figiani)', notes: 'Equilibrio tra diritti fondiari indigeni e domanda di rappresentanza dei lavoratori indiani.' },
      ],
    },
    ww2: {
      stateTitle: 'Colonia delle Figi',
      regime: 'Colonia britannica; base strategica alleata del Pacifico Sud',
      alliance: 'Alleati (Fiji Infantry Regiment distinto nelle Isole Salomone e a Bougainville)',
      leaders: 'Sir Philip Mitchell (Governatore); Ratu Sir Lala Sukuna; A.D. Patel',
      summary: 'Base logistica USA–Commonwealth contro il Giappone e forte consolidamento del sindacalismo degli agricoltori indo-figiani (sciopero del 1943).',
      ideologies: [
        { name: 'Riformismo agrario e costituzionalismo multietnico', family: 'socialdemocrazia', party: 'Kisan Sangh e Maha Sangh (precursori NFP)', exponents: 'A.D. Patel (Leader indo-figiano); Ratu Lala Sukuna (Leader iTaukei)', notes: 'Contrapposizione fra richiesta di collegio elettorale comune e tutela comunitaria.' },
      ],
    },
    modern: {
      stateTitle: 'Repubblica delle Figi',
      regime: 'Repubblica parlamentare democratica (Costituzione del 2013)',
      alliance: 'Forum delle Isole del Pacifico (PIF) / Commonwealth / Diplomazia climatica globale',
      leaders: 'Ratu Naiqama Lalabalavu (Presidente dal 2024); Sitiveni Rabuka (Primo Ministro dal 2022)',
      summary: 'Dopo i colpi di Stato del 1987, 2000 e 2006 (Frank Bainimarama), le elezioni del 2022 hanno prodotto la prima alternanza pacifica portando al governo una coalizione guidata da Sitiveni Rabuka con il partito indo-figiano NFP.',
      ideologies: [
        { name: 'Liberal-conservatorismo di coalizione e pluralismo costituzionale', family: 'conservatorismo', party: 'People’s Alliance (PA), National Federation Party (NFP) e SODELPA', exponents: 'Sitiveni Rabuka (Primo Ministro); Biman Prasad (Leader NFP)', notes: 'Ripristino del dialogo istituzionale, libertà di stampa e diplomazia del «Pacifico Zona di Pace».' },
        { name: 'Centrismo civico non-razziale (opposizione/sciolto 2024)', family: 'liberalismo', party: 'FijiFirst (deregistrato nel 2024, ex partito di governo 2014–2022)', exponents: 'Frank Bainimarama (Ex Primo Ministro); Inia Seruiratu', notes: 'Piattaforma di cittadinanza figiana comune e infrastrutture pubbliche.' },
      ],
    },
  },
  {
    slug: 'isole-marshall',
    name: 'Isole Marshall',
    officialName: 'Repubblica delle Isole Marshall',
    isoCode: 'MH',
    region: 'oceania',
    subRegion: 'Micronesia',
    capital: 'Majuro',
    overview:
      'Colonia tedesca occupata dal Giappone nella 1WW, teatro di aspre battaglie e poi dei test nucleari USA a Bikini ed Enewetak; indipendente in Libera Associazione con gli USA dal 1986 e leader mondiale della giustizia climatica.',
    ww1: {
      stateTitle: 'Isole Marshall (da Nuova Guinea Tedesca a occupazione giapponese, ottobre 1914)',
      regime: 'Occupazione navale dell’Impero Giapponese (poi Mandato SdN dei Mari del Sud)',
      alliance: 'Impero Tedesco fino all’ottobre 1914, poi Impero del Giappone (Intesa)',
      leaders: 'Amministrazione navale giapponese; Iroij (capi tradizionali marshallesi)',
      summary: 'La rapida conquista giapponese del 1914 trasferì l’arcipelago da Berlino a Tokyo, avviando venticinque anni di colonizzazione e militarizzazione nipponica.',
      ideologies: [
        { name: 'Autorità tradizionale Iroij sotto amministrazione coloniale', family: 'conservatorismo', party: 'Capi tradizionali Iroijlaplap', exponents: 'Dinastie tradizionali marshallesi (es. Kabua)', notes: 'Mantenimento della struttura consuetudinaria della terra sotto dominio estero.' },
      ],
    },
    ww2: {
      stateTitle: 'Isole Marshall (Mandato Giapponese fino al 1944, poi Occupazione USA)',
      regime: 'Fortezze giapponesi di Kwajalein ed Enewetak conquistate dagli USA nel febbraio 1944 (Operazione Flintlock)',
      alliance: 'Impero Giapponese fino al 1944, poi Alleati / Stati Uniti',
      leaders: 'Amministrazione militare statunitense (dal 1944)',
      summary: 'La conquista americana aprì l’Amministrazione Fiduciaria ONU degli USA, segnata tra il 1946 e il 1958 da 67 test nucleari devastanti sugli atolli di Bikini ed Enewetak.',
      ideologies: [
        { name: 'Coscienza autonomista e antinucleare nascente', family: 'ecologismo', party: 'Consiglio dei Capi e comunità sfollate di Bikini ed Enewetak', exponents: 'Amata Kabua (Futuro primo Presidente)', notes: 'Origine della lunga battaglia legale e morale per risarcimenti nucleari e sovranità.' },
      ],
    },
    modern: {
      stateTitle: 'Repubblica delle Isole Marshall',
      regime: 'Repubblica parlamentare democratica con presidente eletto dal Parlamento (Nitijela)',
      alliance: 'Trattato di Libera Associazione con gli Stati Uniti (rinnovato 2023–2024) / PIF / Riconoscimento di Taiwan',
      leaders: 'Hilda Heine (Presidente, prima donna eletta in uno Stato indipendente del Pacifico, tornata in carica nel 2024)',
      summary: 'Democrazia non-partitica o a coalizioni fluide incentrata sulla sopravvivenza climatica degli atolli, sull’eredità dei test nucleari e sul ruolo strategico della base USA di Kwajalein.',
      ideologies: [
        { name: 'Ecologismo climatico e costituzionalismo democratico', family: 'ecologismo', party: 'Coalizioni parlamentari riformiste e tradizionali (senza rigidi partiti di massa)', exponents: 'Amata Kabua (Padre fondatore); Hilda Heine (Presidente); Tony deBrum (Architetto Accordo di Parigi)', notes: 'Difesa dell’esistenza fisica degli Stati insulari (obiettivo 1,5°C), disarmo nucleare e sviluppo sostenibile.' },
      ],
    },
  },
  {
    slug: 'isole-salomone',
    name: 'Isole Salomone',
    officialName: 'Isole Salomone',
    isoCode: 'SB',
    region: 'oceania',
    subRegion: 'Melanesia',
    capital: 'Honiara',
    overview:
      'Protettorato britannico celebre per la battaglia decisiva di Guadalcanal (1942–1943), indipendente nel 1978; monarchia parlamentare del Commonwealth oggi al centro della competizione geostrategica tra Cina, Australia e USA nel Pacifico.',
    ww1: {
      stateTitle: 'Protettorato Britannico delle Isole Salomone',
      regime: 'Protettorato coloniale britannico',
      alliance: 'Impero Britannico / Triplice Intesa',
      leaders: 'Charles Workman (Commissario Residente)',
      summary: 'Economia delle piantagioni di copra ed estensione del controllo coloniale britannico nelle isole dell’interno (Malaita).',
      ideologies: [
        { name: 'Resistenza comunitaria anticoloniale (Malaita)', family: 'nazionalismo', party: 'Comunità locali di Malaita e Guadalcanal', exponents: 'Basiana (Leader della resistenza fiscale del 1927, eredità)', notes: 'Opposizione all’imposta coloniale e alle piantagioni.' },
      ],
    },
    ww2: {
      stateTitle: 'Isole Salomone (Campagna di Guadalcanal 1942–1943)',
      regime: 'Teatro cruciale della svolta alleata nel Pacifico; nascita del movimento anticoloniale Maasina Ruru (1944)',
      alliance: 'Alleati (esploratori indigeni delle Salomone decisivi al fianco dei Marines USA, es. Jacob Vouza)',
      leaders: 'Sir Jacob Vouza (Eroe di Guadalcanal); Jonathan Fifi’i e Aliki Nono’ohimae (Leader Maasina Ruru)',
      summary: 'Il contatto con le truppe alleate ispirò nel 1944 il grande movimento di autogoverno e disobbedienza civile Maasina Ruru («Regola della Fratellanza») a Malaita.',
      ideologies: [
        { name: 'Anticolonialismo comunitario e autogoverno melanesiano', family: 'nazionalismo', party: 'Movimento Maasina Ruru (Marching Rule, 1944–1952)', exponents: 'Jonathan Fifi’i; Timothy George; Nori', notes: 'Richiesta di salari equi, rispetto della consuetudine Kastom e autonomia dal dominio coloniale.' },
      ],
    },
    modern: {
      stateTitle: 'Isole Salomone',
      regime: 'Monarchia costituzionale parlamentare (Reame del Commonwealth)',
      alliance: 'PIF / Commonwealth / Patto di sicurezza con la Cina (2022) e cooperazione storica con l’Australia',
      leaders: 'Re Carlo III (Gov. Gen. David Tiva Kapu); Jeremiah Manele (Primo Ministro dal 2024)',
      summary: 'Dopo le tensioni etniche del 1998–2003 (missione RAMSI), il sistema parlamentare fluido è oggi polarizzato sul rapporto geopolitico con Pechino, sull’autonomia di Malaita e sullo sviluppo infrastrutturale.',
      ideologies: [
        { name: 'Nazionalismo pragmatico sviluppista («Friends to All, Enemies to None»)', family: 'nazionalismo', party: 'OUR Party (Ownership, Unity and Responsibility)', exponents: 'Manasseh Sogavare (Ex Primo Ministro); Jeremiah Manele (Primo Ministro)', notes: 'Cooperazione infrastrutturale e securitaria con Pechino e sovranità diplomatica nel Pacifico.' },
        { name: 'Liberalismo democratico e decentralizzazione (opposizione)', family: 'liberalismo', party: 'Solomon Islands Democratic Party (SIDP) e Umi for Change', exponents: 'Matthew Wale (Leader opposizione); Daniel Suidani (Ex Premier di Malaita)', notes: 'Richiesta di trasparenza, federalismo provinciale e legami tradizionali con le democrazie del Pacifico.' },
      ],
    },
  },
  {
    slug: 'kiribati',
    name: 'Kiribati',
    officialName: 'Repubblica di Kiribati',
    isoCode: 'KI',
    region: 'oceania',
    subRegion: 'Micronesia',
    capital: 'Tarawa Sud',
    overview:
      'Ex Isole Gilbert britanniche, teatro della battaglia di Tarawa (1943), indipendente nel 1979 e in prima linea mondiale contro l’innalzamento del livello degli oceani.',
    ww1: {
      stateTitle: 'Colonia delle Isole Gilbert ed Ellice (Impero Britannico, dal 1916)',
      regime: 'Colonia britannica incentrata sull’estrazione dei fosfati di Banaba (Ocean Island)',
      alliance: 'Impero Britannico / Triplice Intesa',
      leaders: 'Edward Carlyon Eliot (Commissario Residente)',
      summary: 'Trasformazione del protettorato in colonia (1916) e sfruttamento intensivo dei fosfati di Banaba da parte della British Phosphate Commission.',
      ideologies: [
        { name: 'Amministrazione coloniale e difesa comunitaria Maneaba', family: 'conservatorismo', party: 'Assemblee tradizionali Maneaba', exponents: 'Anziani Unimwane e comunità di Banaba', notes: 'Preservazione del consenso comunitario di fronte allo sfruttamento minerario.' },
      ],
    },
    ww2: {
      stateTitle: 'Isole Gilbert (Occupazione Giapponese 1941–1943; Battaglia di Tarawa, novembre 1943)',
      regime: 'Occupazione giapponese, poi conquista statunitense (Operazione Galvanic) e ripristino britannico',
      alliance: 'Impero Giapponese fino al 1943, poi Alleati',
      leaders: 'Amministrazione militare alleata; trasferimento forzato degli abitanti di Banaba a Rabi (1945)',
      summary: 'La sanguinosa battaglia di Tarawa (1943) inaugurò l’offensiva USA nel Pacifico centrale; nel 1945 gli inglesi deportarono i sopravvissuti di Banaba per continuare l’estrazione dei fosfati.',
      ideologies: [
        { name: 'Consenso comunitario e anticolonialismo nascente', family: 'nazionalismo', party: 'Assemblee isolane Maneaba e diritti di Banaba', exponents: 'Rotan Tito (Leader dei diritti di Banaba)', notes: 'Lotta legale storica per la giustizia ambientale ed economica degli isolani.' },
      ],
    },
    modern: {
      stateTitle: 'Repubblica di Kiribati',
      regime: 'Repubblica parlamentare con presidente eletto direttamente dal popolo',
      alliance: 'PIF / Commonwealth / Diplomazia climatica e cooperazione con Cina e Australia',
      leaders: 'Taneti Maamau (Presidente, rieletto per il terzo mandato nel 2024)',
      summary: 'Democrazia insulare che bilancia la sovranità sulla vastissima zona economica marittima (3,5 milioni di km²), gli aiuti allo sviluppo e le strategie di adattamento climatico («Migration with Dignity» vs difesa in loco).',
      ideologies: [
        { name: 'Sviluppismo sovranista e conservatorismo sociale', family: 'conservatorismo', party: 'Tobwaan Kiribati Party (TKP)', exponents: 'Taneti Maamau (Presidente); Teburoro Tito', notes: 'Sviluppo della pesca, alleanza economica con la Cina (dal 2019) e valorizzazione della sovranità marittima.' },
        { name: 'Ecologismo climatico e riformismo democratico', family: 'ecologismo', party: 'Boutokaan Kiribati Moa Party (BKM)', exponents: 'Anote Tong (Ex Presidente, icona climatica); Tessie Lambourne (Leader opposizione)', notes: 'Tutela dell’indipendenza giudiziaria, allarme globale sul clima e legami col blocco occidentale del Pacifico.' },
      ],
    },
  },
  {
    slug: 'micronesia',
    name: 'Micronesia',
    officialName: 'Stati Federati di Micronesia',
    isoCode: 'FM',
    region: 'oceania',
    subRegion: 'Micronesia',
    capital: 'Palikir',
    overview:
      'Federazione di quattro Stati (Yap, Chuuk, Pohnpei, Kosrae), ex Isole Caroline tedesche poi giapponesi (base navale di Truk/Chuuk) e dal 1986 repubblica federale indipendente in Libera Associazione con gli Stati Uniti.',
    ww1: {
      stateTitle: 'Isole Caroline (da Nuova Guinea Tedesca a occupazione giapponese, ottobre 1914)',
      regime: 'Occupazione militare giapponese poi Mandato SdN dei Mari del Sud',
      alliance: 'Impero Tedesco fino al 1914, poi Impero del Giappone (Intesa)',
      leaders: 'Amministrazione navale giapponese; capi tradizionali Nahnmwarki (Pohnpei) e capi di Yap',
      summary: 'Dopo la rivolta di Sokehs contro i tedeschi (1910–1911), il Giappone occupò le Caroline avviando la colonizzazione agricola e la base aeronavale di Truk.',
      ideologies: [
        { name: 'Autorità consuetudinaria isolana sotto tutela coloniale', family: 'conservatorismo', party: 'Consigli tradizionali dei quattro arcipelaghi', exponents: 'Capi tradizionali di Pohnpei, Yap, Chuuk e Kosrae', notes: 'Tutela delle tradizioni locali durante il passaggio da Berlino a Tokyo.' },
      ],
    },
    ww2: {
      stateTitle: 'Isole Caroline (Mandato Giapponese — Laguna di Truk)',
      regime: 'Principale base della Flotta Combinata giapponese neutralizzata dagli USA nell’Operazione Hailstone (febbraio 1944)',
      alliance: 'Impero Giapponese fino al 1945, poi Territorio in Amministrazione Fiduciaria ONU (USA)',
      leaders: 'Amministrazione militare giapponese fino alla resa del 1945',
      summary: 'La distruzione della flotta giapponese nella laguna di Truk (Chuuk) aprì il periodo fiduciario americano che preparò il Congresso di Micronesia (1965).',
      ideologies: [
        { name: 'Federalismo autonomista micronesiane nascente', family: 'liberalismo', party: 'Élite educative locali del dopoguerra', exponents: 'Tosiwo Nakayama (Futuro primo Presidente FSM)', notes: 'Formazione dell’idea di una federazione autonoma rispettosa delle quattro identità insulari.' },
      ],
    },
    modern: {
      stateTitle: 'Stati Federati di Micronesia',
      regime: 'Repubblica federale presidenziale-parlamentare democratica (assenza di partiti politici formali)',
      alliance: 'Trattato di Libera Associazione con gli USA (rinnovato 2023–2024) / PIF / Rapporti economici con la Cina',
      leaders: 'Wesley Simina (Presidente dal 2023)',
      summary: 'Democrazia federale stabile basata sul consenso, sulla rotazione informale tra i quattro Stati federati e sulla diplomazia climatica e marittima.',
      ideologies: [
        { name: 'Federalismo costituzionale e diplomazia climatica', family: 'liberalismo', party: 'Sistema democratico non-partitico (consenso federale nel Congresso)', exponents: 'Tosiwo Nakayama (Padre fondatore); David Panuelo (Ex Presidente); Wesley Simina (Presidente)', notes: 'Equilibrio tra autonomia dei quattro Stati, sicurezza strategica con gli USA e difesa degli oceani.' },
      ],
    },
  },
  {
    slug: 'nauru',
    name: 'Nauru',
    officialName: 'Repubblica di Nauru',
    isoCode: 'NR',
    region: 'oceania',
    subRegion: 'Micronesia',
    capital: 'Yaren (de facto)',
    overview:
      'Piccolissima repubblica insulare celebre per le immense riserve storiche di fosfati (esaurite nel tardo Novecento), occupata da Germania, Australia e Giappone, indipendente dal 1968.',
    ww1: {
      stateTitle: 'Nauru (da Protettorato Tedesco a occupazione australiana, novembre 1914)',
      regime: 'Conquistata dall’Australia nel novembre 1914; Mandato congiunto UK–Australia–Nuova Zelanda (1919)',
      alliance: 'Impero Tedesco fino al novembre 1914, poi Impero Britannico / Australia (Intesa)',
      leaders: 'Amministrazione australiana; Capo Timothy Detudamo',
      summary: 'L’estrazione dei fosfati fu assunta dal consorzio imperiale britannico-australiano senza equa compensazione per i nauruani.',
      ideologies: [
        { name: 'Tutela dei diritti fondiari nauruani', family: 'nazionalismo', party: 'Consiglio dei Capi di Nauru', exponents: 'Timothy Detudamo (Capo e leader comunitario)', notes: 'Rivendicazione dei diritti degli isolani sulle rendite minerarie.' },
      ],
    },
    ww2: {
      stateTitle: 'Nauru (Occupazione Giapponese 1942–1945)',
      regime: 'Occupazione militare giapponese con deportazione forzata di 1.200 nauruani a Truk (dove ne morì un terzo)',
      alliance: 'Occupato dal Giappone fino al settembre 1945, poi ritorno Amministrazione Fiduciaria australiana',
      leaders: 'Timothy Detudamo (Leader della comunità sopravvissuta); Hammer DeRoburt (giovane deportato)',
      summary: 'La tragedia della deportazione a Truk forgiò la determinazione della generazione di Hammer DeRoburt nel conquistare l’indipendenza e il controllo dei fosfati nel 1968.',
      ideologies: [
        { name: 'Nazionalismo indipendentista e sovranità sulle risorse', family: 'nazionalismo', party: 'Nauru Local Government Council (dal 1951)', exponents: 'Hammer DeRoburt (Padre dell’indipendenza e primo Presidente)', notes: 'Rifiuto del trasferimento dell’intera popolazione e conquista della piena sovranità nel 1968.' },
      ],
    },
    modern: {
      stateTitle: 'Repubblica di Nauru',
      regime: 'Repubblica parlamentare democratica (senza partiti politici formali)',
      alliance: 'PIF / Commonwealth / Passaggio diplomatico da Taiwan alla Cina nel gennaio 2024; cooperazione regionale con l’Australia',
      leaders: 'David Adeang (Presidente dal 2023)',
      summary: 'Dopo l’esaurimento dei fosfati e il collasso del fondo sovrano, la politica ruota attorno alla sostenibilità fiscale, ai centri migratori australiani, al dibattito sull’estrazione mineraria dei fondali profondi e alla diplomazia climatica.',
      ideologies: [
        { name: 'Pragmatismo economico insulare e costituzionalismo parlamentare', family: 'conservatorismo', party: 'Maggioranze parlamentari fluide non-partitiche', exponents: 'Hammer DeRoburt (Storico); Baron Waqa; Russ Kun; David Adeang (Presidente)', notes: 'Ricerca di nuove fonti di reddito sovrano, adattamento climatico e negoziati con Australia e Cina.' },
      ],
    },
  },
  {
    slug: 'nuova-zelanda',
    name: 'Nuova Zelanda',
    officialName: 'Nuova Zelanda (Aotearoa)',
    isoCode: 'NZ',
    region: 'oceania',
    subRegion: 'Australasia',
    capital: 'Wellington',
    overview:
      'Primo Paese al mondo a concedere il suffragio universale femminile (1893), pioniere dello Stato sociale negli anni Trenta e del biculturalismo costituzionale Māori–Pākehā (Trattato di Waitangi); democrazia parlamentare avanzata.',
    ww1: {
      stateTitle: 'Dominion della Nuova Zelanda (Impero Britannico)',
      regime: 'Democrazia parlamentare del Commonwealth; governo di coalizione nazionale (Reform + Liberal)',
      alliance: 'Impero Britannico / Triplice Intesa (ANZAC a Gallipoli e Fronte Occidentale; occupazione di Samoa tedesca 1914)',
      leaders: 'William Massey (Primo Ministro, Reform Party); Joseph Ward (Liberal); Sir Apirana Ngata',
      summary: 'Con oltre 100.000 soldati su un milione di abitanti e il sacrificio di Gallipoli (ANZAC), la 1WW consolidò l’identità nazionale neozelandese e portò alla nascita del Labour Party (1916).',
      ideologies: [
        { name: 'Conservatorismo agrario e liberalismo imperiale', family: 'conservatorismo', party: 'Reform Party e Liberal Party (coalizione di guerra)', exponents: 'William Massey (Primo Ministro); Joseph Ward', notes: 'Sostegno allo sforzo bellico imperiale, difesa degli agricoltori e coscrizione dal 1916.' },
        { name: 'Laburismo pacifista e socialismo riformista', family: 'socialdemocrazia', party: 'New Zealand Labour Party (fondato nel 1916)', exponents: 'Harry Holland; Peter Fraser; Michael Joseph Savage', notes: 'Opposizione alla coscrizione obbligatoria e programma di giustizia sociale.' },
      ],
    },
    ww2: {
      stateTitle: 'Dominion della Nuova Zelanda',
      regime: 'Democrazia parlamentare laburista pioniera del Welfare State (Social Security Act 1938)',
      alliance: 'Alleati (dichiarazione di guerra alla Germania il 3 settembre 1939; truppe in Grecia, Creta, El Alamein, Cassino e Pacifico; Battaglione Māori)',
      leaders: 'Michael Joseph Savage (fino al 1940); Peter Fraser (Primo Ministro 1940–1949)',
      summary: 'Sotto il governo laburista di Peter Fraser, la Nuova Zelanda combatté su tutti i fronti alleati e svolse un ruolo di primo piano a San Francisco (1945) nel difendere i piccoli Stati e i diritti umani nella Carta ONU.',
      ideologies: [
        { name: 'Socialdemocrazia laburista e Stato sociale universale', family: 'socialdemocrazia', party: 'New Zealand Labour Party', exponents: 'Michael Joseph Savage; Peter Fraser (Primo Ministro); Walter Nash', notes: 'Sanità gratuita, pensioni universali, piena occupazione e internazionalismo ONU.' },
        { name: 'Conservatorismo liberale di opposizione', family: 'conservatorismo', party: 'New Zealand National Party (fondato 1936)', exponents: 'Sidney Holland (Leader opposizione e futuro PM)', notes: 'Difesa dell’impresa privata e cooperazione nel Gabinetto di Guerra.' },
      ],
    },
    modern: {
      stateTitle: 'Nuova Zelanda (Aotearoa)',
      regime: 'Monarchia costituzionale parlamentare a sistema elettorale proporzionale misto (MMP dal 1996)',
      alliance: 'Commonwealth / Five Eyes / ANZUS / Politica antinucleare (dal 1987) e diplomazia del Pacifico',
      leaders: 'Re Carlo III (Gov. Gen. Dame Cindy Kiro); Christopher Luxon (Primo Ministro dal novembre 2023)',
      summary: 'Dopo le riforme neoliberiste «Rogernomics» degli anni Ottanta, l’era socialdemocratica di Helen Clark e Jacinda Ardern, dal 2023 governa una coalizione di centro-destra (National, ACT, NZ First) nel vivace dibattito sul Trattato di Waitangi e sull’economia.',
      ideologies: [
        { name: 'Centro-destra conservatore-liberale, libertarismo e nazional-populismo', family: 'conservatorismo', party: 'National Party, ACT New Zealand (libertario) e New Zealand First', exponents: 'Christopher Luxon (Primo Ministro, National); David Seymour (Leader ACT); Winston Peters (NZ First)', notes: 'Riduzione fiscale, deregolarizzazione, revisione del ruolo statale e dibattito sui principi del Trattato di Waitangi.' },
        { name: 'Socialdemocrazia progressista ed ecologismo', family: 'socialdemocrazia', party: 'New Zealand Labour Party e Green Party of Aotearoa New Zealand', exponents: 'Jacinda Ardern (Ex Prima Ministra); Chris Hipkins (Leader Labour); Chlöe Swarbrick (Co-leader Verdi)', notes: 'Welfare inclusivo, azione climatica ambiziosa e diritti biculturali.' },
        { name: 'Diritti indigeni Māori (Tino Rangatiratanga)', family: 'nazionalismo', party: 'Te Pāti Māori', exponents: 'Debbie Ngarewa-Packer e Rawiri Waititi (Co-leader)', notes: 'Autodeterminazione Māori e piena attuazione costituzionale del Trattato di Waitangi (1840).' },
      ],
    },
  },
  {
    slug: 'palau',
    name: 'Palau',
    officialName: 'Repubblica di Palau',
    isoCode: 'PW',
    region: 'oceania',
    subRegion: 'Micronesia',
    capital: 'Ngerulmud',
    overview:
      'Capitale del Mandato giapponese dei Mari del Sud, teatro della terribile battaglia di Peleliu (1944), prima nazione al mondo con una costituzione antinucleare (1979) e indipendente in Libera Associazione con gli USA dal 1994.',
    ww1: {
      stateTitle: 'Palau (da Nuova Guinea Tedesca a occupazione giapponese, ottobre 1914)',
      regime: 'Occupazione militare giapponese, poi sede amministrativa del Mandato dei Mari del Sud a Koror',
      alliance: 'Impero Tedesco fino al 1914, poi Impero del Giappone (Intesa)',
      leaders: 'Amministrazione giapponese; Ibedul e Reklai (Capi Supremi tradizionali)',
      summary: 'Koror divenne la capitale imperiale giapponese della Micronesia, trasformandosi in un centro urbano a maggioranza coloni nipponici.',
      ideologies: [
        { name: 'Autorità tradizionale matrilineare sotto dominio coloniale', family: 'conservatorismo', party: 'Capi tradizionali Ibedul e Reklai', exponents: 'Capi tradizionali di Koror e Melekeok', notes: 'Preservazione della cultura palauana durante la giapponizzazione.' },
      ],
    },
    ww2: {
      stateTitle: 'Palau (Mandato Giapponese; Battaglia di Peleliu e Angaur, settembre–novembre 1944)',
      regime: 'Uno dei combattimenti più cruenti del Pacifico; passaggio all’Amministrazione Fiduciaria USA nel 1945',
      alliance: 'Impero Giapponese fino al 1944–1945, poi Alleati / Stati Uniti',
      leaders: 'Amministrazione militare USA; Roman Tmetuchl e Haruo Remeliik (generazione dell’indipendenza)',
      summary: 'Le distruzioni belliche e il periodo fiduciario portarono nel 1979 all’approvazione della storica Costituzione antinucleare di Palau.',
      ideologies: [
        { name: 'Autonomismo costituzionale e coscienza antinucleare', family: 'ecologismo', party: 'Convenzione Costituzionale di Palau (1979, radici postbelliche)', exponents: 'Haruo Remeliik (Primo Presidente, assassinato nel 1985); Lazarus Salii', notes: 'Lungo braccio di ferro pacifico per conciliare la clausola antinucleare con la Libera Associazione USA (1994).' },
      ],
    },
    modern: {
      stateTitle: 'Repubblica di Palau',
      regime: 'Repubblica presidenziale democratica non-partitica (con Consiglio dei Capi consultivo)',
      alliance: 'Trattato di Libera Associazione con gli USA / PIF / Riconoscimento di Taiwan / Pioniere mondiale della conservazione marina',
      leaders: 'Surangel Whipps Jr. (Presidente, rieletto nel novembre 2024)',
      summary: 'Democrazia stabile all’avanguardia nella protezione degli oceani (Palau National Marine Sanctuary) e nella resilienza climatica.',
      ideologies: [
        { name: 'Ecologismo marino e liberalismo democratico non-partitico', family: 'ecologismo', party: 'Sistema elettorale su candidature indipendenti (senza partiti politici)', exponents: 'Tommy Remengesau Jr. (Ex Presidente); Surangel Whipps Jr. (Presidente)', notes: 'Turismo rigenerativo («Palau Pledge»), protezione dell’80% delle acque territoriali e alleanza di sicurezza con gli USA.' },
      ],
    },
  },
  {
    slug: 'papua-nuova-guinea',
    name: 'Papua Nuova Guinea',
    officialName: 'Stato Indipendente di Papua Nuova Guinea',
    isoCode: 'PG',
    region: 'oceania',
    subRegion: 'Melanesia',
    capital: 'Port Moresby',
    overview:
      'Paese più popoloso e linguisticamente vario dell’Oceania insulare (oltre 800 lingue), teatro cruciale del Kokoda Track nella 2WW, indipendente dall’Australia nel 1975 e oggi democrazia parlamentare multipartitica di grande rilevanza strategica.',
    ww1: {
      stateTitle: 'Territorio di Papua (Australia) e Nuova Guinea Tedesca (occupata dall’Australia, settembre 1914)',
      regime: 'Colonia australiana a sud; conquista militare australiana di Rabaul a nord (poi Mandato SdN)',
      alliance: 'Impero Britannico / Australia (Intesa) vs Impero Tedesco (fino al settembre 1914)',
      leaders: 'Sir Hubert Murray (Vicegovernatore di Papua 1908–1940); occupazione militare australiana del nord',
      summary: 'L’Australia unificò di fatto il controllo sull’intera metà orientale della Nuova Guinea, mantenendo fino al 1942 due amministrazioni separate.',
      ideologies: [
        { name: 'Paternalismo coloniale australiano («Politica Murray»)', family: 'conservatorismo', party: 'Amministrazione australiana di Papua', exponents: 'Sir Hubert Murray (Governatore)', notes: 'Protezione formale delle terre indigene unita a esclusione politica totale.' },
      ],
    },
    ww2: {
      stateTitle: 'Territori di Papua e Nuova Guinea (Campagna di Nuova Guinea 1942–1945)',
      regime: 'Invasione giapponese di Rabaul e Lae; epica difesa alleata sul Kokoda Track con il supporto decisivo dei portatori papuani («Fuzzy Wuzzy Angels»)',
      alliance: 'Alleati (Australia e USA) contro l’Impero Giapponese',
      leaders: 'Amministrazione militare ANGAU; Paliau Maloat (leader riformatore postbellico di Manus)',
      summary: 'La guerra unificò amministrativamente Papua e Nuova Guinea e accelerò la modernizzazione e la coscienza anticoloniale che portò al Pangu Pati di Michael Somare (1967).',
      ideologies: [
        { name: 'Coscienza unitaria anticoloniale e movimenti riformatori melanesiani', family: 'nazionalismo', party: 'Movimento Paliau e precursori del Pangu Pati', exponents: 'Paliau Maloat; Michael Somare (Futuro padre dell’indipendenza)', notes: 'Superamento dell’isolamento coloniale verso l’autogoverno e l’indipendenza del 1975.' },
      ],
    },
    modern: {
      stateTitle: 'Stato Indipendente di Papua Nuova Guinea',
      regime: 'Monarchia costituzionale parlamentare multipartitica (Reame del Commonwealth)',
      alliance: 'PIF / APEC / Commonwealth / Patto di sicurezza bilaterale con USA e Australia (2023) e forti scambi con la Cina',
      leaders: 'Re Carlo III (Gov. Gen. Sir Bob Dadae); James Marape (Primo Ministro dal 2019)',
      summary: 'Democrazia parlamentare vivace a coalizioni fluide, impegnata nella gestione delle enormi risorse minerarie e gasiere, nella sicurezza interna e nel negoziato sull’indipendenza della Regione Autonoma di Bougainville (referendum 2019).',
      ideologies: [
        { name: 'Nazionalismo economico delle risorse («Take Back PNG»)', family: 'nazionalismo', party: 'Pangu Pati (Papua and Niugini Union Party)', exponents: 'Sir Michael Somare (Grand Chief, 1936–2021); James Marape (Primo Ministro)', notes: 'Maggiore quota nazionale su gas, oro e rame, infrastrutture stradali («Connect PNG») e diplomazia bilanciata.' },
        { name: 'Liberal-conservatorismo pragmatico e autonomismo (opposizioni)', family: 'conservatorismo', party: 'People’s National Congress (PNC), National Alliance e Governo Autonomo di Bougainville', exponents: 'Peter O’Neill (Ex PM); Douglas Tomuriesa; Ishmael Toroama (Presidente Bougainville)', notes: 'Competizione parlamentare su governance, bilancio e futuro costituzionale di Bougainville.' },
      ],
    },
  },
  {
    slug: 'samoa',
    name: 'Samoa',
    officialName: 'Stato Indipendente di Samoa',
    isoCode: 'WS',
    region: 'oceania',
    subRegion: 'Polinesia',
    capital: 'Apia',
    overview:
      'Primo Paese insulare del Pacifico a riconquistare l’indipendenza (1962) grazie allo storico movimento nonviolento anticoloniale Mau; democrazia parlamentare che integra costituzionalismo e sistema tradizionale Matai.',
    ww1: {
      stateTitle: 'Samoa Tedesca (occupata dalla Nuova Zelanda nell’agosto 1914)',
      regime: 'Prima colonia tedesca occupata dagli Alleati nel Pacifico (Mandato neozelandese dal 1919)',
      alliance: 'Impero Tedesco fino all’agosto 1914, poi Nuova Zelanda / Impero Britannico (Intesa)',
      leaders: 'Col. Robert Logan (Amministratore neozelandese); Tupua Tamasese Lealofi III',
      summary: 'La catastrofica epidemia di influenza spagnola del 1918 (causata dalla negligenza coloniale sulla nave SS Talune, che uccise il 22% dei samoani) scatenò il grande movimento indipendentista nonviolento Mau.',
      ideologies: [
        { name: 'Nazionalismo anticoloniale nonviolento («Samoa mo Samoa»)', family: 'nazionalismo', party: 'Movimento Mau (radici 1908–1920, apice negli anni ’20)', exponents: 'Tupua Tamasese Lealofi III (Martire del Sabato Nero 1929); Olaf Frederick Nelson', notes: 'Disobbedienza civile pacifica per la sovranità samoana.' },
      ],
    },
    ww2: {
      stateTitle: 'Samoa Occidentale (Mandato Neozelandese)',
      regime: 'Mandato neozelandese con crescente autogoverno dopo la legalizzazione del Mau (1936)',
      alliance: 'Alleati (importante base di addestramento dei Marines USA nel Pacifico Sud)',
      leaders: 'Tupua Tamasese Mea’ole; Malietoa Tanumafili II; Fiame Mata’afa Faumuina Mulinu’u II',
      summary: 'Il riconoscimento neozelandese del movimento Mau e la Carta ONU del 1945 avviarono la transizione pacifica culminata nell’indipendenza del 1° gennaio 1962.',
      ideologies: [
        { name: 'Costituzionalismo indipendentista polinesiano (Fa’a Samoa)', family: 'nazionalismo', party: 'Movimento Mau e Consiglio Legislativo samoano', exponents: 'Fiame Mata’afa Faumuina Mulinu’u II (Primo PM indipendente); Tupua Tamasese Mea’ole', notes: 'Sintesi tra democrazia parlamentare moderna e sistema tradizionale dei capi Matai.' },
      ],
    },
    modern: {
      stateTitle: 'Stato Indipendente di Samoa',
      regime: 'Repubblica parlamentare democratica (suffragio universale dal 1990 con candidati titolari Matai)',
      alliance: 'PIF / Commonwealth / Alleanza dei Piccoli Stati Insulari (AOSIS)',
      leaders: 'Tuimaleali’ifano Va’aleto’a Sualauvi II (Capo di Stato); Fiamē Naomi Mata’afa (Prima donna Primo Ministro dal 2021)',
      summary: 'Dopo quasi quarant’anni di governo del Human Rights Protection Party (Tuila’epa Sa’ilele Malielegaoi), la storica svolta elettorale e costituzionale del 2021 ha portato alla guida la prima donna Premier del Paese, Fiamē Naomi Mata’afa.',
      ideologies: [
        { name: 'Riformismo costituzionale cristiano-democratico e difesa dello Stato di diritto', family: 'cristianesimo_politico', party: 'Fa’atuatua i le Atua Samoa ua Tasi (FAST)', exponents: 'Fiamē Naomi Mata’afa (Prima Ministra); La’auli Leuatea Schmidt', notes: 'Indipendenza della magistratura, trasparenza del debito, sostenibilità climatica e decentramento rurale.' },
        { name: 'Conservatorismo sviluppista storico (opposizione)', family: 'conservatorismo', party: 'Human Rights Protection Party (HRPP)', exponents: 'Tuila’epa Sa’ilele Malielegaoi (Ex Primo Ministro 1998–2021)', notes: 'Lunga egemonia infrastrutturale e stabilità economica dagli anni Ottanta al 2021.' },
      ],
    },
  },
  {
    slug: 'tonga',
    name: 'Tonga',
    officialName: 'Regno di Tonga',
    isoCode: 'TO',
    region: 'oceania',
    subRegion: 'Polinesia',
    capital: 'Nuku’alofa',
    overview:
      'Unica monarchia polinesiana mai formalmente colonizzata (protettorato britannico solo per gli affari esteri 1900–1970), passata con le riforme costituzionali del 2010 a una monarchia parlamentare democratica.',
    ww1: {
      stateTitle: 'Regno di Tonga (Stato Protetto Britannico)',
      regime: 'Monarchia costituzionale (Costituzione del 1875) con autogoverno interno',
      alliance: 'Impero Britannico / Triplice Intesa (volontari tongani nei contingenti neozelandesi)',
      leaders: 'Re George Tupou II (fino al 1918); Regina Sālote Tupou III (salita al trono nel 1918)',
      summary: 'L’ascesa al trono della diciottenne Regina Sālote nel 1918 aprì un regno quasi cinquantennale di unità nazionale e prudenza finanziaria.',
      ideologies: [
        { name: 'Monarchismo costituzionale cristiano tongano', family: 'conservatorismo', party: 'Casa Reale Tupou e nobiltà costituzionale', exponents: 'Regina Sālote Tupou III (Sovrana 1918–1965); Principe Uiliami Tungī Mailefihi', notes: 'Salvaguardia dell’indipendenza nazionale, della terra inalienabile e della coesione culturale.' },
      ],
    },
    ww2: {
      stateTitle: 'Regno di Tonga',
      regime: 'Monarchia costituzionale autonoma sotto la Regina Sālote',
      alliance: 'Alleati (Tonga Defence Force nelle Isole Salomone; base di rifornimento USA a Tongatapu)',
      leaders: 'Regina Sālote Tupou III',
      summary: 'La Regina Sālote mise subito le risorse del regno a disposizione degli Alleati e ospitò decine di migliaia di truppe americane e neozelandesi.',
      ideologies: [
        { name: 'Monarchismo paternalistico e identità nazionale', family: 'conservatorismo', party: 'Corona e Assemblea Legislativa', exponents: 'Regina Sālote Tupou III; Principe Tāufa’āhau (futuro Re Tupou IV)', notes: 'Modernizzazione scolastica e sanitaria preservando la piena autonomia tongana.' },
      ],
    },
    modern: {
      stateTitle: 'Regno di Tonga',
      regime: 'Monarchia costituzionale parlamentare riformata (dal 2010 maggioranza di seggi eletti dal popolo)',
      alliance: 'PIF / Commonwealth / Diplomazia climatica del Pacifico',
      leaders: 'Re Tupou VI; ’Aisake Eke (Primo Ministro eletto nel dicembre 2024 / insediato 2025)',
      summary: 'Dopo decenni di movimento pro-democrazia guidato da ’Akilisi Pōhiva e le riforme del 2010 volute da Re George Tupou V, Tonga combina eletti popolari, rappresentanti nobiliari e poteri residui del monarca.',
      ideologies: [
        { name: 'Riformismo democratico parlamentare', family: 'liberalismo', party: 'Democratic Party of the Friendly Islands (PTOA) e deputati indipendenti riformisti', exponents: '’Akilisi Pōhiva (Padre della democrazia tongana, 1941–2019); ’Aisake Eke (Primo Ministro)', notes: 'Responsabilità dell’esecutivo verso il parlamento eletto, trasparenza fiscale e resilienza ai disastri naturali.' },
        { name: 'Conservatorismo monarchico-nobiliare', family: 'conservatorismo', party: 'Rappresentanti dei Nobili (9 seggi) e indipendenti conservatori', exponents: 'Re Tupou VI; Siaosi Sovaleni (Ex Primo Ministro)', notes: 'Equilibrio costituzionale tra tradizioni dinastiche e istituzioni parlamentari.' },
      ],
    },
  },
  {
    slug: 'tuvalu',
    name: 'Tuvalu',
    officialName: 'Tuvalu',
    isoCode: 'TV',
    region: 'oceania',
    subRegion: 'Polinesia',
    capital: 'Funafuti',
    overview:
      'Ex Isole Ellice polinesiane separate pacificamente dalle Gilbert nel 1975 e indipendenti dal 1978; uno degli Stati più piccoli e vulnerabili all’innalzamento dei mari, pioniere della sovranità digitale e dell’accordo Falepili con l’Australia.',
    ww1: {
      stateTitle: 'Isole Ellice (Colonia delle Isole Gilbert ed Ellice, Impero Britannico)',
      regime: 'Colonia britannica',
      alliance: 'Impero Britannico / Triplice Intesa',
      leaders: 'Amministrazione coloniale britannica e consigli isolani Falekaupule',
      summary: 'Integrazione amministrativa nella colonia del Pacifico centrale con autonomia consuetudinaria nei singoli atolli.',
      ideologies: [
        { name: 'Consenso comunitario polinesiano (Falekaupule)', family: 'conservatorismo', party: 'Assemblee tradizionali di atollo', exponents: 'Anziani e capi locali degli otto atolli', notes: 'Autogestione comunitaria, pesca e solidarismo isolano.' },
      ],
    },
    ww2: {
      stateTitle: 'Isole Ellice (Base aerea avanzata USA di Funafuti 1942–1944)',
      regime: 'Colonia britannica utilizzata dagli USA come trampolino per la riconquista delle Gilbert (Tarawa)',
      alliance: 'Alleati (pista d’aviazione di Funafuti bombardata dai giapponesi nel 1943)',
      leaders: 'Amministrazione britannica e comando alleato USA',
      summary: 'La costruzione dell’aeroporto di Funafuti trasformò l’atollo nella futura capitale e avviò i collegamenti moderni col resto del Pacifico.',
      ideologies: [
        { name: 'Identità polinesiana autonoma', family: 'nazionalismo', party: 'Comunità delle Isole Ellice', exponents: 'Toaripi Lauti (Futuro primo PM di Tuvalu indipendente)', notes: 'Crescita della volontà di separazione amministrativa dalle Gilbert micronesiane (referendum 1974).' },
      ],
    },
    modern: {
      stateTitle: 'Tuvalu',
      regime: 'Monarchia costituzionale parlamentare democratica (Reame del Commonwealth senza partiti politici)',
      alliance: 'PIF / Commonwealth / Trattato di Unione Falepili con l’Australia (2023–2024) / Riconoscimento di Taiwan',
      leaders: 'Re Carlo III (Gov. Gen. Sir Tofiga Vaevalu Falani); Feleti Teo (Primo Ministro dal febbraio 2024)',
      summary: 'Democrazia consensuale senza partiti al centro del diritto internazionale climatico: ha negoziato con l’Australia percorsi di mobilità climatica garantendo al contempo la permanenza eterna della propria sovranità marittima e statale («Nazione Digitale»).',
      ideologies: [
        { name: 'Ecologismo climatico esistenziale e democrazia consensuale', family: 'ecologismo', party: 'Sistema parlamentare non-partitico (consenso isolano)', exponents: 'Enele Sopoaga; Kausea Natano; Simon Kofe (Architetto della Nazione Digitale); Feleti Teo (Primo Ministro)', notes: 'Sopravvivenza climatica, conservazione permanente dei confini marittimi e sovranità costituzionale.' },
      ],
    },
  },
  {
    slug: 'vanuatu',
    name: 'Vanuatu',
    officialName: 'Repubblica di Vanuatu',
    isoCode: 'VU',
    region: 'oceania',
    subRegion: 'Melanesia',
    capital: 'Port Vila',
    overview:
      'Unico Condominio anglo-francese della storia (Nuove Ebridi, 1906–1980), indipendente col «socialismo melanesiano» di Walter Lini e oggi repubblica parlamentare promotrice della storica richiesta di parere alla Corte Internazionale di Giustizia sugli obblighi climatici degli Stati.',
    ww1: {
      stateTitle: 'Condominio Anglo-Francese delle Nuove Ebridi',
      regime: 'Doppia amministrazione coloniale britannica e francese (dal 1906)',
      alliance: 'Regno Unito e Francia / Triplice Intesa',
      leaders: 'Commissari Residenti britannico e francese',
      summary: 'L’espropriazione massiccia delle terre da parte dei coloni francesi e britannici creò la frattura fondiaria al centro del futuro movimento indipendentista.',
      ideologies: [
        { name: 'Resistenza fondiaria e identità consuetudinaria Kastom', family: 'nazionalismo', party: 'Comunità melanesiane di Malekula, Santo e Tanna', exponents: 'Capi tradizionali Kastom', notes: 'Opposizione al sistema delle piantagioni e alla perdita delle terre ancestrali.' },
      ],
    },
    ww2: {
      stateTitle: 'Nuove Ebridi (Base avanzata alleata di Espiritu Santo ed Efate)',
      regime: 'Il Condominio aderì subito alla Francia Libera (luglio 1940); enorme base logistica USA per Guadalcanal',
      alliance: 'Alleati / Francia Libera (primo territorio francese nel Pacifico a schierarsi con De Gaulle)',
      leaders: 'Henri Sautot (Commissario francese gollista); Comando navale USA a Espiritu Santo',
      summary: 'L’arrivo di centinaia di migliaia di soldati americani con macchinari moderni e truppe afroamericane scosse profondamente l’ordine coloniale e stimolò movimenti anticoloniali (es. John Frum a Tanna e poi Nagriamel).',
      ideologies: [
        { name: 'Anticolonialismo culturale e movimenti autonomisti locali', family: 'nazionalismo', party: 'Movimento John Frum (Tanna) e precursori del nazionalismo moderno', exponents: 'Jimmy Stevens (Futuro leader Nagriamel); generazione di Walter Lini', notes: 'Rifiuto della doppia subordinazione coloniale franco-britannica.' },
      ],
    },
    modern: {
      stateTitle: 'Repubblica di Vanuatu',
      regime: 'Repubblica parlamentare democratica multipartitica',
      alliance: 'PIF / Non Allineati / Melanesian Spearhead Group / Leadership globale nella giustizia climatica ONU-CIG',
      leaders: 'Nikenike Vurobaravu (Presidente); Jotham Napat (Primo Ministro eletto nel febbraio 2025)',
      summary: 'Indipendente nel 1980 con Walter Lini (Vanua’aku Pati), Vanuatu è una democrazia parlamentare vivace (seppur con frequenti rimpasti) celebre per la sua politica estera non allineata e per l’iniziativa climatica all’Assemblea Generale ONU e alla Corte Internazionale di Giustizia.',
      ideologies: [
        { name: 'Socialismo melanesiano, anticolonialismo e giustizia climatica', family: 'socialdemocrazia', party: 'Vanua’aku Pati (VP) e Graon mo Jastis Pati (GJP)', exponents: 'Walter Lini (Padre dell’indipendenza); Ralph Regenvanu (Leader GJP e promotore azione climatica CIG); Bob Loughman', notes: 'Sovranità fondiaria Kastom, sostegno ai popoli decolonizzati (Nuova Caledonia/Papua Occidentale) e diritto climatico internazionale.' },
        { name: 'Liberal-conservatorismo francofono e centrismo sviluppista', family: 'conservatorismo', party: 'Leaders Party of Vanuatu (LPV), Union of Moderate Parties (UMP) e Reunification Movement for Change', exponents: 'Jotham Napat (Primo Ministro, LPV); Ishmael Kalsakau; Charlot Salwai', notes: 'Stabilità parlamentare, cooperazione bilanciata con Australia, Francia e Cina, ricostruzione post-sisma 2024.' },
      ],
    },
  },
]);
