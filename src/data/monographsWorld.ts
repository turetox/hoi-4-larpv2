import { StateRecord } from './types';

export const MONOGRAPHS_WORLD: StateRecord[] = [
  {
    slug: 'stati-uniti',
    name: 'Stati Uniti',
    officialName: 'Stati Uniti d’America',
    isoCode: 'US',
    region: 'americhe',
    subRegion: 'America Settentrionale',
    capital: 'Washington, D.C.',
    depthTier: 'monografia',
    overview:
      'Potenza costituzionale decisiva dell’ordine internazionale moderno: dall’internazionalismo liberale wilsoniano della 1WW e dall’isolazionismo interbellico, al New Deal rooseveltiano e alla leadership mondiale della 2WW e della Guerra Fredda, fino all’attuale polarizzazione bipolare tra conservatorismo nazionale MAGA nel Partito Repubblicano e coalizione liberal-progressista nel Partito Democratico.',
    eras: {
      ww1: {
        era: 'ww1',
        stateTitle: 'Stati Uniti d’America',
        periodLabel: '1914–1918',
        regimeType: 'Repubblica presidenziale federale costituzionale (48 Stati)',
        allianceOrBloc: 'Neutrali (1914–1917), poi «Potenza Associata» con l’Intesa (dal 6 aprile 1917)',
        headOfStateOrGov: 'Presidente Woodrow Wilson (Partito Democratico, 1913–1921)',
        executiveSummary:
          'Dopo quasi tre anni di neutralità finanziaria e commerciale, la ripresa tedesca della guerra sottomarina indiscriminata e il telegramma Zimmermann portarono gli USA in guerra nell’aprile 1917. Con i Quattordici Punti (gennaio 1918), Wilson tentò di ridisegnare il sistema mondiale su autodeterminazione, libero commercio e Società delle Nazioni, ma il Senato a maggioranza repubblicana respinse la ratifica di Versailles.',
        institutionalDynamics:
          'La guerra ampliò drasticamente l’intervento federale nell’economia (War Industries Board) e introdusse leggi restrittive del dissenso bellico (Espionage Act 1917, Sedition Act 1918), mentre la mobilitazione accelerò il 19° Emendamento (suffragio femminile federale, 1920).',
        ideologies: [
          {
            name: 'Progressismo liberale e internazionalismo wilsoniano',
            family: 'liberalismo',
            subCurrent: 'Riformismo statale («New Freedom») e sicurezza collettiva internazionale',
            partyOrMovement: 'Partito Democratico (ala progressista)',
            status: 'Partito di governo alla Casa Bianca e maggioranza congressuale fino al 1918',
            description:
              'Proponeva di «rendere il mondo sicuro per la democrazia», superando la diplomazia segreta europea, pur convivendo con la segregazione razziale (Jim Crow) sostenuta dall’ala sudista del partito.',
            exponents: [
              { name: 'Woodrow Wilson', role: '28° Presidente degli Stati Uniti', years: '1856–1924', notes: 'Premio Nobel per la Pace 1919; ideatore della Società delle Nazioni.' },
              { name: 'William Jennings Bryan', role: 'Segretario di Stato (fino al 1915, dimessosi per pacifismo)', years: '1860–1925', notes: 'Esponente del populismo democratico pacifista.' },
            ],
          },
          {
            name: 'Conservatorismo nazionalista, interventismo realista e isolazionismo',
            family: 'conservatorismo',
            subCurrent: 'Realismo interventista (Roosevelt) vs sovranismo isolazionista (Lodge, Borah)',
            partyOrMovement: 'Partito Repubblicano (GOP)',
            status: 'Opposizione, poi maggioranza al Congresso dal 1918',
            description:
              'I repubblicani oscillavano tra l’interventismo muscolare di Theodore Roosevelt e la difesa rigorosa della sovranità congressuale (Henry Cabot Lodge), che bloccò l’ingresso americano nella Società delle Nazioni.',
            exponents: [
              { name: 'Theodore Roosevelt', role: 'Ex Presidente, leader interventista', years: '1858–1919', notes: 'Sostenne l’ingresso immediato contro la Germania in chiave realista.' },
              { name: 'Henry Cabot Lodge', role: 'Presidente della Commissione Esteri del Senato', years: '1850–1924', notes: 'Guidò l’opposizione senatoriale alla ratifica senza riserve del Trattato di Versailles.' },
            ],
          },
          {
            name: 'Socialismo americano, sindacalismo IWW e pacifismo radicale',
            family: 'socialdemocrazia',
            subCurrent: 'Antimilitarismo socialista, sindacalismo rivoluzionario (Wobblies) e anarchismo',
            partyOrMovement: 'Socialist Party of America (SPA) e Industrial Workers of the World (IWW)',
            status: 'Opposizione extraparlamentare/minoritaria duramente colpita dalle leggi di guerra',
            description:
              'Denunciarono la guerra come conflitto fra potenze capitalistiche; migliaia di attivisti furono processati e imprigionati ai sensi del Sedition Act.',
            exponents: [
              { name: 'Eugene V. Debs', role: 'Leader del Socialist Party of America', years: '1855–1926', notes: 'Condannato a 10 anni per un discorso contro la leva; candidato alla presidenza dal carcere nel 1920.' },
              { name: 'Emma Goldman', role: 'Attivista anarchica e antimilitarista', years: '1869–1940', notes: 'Imprigionata e deportata nel 1919 durante la prima «Red Scare».' },
            ],
          },
        ],
        turningPoints: [
          '6 aprile 1917: dichiarazione di guerra alla Germania.',
          '8 gennaio 1918: discorso dei Quattordici Punti di Woodrow Wilson.',
          '1919–1920: bocciatura senatoriale del Trattato di Versailles e ritorno all’isolazionismo.',
        ],
        sources: ['Encyclopædia Britannica — United States in World War I', 'David M. Kennedy, Over Here'],
      },
      ww2: {
        era: 'ww2',
        stateTitle: 'Stati Uniti d’America',
        periodLabel: '1939–1945',
        regimeType: 'Repubblica presidenziale federale costituzionale',
        allianceOrBloc: '«Arsenale della Democrazia» (Legge Affitti e Prestiti 1941), poi potenza guida degli Alleati (dal 7 dicembre 1941)',
        headOfStateOrGov: 'Presidente Franklin Delano Roosevelt (1933–1945), poi Harry S. Truman (dal 12 aprile 1945)',
        executiveSummary:
          'Superata la forte opposizione isolazionista interna, Roosevelt sostenne gli Alleati prima con il Lend-Lease e la Carta Atlantica (1941) e poi, dopo l’attacco giapponese a Pearl Harbor (7 dicembre 1941), guidò la mobilitazione industriale e militare su entrambi gli oceani. Nel 1945 gli USA emersero come superpotenza economica, nucleare e architetto delle istituzioni multilaterali (ONU, Bretton Woods), pur vivendo contraddizioni interne come la segregazione e l’internamento dei nippo-americani.',
        institutionalDynamics:
          'Roosevelt fu l’unico presidente eletto per quattro mandati consecutivi (portando poi al 22° Emendamento del 1951). Il consenso bellico consolidò il compromesso tra grande industria, sindacati (AFL/CIO) e Stato federale keynesiano.',
        ideologies: [
          {
            name: 'Liberalismo del New Deal e internazionalismo multilaterale',
            family: 'liberalismo',
            subCurrent: 'Interventismo keynesiano, «Quattro Libertà» e costruzione dell’ordine ONU',
            partyOrMovement: 'Partito Democratico (Coalizione del New Deal)',
            status: 'Maggioranza alla Casa Bianca e al Congresso',
            description:
              'Univa operai sindacalizzati, intellettuali urbani, minoranze (in lento spostamento) e Sud democratico conservatore attorno a stato sociale, piena occupazione bellica e leadership globale antifascista.',
            exponents: [
              { name: 'Franklin Delano Roosevelt', role: '32° Presidente degli Stati Uniti', years: '1882–1945', notes: 'Architetto del New Deal, della Grande Alleanza e delle Nazioni Unite.' },
              { name: 'Harry S. Truman', role: '33° Presidente (dal 1945)', years: '1884–1972', notes: 'Partecipò a Potsdam, autorizzò i bombardamenti atomici su Hiroshima e Nagasaki e inaugurò il contenimento.' },
              { name: 'Henry A. Wallace', role: 'Vicepresidente (1941–1945)', years: '1888–1965', notes: 'Esponente dell’ala più progressista e sociale del New Deal.' },
            ],
          },
          {
            name: 'Conservatorismo repubblicano (da isolazionismo a internazionalismo bipartisan)',
            family: 'conservatorismo',
            subCurrent: 'Isolazionismo «America First» (pre-Pearl Harbor) vs internazionalismo moderato (Willkie, Vandenberg)',
            partyOrMovement: 'Partito Repubblicano e America First Committee (sciolto nel dicembre 1941)',
            status: 'Opposizione parlamentare in collaborazione bellica bipartisan dal 1941',
            description:
              'Prima del dicembre 1941 l’ala conservatrice di Robert Taft e il comitato America First si opposero al coinvolgimento europeo; dopo Pearl Harbor figure come Arthur Vandenberg e Wendell Willkie sancirono il consenso bipartisan sull’ONU.',
            exponents: [
              { name: 'Robert A. Taft', role: 'Senatore dell’Ohio, leader dell’ala conservatrice-isolazionista', years: '1889–1953', notes: 'Critico dell’espansione federale del New Deal e delle alleanze permanenti.' },
              { name: 'Wendell Willkie e Thomas E. Dewey', role: 'Candidati presidenziali repubblicani (1940, 1944)', years: '1892–1944 / 1902–1971', notes: 'Sostennero il sostegno agli Alleati e l’internazionalismo postbellico.' },
            ],
          },
          {
            name: 'Movimento per i diritti civili («Campagna Double V») e sinistra socialista/comunista',
            family: 'socialdemocrazia',
            subCurrent: 'Antirazzismo costituzionale afroamericano (Double V) e sinistra operaia',
            partyOrMovement: 'NAACP, Brotherhood of Sleeping Car Porters, CPUSA (linea antifascista dopo il giugno 1941)',
            status: 'Mobilitazione sociale e sindacale',
            description:
              'La campagna «Double V» (vittoria sul fascismo all’estero e sul razzismo in patria) ottenne l’Ordine Esecutivo 8802 contro la discriminazione nelle industrie belliche, ponendo le basi del movimento per i diritti civili degli anni Cinquanta-Sessanta.',
            exponents: [
              { name: 'A. Philip Randolph', role: 'Leader sindacale e dei diritti civili', years: '1889–1979', notes: 'Con la minaccia della marcia su Washington (1941) ottenne la creazione della FEPC.' },
            ],
          },
        ],
        turningPoints: [
          'Agosto 1941: Carta Atlantica; 7 dicembre 1941: Pearl Harbor e ingresso in guerra.',
          'Giugno 1944: Sbarco in Normandia e GI Bill (riforma educativa e sociale per i veterani).',
          'Giugno–agosto 1945: Carta di San Francisco (ONU) e resa del Giappone.',
        ],
        sources: ['David M. Kennedy, Freedom from Fear', 'Encyclopædia Britannica — United States in WWII'],
      },
      modern: {
        era: 'modern',
        stateTitle: 'Stati Uniti d’America',
        periodLabel: '1945–2026',
        regimeType: 'Repubblica presidenziale federale costituzionale (50 Stati)',
        allianceOrBloc: 'NATO, membro permanente del Consiglio di Sicurezza ONU, G7, AUKUS, QUAD, USMCA',
        headOfStateOrGov: 'Presidente Donald Trump (Partito Repubblicano, 45° e 47° Presidente dal gennaio 2025, succeduto a Joe Biden)',
        executiveSummary:
          'Dopo l’egemonia della Guerra Fredda, le conquiste dei diritti civili (1964–1965), la rivoluzione conservatrice di Ronald Reagan (1981–1989) e la fase unipolare post-1991, la politica statunitense del XXI secolo è segnata da un’intensa polarizzazione asimmetrica e ideologica. Nel Partito Repubblicano il movimento «America First» (MAGA) ha rimpiazzato il tradizionale conservatorismo neoconservatore e liberoscambista con protezionismo, sovranismo e deregulation; nel Partito Democratico convivono il liberalismo moderato-istituzionale e un’ala socialdemocratica progressista.',
        institutionalDynamics:
          'Separazione rigida fra Presidenza, Congresso bicamerale (Senato e Camera dei Rappresentanti) e Corte Suprema (oggi a maggioranza originale/conservatrice 6–3), con sistema elettorale maggioritario a Collegio Elettorale che rafforza il bipartitismo.',
        ideologies: [
          {
            name: 'Nazional-conservatorismo, populismo «America First» e conservatorismo costituzionale',
            family: 'conservatorismo',
            subCurrent: 'Protezionismo doganale, riduzione della burocrazia federale, stretta migratoria e realismo transazionale',
            partyOrMovement: 'Partito Repubblicano (GOP — corrente MAGA e ala conservatrice tradizionale)',
            status: 'Al governo alla Casa Bianca e maggioranza congressuale (dal 2025)',
            description:
              'Unisce dazi commerciali industriali, deregulation energetica e finanziaria, tagli fiscali, controllo rigoroso delle frontiere, conservatorismo giudiziario e revisione critica degli impegni multilaterali.',
            exponents: [
              { name: 'Donald Trump', role: '47° Presidente degli Stati Uniti', years: 'n. 1946', notes: 'Ridefinisce il Partito Repubblicano attorno al nazionalismo economico e al populismo conservatore.' },
              { name: 'JD Vance', role: 'Vicepresidente degli Stati Uniti', years: 'n. 1984', notes: 'Esponente della corrente «post-liberale» e nazional-populista repubblicana.' },
              { name: 'Marco Rubio e Mike Johnson', role: 'Segretario di Stato e Speaker della Camera', years: 'n. 1971 / n. 1972', notes: 'Rappresentano l’integrazione tra conservatorismo tradizionale, sicurezza nazionale e base MAGA.' },
            ],
          },
          {
            name: 'Liberalismo progressista e centrismo istituzionale',
            family: 'liberalismo',
            subCurrent: 'Multilateralismo democratico, diritti civili, politica industriale verde e welfare mirato',
            partyOrMovement: 'Partito Democratico (corrente mainstream / New Democrats)',
            status: 'Principale partito d’opposizione nazionale (al governo 2021–2025)',
            description:
              'Sostiene lo Stato sociale sanitario (ACA), la transizione climatica (Inflation Reduction Act), le alleanze NATO/indo-pacifiche, i diritti riproduttivi e la tutela delle minoranze.',
            exponents: [
              { name: 'Joe Biden e Kamala Harris', role: '46° Presidente e 49ª Vicepresidente degli Stati Uniti (2021–2025)', years: 'n. 1942 / n. 1964', notes: 'Guidarono l’amministrazione democratica su infrastrutture, clima e alleanze internazionali.' },
              { name: 'Hakeem Jeffries e Gavin Newsom', role: 'Leader democratico alla Camera e Governatore della California', years: 'n. 1970 / n. 1967', notes: 'Figure di riferimento del rinnovamento democratico.' },
            ],
          },
          {
            name: 'Socialismo democratico e progressismo di sinistra',
            family: 'socialdemocrazia',
            subCurrent: 'Sanità pubblica universale (Medicare for All), fiscalità progressiva e Green New Deal',
            partyOrMovement: 'Ala progressista del Partito Democratico / Democratic Socialists of America (DSA)',
            status: 'Corrente influente nel Congresso e nell’elettorato giovanile',
            description:
              'Propone una trasformazione in senso socialdemocratico europeo dell’economia americana, con riduzione delle disuguaglianze e forte sindacalizzazione.',
            exponents: [
              { name: 'Bernie Sanders', role: 'Senatore indipendente del Vermont (caucus democratico)', years: 'n. 1941', notes: 'Principale voce del socialismo democratico statunitense contemporaneo.' },
              { name: 'Alexandria Ocasio-Cortez', role: 'Deputata federale di New York', years: 'n. 1989', notes: 'Figura di punta della nuova generazione progressista.' },
            ],
          },
          {
            name: 'Libertarismo costituzionale e movimenti terzi',
            family: 'libertarismo',
            subCurrent: 'Stato minimo, non-interventismo militare e libertà individuali (Libertarian Party / Green Party)',
            partyOrMovement: 'Libertarian Party, ala libertaria del GOP (Rand Paul) e Green Party USA',
            status: 'Forze minoritarie o correnti trasversali nel Congresso',
            description:
              'I libertari chiedono tagli drastici alla spesa pubblica, privacy digitale e fine degli interventi esteri; i Verdi propongono ecosocialismo e pacifismo.',
            exponents: [
              { name: 'Rand Paul', role: 'Senatore del Kentucky (ala libertaria GOP)', years: 'n. 1963', notes: 'Difensore del costituzionalismo fiscale e del non-interventismo.' },
            ],
          },
        ],
        turningPoints: [
          '1947–1991: Guerra Fredda, Civil Rights Act (1964) e svolta liberista di Reagan (1981).',
          '2001 e 2008: 11 Settembre, crisi finanziaria ed elezione di Barack Obama.',
          '2016–2025: ascesa del movimento MAGA, amministrazione Biden e ritorno di Donald Trump nel 2025.',
        ],
        sources: ['US Congress & National Archives', 'Encyclopædia Britannica — Contemporary US Politics; Pew Research Center'],
      },
    },
  },
  {
    slug: 'cina',
    name: 'Cina',
    officialName: 'Repubblica Popolare Cinese (già Repubblica di Cina)',
    isoCode: 'CN',
    region: 'asia',
    subRegion: 'Asia Orientale',
    capital: 'Pechino',
    depthTier: 'monografia',
    overview:
      'Trasformazione epocale da repubblica frammentata dai signori della guerra nella 1WW, alla lunghissima resistenza antigiapponese e guerra civile fra Kuomintang e Partito Comunista nella 2WW, fino alla fondazione della Repubblica Popolare (1949), alle riforme di Deng Xiaoping (1978) e all’attuale superpotenza economica retta dal «Socialismo con caratteristiche cinesi» di Xi Jinping.',
    eras: {
      ww1: {
        era: 'ww1',
        stateTitle: 'Repubblica di Cina (Governo di Beiyang e Movimento di Protezione Costituzionale)',
        periodLabel: '1914–1918',
        regimeType: 'Repubblica frammentata tra governi militari regionali («Era dei Signori della Guerra» dal 1916)',
        allianceOrBloc: 'Triplice Intesa (dichiarazione di guerra alla Germania nell’agosto 1917; invio del Chinese Labour Corps in Europa)',
        headOfStateOrGov: 'Yuan Shikai (fino al 1916), Duan Qirui (Pechino); Sun Yat-sen (governo rivale di Canton)',
        executiveSummary:
          'Dopo il crollo della dinastia Qing (1911), la Cina affrontò la pressione espansionistica giapponese (Ventuno Richieste, 1915) e la frammentazione militare dopo la morte di Yuan Shikai. L’ingresso nell’Intesa mirava a recuperare lo Shandong occupato dal Giappone; la delusione del Trattato di Versailles scatenò il Movimento del 4 Maggio 1919, matrice culturale sia del nazionalismo moderno sia del comunismo cinese.',
        institutionalDynamics:
          'La Costituzione provvisoria del 1912 rimase largamente inattuata per la rivalità fra le cricche militari settentrionali e il movimento costituzionalista di Sun Yat-sen nel Sud.',
        ideologies: [
          {
            name: 'Nazionalismo repubblicano (Tre Principi del Popolo)',
            family: 'nazionalismo',
            subCurrent: 'Nazionalismo, Democrazia e Benessere del Popolo (Sanminzhuyi)',
            partyOrMovement: 'Kuomintang (KMT — Partito Nazionalista Cinese)',
            status: 'Governo alternativo a Canton e forza rivoluzionaria repubblicana',
            description:
              'Proponeva l’unificazione antimperialista della Cina, il superamento dei trattati ineguali e una transizione guidata verso la democrazia costituzionale.',
            exponents: [
              { name: 'Sun Yat-sen', role: 'Padre della Repubblica e fondatore del Kuomintang', years: '1866–1925', notes: 'Autore dei Tre Principi del Popolo.' },
            ],
          },
          {
            name: 'Militarismo conservatore di Beiyang',
            family: 'fascismo_autoritarismo',
            subCurrent: 'Autoritarismo militare centralizzatore e signoraggio regionale',
            partyOrMovement: 'Governo di Beiyang (cricche Anhui e Zhili)',
            status: 'Governo internazionalmente riconosciuto a Pechino',
            description:
              'Tese al controllo militare burocratico del Paese (Yuan Shikai tentò persino una breve restaurazione imperiale nel 1915–1916).',
            exponents: [
              { name: 'Yuan Shikai e Duan Qirui', role: 'Presidente e Primo Ministro di Beiyang', years: '1859–1916 / 1865–1936', notes: 'Duan Qirui guidò l’ingresso della Cina nella 1WW nel 1917.' },
            ],
          },
          {
            name: 'Movimento di Nuova Cultura e marxismo nascente',
            family: 'comunismo',
            subCurrent: 'Rinnovamento anti-confuciano («Signor Scienza e Signor Democrazia») e primi circoli marxisti',
            partyOrMovement: 'Rivista Nuova Gioventù (Xin Qingnian), preludio al PCC (1921)',
            status: 'Movimento intellettuale e studentesco all’Università di Pechino',
            description:
              'Reagì all’umiliazione nazionale promuovendo riforma linguistica, emancipazione femminile e studio del marxismo dopo il 1917.',
            exponents: [
              { name: 'Chen Duxiu e Li Dazhao', role: 'Intellettuali e futuri cofondatori del Partito Comunista Cinese', years: '1879–1942 / 1889–1927', notes: 'Leader intellettuali del Movimento del 4 Maggio 1919.' },
            ],
          },
        ],
        turningPoints: [
          '1915: Ventuno Richieste giapponesi.',
          '14 agosto 1917: dichiarazione di guerra cinese agli Imperi Centrali.',
          '4 maggio 1919: proteste studentesche contro Versailles e svolta ideologica moderna.',
        ],
        sources: ['Jonathan Spence, The Search for Modern China', 'Encyclopædia Britannica — China in WWI'],
      },
      ww2: {
        era: 'ww2',
        stateTitle: 'Repubblica di Cina (capitale di guerra a Chongqing) e Basi Comuniste di Yan’an',
        periodLabel: '1937–1945 (Seconda Guerra Sino-Giapponese / 2WW)',
        regimeType: 'Repubblica sotto tutela monopartitica del Kuomintang, in «Secondo Fronte Unito» teso con le zone rosse del PCC; regimi fantoccio giapponesi (Manchukuo, Nanchino)',
        allianceOrBloc: 'Uno dei «Quattro Grandi» Alleati (membro fondatore e seggio permanente al Consiglio di Sicurezza ONU)',
        headOfStateOrGov: 'Chiang Kai-shek (Generalissimo KMT); Mao Zedong (Presidente PCC a Yan’an); Wang Jingwei (regime collaborazionista di Nanchino)',
        executiveSummary:
          'La Cina combatté la guerra più lunga della 2WW (dal luglio 1937, dopo l’invasione giapponese della Manciuria del 1931), subendo tra 14 e 20 milioni di vittime (incluso il massacro di Nanchino, 1937) ma vincolando gran parte dell’esercito imperiale giapponese. La guerra indebolì gravemente lo Stato nazionalista del KMT mentre il Partito Comunista Cinese di Mao Zedong radicò enormemente il proprio consenso contadino, preparando la vittoria nella guerra civile del 1946–1949.',
        institutionalDynamics:
          'Il Secondo Fronte Unito (1937) sospese solo parzialmente la guerra civile tra KMT e PCC; dopo il 1941 gli scontri tra nazionalisti e comunisti ripresero parallelamente alla lotta contro il Giappone.',
        ideologies: [
          {
            name: 'Nazionalismo autoritario-modernizzatore (Kuomintang)',
            family: 'nazionalismo',
            subCurrent: 'Tutela politica monopartitica, neoconfucianesimo («Movimento Nuova Vita») e alleanza USA',
            partyOrMovement: 'Kuomintang (KMT)',
            status: 'Governo nazionale internazionalmente riconosciuto (Chongqing)',
            description:
              'Univa resistenza nazionale antigiapponese, centralismo militare, abolizione dei trattati ineguali occidentali (1943) e anticomunismo.',
            exponents: [
              { name: 'Chiang Kai-shek', role: 'Generalissimo e Presidente del Governo Nazionale', years: '1887–1975', notes: 'Partecipò alla Conferenza del Cairo (1943) con Roosevelt e Churchill.' },
              { name: 'Soong Mei-ling', role: 'First Lady e figura diplomatica chiave', years: '1898–2003', notes: 'Rappresentò la causa cinese davanti al Congresso USA nel 1943.' },
            ],
          },
          {
            name: 'Maoismo (Marxismo-leninismo sinizzato e guerra popolare contadina)',
            family: 'comunismo',
            subCurrent: '«Nuova Democrazia», guerriglia rurale e riforma agraria moderata di guerra',
            partyOrMovement: 'Partito Comunista Cinese (PCC) ed Esercito dell’Ottava Strada',
            status: 'Potere de facto nelle basi liberate della Cina settentrionale (Yan’an)',
            description:
              'Adattò il marxismo-leninismo alla realtà contadina cinese, combinando resistenza guerrigliera antigiapponese, disciplina di partito (Campagna di Rettifica 1942) e mobilitazione rurale.',
            exponents: [
              { name: 'Mao Zedong', role: 'Presidente del Comitato Centrale del PCC', years: '1893–1976', notes: 'Teorico della guerra prolungata e della «Nuova Democrazia».' },
              { name: 'Zhou Enlai e Zhu De', role: 'Principale negoziatore diplomatico e Comandante militare del PCC', years: '1898–1976 / 1886–1976', notes: 'Architetti dell’organizzazione diplomatica e militare comunista.' },
            ],
          },
          {
            name: 'Terza Forza democratica e collaborazionismo panasiatico',
            family: 'liberalismo',
            subCurrent: 'Lega Democratica Cinese (costituzionalismo pacifico) vs regime fantoccio di Wang Jingwei',
            partyOrMovement: 'Lega Democratica Cinese / Governo Nazionalista Riorganizzato di Nanchino (collaborazionista)',
            status: 'Terza forza mediatrice; regime di Nanchino subordinato a Tokyo',
            description:
              'Intellettuali liberali e socialdemocratici tentarono una mediazione costituzionale tra KMT e PCC; Wang Jingwei collaborò invece con il Giappone invocando il panasiatismo.',
            exponents: [
              { name: 'Zhang Lan', role: 'Presidente della Lega Democratica Cinese', years: '1872–1955', notes: 'Esponente del costituzionalismo riformista.' },
              { name: 'Wang Jingwei', role: 'Capo del governo collaborazionista di Nanchino (1940–1944)', years: '1883–1944', notes: 'Ex discepolo di Sun Yat-sen passato alla collaborazione con Tokyo.' },
            ],
          },
        ],
        turningPoints: [
          '7 luglio 1937: Incidente del Ponte Marco Polo e guerra totale sino-giapponese.',
          'Novembre 1943: Dichiarazione del Cairo (restituzione di Manciuria e Taiwan alla Cina).',
          'Settembre 1945: resa del Giappone e riapertura della guerra civile KMT–PCC.',
        ],
        sources: ['Rana Mitter, Forgotten Ally: China’s World War II', 'Encyclopædia Britannica — Sino-Japanese War'],
      },
      modern: {
        era: 'modern',
        stateTitle: 'Repubblica Popolare Cinese (RPC)',
        periodLabel: '1949–2026',
        regimeType: 'Stato socialista unitario a partito unico (ruolo dirigente costituzionale del PCC)',
        allianceOrBloc: 'Membro permanente del Consiglio di Sicurezza ONU, BRICS+, SCO, RCEP, promotrice della Belt and Road Initiative',
        headOfStateOrGov: 'Segretario Generale del PCC e Presidente Xi Jinping (dal 2012/2013); Primo Ministro Li Qiang',
        executiveSummary:
          'Fondata da Mao Zedong il 1° ottobre 1949, la RPC attraversò il maoismo radicale (Grande Balzo in Avanti, Rivoluzione Culturale), la svolta storica di «Riforma e Apertura» di Deng Xiaoping (1978) che ha portato centinaia di milioni di cittadini fuori dalla povertà trasformando la Cina nella seconda economia mondiale, e dal 2012 la fase di ricentralizzazione ideologica, innovazione tecnologica e assertività globale guidata da Xi Jinping.',
        institutionalDynamics:
          'Il potere è esercitato dal Partito Comunista Cinese (Politburo e Comitato Permanente) attraverso l’Assemblea Nazionale del Popolo e il Consiglio di Stato. Esistono otto partiti minori «democratici» in ruolo consultivo (CPPCC), ma non è ammessa opposizione competitiva; la riforma costituzionale del 2018 ha rimosso il limite dei due mandati presidenziali.',
        ideologies: [
          {
            name: 'Socialismo con caratteristiche cinesi (Pensiero di Xi Jinping)',
            family: 'comunismo',
            subCurrent: 'Marxismo-leninismo adattato, capitalismo di Stato guidato, «prosperità comune» e «grande ringiovanimento della nazione cinese»',
            partyOrMovement: 'Partito Comunista Cinese (PCC — oltre 99 milioni di iscritti)',
            status: 'Partito unico dirigente dello Stato e dell’Esercito Popolare di Liberazione',
            description:
              'Integra pianificazione strategica statale (manifattura avanzata, AI, energie rinnovabili), economia di mercato regolata dal partito, disciplina anti-corruzione, recupero selettivo della tradizione confuciana e dottrina della sicurezza nazionale.',
            exponents: [
              { name: 'Xi Jinping', role: 'Segretario Generale del PCC, Presidente RPC e Presidente della Commissione Militare Centrale', years: 'n. 1953', notes: 'Autore del «Pensiero sul socialismo con caratteristiche cinesi per una nuova era».' },
              { name: 'Li Qiang e Wang Huning', role: 'Primo Ministro e Presidente della CPPCC (principale teorico ideologico)', years: 'n. 1959 / n. 1955', notes: 'Figure chiave della gestione economica e dell’elaborazione dottrinale del PCC.' },
            ],
          },
          {
            name: 'Correnti interne riformiste, neomaoiste e dissenso democratico',
            family: 'liberalismo',
            subCurrent: 'Riformismo di mercato erede di Deng (ridimensionato) vs attivismo costituzionale/diritti umani (represso o in esilio)',
            partyOrMovement: 'Esponenti della società civile, Carta 08 (storico), movimento prodemocratico di Hong Kong (represso dopo la Legge di Sicurezza Nazionale 2020)',
            status: 'Dissenso non legalizzato o attivo nella diaspora',
            description:
              'Intellettuali e avvocati per i diritti civili hanno chiesto in passato costituzionalismo pluralista (Carta 08, Liu Xiaobo, Nobel per la Pace 2010); a Hong Kong il campo pan-democratico è stato marginalizzato dopo il 2020.',
            exponents: [
              { name: 'Liu Xiaobo', role: 'Intellettuale e Premio Nobel per la Pace 2010', years: '1955–2017', notes: 'Principale promotore del manifesto costituzionalista Carta 08.' },
              { name: 'Deng Xiaoping (eredità storica)', role: 'Architetto della Riforma e Apertura (1978–1992)', years: '1904–1997', notes: 'Teorizzò l’economia socialista di mercato e la politica estera pragmatica.' },
            ],
          },
        ],
        turningPoints: [
          '1° ottobre 1949: proclamazione della Repubblica Popolare Cinese (KMT ritirato a Taiwan).',
          '1978 e 2001: Riforma e Apertura di Deng Xiaoping; ingresso nel WTO.',
          '2012–2022: ascesa di Xi Jinping, Belt and Road Initiative e XX Congresso del PCC.',
        ],
        sources: ['Encyclopædia Britannica — China Contemporary Politics', 'IISS Strategic Survey; Costituzione della RPC'],
      },
    },
  },
  {
    slug: 'giappone',
    name: 'Giappone',
    officialName: 'Stato del Giappone (già Impero del Giappone)',
    isoCode: 'JP',
    region: 'asia',
    subRegion: 'Asia Orientale',
    capital: 'Tokyo',
    depthTier: 'monografia',
    overview:
      'Percorso straordinario tra modernità imperiale e democrazia pacifista: dalla «Democrazia Taishō» e l’espansione nel Pacifico durante la 1WW, all’ultranazionalismo militarista e alla catastrofe nucleare della 2WW, fino alla Costituzione pacifista del 1947, al miracolo economico e all’odierna democrazia parlamentare a storica prevalenza liberal-democratica (PLD) oggi entrata in una fase di coalizioni competitive.',
    eras: {
      ww1: {
        era: 'ww1',
        stateTitle: 'Impero del Giappone (Era Taishō, 1912–1926)',
        periodLabel: '1914–1918',
        regimeType: 'Monarchia costituzionale imperiale (Costituzione Meiji del 1889) in transizione verso governi di partito («Democrazia Taishō»)',
        allianceOrBloc: 'Triplice Intesa (Alleanza anglo-giapponese del 1902; dichiarazione di guerra alla Germania il 23 agosto 1914)',
        headOfStateOrGov: 'Imperatore Taishō; Primi Ministri Ōkuma Shigenobu, Terauchi Masatake, Hara Takashi (dal 1918)',
        executiveSummary:
          'Alleato della Gran Bretagna, il Giappone occupò rapidamente le basi tedesche nello Shandong (Qingdao) e le isole del Pacifico settentrionale, arricchendosi con le esportazioni belliche ma vivendo forti tensioni inflazionistiche («Rivolte del riso» del 1918). Il 1918 portò al potere Hara Takashi, primo Primo Ministro espresso da un partito politico alla Camera bassa, inaugurando la breve stagione della Democrazia Taishō.',
        institutionalDynamics:
          'La Costituzione Meiji manteneva l’indipendenza diretta dell’Esercito e della Marina dall’esecutivo civile («diritto di comando supremo»), fattore strutturale che permise la deriva militarista degli anni Trenta.',
        ideologies: [
          {
            name: 'Liberalismo costituzionale e democrazia di partito (Minponshugi)',
            family: 'liberalismo',
            subCurrent: 'Governo parlamentare responsabile e suffragio maschile esteso',
            partyOrMovement: 'Rikken Seiyūkai e Kenseikai',
            status: 'Partiti parlamentari in ascesa al governo (1918)',
            description:
              'Proponevano governi responsabili verso la Dieta eletta (teoria del Minponshugi di Yoshino Sakuzō) e l’integrazione del Giappone come grande potenza nel sistema diplomatico internazionale.',
            exponents: [
              { name: 'Hara Takashi', role: 'Primo Ministro (1918–1921), leader del Rikken Seiyūkai', years: '1856–1921', notes: 'Primo capo del governo «comune» (non aristocratico); assassinato da un estremista.' },
              { name: 'Yoshino Sakuzō', role: 'Politologo dell’Università di Tokyo', years: '1878–1933', notes: 'Principale teorico della «Democrazia Taishō».' },
            ],
          },
          {
            name: 'Oligarchia Meiji, militarismo e panasiatismo imperiale',
            family: 'conservatorismo',
            subCurrent: 'Primato degli anziani statisti (Genrō) e dell’esercito imperiale',
            partyOrMovement: 'Genrō, burocrazia imperiale, Esercito e Marina Imperiali',
            status: 'Detentori delle leve decisive di difesa e politica estera',
            description:
              'Sostenevano l’espansione in Manciuria e Cina (Ventuno Richieste 1915, spedizione in Siberia 1918) e la subordinazione della politica di partito alla ragion di Stato imperiale.',
            exponents: [
              { name: 'Yamagata Aritomo', role: 'Leader dei Genrō e padre dell’Esercito Imperiale', years: '1838–1922', notes: 'Figura cardine del conservatorismo burocratico-militare.' },
            ],
          },
        ],
        turningPoints: [
          '23 agosto 1914: ingresso del Giappone in guerra e conquista di Qingdao.',
          'Estate 1918: Rivolte del riso e nomina del primo governo di partito (Hara Takashi).',
          '1919: partecipazione a Versailles come una delle «Cinque Grandi Potenze» (rifiuto alleato della clausola sull’uguaglianza razziale proposta da Tokyo).',
        ],
        sources: ['Andrew Gordon, A Modern History of Japan', 'Encyclopædia Britannica — Japan in WWI'],
      },
      ww2: {
        era: 'ww2',
        stateTitle: 'Impero del Giappone (Era Shōwa)',
        periodLabel: '1937–1945',
        regimeType: 'Regime autoritario militarista imperiale a partito unico di fatto (Taisei Yokusankai dal 1940)',
        allianceOrBloc: 'Potenze dell’Asse (Patto Tripartito, settembre 1940)',
        headOfStateOrGov: 'Imperatore Hirohito (Shōwa); Primi Ministri Fumimaro Konoe, Hideki Tōjō (1941–1944), Kuniaki Koiso, Kantarō Suzuki',
        executiveSummary:
          'Dopo il declino dei partiti parlamentari negli anni Trenta, l’invasione della Cina (1937) e il progetto della «Sfera di Co-prosperità della Grande Asia Orientale», il Giappone attaccò Pearl Harbor e le colonie occidentali nel Sud-Est asiatico nel dicembre 1941. La guerra del Pacifico si concluse nell’agosto 1945 dopo i bombardamenti atomici su Hiroshima e Nagasaki e l’ingresso sovietico in Manciuria, aprendo l’occupazione alleata americana e la democratizzazione costituzionale.',
        institutionalDynamics:
          'Nel 1940 tutti i partiti politici furono sciolti e fusi nell’Associazione per il Sostegno all’Autorità Imperiale (Taisei Yokusankai); la Polizia Speciale Superiore (Tokkō) e la Kempeitai repressero ogni opposizione liberale, socialista e comunista.',
        ideologies: [
          {
            name: 'Ultranazionalismo militarista e statismo Shōwa (Kokutai)',
            family: 'fascismo_autoritarismo',
            subCurrent: 'Culto statale imperiale (Shinto di Stato), militarismo espansionista e retorica panasiatica',
            partyOrMovement: 'Taisei Yokusankai (IRAA) e vertici dell’Esercito/Marina Imperiali',
            status: 'Regime egemone fino alla resa del 15 agosto 1945',
            description:
              'Esaltava la sacralità della «struttura nazionale» (Kokutai) attorno all’Imperatore, il sacrificio bellico totale e l’egemonia imperiale giapponese in Asia presentata come liberazione dal colonialismo occidentale ma attuata con brutale sfruttamento.',
            exponents: [
              { name: 'Hideki Tōjō', role: 'Generale e Primo Ministro (1941–1944)', years: '1884–1948', notes: 'Principale responsabile politico dell’attacco a Pearl Harbor; condannato al Processo di Tokyo.' },
              { name: 'Fumimaro Konoe', role: 'Primo Ministro (1937–1939, 1940–1941)', years: '1891–1945', notes: 'Promotore del «Nuovo Ordine» e del Taisei Yokusankai.' },
            ],
          },
          {
            name: 'Dissenso liberale, socialista e comunista (represso)',
            family: 'liberalismo',
            subCurrent: 'Opposizione antimilitarista parlamentare (Saitō Takao) e comunismo/socialismo clandestino',
            partyOrMovement: 'Esponenti liberali espulsi dalla Dieta e Partito Comunista Giapponese (clandestino/in esilio)',
            status: 'Espulsi, incarcerati o in esilio a Yan’an',
            description:
              'Nonostante la repressione capillare, singoli deputati denunciarono la guerra in Cina (Saitō Takao, espulso nel 1940) e quadri comunisti rimasero in carcere fino alla liberazione del 1945.',
            exponents: [
              { name: 'Saitō Takao', role: 'Deputato liberale', years: '1870–1949', notes: 'Pronunciò nel febbraio 1940 un celebre discorso antimilitarista alla Dieta.' },
              { name: 'Sanzō Nosaka e Kyūichi Tokuda', role: 'Leader del Partito Comunista Giapponese', years: '1892–1993 / 1894–1953', notes: 'Nosaka operò a Yan’an contro la guerra imperiale; Tokuda fu detenuto per 18 anni.' },
            ],
          },
        ],
        turningPoints: [
          '7 dicembre 1941: attacco a Pearl Harbor ed espansione nel Sud-Est asiatico.',
          'Giugno 1942: battaglia delle Midway (svolta strategica nel Pacifico).',
          '6–15 agosto 1945: Hiroshima, Nagasaki, intervento sovietico e annuncio imperiale della resa.',
        ],
        sources: ['John W. Dower, Embracing Defeat', 'Encyclopædia Britannica — Japan in WWII'],
      },
      modern: {
        era: 'modern',
        stateTitle: 'Stato del Giappone',
        periodLabel: '1945–2026',
        regimeType: 'Monarchia costituzionale parlamentare (Costituzione pacifista del 1947, Articolo 9)',
        allianceOrBloc: 'Alleanza di sicurezza USA–Giappone, G7, QUAD, CPTPP, OCSE',
        headOfStateOrGov: 'Imperatore Naruhito (ruolo puramente simbolico); governi parlamentari a guida PLD (dopo le elezioni 2024 il PLD ha perso la maggioranza assoluta aprendo una fase di negoziati multipartitici)',
        executiveSummary:
          'Con la Costituzione del 1947 il Giappone è divenuto una delle democrazie più stabili del mondo, governata quasi ininterrottamente dal 1955 dal Partito Liberal Democratico (PLD) in coalizione con Kōmeitō. Negli ultimi anni il Paese ha rafforzato la propria postura difensiva nell’Indo-Pacifico (eredità strategica di Shinzo Abe e Fumio Kishida), mentre le elezioni della Camera bassa del 2024 hanno ridotto il PLD a governo di minoranza aprendo spazio ai partiti d’opposizione costituzionale e centristi.',
        institutionalDynamics:
          'Dieta bicamerale (Camera dei Rappresentanti e Camera dei Consiglieri) con sistema elettorale misto; il dibattito centrale riguarda la revisione dell’Articolo 9 pacifista, la crisi demografica e la sicurezza economica.',
        ideologies: [
          {
            name: 'Conservatorismo pragmatico e liberal-nazionale',
            family: 'conservatorismo',
            subCurrent: 'Grande partito conservatore a correnti (dalla destra nazionalista al conservatorismo moderato)',
            partyOrMovement: 'Partito Liberal Democratico (PLD / Jimintō) in storica alleanza con Kōmeitō (centrismo buddista)',
            status: 'Partito di governo quasi ininterrotto dal 1955',
            description:
              'Unisce alleanza strategica con gli USA, sostegno industriale-tecnologico, difesa nazionale rafforzata e stabilità sociale; il partner Kōmeitō tempera le spinte nazionaliste in chiave pacifista e di welfare.',
            exponents: [
              { name: 'Shigeru Ishiba', role: 'Leader del PLD e Primo Ministro (dal 2024)', years: 'n. 1957', notes: 'Esponente dell’ala moderata e specialista di difesa del PLD.' },
              { name: 'Sanae Takaichi e Fumio Kishida', role: 'Esponente dell’ala conservatrice-nazionale ed ex Primo Ministro', years: 'n. 1961 / n. 1957', notes: 'Rappresentano le principali anime interne del PLD contemporaneo.' },
            ],
          },
          {
            name: 'Costituzionalismo progressista e centro-sinistra pacifista',
            family: 'liberalismo',
            subCurrent: 'Difesa dell’Articolo 9, diritti civili, welfare e trasparenza politica',
            partyOrMovement: 'Partito Democratico Costituzionale del Giappone (CDP / Rikken Minshutō)',
            status: 'Principale partito d’opposizione (forte crescita alle elezioni 2024)',
            description:
              'Sostiene il pacifismo costituzionale, la riduzione delle disuguaglianze, la parità di genere e un’alternanza bipolare matura.',
            exponents: [
              { name: 'Yoshihiko Noda', role: 'Leader del CDP (già Primo Ministro 2011–2012)', years: 'n. 1957', notes: 'Guida l’opposizione costituzionale moderata.' },
            ],
          },
          {
            name: 'Riformismo liberista, centrismo e comunismo parlamentare',
            family: 'comunismo',
            subCurrent: 'Decentramento liberista (Ishin), centrismo fiscale (DPP) e comunismo pacifista (JCP)',
            partyOrMovement: 'Nippon Ishin no Kai, Partito Democratico per il Popolo (DPP), Partito Comunista Giapponese (JCP)',
            status: 'Opposizioni parlamentari incisive negli equilibri della Dieta',
            description:
              'Ishin promuove deregulation e riforma amministrativa da Osaka; il DPP (Yuichiro Tamaki) è divenuto ago della bilancia fiscale; il JCP è uno dei maggiori partiti comunisti non al potere al mondo, su posizioni pacifiste e costituzionali.',
            exponents: [
              { name: 'Yuichiro Tamaki', role: 'Leader del Partito Democratico per il Popolo (DPP)', years: 'n. 1969', notes: 'Determinante nei negoziati parlamentari post-2024.' },
              { name: 'Tomoko Tamura', role: 'Presidente del Partito Comunista Giapponese (prima donna alla guida)', years: 'n. 1965', notes: 'Difende pacifismo integrale e diritti del lavoro.' },
            ],
          },
        ],
        turningPoints: [
          '3 maggio 1947: entrata in vigore della Costituzione pacifista.',
          '1955: nascita del «sistema del 1955» (egemonia PLD) e miracolo economico.',
          '2022–2024: nuova Strategia di Sicurezza Nazionale e fine della maggioranza assoluta PLD nel 2024.',
        ],
        sources: ['National Diet of Japan', 'Encyclopædia Britannica — Contemporary Japan'],
      },
    },
  },
  {
    slug: 'india',
    name: 'India',
    officialName: 'Repubblica dell’India (già Raj Britannico)',
    isoCode: 'IN',
    region: 'asia',
    subRegion: 'Asia Meridionale',
    capital: 'Nuova Delhi',
    depthTier: 'monografia',
    overview:
      'La più popolosa democrazia costituzionale del pianeta: dal contributo militare decisivo all’Impero Britannico nella 1WW e dall’ascesa del movimento nonviolento di Gandhi, attraverso la campagna «Quit India» nella 2WW e la drammatica Partizione del 1947, fino al modello laico-socialista di Nehru e all’odierna egemonia del nazionalismo culturale Hindutva (BJP) nel quadro del multi-allineamento globale.',
    eras: {
      ww1: {
        era: 'ww1',
        stateTitle: 'Impero Indiano (Raj Britannico)',
        periodLabel: '1914–1918',
        regimeType: 'Dominio coloniale britannico (Viceré) e oltre 560 Stati principeschi',
        allianceOrBloc: 'Impero Britannico / Triplice Intesa (oltre 1,3 milioni di soldati e lavoratori indiani mobilitati)',
        headOfStateOrGov: 'Viceré Lord Hardinge, poi Lord Chelmsford; leader nazionalisti Tilak, Besant, Gandhi, Jinnah',
        executiveSummary:
          'L’India sostenne lo sforzo imperiale britannico su tutti i fronti (Francia, Mesopotamia, Africa orientale) attendendosi in cambio l’autogoverno (Swaraj). Il Patto di Lucknow (1916) unì temporaneamente il Congresso Nazionale Indiano e la Lega Musulmana, mentre il rientro di Mohandas Gandhi dal Sudafrica (1915) e le leggi repressive Rowlatt (1919, massacro di Amritsar) trasformarono il nazionalismo elitario in movimento di massa.',
        institutionalDynamics:
          'La Dichiarazione Montagu (1917) promise un graduale autogoverno responsabile sfociato nel Government of India Act del 1919 («diarchia»), giudicato insufficiente dal movimento indipendentista.',
        ideologies: [
          {
            name: 'Nazionalismo anticoloniale costituzionale e satyagraha nascente',
            family: 'nazionalismo',
            subCurrent: 'Riformismo moderato, Home Rule League (Tilak/Besant) e prima nonviolenza gandhiana (Champaran 1917)',
            partyOrMovement: 'Congresso Nazionale Indiano (INC) e Home Rule Leagues',
            status: 'Principale movimento politico panindiano',
            description:
              'Univa rivendicazioni di autogoverno costituzionale e boicottaggio economico (Swadeshi), avviandosi sotto l’impulso di Gandhi alla disobbedienza civile di massa.',
            exponents: [
              { name: 'Bal Gangadhar Tilak e Annie Besant', role: 'Promotori delle Home Rule Leagues (1916)', years: '1856–1920 / 1847–1933', notes: 'Popolarizzarono lo slogan «Swaraj è il mio diritto di nascita».' },
              { name: 'Mohandas Karamchand Gandhi', role: 'Guida emergente del satyagraha in India', years: '1869–1948', notes: 'Condusse le prime campagne contadine nonviolente a Champaran (1917) e Kheda (1918).' },
            ],
          },
          {
            name: 'Nazionalismo politico musulmano e nazionalismo rivoluzionario',
            family: 'islamismo_religioso',
            subCurrent: 'Rappresentanza comunitaria costituzionale (Lega Musulmana) vs rivoluzionarismo armato (Ghadar Party)',
            partyOrMovement: 'All-India Muslim League e Ghadar Party',
            status: 'Alleati tattici del Congresso nel Patto di Lucknow (1916)',
            description:
              'La Lega Musulmana chiedeva garanzie elettorali separate per i musulmani indiani; il movimento Ghadar nella diaspora tentò insurrezioni anticoloniali con appoggio tedesco.',
            exponents: [
              { name: 'Muhammad Ali Jinnah', role: 'Architetto del Patto di Lucknow (1916)', years: '1876–1948', notes: 'Allora «ambasciatore dell’unità indù-musulmana», futuro fondatore del Pakistan.' },
            ],
          },
        ],
        turningPoints: [
          '1915: ritorno di Gandhi in India; 1916: Patto di Lucknow tra Congresso e Lega Musulmana.',
          'Agosto 1917: Dichiarazione Montagu sull’autogoverno progressivo.',
          '1919: Rowlatt Act e massacro di Jallianwala Bagh (Amritsar).',
        ],
        sources: ['Bipan Chandra, India’s Struggle for Independence', 'Encyclopædia Britannica — India in WWI'],
      },
      ww2: {
        era: 'ww2',
        stateTitle: 'Impero Indiano (Raj Britannico)',
        periodLabel: '1939–1945',
        regimeType: 'Amministrazione coloniale britannica d’emergenza bellica',
        allianceOrBloc: 'Impero Britannico / Alleati (2,5 milioni di volontari indiani, maggiore armata volontaria della storia)',
        headOfStateOrGov: 'Viceré Lord Linlithgow, poi Lord Wavell; leader Gandhi, Nehru, Jinnah, Bose, Ambedkar',
        executiveSummary:
          'Quando il Viceré dichiarò guerra senza consultare i parlamenti provinciali indiani (settembre 1939), i governi del Congresso si dimisero. Dopo il fallimento della Missione Cripps, Gandhi lanciò nel 1942 il movimento «Quit India» (immediata indipendenza), portando all’arresto dei vertici del Congresso, mentre la Lega Musulmana (Risoluzione di Lahore 1940) consolidava la richiesta del Pakistan e Subhas Chandra Bose organizzava l’Indian National Army (INA) con appoggio giapponese.',
        institutionalDynamics:
          'Lo scontro triangolare tra Raj britannico, Congresso laico-unitario e Lega Musulmana rese inevitabile il negoziato postbellico culminato nell’indipendenza e nella sanguinosa Partizione del 1947.',
        ideologies: [
          {
            name: 'Nazionalismo laico, nonviolenza gandhiana e socialismo democratico (Congresso)',
            family: 'nazionalismo',
            subCurrent: 'Anticolonialismo unitario e antifascismo democratico (Campagna Quit India 1942)',
            partyOrMovement: 'Congresso Nazionale Indiano (INC)',
            status: 'Forza maggioritaria anticoloniale (dirigenza imprigionata 1942–1945)',
            description:
              'Condannava il fascismo e il nazismo, ma esigeva la fine immediata del dominio britannico come condizione morale per una guerra davvero democratica.',
            exponents: [
              { name: 'Mahatma Gandhi', role: 'Guida morale del movimento «Quit India» («Do or Die»)', years: '1869–1948', notes: 'Simbolo mondiale della resistenza nonviolenta.' },
              { name: 'Jawaharlal Nehru', role: 'Leader dell’ala socialdemocratica e laica del Congresso', years: '1889–1964', notes: 'Futuro primo Primo Ministro dell’India indipendente.' },
              { name: 'Sardar Vallabhbhai Patel', role: 'Dirigente organizzativo conservatore-pragmatico del Congresso', years: '1875–1950', notes: 'Artefice poi dell’unificazione degli Stati principeschi.' },
            ],
          },
          {
            name: 'Teoria delle «Due Nazioni» (Lega Musulmana)',
            family: 'islamismo_religioso',
            subCurrent: 'Nazionalismo comunitario musulmano pro-Pakistan',
            partyOrMovement: 'All-India Muslim League',
            status: 'In forte crescita politica durante la detenzione dei leader del Congresso',
            description:
              'Con la Risoluzione di Lahore (marzo 1940), rivendicò Stati sovrani per le aree a maggioranza musulmana del subcontinente.',
            exponents: [
              { name: 'Muhammad Ali Jinnah', role: 'Presidente della Lega Musulmana (Quaid-e-Azam)', years: '1876–1948', notes: 'Negoziatore della nascita del Pakistan nel 1947.' },
            ],
          },
          {
            name: 'Nazionalismo rivoluzionario armato (INA), Hindutva e movimento Dalit',
            family: 'fascismo_autoritarismo',
            subCurrent: 'Lotta armata anticoloniale di Bose; nazionalismo indù (Hindu Mahasabha/RSS); costituzionalismo anti-casta (Ambedkar)',
            partyOrMovement: 'Azad Hind / INA (Bose), Hindu Mahasabha / RSS, Scheduled Castes Federation (Ambedkar), CPI',
            status: 'Correnti distinte e influenti nel dibattito sull’India post-britannica',
            description:
              'Subhas Chandra Bose costituì un governo provvisorio in esilio con l’appoggio dell’Asse; Vinayak Savarkar elaborò la dottrina Hindutva; B. R. Ambedkar si concentrò sull’emancipazione dei Dalit e sulla futura Costituzione democratica.',
            exponents: [
              { name: 'Subhas Chandra Bose (Netaji)', role: 'Comandante dell’Indian National Army (INA)', years: '1897–1945', notes: 'Ritenne l’alleanza tattica con il Giappone lo strumento per liberare l’India.' },
              { name: 'B. R. Ambedkar', role: 'Leader del movimento Dalit e membro del Consiglio esecutivo del Viceré', years: '1891–1956', notes: 'Principale architetto della Costituzione democratica indiana del 1950.' },
            ],
          },
        ],
        turningPoints: [
          'Marzo 1940: Risoluzione di Lahore sul Pakistan.',
          'Agosto 1942: lancio del movimento «Quit India»; 1943: devastante carestia del Bengala.',
          '1945–1947: processi all’INA, trattative indipendentiste e Partizione (agosto 1947).',
        ],
        sources: ['Ramachandra Guha, India After Gandhi', 'Yasmin Khan, India at War'],
      },
      modern: {
        era: 'modern',
        stateTitle: 'Repubblica dell’India (Bharat)',
        periodLabel: '1947–2026',
        regimeType: 'Repubblica parlamentare federale costituzionale (28 Stati e 8 Territori; Costituzione del 1950)',
        allianceOrBloc: 'Multi-allineamento strategico: membro fondatore dei Non Allineati, BRICS+, SCO, QUAD, G20, Commonwealth',
        headOfStateOrGov: 'Presidente Droupadi Murmu; Primo Ministro Narendra Modi (BJP / coalizione NDA, dal 2014, riconfermato nel 2024)',
        executiveSummary:
          'Dopo decenni di predominio del Congresso laico-socialista (Nehru, Indira e Rajiv Gandhi) e la liberalizzazione economica del 1991, dal 2014 la politica indiana è dominata dal Bharatiya Janata Party (BJP) di Narendra Modi, espressione del nazionalismo culturale indù (Hindutva) e del modernismo infrastrutturale. Le elezioni generali del 2024 — le più grandi della storia umana — hanno confermato Modi per un terzo mandato ma in coalizione (NDA), ridando vigore all’opposizione federale (alleanza I.N.D.I.A.).',
        institutionalDynamics:
          'Parlamento bicamerale (Lok Sabha e Rajya Sabha), Corte Suprema influente e vivacissimo federalismo statale; rapporti comparati (V-Dem, Freedom House) discutono la tensione tra alta vitalità elettorale federale e pressioni su pluralismo mediatico e diritti delle minoranze.',
        ideologies: [
          {
            name: 'Nazionalismo culturale indù (Hindutva) e conservatorismo economico-sviluppista',
            family: 'nazionalismo',
            subCurrent: 'Identità culturale maggioritaria (Hindutva), welfare digitale diretto, infrastrutture e «Make in India»',
            partyOrMovement: 'Bharatiya Janata Party (BJP) / Alleanza NDA (radici culturali nell’RSS)',
            status: 'Partito di governo dal 2014 (coalizione NDA dal 2024)',
            description:
              'Unisce valorizzazione del patrimonio culturale indù, centralizzazione amministrativa (revoca autonomia Jammu & Kashmir 2019), riforme pro-impresa, welfare digitale e politica estera di autonomia strategica.',
            exponents: [
              { name: 'Narendra Modi', role: 'Primo Ministro dell’India (dal 2014)', years: 'n. 1950', notes: 'Leader di riferimento della trasformazione politica ed economica indiana contemporanea.' },
              { name: 'Amit Shah', role: 'Ministro dell’Interno e stratega organizzativo del BJP', years: 'n. 1964', notes: 'Figura chiave della macchina elettorale e delle politiche interne.' },
            ],
          },
          {
            name: 'Costituzionalismo laico, socialdemocrazia e giustizia sociale',
            family: 'socialdemocrazia',
            subCurrent: 'Secolarismo inclusivo, tutela delle minoranze e delle caste svantaggiate, welfare pubblico',
            partyOrMovement: 'Congresso Nazionale Indiano (INC) e coalizione d’opposizione I.N.D.I.A.',
            status: 'Principale opposizione nazionale (al governo in diversi Stati federati)',
            description:
              'Difende il carattere laico e federale della Costituzione del 1950, proponendo censimento sociale delle caste, garanzie agricole e contrasto alla disoccupazione giovanile.',
            exponents: [
              { name: 'Rahul Gandhi', role: 'Leader dell’Opposizione alla Lok Sabha (INC)', years: 'n. 1970', notes: 'Ha guidato il rilancio elettorale del Congresso nel 2024.' },
              { name: 'Mallikarjun Kharge', role: 'Presidente nazionale del Congresso Nazionale Indiano', years: 'n. 1942', notes: 'Leader istituzionale del partito.' },
            ],
          },
          {
            name: 'Regionalismo federale, movimenti Dalit/OBC e comunismo parlamentare',
            family: 'populismo_riformismo',
            subCurrent: 'Autonomismo linguistico-statale (TMC, DMK, TDP, JD-U), riformismo anticorruzione (AAP) e marxismo (CPI-M)',
            partyOrMovement: 'Trinamool Congress (Bengala), DMK (Tamil Nadu), Aam Aadmi Party (AAP), Telugu Desam Party (TDP), CPI(M) (Kerala)',
            status: 'Determinanti nei governi statali e negli equilibri parlamentari federali',
            description:
              'Il federalismo indiano si regge su potenti partiti regionali — alcuni alleati di Modi nella NDA (TDP di Chandrababu Naidu, JD-U di Nitish Kumar), altri pilastri dell’opposizione (Mamata Banerjee, M. K. Stalin) — oltre al Partito Comunista (Marxista) che governa il Kerala.',
            exponents: [
              { name: 'Mamata Banerjee e M. K. Stalin', role: 'Chief Minister del Bengala Occidentale (TMC) e del Tamil Nadu (DMK)', years: 'n. 1955 / n. 1953', notes: 'Leader regionali di primo piano dell’opposizione federale.' },
              { name: 'N. Chandrababu Naidu e Nitish Kumar', role: 'Chief Minister di Andhra Pradesh (TDP) e Bihar (JD-U)', years: 'n. 1950 / n. 1951', notes: 'Partner regionali decisivi della maggioranza NDA dal 2024.' },
              { name: 'Pinarayi Vijayan', role: 'Chief Minister del Kerala (CPI-M)', years: 'n. 1945', notes: 'Guida l’unico governo statale comunista democratico dell’India.' },
            ],
          },
        ],
        turningPoints: [
          '15 agosto 1947 e 26 gennaio 1950: Indipendenza, Partizione e Costituzione repubblicana.',
          '1991: riforme di liberalizzazione economica (Manmohan Singh / P. V. Narasimha Rao).',
          '2014 e 2024: ascesa di Modi/BJP e ritorno al governo di coalizione NDA.',
        ],
        sources: ['Election Commission of India', 'Encyclopædia Britannica — Contemporary India; V-Dem'],
      },
    },
  },
  {
    slug: 'brasile',
    name: 'Brasile',
    officialName: 'Repubblica Federativa del Brasile',
    isoCode: 'BR',
    region: 'americhe',
    subRegion: 'America Meridionale',
    capital: 'Brasilia',
    depthTier: 'monografia',
    overview:
      'Principale potenza dell’America Latina: unico Paese sudamericano entrato formalmente in entrambe le guerre mondiali (con il Corpo di Spedizione Brasiliano in Italia nella 2WW), passato dalla Repubblica oligarchica al populismo statalista di Getúlio Vargas e alla dittatura militare (1964–1985), fino all’attuale democrazia federale intensamente polarizzata tra sinistra sociale (PT di Lula) e destra nazional-conservatrice (bolsonarismo).',
    eras: {
      ww1: {
        era: 'ww1',
        stateTitle: 'Prima Repubblica Brasiliana (República Velha)',
        periodLabel: '1914–1918',
        regimeType: 'Repubblica federale oligarchica («politica del café com leite» tra San Paolo e Minas Gerais)',
        allianceOrBloc: 'Triplice Intesa (unico Paese sudamericano belligerante, dichiarazione di guerra alla Germania il 26 ottobre 1917)',
        headOfStateOrGov: 'Presidente Venceslau Brás (1914–1918)',
        executiveSummary:
          'Dopo l’affondamento di mercantili brasiliani da parte di U-Boot tedeschi, il Brasile dichiarò guerra alla Germania nel 1917, inviando pattuglie navali nell’Atlantico e missioni mediche in Francia, e conquistando un posto di rilievo a Versailles e nella Società delle Nazioni. Sul piano interno la sostituzione delle importazioni accelerò l’industrializzazione di San Paolo e gli scioperi operai anarcosindacalisti del 1917.',
        institutionalDynamics:
          'Il potere era gestito dai partiti repubblicani statali (PRP e PRM) tramite il coronelismo rurale; le nuove classi medie urbane e i lavoratori immigrati iniziarono a contestare il monopolio oligarchico.',
        ideologies: [
          {
            name: 'Repubblicanesimo oligarchico e positivismo conservatore',
            family: 'conservatorismo',
            subCurrent: 'Federalismo agrario esportatore («café com leite») e ordine positivista',
            partyOrMovement: 'Partido Republicano Paulista (PRP) e Partido Republicano Mineiro (PRM)',
            status: 'Élite dominante al governo',
            description:
              'Difendeva l’autonomia dei governatori statali e l’economia esportatrice del caffè, allineandosi agli Stati Uniti e all’Intesa.',
            exponents: [
              { name: 'Venceslau Brás e Rui Barbosa', role: 'Presidente della Repubblica e giurista liberale interventista', years: '1868–1966 / 1849–1923', notes: 'Rui Barbosa fu il principale sostenitore giuridico e morale dell’ingresso con l’Intesa.' },
            ],
          },
          {
            name: 'Anarcosindacalismo operaio',
            family: 'anarchismo_sindacalismo',
            subCurrent: 'Sindacalismo d’azione diretta tra gli operai immigrati (italiani, spagnoli, portoghesi)',
            partyOrMovement: 'Confederação Operária Brasileira (COB)',
            status: 'Protagonista dello sciopero generale di San Paolo del luglio 1917',
            description:
              'Denunciava il carovita bellico e la guerra imperialista, ottenendo le prime concessioni salariali urbane.',
            exponents: [
              { name: 'Edgard Leuenroth', role: 'Giornalista e dirigente anarcosindacalista', years: '1881–1968', notes: 'Portavoce del Comitato di Difesa Proletaria nello sciopero del 1917.' },
            ],
          },
        ],
        turningPoints: [
          'Luglio 1917: sciopero generale operaio a San Paolo.',
          '26 ottobre 1917: dichiarazione di guerra alla Germania.',
          '1919: delegazione brasiliana a Versailles e nascita di nuove correnti riformiste (tenentismo negli anni ’20).',
        ],
        sources: ['Boris Fausto, Storia del Brasile', 'Encyclopædia Britannica — Brazil'],
      },
      ww2: {
        era: 'ww2',
        stateTitle: 'Stati Uniti del Brasile (Regime dell’Estado Novo, 1937–1945)',
        periodLabel: '1939–1945',
        regimeType: 'Dittatura autoritaria nazional-populista e corporativa (Estado Novo, senza partiti legali)',
        allianceOrBloc: 'Neutrale (1939–1942), poi Alleati (dichiarazione di guerra ad agosto 1942; invio della FEB in Italia)',
        headOfStateOrGov: 'Presidente Getúlio Vargas (1930–1945)',
        executiveSummary:
          'Pur guidando un regime corporativo autoritario (Estado Novo), Getúlio Vargas scelse strategicamente gli Stati Uniti in cambio del finanziamento dell’industrializzazione siderurgica (Volta Redonda). Dopo gli attacchi sottomarini tedeschi, il Brasile entrò in guerra nell’agosto 1942 e inviò 25.000 soldati (Força Expedicionária Brasileira — FEB) a combattere per la liberazione dell’Italia. La contraddizione di lottare per la democrazia all’estero portò alla caduta dell’Estado Novo e alla ridemocratizzazione nell’ottobre 1945.',
        institutionalDynamics:
          'Lo Stato centralizzò l’economia, creò il codice del lavoro (CLT, 1943) e bandì tanto i comunisti (PCB) quanto i fascisti integralisti (AIB) prima di reintrodurre i partiti nel 1945.',
        ideologies: [
          {
            name: 'Varguismo (Populismo nazional-statalista e corporativismo laburista)',
            family: 'populismo_riformismo',
            subCurrent: 'Industrializzazione statale, diritti sociali urbani (trabalhismo) e autoritarismo paternalista',
            partyOrMovement: 'Estado Novo (poi scisso nel 1945 in PSD e PTB)',
            status: 'Regime al potere (1937–1945)',
            description:
              'Combinò centralismo autoritario, nazionalismo economico e legislazione sociale operaia («Padre dei poveri»), divenendo la matrice duratura del populismo brasiliano.',
            exponents: [
              { name: 'Getúlio Vargas', role: 'Presidente della Repubblica', years: '1882–1954', notes: 'Architetto dello Stato moderno brasiliano; rieletto poi democraticamente nel 1950.' },
              { name: 'Osvaldo Aranha', role: 'Ministro degli Esteri (1938–1944)', years: '1894–1960', notes: 'Principale fautore dell’allineamento brasiliano con gli Alleati e poi Presidente dell’Assemblea ONU.' },
            ],
          },
          {
            name: 'Opposizione democratico-liberale, comunismo (PCB) e integralismo represso',
            family: 'liberalismo',
            subCurrent: 'Manifesto dei Minatori (1943, UDN); comunismo antifascista (PCB); fascismo integralista (AIB, bandito 1938)',
            partyOrMovement: 'União Democrática Nacional (UDN, 1945), Partito Comunista del Brasile (PCB), Ação Integralista Brasileira (bandita)',
            status: 'Opposizioni represse fino all’amnistia del 1945',
            description:
              'I liberali costituzionalisti chiesero la fine della dittatura con il Manifesto dos Mineiros (1943); il leader comunista Luís Carlos Prestes rimase in carcere fino all’amnistia del 1945; gli integralisti di Plínio Salgado erano stati messi fuorilegge dopo il fallito putsch del 1938.',
            exponents: [
              { name: 'Luís Carlos Prestes', role: 'Segretario generale del PCB', years: '1898–1990', notes: 'Simbolo del comunismo brasiliano e della sinistra antifascista.' },
              { name: 'Plínio Salgado', role: 'Leader dell’Ação Integralista Brasileira (in esilio in Portogallo)', years: '1895–1975', notes: 'Ideologo del fascismo cattolico-nazionalista brasiliano.' },
            ],
          },
        ],
        turningPoints: [
          'Agosto 1942: dichiarazione di guerra a Germania e Italia.',
          '1944–1945: campagna della FEB in Italia (Monte Castello, Montese).',
          'Ottobre 1945: deposizione incruenta di Vargas e ritorno alla democrazia multipartitica.',
        ],
        sources: ['Boris Fausto, Storia del Brasile', 'Frank McCann, The Brazilian-American Alliance'],
      },
      modern: {
        era: 'modern',
        stateTitle: 'Repubblica Federativa del Brasile',
        periodLabel: '1945–2026',
        regimeType: 'Repubblica presidenziale federale costituzionale (26 Stati + Distretto Federale, Costituzione del 1988)',
        allianceOrBloc: 'Membro fondatore di Mercosur e BRICS+, G20, diplomazia del Sud Globale',
        headOfStateOrGov: 'Presidente Luiz Inácio Lula da Silva (PT, 2003–2010 e dal gennaio 2023)',
        executiveSummary:
          'Dopo il regime militare (1964–1985) e la Costituzione democratica del 1988, la politica brasiliana si era strutturata attorno a socialdemocrazia moderata (PSDB) e sinistra lavorista (PT). Dal 2018 il quadro si è fortemente polarizzato tra il campo progressista di Lula da Silva (welfare, tutela amazzonica, multilateralismo BRICS+) e la destra nazional-conservatrice evangelica e liberista di Jair Bolsonaro, mentre un ampio centro pragmatico parlamentare («Centrão») condiziona gli equilibri del Congresso.',
        institutionalDynamics:
          'Presidenzialismo di coalizione con Congresso bicamerale altamente frammentato e forte ruolo del Supremo Tribunal Federal (STF) nella difesa dell’ordine costituzionale (specialmente dopo gli assalti dell’8 gennaio 2023 a Brasilia).',
        ideologies: [
          {
            name: 'Sinistra lavorista, socialdemocrazia ed ecologismo sociale (PT)',
            family: 'socialdemocrazia',
            subCurrent: 'Redistribuzione sociale (Bolsa Família), neo-sviluppismo, tutela dell’Amazzonia e multilateralismo',
            partyOrMovement: 'Partito dei Lavoratori (PT) con PSB, PSOL, Rede, PCdoB',
            status: 'Coalizione alla Presidenza della Repubblica (dal 2023)',
            description:
              'Unisce lotta alla povertà, ruolo attivo dello Stato e delle imprese pubbliche, diplomazia climatica (COP30 a Belém 2025) e alleanza con il centro moderato (Vicepresidente Geraldo Alckmin).',
            exponents: [
              { name: 'Luiz Inácio Lula da Silva', role: 'Presidente del Brasile', years: 'n. 1945', notes: 'Ex sindacalista metalmeccanico, figura chiave della sinistra latinoamericana.' },
              { name: 'Fernando Haddad e Marina Silva', role: 'Ministro delle Finanze e Ministra dell’Ambiente', years: 'n. 1963 / n. 1958', notes: 'Rappresentano rispettivamente l’ala riformista economica e l’ecologismo sociale.' },
            ],
          },
          {
            name: 'Nazional-conservatorismo evangelico e liberismo (Bolsonarismo)',
            family: 'conservatorismo',
            subCurrent: 'Conservatorismo morale cristiano-evangelico, securitarismo, agroindustria e liberismo economico',
            partyOrMovement: 'Partito Liberale (PL) e fronte parlamentare conservatore',
            status: 'Principale opposizione nazionale e primo gruppo alla Camera dei Deputati',
            description:
              'Radicato nell’agribusiness, nelle chiese evangeliche e nei ceti conservatori, difende valori tradizionali, deregulation, possesso di armi e vicinanza alla destra statunitense.',
            exponents: [
              { name: 'Jair Bolsonaro', role: 'Ex Presidente (2019–2022) e leader simbolico della destra (dichiarato ineleggibile fino al 2030 dal TSE e sottoposto a procedimenti giudiziari)', years: 'n. 1955', notes: 'Principale riferimento del nazional-conservatorismo brasiliano.' },
              { name: 'Tarcísio de Freitas', role: 'Governatore di San Paolo (Republicanos)', years: 'n. 1975', notes: 'Figura di spicco della destra conservatrice pragmatica.' },
            ],
          },
          {
            name: 'Centrismo pragmatico parlamentare («Centrão»)',
            family: 'liberalismo',
            subCurrent: 'Conservatorismo moderato, federalismo territoriale e contrattazione di coalizione',
            partyOrMovement: 'MDB, PSD, União Brasil, Progressistas (PP)',
            status: 'Ago della bilancia indispensabile in Parlamento',
            description:
              'Costituisce il baricentro trasversale del Congresso Nazionale, partecipando tanto a governi di centro-destra quanto di centro-sinistra in chiave pragmatica e territoriale.',
            exponents: [
              { name: 'Simone Tebet e Gilberto Kassab', role: 'Ministra della Pianificazione (MDB) e Presidente del PSD', years: 'n. 1970 / n. 1960', notes: 'Esponenti del centrismo liberale e programmatico.' },
            ],
          },
        ],
        turningPoints: [
          '1964–1985: dittatura militare; 1988: Costituzione «Cidadã».',
          '2003–2016: governi PT (Lula e Dilma Rousseff) e crisi politica dell’impeachment.',
          '2018–2023: presidenza Bolsonaro, ritorno di Lula e difesa costituzionale del gennaio 2023.',
        ],
        sources: ['Tribunal Superior Eleitoral (Brasil)', 'Encyclopædia Britannica — Contemporary Brazil'],
      },
    },
  },
  {
    slug: 'argentina',
    name: 'Argentina',
    officialName: 'Repubblica Argentina',
    isoCode: 'AR',
    region: 'americhe',
    subRegion: 'America Meridionale',
    capital: 'Buenos Aires',
    depthTier: 'monografia',
    overview:
      'Caso politico singolare nel panorama mondiale: democrazia radicale neutrale nella 1WW, laboratorio del peronismo nazional-popolare nato durante la 2WW, segnata da colpi di Stato e transizione democratica (1983), fino al recente esperimento globale di libertarismo anarcocapitalista al governo con Javier Milei (dal 2023) in contrapposizione al peronismo storico.',
    eras: {
      ww1: {
        era: 'ww1',
        stateTitle: 'Repubblica Argentina',
        periodLabel: '1914–1918',
        regimeType: 'Repubblica presidenziale federale (suffragio universale maschile segreto dal 1912 — Legge Sáenz Peña)',
        allianceOrBloc: 'Neutralità rigorosa durante tutto il conflitto',
        headOfStateOrGov: 'Presidenti Victorino de la Plaza (1914–1916), Hipólito Yrigoyen (UCR, 1916–1922)',
        executiveSummary:
          'Nel 1916 l’elezione di Hipólito Yrigoyen segnò la fine del monopolio conservatore oligarchico e l’avvento delle classi medie radicali. Nonostante le pressioni britanniche e statunitensi, Yrigoyen difese la neutralità argentina per tutelare la sovranità e le esportazioni agroalimentari, mentre la tensione sociale urbana culminava nella «Settimana Tragica» del 1919.',
        institutionalDynamics:
          'La Legge Sáenz Peña inaugurò elezioni libere ma il Senato rimase a lungo in mano ai conservatori provinciali, generando blocchi istituzionali.',
        ideologies: [
          {
            name: 'Radicalismo civico-popolare (Yrigoyenismo)',
            family: 'liberalismo',
            subCurrent: 'Democrazia riformista delle classi medie, nazionalismo economico moderato e neutralismo',
            partyOrMovement: 'Unión Cívica Radical (UCR)',
            status: 'Partito di governo dal 1916',
            description:
              'Proponeva suffragio pulito, riforma universitaria (Córdoba 1918), prime tutele sociali e politica estera indipendente.',
            exponents: [
              { name: 'Hipólito Yrigoyen', role: 'Presidente della Repubblica (1916–1922, 1928–1930)', years: '1852–1933', notes: 'Primo leader di massa democratico argentino.' },
            ],
          },
          {
            name: 'Conservatorismo agroesportatore, socialismo e anarchismo (FORA)',
            family: 'conservatorismo',
            subCurrent: 'Liberal-conservatorismo oligarchico (PAN) vs socialismo parlamentare (PS) e anarcosindacalismo (FORA)',
            partyOrMovement: 'Partiti Conservatori provinciali, Partito Socialista Argentino, FORA',
            status: 'Opposizione parlamentare e forte conflittualità sindacale',
            description:
              'I conservatori dominavano la terra e l’export; il Partito Socialista di Juan B. Justo aveva seggi a Buenos Aires; la FORA anarchica guidava gli scioperi portuali e ferroviari.',
            exponents: [
              { name: 'Juan B. Justo', role: 'Fondatore del Partito Socialista Argentino', years: '1865–1928', notes: 'Esponente del socialismo riformista e cooperativista.' },
            ],
          },
        ],
        turningPoints: [
          '1916: prima elezione presidenziale a suffragio segreto e vittoria di Yrigoyen.',
          '1918: Riforma Universitaria di Córdoba, modello per tutta l’America Latina.',
          'Gennaio 1919: Semana Trágica operaia a Buenos Aires.',
        ],
        sources: ['David Rock, Argentina 1516–1987', 'Encyclopædia Britannica — Argentina'],
      },
      ww2: {
        era: 'ww2',
        stateTitle: 'Repubblica Argentina',
        periodLabel: '1939–1945',
        regimeType: 'Democrazia ristretta («Década Infame», 1939–1943), poi regime militare nazionalista (GOU, 1943–1945)',
        allianceOrBloc: 'Neutralità prolungata (1939–1944); rottura con l’Asse (1944) e dichiarazione di guerra nel marzo 1945',
        headOfStateOrGov: 'Roberto M. Ortiz, Ramón Castillo; Generali Pedro Pablo Ramírez ed Edelmiro Farrell (ascesa di Juan Domingo Perón)',
        executiveSummary:
          'Durante la 2WW l’Argentina mantenne a lungo la neutralità sia per ragioni commerciali con il Regno Unito sia per l’influenza di settori militari nazionalisti. Il golpe militare del giugno 1943 (GOU) portò alla ribalta il colonnello Juan Domingo Perón, che come Segretario al Lavoro costruì un’alleanza duratura con i sindacati culminata nella mobilitazione popolare del 17 ottobre 1945 e nella vittoria elettorale del 1946.',
        institutionalDynamics:
          'Dopo l’isolamento diplomatico imposto da Washington per la neutralità filo-nazionalista, Buenos Aires dichiarò guerra all’Asse nel marzo 1945 per entrare nell’ONU, avviando la transizione elettorale del 1946.',
        ideologies: [
          {
            name: 'Peronismo / Giustizialismo nascente (Nazionalismo sociale)',
            family: 'populismo_riformismo',
            subCurrent: '«Terza Posizione» tra capitalismo liberale e comunismo, diritti sindacali e industrializzazione',
            partyOrMovement: 'Movimento Giustizialista / Partido Laborista (1945)',
            status: 'Nucleo sociale e politico in ascesa dal 1943–1945',
            description:
              'Integrò masse operaie interne («descamisados») tramite contratti collettivi, pensioni e nazionalismo economico.',
            exponents: [
              { name: 'Juan Domingo Perón', role: 'Segretario al Lavoro e Vicepresidente (1944–1945), poi Presidente (1946–1955)', years: '1895–1974', notes: 'Fondatore del peronismo, asse della politica argentina per ottant’anni.' },
              { name: 'Eva Duarte de Perón (Evita)', role: 'Figura simbolica del movimento popolare peronista', years: '1919–1952', notes: 'Promotrice del suffragio femminile (1947) e dell’assistenza sociale.' },
            ],
          },
          {
            name: 'Fronte democratico antiperonista (Unión Democrática)',
            family: 'liberalismo',
            subCurrent: 'Alleanza trasversale di radicali (UCR), socialisti, progressisti e comunisti contro il regime militare',
            partyOrMovement: 'Unión Democrática (UCR, PS, PDP, PCA)',
            status: 'Opposizione costituzionale filo-alleata',
            description:
              'Rivendicava il ritorno alla Costituzione del 1853 e l’allineamento pieno con le democrazie alleate.',
            exponents: [
              { name: 'José P. Tamborini e Alfredo Palacios', role: 'Esponenti del radicalismo e del socialismo democratico', years: '1886–1955 / 1878–1965', notes: 'Critici dell’autoritarismo del regime militare del 1943.' },
            ],
          },
        ],
        turningPoints: [
          '4 giugno 1943: golpe militare del GOU e ascesa di Perón al Segretariato del Lavoro.',
          '27 marzo 1945: dichiarazione di guerra alla Germania e al Giappone.',
          '17 ottobre 1945: mobilitazione operaia («Día de la Lealtad») che libera Perón.',
        ],
        sources: ['Tulio Halperín Donghi, La larga agonía de la Argentina peronista', 'Encyclopædia Britannica — Argentina in WWII'],
      },
      modern: {
        era: 'modern',
        stateTitle: 'Repubblica Argentina',
        periodLabel: '1945–2026',
        regimeType: 'Repubblica presidenziale federale (23 Province + Città Autonoma di Buenos Aires)',
        allianceOrBloc: 'Mercosur, G20, allineamento filo-occidentale rafforzato dal 2023 (rinuncia all’ingresso BRICS+)',
        headOfStateOrGov: 'Presidente Javier Milei (La Libertad Avanza, dal dicembre 2023)',
        executiveSummary:
          'Dopo il dramma della dittatura militare (1976–1983, Guerra delle Falkland/Malvinas) e il ritorno alla democrazia (Raúl Alfonsín), la politica argentina ha alternato peronismo liberista (Menem), peronismo progressista-statalista (Kirchnerismo, 2003–2015 e 2019–2023) e centro-destra liberale (Macri). Nel novembre 2023, nel pieno di una grave crisi inflazionistica, l’elezione di Javier Milei ha inaugurato il primo governo dichiaratamente libertario-anarcocapitalista al mondo.',
        institutionalDynamics:
          'Il governo Milei opera in minoranza al Congresso Nazionale, utilizzando decreti di necessità e leggi quadro («Ley Bases») sostenute dal centro-destra del PRO e da settori provinciali.',
        ideologies: [
          {
            name: 'Libertarismo radicale e anarcocapitalismo («La Libertad Avanza»)',
            family: 'libertarismo',
            subCurrent: 'Scuola austriaca, drastica riduzione della spesa pubblica («motosega»), deregulation e allineamento USA-Israele',
            partyOrMovement: 'La Libertad Avanza (LLA)',
            status: 'Al governo alla Casa Rosada (dal dicembre 2023)',
            description:
              'Attua un severo aggiustamento fiscale per abbattere l’iperinflazione, privatizzazioni, taglio di ministeri e forte critica culturale contro statalismo e socialismo.',
            exponents: [
              { name: 'Javier Milei', role: 'Presidente della Nazione Argentina', years: 'n. 1970', notes: 'Economista libertario, fenomeno globale del liberismo radicale anti-establishment.' },
              { name: 'Victoria Villarruel e Luis Caputo', role: 'Vicepresidente e Ministro dell’Economia', years: 'n. 1975 / n. 1965', notes: 'Rappresentano l’ala nazional-conservatrice e la gestione macroeconomica.' },
            ],
          },
          {
            name: 'Peronismo / Giustizialismo (Kirchnerismo e peronismo federale)',
            family: 'populismo_riformismo',
            subCurrent: 'Statalismo sociale redistributivo, sindacalismo (CGT) e sovranità economica latinoamericana',
            partyOrMovement: 'Partito Giustizialista (PJ) / Unión por la Patria',
            status: 'Principale opposizione nazionale e governo della Provincia di Buenos Aires',
            description:
              'Difende industria nazionale, istruzione e sanità pubbliche, diritti sindacali e ruolo anticiclico dello Stato, attraversando oggi una profonda riorganizzazione interna.',
            exponents: [
              { name: 'Cristina Fernández de Kirchner', role: 'Presidente del Partito Giustizialista (ex Presidente 2007–2015)', years: 'n. 1953', notes: 'Figura storica del kirchnerismo.' },
              { name: 'Axel Kicillof', role: 'Governatore della Provincia di Buenos Aires', years: 'n. 1971', notes: 'Principale esponente istituzionale dell’opposizione peronista.' },
            ],
          },
          {
            name: 'Centro-destra liberale (PRO), Radicalismo (UCR) e sinistra trotskista (FIT-U)',
            family: 'conservatorismo',
            subCurrent: 'Conservatorismo liberale (PRO), socialdemocrazia civica (UCR) e sinistra anticapitalista (FIT-U)',
            partyOrMovement: 'Propuesta Republicana (PRO), Unión Cívica Radical (UCR), Frente de Izquierda (FIT-U)',
            status: 'PRO alleato parlamentare critico di Milei; UCR e FIT-U all’opposizione',
            description:
              'Il PRO di Mauricio Macri sostiene le riforme di mercato chiedendo maggiore istituzionalità; l’Argentina possiede inoltre la più forte coalizione trotskista parlamentare delle Americhe (FIT-U).',
            exponents: [
              { name: 'Mauricio Macri e Patricia Bullrich', role: 'Leader del PRO (ex Presidente) e Ministra della Sicurezza', years: 'n. 1959 / n. 1966', notes: 'Ponte fra centro-destra repubblicano e governo Milei.' },
              { name: 'Myriam Bregman', role: 'Leader del Frente de Izquierda y de Trabajadores (FIT-U)', years: 'n. 1972', notes: 'Principale voce parlamentare della sinistra anticapitalista.' },
            ],
          },
        ],
        turningPoints: [
          '1983: fine della dittatura militare e processi alla giunta (Raúl Alfonsín).',
          '2001–2003: crisi del default e avvento del ciclo kirchnerista.',
          'Novembre 2023: vittoria presidenziale di Javier Milei e svolta libertaria.',
        ],
        sources: ['Cámara Nacional Electoral Argentina', 'Encyclopædia Britannica — Contemporary Argentina'],
      },
    },
  },
  {
    slug: 'messico',
    name: 'Messico',
    officialName: 'Stati Uniti Messicani',
    isoCode: 'MX',
    region: 'americhe',
    subRegion: 'America Settentrionale',
    capital: 'Città del Messico',
    depthTier: 'monografia',
    overview:
      'Stato chiave tra Nord e Sud America: attraversato dalla Rivoluzione Messicana e dalla pionieristica Costituzione sociale del 1917 durante la 1WW, alleato degli USA e rifugio degli esuli antifascisti nella 2WW, passato dal lungo regime a partito egemone del PRI (1929–2000) all’alternanza democratica e oggi alla schiacciante egemonia elettorale della sinistra nazional-popolare (MORENA) guidata da Claudia Sheinbaum.',
    eras: {
      ww1: {
        era: 'ww1',
        stateTitle: 'Stati Uniti Messicani (Rivoluzione Messicana, 1910–1920)',
        periodLabel: '1914–1918',
        regimeType: 'Repubblica federale in guerra civile rivoluzionaria; Costituzione sociale del 1917',
        allianceOrBloc: 'Neutrale (rifiuto del Telegramma Zimmermann tedesco del gennaio 1917)',
        headOfStateOrGov: 'Venustiano Carranza (Esercito Costituzionalista, Presidente dal 1917)',
        executiveSummary:
          'Mentre l’Europa era in guerra, il Messico visse la fase decisiva della Rivoluzione Messicana: lo scontro fra costituzionalisti (Carranza, Obregón) e forze agrario-popolari (Emiliano Zapata, Pancho Villa). La Costituzione di Querétaro (1917) fu la prima al mondo a sancire diritti sociali, riforma agraria, tutele lavoristiche e sovranità nazionale sul sottosuolo; Carranza respinse l’offerta tedesca del Telegramma Zimmermann mantenendo la neutralità.',
        institutionalDynamics:
          'La Costituzione del 1917 combinò presidenzialismo forte, laicismo anticlericale e proprietà originaria della nazione su terre e petrolio (Articolo 27).',
        ideologies: [
          {
            name: 'Nazionalismo costituzionalista rivoluzionario',
            family: 'nazionalismo',
            subCurrent: 'Riformismo sociale statale, anticlericalismo e sovranità energetica',
            partyOrMovement: 'Movimento Costituzionalista (matrice del futuro PNR/PRI)',
            status: 'Fazione vincitrice della Rivoluzione e autrice della Costituzione del 1917',
            description:
              'Unì modernizzazione borghese-nazionale, centralizzazione dello Stato post-rivoluzionario e diritti sociali costituzionali.',
            exponents: [
              { name: 'Venustiano Carranza e Álvaro Obregón', role: 'Presidente costituzionale e principale generale rivoluzionario', years: '1859–1920 / 1880–1928', notes: 'Promulgarono la Costituzione del 1917 e stabilizzarono lo Stato.' },
            ],
          },
          {
            name: 'Agrarismo rivoluzionario (Zapatismo e Villismo) e anarcosindacalismo',
            family: 'anarchismo_sindacalismo',
            subCurrent: '«Terra e Libertà» (Piano di Ayala), comunità ejidales indigene e sindacalismo Casa del Obrero Mundial',
            partyOrMovement: 'Esercito Liberatore del Sud (Zapata), Divisione del Nord (Villa), Partido Liberal Mexicano (Flores Magón)',
            status: 'Forze popolari rivoluzionarie sconfitte militarmente ma influenti sui diritti sociali del 1917',
            description:
              'Rivendicavano la restituzione immediata delle terre comunali (ejidos) alle comunità contadine e indigene.',
            exponents: [
              { name: 'Emiliano Zapata', role: 'Leader dell’Esercito Liberatore del Sud', years: '1879–1919', notes: 'Simbolo globale della giustizia agraria; assassinato nel 1919.' },
              { name: 'Francisco «Pancho» Villa e Ricardo Flores Magón', role: 'Leader rivoluzionario del Nord e teorico anarco-comunista', years: '1878–1923 / 1874–1922', notes: 'Ispiratori del radicalismo sociale messicano.' },
            ],
          },
        ],
        turningPoints: [
          'Gennaio 1917: intercettazione del Telegramma Zimmermann; febbraio 1917: Costituzione di Querétaro.',
          '1919–1920: assassinio di Zapata e Carranza, stabilizzazione istituzionale con Obregón.',
        ],
        sources: ['Alan Knight, The Mexican Revolution', 'Encyclopædia Britannica — Mexican Revolution'],
      },
      ww2: {
        era: 'ww2',
        stateTitle: 'Stati Uniti Messicani',
        periodLabel: '1939–1945',
        regimeType: 'Repubblica presidenziale a partito egemone corporativo (PRM, dal 1946 PRI)',
        allianceOrBloc: 'Alleati (dichiarazione di guerra all’Asse nel maggio 1942; Squadrone aereo 201 nel Pacifico)',
        headOfStateOrGov: 'Presidenti Lázaro Cárdenas (1934–1940), Manuel Ávila Camacho (1940–1946)',
        executiveSummary:
          'Dopo la nazionalizzazione del petrolio (1938) e la generosa accoglienza degli esuli repubblicani spagnoli ed europei decisa da Lázaro Cárdenas, il presidente moderato Ávila Camacho guidò il Messico accanto agli Alleati (1942) dopo l’affondamento di petroliere messicane da parte di U-Boot, siglando il programma Bracero con gli USA e avviando decenni di forte crescita industriale («Miracolo Messicano»).',
        institutionalDynamics:
          'Il Partito della Rivoluzione Messicana (PRM) integrava sindacati, contadini e ceti medi in un sistema corporativo che garantì stabilità civile e subordinazione dei militari.',
        ideologies: [
          {
            name: 'Nazionalismo rivoluzionario corporativo (Cardenismo → Unità Nazionale)',
            family: 'populismo_riformismo',
            subCurrent: 'Riformismo nazional-popolare antifascista evoluto in industrializzazione mista',
            partyOrMovement: 'Partito della Rivoluzione Messicana (PRM, poi PRI)',
            status: 'Partito egemone di governo',
            description:
              'Univa nazionalismo petrolifero (Pemex), solidarietà antifascista internazionale, coesione corporativa e alleanza strategica con gli USA nella 2WW.',
            exponents: [
              { name: 'Lázaro Cárdenas', role: 'Presidente (1934–1940) e Ministro della Difesa in guerra', years: '1895–1970', notes: 'Nazionalizzò il petrolio e diede asilo a decine di migliaia di antifascisti europei.' },
              { name: 'Manuel Ávila Camacho', role: 'Presidente (1940–1946)', years: '1897–1955', notes: 'Guidò la politica di «Unità Nazionale» e l’ingresso nella 2WW.' },
            ],
          },
          {
            name: 'Conservatorismo cattolico-democratico (PAN) e sinarchismo',
            family: 'cristianesimo_politico',
            subCurrent: 'Democrazia cristiana liberale (PAN, fondato 1939) vs destra integralista cattolica (UNS)',
            partyOrMovement: 'Partido Acción Nacional (PAN) e Unión Nacional Sinarquista (UNS)',
            status: 'Opposizione legale nascente (PAN) e movimento di massa cattolico-rurale (UNS)',
            description:
              'Il PAN nacque nel 1939 per difendere pluralismo democratico, libertà religiosa e iniziativa privata contro il monopolio del PRM.',
            exponents: [
              { name: 'Manuel Gómez Morín', role: 'Fondatore del PAN', years: '1897–1972', notes: 'Esponente del conservatorismo democratico e costituzionale.' },
            ],
          },
        ],
        turningPoints: [
          '1938–1939: nazionalizzazione petrolifera e asilo ai repubblicani spagnoli.',
          '22 maggio 1942: dichiarazione di guerra alle Potenze dell’Asse.',
          '1945: impiego dello Squadrone 201 nelle Filippine e fondazione dell’ONU.',
        ],
        sources: ['Encyclopædia Britannica — Mexico in WWII', 'Enrique Krauze, Mexico: Biography of Power'],
      },
      modern: {
        era: 'modern',
        stateTitle: 'Stati Uniti Messicani',
        periodLabel: '1945–2026',
        regimeType: 'Repubblica presidenziale federale (32 entità federative)',
        allianceOrBloc: 'USMCA (Nord America), G20, OCSE, Alleanza del Pacifico, CELAC',
        headOfStateOrGov: 'Presidente Claudia Sheinbaum Pardo (MORENA, prima donna Presidente del Messico, dal 1° ottobre 2024)',
        executiveSummary:
          'Terminato nel 2000 il ciclo settantennale del PRI con le presidenze conservatrici del PAN (Fox, Calderón) e un ritorno del PRI (Peña Nieto), dal 2018 il Messico vive la «Quarta Trasformazione» (4T) guidata dal movimento di sinistra nazional-popolare MORENA (Andrés Manuel López Obrador e dal 2024 Claudia Sheinbaum), forte di un’ampia maggioranza qualificata al Congresso che ha varato controverse riforme costituzionali, inclusa l’elezione popolare dei giudici.',
        institutionalDynamics:
          'L’ampia vittoria di MORENA del giugno 2024 ha conferito alla coalizione di governo la maggioranza costituzionale, aprendo un intenso dibattito interno e internazionale sull’equilibrio fra sovranità popolare, autonomia giudiziaria e contrasto alla violenza del narcotraffico.',
        ideologies: [
          {
            name: 'Sinistra nazional-popolare e «Umanesimo Messicano» (MORENA)',
            family: 'populismo_riformismo',
            subCurrent: 'Welfare universale, sovranità energetica statale (Pemex/CFE), austerità repubblicana e politiche ambientali',
            partyOrMovement: 'MORENA (Movimento Rigenerazione Nazionale) con PT e PVEM',
            status: 'Forza maggioritaria alla Presidenza, al Congresso e nella gran parte degli Stati',
            description:
              'Unisce programmi sociali universali, aumento del salario minimo, controllo pubblico dell’energia e pragmatismo commerciale nel trattato USMCA.',
            exponents: [
              { name: 'Claudia Sheinbaum', role: 'Presidente del Messico (dal 2024)', years: 'n. 1962', notes: 'Fisica, già Sindaca di Città del Messico e prima donna capo dello Stato messicano.' },
              { name: 'Andrés Manuel López Obrador (AMLO)', role: 'Ex Presidente (2018–2024) e fondatore di MORENA', years: 'n. 1953', notes: 'Architetto politico della «Quarta Trasformazione».' },
            ],
          },
          {
            name: 'Opposizione conservatrice (PAN), storica (PRI) e liberal-riformista (MC)',
            family: 'conservatorismo',
            subCurrent: 'Cristianesimo democratico liberale (PAN), centrismo storico (PRI) e socialdemocrazia liberale (Movimiento Ciudadano)',
            partyOrMovement: 'PAN, PRI, Movimiento Ciudadano (MC)',
            status: 'Opposizioni parlamentari ridimensionate dopo il 2024',
            description:
              'Difendono gli organi costituzionali autonomi, l’indipendenza della magistratura e l’apertura agli investimenti privati.',
            exponents: [
              { name: 'Jorge Romero Herrera e Jorge Álvarez Máynez', role: 'Presidenti del PAN e di Movimiento Ciudadano', years: 'n. 1979 / n. 1985', notes: 'Guidano la riorganizzazione dell’opposizione democratica.' },
            ],
          },
        ],
        turningPoints: [
          '2000: prima alternanza presidenziale democratica (fine del monopolio PRI).',
          '2018: vittoria di López Obrador (MORENA).',
          'Giugno–ottobre 2024: elezione di Claudia Sheinbaum e riforma costituzionale della magistratura.',
        ],
        sources: ['Instituto Nacional Electoral (INE)', 'Encyclopædia Britannica — Contemporary Mexico'],
      },
    },
  },
  {
    slug: 'iran',
    name: 'Iran',
    officialName: 'Repubblica Islamica dell’Iran (già Persia / Stato Imperiale dell’Iran)',
    isoCode: 'IR',
    region: 'asia',
    subRegion: 'Asia Occidentale (Medio Oriente)',
    capital: 'Teheran',
    depthTier: 'monografia',
    overview:
      'Potenza storica mediorientale e laboratorio ideologico unico: teatro di occupazioni anglo-russe nonostante la neutralità sia nella 1WW sia nella 2WW, segnato dal nazionalismo petrolifero di Mossadeq (1953), dalla modernizzazione autocratica dei Pahlavi e dalla Rivoluzione Islamica del 1979, oggi Repubblica Islamica teocratico-elettorale basata sul Velayat-e Faqih e snodo geopolitico regionale.',
    eras: {
      ww1: {
        era: 'ww1',
        stateTitle: 'Stato Sublime di Persia (Dinastia Qajar)',
        periodLabel: '1914–1918',
        regimeType: 'Monarchia costituzionale fragile (Rivoluzione costituzionale 1905–1911) divisa in sfere d’influenza russa e britannica',
        allianceOrBloc: 'Formalmente neutrale, ma violata militarmente da Russia, Regno Unito e Impero Ottomano',
        headOfStateOrGov: 'Scià Ahmad Qajar; governi costituzionali deboli a Teheran',
        executiveSummary:
          'Nonostante la dichiarazione di neutralità, la Persia divenne campo di battaglia fra russi, britannici e ottomani, subendo carestie e crollo dell’autorità centrale. Il trauma dell’umiliazione esterna alimentò il nazionalismo centralizzatore che portò nel 1921–1925 all’ascesa di Reza Khan (fondatore della dinastia Pahlavi).',
        institutionalDynamics:
          'Il Majlis (parlamento) rimase paralizzato tra fazioni filo-tedesche/ottocentesche e interferenze coloniali legate al petrolio dell’Anglo-Persian Oil Company.',
        ideologies: [
          {
            name: 'Costituzionalismo nazionalista persiano e movimento Jangali',
            family: 'nazionalismo',
            subCurrent: 'Riformismo parlamentare anticoloniale e movimento guerrigliero islamico-riformista del Gilan (Jangali)',
            partyOrMovement: 'Partito Democratico Persiano e Movimento Jangali',
            status: 'Forze nazionaliste antimperialiste',
            description:
              'Rivendicavano la fine delle sfere d’influenza anglo-russe, riforme agrarie e sovranità fiscale e petrolifera.',
            exponents: [
              { name: 'Mirza Kuchak Khan', role: 'Leader del Movimento Jangali nel Gilan', years: '1880–1921', notes: 'Combinò costituzionalismo, identità islamica e lotta contro le occupazioni straniere.' },
              { name: 'Hassan Taqizadeh', role: 'Leader costituzionalista e riformista', years: '1878–1970', notes: 'Promotore della modernizzazione costituzionale persiana.' },
            ],
          },
        ],
        turningPoints: [
          '1914–1918: violazione della neutralità e carestia bellica.',
          '1919–1921: rifiuto nazionalista dell’accordo anglo-persiano e colpo di Stato di Reza Khan.',
        ],
        sources: ['Ervand Abrahamian, A History of Modern Iran', 'Encyclopædia Britannica — Iran'],
      },
      ww2: {
        era: 'ww2',
        stateTitle: 'Stato Imperiale dell’Iran (Dinastia Pahlavi)',
        periodLabel: '1939–1945',
        regimeType: 'Monarchia autocratica modernizzatrice (Reza Shah fino al 1941), poi monarchia costituzionale parlamentare sotto occupazione alleata',
        allianceOrBloc: 'Neutrale (1939–1941); invaso da URSS e Regno Unito (agosto 1941) come «Corridoio Persiano» per i rifornimenti Alleati',
        headOfStateOrGov: 'Reza Shah Pahlavi (costretto ad abdicare nel 1941), poi Mohammad Reza Shah Pahlavi; Primo Ministro Mohammad Ali Foroughi',
        executiveSummary:
          'Nell’agosto 1941 forze britanniche e sovietiche invasero l’Iran per assicurare il Corridoio Persiano dei rifornimenti all’URSS e prevenire influenze tedesche, costringendo Reza Shah ad abdicare in favore del figlio Mohammad Reza. La caduta dell’autocrazia aprì un decennio di intensa vitalità parlamentare (1941–1953) in cui nacquero il partito comunista Tudeh e il fronte nazionalista di Mohammad Mossadeq.',
        institutionalDynamics:
          'La Conferenza di Teheran (1943) garantì formalmente l’integrità territoriale iraniana, ma la riluttanza sovietica a ritirarsi dall’Azerbaigian iraniano nel 1946 segnò una delle prime crisi della Guerra Fredda.',
        ideologies: [
          {
            name: 'Nazionalismo costituzionale e petrolifero (Fronte Nazionale nascente)',
            family: 'nazionalismo',
            subCurrent: 'Sovranità parlamentare, «equilibrio negativo» contro le concessioni straniere',
            partyOrMovement: 'Correnti costituzionaliste del Majlis (matrice del Fronte Nazionale)',
            status: 'Forza parlamentare in forte crescita dal 1943',
            description:
              'Rifiutava sia le concessioni petrolifere britanniche sia quelle sovietiche, rivendicando piena indipendenza economica e politica.',
            exponents: [
              { name: 'Mohammad Mossadeq', role: 'Deputato nazionalista al Majlis (poi Primo Ministro 1951–1953)', years: '1882–1967', notes: 'Autore della legge del 1944 contro nuove concessioni petrolifere straniere.' },
            ],
          },
          {
            name: 'Marxismo-leninismo iraniano (Tudeh) e conservatorismo monarchico-clericale',
            family: 'comunismo',
            subCurrent: 'Comunismo urbano e sindacale (Tudeh, fondato 1941) vs Corte Pahlavi e clero sciita tradizionalista',
            partyOrMovement: 'Partito Tudeh dell’Iran / Corte Pahlavi / Circoli religiosi di Qom',
            status: 'Tudeh legalizzato e forte forza di massa (1941–1949); corte monarchica ricostruita',
            description:
              'Il Tudeh organizzò operai petroliferi e intellettuali su posizioni antifasciste e filosovietiche; la Corte Pahlavi si appoggiò progressivamente agli Stati Uniti.',
            exponents: [
              { name: 'Mohammad Reza Shah Pahlavi', role: 'Scià dell’Iran (1941–1979)', years: '1919–1980', notes: 'Salito al trono nel 1941 durante l’occupazione alleata.' },
              { name: 'Soleyman Eskandari e Iraj Eskandari', role: 'Fondatori del Partito Tudeh (1941)', years: '1875–1944 / 1907–1985', notes: 'Principali leader del socialismo marxista iraniano.' },
            ],
          },
        ],
        turningPoints: [
          'Agosto–settembre 1941: invasione anglo-sovietica e abdicazione di Reza Shah.',
          'Novembre–dicembre 1943: Conferenza di Teheran dei Tre Grandi.',
          '1945–1946: crisi dell’Azerbaigian iraniano e avvio del contenzioso petrolifero.',
        ],
        sources: ['Ervand Abrahamian, A History of Modern Iran', 'Encyclopædia Britannica — Iran in WWII'],
      },
      modern: {
        era: 'modern',
        stateTitle: 'Repubblica Islamica dell’Iran',
        periodLabel: '1979–2026',
        regimeType: 'Repubblica islamica teocratico-elettorale (dottrina del Velayat-e Faqih: Guida Suprema sopra gli organi elettivi)',
        allianceOrBloc: 'BRICS+ (dal 2024), SCO, «Asse della Resistenza» regionale, rapporti strategici con Russia e Cina',
        headOfStateOrGov: 'Guida Suprema (sistema clericale retto da Ali Khamenei dal 1989); Presidente della Repubblica Masoud Pezeshkian (riformista, eletto nel luglio 2024 dopo la morte di Ebrahim Raisi)',
        executiveSummary:
          'Rovesciata la monarchia Pahlavi con la Rivoluzione Islamica del 1979 guidata dall’ayatollah Khomeini, l’Iran opera attraverso un sistema duale in cui la Guida Suprema e il Consiglio dei Guardiani (che seleziona le candidature) sovrastano il Presidente e il Parlamento (Majlis) eletti. La competizione interna legale contrappone «Principalisti» conservatori-rivoluzionari e «Riformisti» pragmatici, mentre una vasta società civile (movimento «Donna, Vita, Libertà» del 2022) chiede aperture civili e costituzionali.',
        institutionalDynamics:
          'Il Corpo delle Guardie della Rivoluzione Islamica (Pasdaran / IRGC) esercita un ruolo determinante nella sicurezza, nell’economia e nella proiezione regionale. Le elezioni del 2024 hanno portato alla presidenza il riformista moderato Pezeshkian in un contesto di sanzioni occidentali e gravi tensioni mediorientali.',
        ideologies: [
          {
            name: 'Islamismo sciita rivoluzionario (Velayat-e Faqih — Principalisti)',
            family: 'islamismo_religioso',
            subCurrent: 'Tutela del giurista islamico, economia di resistenza, antimperialismo e sovranità sciita',
            partyOrMovement: 'Campo Principalista (Osulgarayan) e apparato clericale-militare (IRGC)',
            status: 'Egemone nei centri decisionali supremi, nella magistratura e nel Majlis',
            description:
              'Sostiene la centralità della legge islamica (sharia sciita), la deterrenza regionale e l’autosufficienza strategica contro le sanzioni.',
            exponents: [
              { name: 'Ali Khamenei', role: 'Guida Suprema della Repubblica Islamica (dal 1989)', years: 'n. 1939', notes: 'Autorità suprema costituzionale sulle forze armate, la magistratura e la politica estera.' },
              { name: 'Mohammad Bagher Ghalibaf e Saeed Jalili', role: 'Presidente del Majlis ed esponente principalista intransigente', years: 'n. 1961 / n. 1965', notes: 'Figure chiave dell’ala conservatrice-rivoluzionaria.' },
            ],
          },
          {
            name: 'Riformismo islamico-repubblicano e pragmatismo diplomatico',
            family: 'populismo_riformismo',
            subCurrent: 'Riforma graduale dall’interno, distensione sul nucleare e diritti sociali e delle minoranze',
            partyOrMovement: 'Fronte Riformista (Eslah-talaban) e Moderati',
            status: 'Alla Presidenza della Repubblica (dal 2024), con margini vincolati dal sistema',
            description:
              'Propone dialogo internazionale per la revoca delle sanzioni, allentamento dei controlli sociali e migliore inclusione delle minoranze etniche e delle donne nel quadro repubblicano.',
            exponents: [
              { name: 'Masoud Pezeshkian', role: 'Presidente della Repubblica Islamica (dal luglio 2024)', years: 'n. 1954', notes: 'Medico cardiochirurgo riformista, promotore di dialogo sociale e diplomatico.' },
              { name: 'Mohammad Javad Zarif e Hassan Rouhani', role: 'Diplomatico negoziatore del JCPOA ed ex Presidente', years: 'n. 1960 / n. 1948', notes: 'Riferimenti dell’ala pragmatica moderata.' },
            ],
          },
          {
            name: 'Movimenti civici laici, femministi e opposizioni nella diaspora',
            family: 'liberalismo',
            subCurrent: 'Diritti civili e delle donne («Donna, Vita, Libertà»), costituzionalismo laico e monarchismo in esilio',
            partyOrMovement: 'Società civile iraniana, attiviste per i diritti umani, diaspora repubblicana e monarchica',
            status: 'Non riconosciuti legalmente, soggetti a repressione interna',
            description:
              'Chiedono separazione fra religione e Stato, libertà personali, fine dell’obbligo del velo e piena democrazia costituzionale.',
            exponents: [
              { name: 'Narges Mohammadi', role: 'Attivista per i diritti umani, Premio Nobel per la Pace 2023', years: 'n. 1972', notes: 'Simbolo del movimento civile per i diritti delle donne in Iran.' },
              { name: 'Reza Pahlavi', role: 'Esponente della diaspora monarchico-costituzionale', years: 'n. 1960', notes: 'Figlio dell’ultimo Scià, attivo all’estero.' },
            ],
          },
        ],
        turningPoints: [
          '1953: golpe contro Mossadeq; 1979: Rivoluzione Islamica e nascita della Repubblica Islamica.',
          '1980–1988: guerra Iran–Iraq; 2015: accordo nucleare JCPOA (poi compromesso dal 2018).',
          '2022–2024: proteste «Donna, Vita, Libertà», ingresso BRICS+ ed elezione di Pezeshkian.',
        ],
        sources: ['Encyclopædia Britannica — Contemporary Iran', 'IISS; V-Dem Democracy Report'],
      },
    },
  },
  {
    slug: 'israele',
    name: 'Israele',
    officialName: 'Stato di Israele (già Palestina Ottomana / Mandato Britannico)',
    isoCode: 'IL',
    region: 'asia',
    subRegion: 'Asia Occidentale (Medio Oriente)',
    capital: 'Gerusalemme (sede del governo; molte ambasciate a Tel Aviv per lo status conteso ONU)',
    depthTier: 'monografia',
    overview:
      'Stato nato nel 1948 nel quadro della risoluzione ONU di spartizione della Palestina mandataria: dalla Dichiarazione Balfour (1917) durante la 1WW e la tragedia della Shoah europea nella 2WW, attraverso l’egemonia del sionismo laburista dei primi decenni e la svolta conservatrice del Likud dal 1977, fino all’attuale profonda polarizzazione tra coalizione di destra nazional-religiosa e opposizione centrista-liberale nel contesto della crisi regionale post-ottobre 2023.',
    eras: {
      ww1: {
        era: 'ww1',
        stateTitle: 'Palestina Ottomana (Sangiaccato di Gerusalemme) → Occupazione Britannica (1917–1918)',
        periodLabel: '1914–1918',
        regimeType: 'Provincia dell’Impero Ottomano, poi amministrazione militare britannica (OETA)',
        allianceOrBloc: 'Fronte mediorientale (Impero Ottomano vs Impero Britannico e Rivolta Araba)',
        headOfStateOrGov: 'Amministrazione ottomana (Cemal Pascià), poi Generale britannico Edmund Allenby (dicembre 1917)',
        executiveSummary:
          'Durante la 1WW la Gran Bretagna assunse impegni diplomatici reciprocamente tesi: la corrispondenza McMahon-Husayn (indipendenza araba), gli accordi Sykes-Picot (1916) e la Dichiarazione Balfour (2 novembre 1917) a favore di un «focolare nazionale ebraico» in Palestina senza pregiudizio per i diritti civili e religiosi della popolazione araba esistente, ponendo le premesse del conflitto israelo-palestinese.',
        institutionalDynamics:
          'La conquista britannica di Gerusalemme (dicembre 1917) aprì la via al Mandato della Società delle Nazioni assegnato al Regno Unito nel 1920–1922.',
        ideologies: [
          {
            name: 'Sionismo politico e sionismo socialista',
            family: 'nazionalismo',
            subCurrent: 'Autodeterminazione nazionale ebraica diplomatica (Weizmann) e colonizzazione agricola cooperativa (kibbutz)',
            partyOrMovement: 'Organizzazione Sionista Mondiale, Poalei Zion, Legione Ebraica',
            status: 'Movimento nazionale internazionale riconosciuto nella Dichiarazione Balfour',
            description:
              'Univa diplomazia presso le potenze dell’Intesa e fondazione di comunità agricole socialiste (kibbutz) nello Yishuv.',
            exponents: [
              { name: 'Chaim Weizmann', role: 'Leader sionista a Londra e futuro primo Presidente di Israele', years: '1874–1952', notes: 'Principale negoziatore della Dichiarazione Balfour del 1917.' },
              { name: 'David Ben-Gurion e Ze’ev Jabotinsky', role: 'Esponenti rispettivamente del sionismo laburista e della Legione Ebraica', years: '1886–1973 / 1880–1940', notes: 'Fondatori delle due future tradizioni opposte (laburista e revisionista).' },
            ],
          },
          {
            name: 'Nazionalismo arabo-palestinese emergente',
            family: 'nazionalismo',
            subCurrent: 'Opposizione al dominio ottomano e opposizione all’insediamento sionista sotto mandato britannico',
            partyOrMovement: 'Associazioni Cristiano-Musulmane e Congresso Arabo Palestinese (dal 1919)',
            status: 'Rappresentanza politica della maggioranza araba locale',
            description:
              'Rivendicava l’indipendenza nazionale araba in base al principio di autodeterminazione e si opponeva alla Dichiarazione Balfour.',
            exponents: [
              { name: 'Musa Kazim al-Husayni', role: 'Sindaco di Gerusalemme e leader del movimento nazionale arabo-palestinese', years: '1853–1934', notes: 'Guidò le delegazioni arabe contro il Mandato.' },
            ],
          },
        ],
        turningPoints: [
          '2 novembre 1917: Dichiarazione Balfour.',
          'Dicembre 1917: ingresso delle truppe britanniche a Gerusalemme.',
        ],
        sources: ['Avi Shlaim; Benny Morris; Encyclopædia Britannica — Palestine Mandate'],
      },
      ww2: {
        era: 'ww2',
        stateTitle: 'Mandato Britannico di Palestina (Yishuv e comunità araba palestinese)',
        periodLabel: '1939–1945',
        regimeType: 'Amministrazione mandataria britannica (Libro Bianco del 1939 con forti limiti all’immigrazione ebraica)',
        allianceOrBloc: 'Impero Britannico / Alleati (Brigata Ebraica nell’esercito britannico, volontari arabi palestinesi nell’esercito britannico)',
        headOfStateOrGov: 'Alto Commissario Britannico Harold MacMichael; Agenzia Ebraica (David Ben-Gurion); leadership araba divisa/in esilio',
        executiveSummary:
          'Mentre la Shoah sterminava sei milioni di ebrei in Europa, lo Yishuv adottò la formula di Ben-Gurion: «combattere Hitler come se non ci fosse il Libro Bianco, e combattere il Libro Bianco come se non ci fosse Hitler». Oltre 30.000 volontari ebrei (inclusa la Brigata Ebraica in Italia) e circa 12.000 arabi palestinesi servirono con gli Alleati, mentre frange radicali sioniste (Lehi, Irgun dal 1944) avviavano azioni armate antibritanniche e il Muftì di Gerusalemme Amin al-Husayni cercava l’appoggio della Germania nazista.',
        institutionalDynamics:
          'L’Agenzia Ebraica e il sindacato Histadrut costruirono le strutture proto-statali (inclusa l’Haganah) che nel 1948 divennero le istituzioni dello Stato di Israele.',
        ideologies: [
          {
            name: 'Sionismo laburista (Mapai / Agenzia Ebraica)',
            family: 'socialdemocrazia',
            subCurrent: 'Socialismo costruttivo, cooperativismo, alleanza antifascista e Programma Biltmore (1942)',
            partyOrMovement: 'Mapai, Histadrut, Haganah / Palmach',
            status: 'Forza egemone dello Yishuv',
            description:
              'Con il Programma Biltmore (New York, 1942) passò formalmente all’obiettivo di uno Stato ebraico indipendente al termine della guerra.',
            exponents: [
              { name: 'David Ben-Gurion', role: 'Presidente dell’Esecutivo dell’Agenzia Ebraica', years: '1886–1973', notes: 'Futuro primo Primo Ministro di Israele (1948).' },
              { name: 'Golda Meir e Moshe Sharett', role: 'Dirigenti del Mapai e del Dipartimento Politico', years: '1898–1978 / 1894–1965', notes: 'Architetti della diplomazia sionista.' },
            ],
          },
          {
            name: 'Sionismo revisionista (Irgun / Lehi) e nazionalismo arabo-palestinese',
            family: 'nazionalismo',
            subCurrent: 'Nazionalismo territoriale massimalista (Menachem Begin) vs nazionalismo palestinese',
            partyOrMovement: 'Partito Revisionista, Irgun (Etzel), Lehi / Partito Arabo Palestinese e Partito di Difesa Nazionale',
            status: 'Gruppi armati clandestini antibritannici; leadership palestinese indebolita dopo la rivolta del 1936–1939',
            description:
              'L’Irgun di Begin proclamò la rivolta contro il Mandato britannico nel 1944; sul fronte arabo-palestinese la repressione britannica della rivolta 1936–1939 lasciò la società palestinese politicamente frammentata tra moderati Nashashibi e l’esilio filotedesco di Amin al-Husayni.',
            exponents: [
              { name: 'Menachem Begin', role: 'Comandante dell’Irgun dal 1943', years: '1913–1992', notes: 'Futuro fondatore del Likud e Primo Ministro (1977–1983).' },
              { name: 'Amin al-Husayni', role: 'Gran Muftì di Gerusalemme (in esilio in Iraq e Germania)', years: '1897–1974', notes: 'Cercò l’appoggio dell’Asse in chiave antibritannica e antisionista.' },
            ],
          },
        ],
        turningPoints: [
          'Maggio 1939: Libro Bianco britannico che limita l’immigrazione ebraica.',
          'Maggio 1942: Conferenza di Biltmore; 1944: creazione della Brigata Ebraica.',
          '1945–1948: crisi postbellica, Risoluzione ONU 181 (1947) e proclamazione di Israele (14 maggio 1948).',
        ],
        sources: ['Tom Segev, One Palestine, Complete', 'Encyclopædia Britannica — History of Israel'],
      },
      modern: {
        era: 'modern',
        stateTitle: 'Stato di Israele',
        periodLabel: '1948–2026',
        regimeType: 'Repubblica parlamentare unitaria (Leggi Fondamentali, Parlamento monocamerale Knesset a sistema proporzionale puro)',
        allianceOrBloc: 'Alleanza strategica con gli USA, OCSE, Accordi di Abramo (2020) con EAU, Bahrein, Marocco e Sudan',
        headOfStateOrGov: 'Presidente Isaac Herzog; Primo Ministro Benjamin Netanyahu (Likud, coalizione di destra e partiti religiosi dal dicembre 2022)',
        executiveSummary:
          'Nato nel 1948 e governato fino al 1977 dal sionismo laburista, Israele si è progressivamente spostato verso il centro-destra conservatore e i partiti religiosi, in un contesto segnato dal conflitto irrisolto con i palestinesi, dagli insediamenti in Cisgiordania e dagli accordi di pace con Egitto (1979), Giordania (1994) e Paesi arabi del Golfo (2020). La politica recente è caratterizzata dallo scontro costituzionale sulla riforma giudiziaria (2023) e dalle drammatiche conseguenze dell’attacco di Hamas del 7 ottobre 2023 e della guerra a Gaza e su più fronti regionali.',
        institutionalDynamics:
          'Il sistema proporzionale integrale (soglia 3,25%) produce governi di coalizione articolati e una Corte Suprema storica garante delle Leggi Fondamentali in assenza di una Costituzione scritta formale.',
        ideologies: [
          {
            name: 'Conservatorismo nazionale e liberismo (Likud)',
            family: 'conservatorismo',
            subCurrent: 'Sionismo revisionista moderno, sicurezza nazionale, libero mercato e scetticismo verso la soluzione a due Stati',
            partyOrMovement: 'Likud',
            status: 'Partito guida della coalizione di governo',
            description:
              'Unisce dottrina della sicurezza intransigente, economia tecnologica di mercato e leadership personalizzata di Benjamin Netanyahu.',
            exponents: [
              { name: 'Benjamin Netanyahu', role: 'Primo Ministro più longevo nella storia di Israele', years: 'n. 1949', notes: 'Leader del Likud e figura centrale della politica israeliana dal 1996.' },
            ],
          },
          {
            name: 'Sionismo religioso radicale e partiti ultraortodossi (Haredim)',
            family: 'islamismo_religioso',
            subCurrent: 'Nazionalismo religioso insediativo (Sionismo Religioso / Otzma Yehudit) e tutela comunitaria haredi (Shas, Giudaismo Unito della Torah)',
            partyOrMovement: 'Sionismo Religioso, Otzma Yehudit, Shas, UTJ',
            status: 'Partner decisivi della coalizione di governo',
            description:
              'I partiti nazional-religiosi promuovono l’espansione degli insediamenti in Cisgiordania e posizioni di destra radicale; i partiti ultraortodossi tutelano scuole religiose, welfare comunitario ed esenzione dal servizio militare.',
            exponents: [
              { name: 'Bezalel Smotrich e Itamar Ben-Gvir', role: 'Leader del Sionismo Religioso e di Otzma Yehudit', years: 'n. 1980 / n. 1976', notes: 'Esponenti dell’ala nazional-religiosa radicale.' },
              { name: 'Aryeh Deri', role: 'Leader del partito ultraortodosso sefardita Shas', years: 'n. 1959', notes: 'Figura storica del campo religioso-sociale.' },
            ],
          },
          {
            name: 'Centrismo liberale, sinistra democratica e partiti arabo-israeliani',
            family: 'liberalismo',
            subCurrent: 'Centrismo laico-istituzionale (Yesh Atid, Unità Nazionale), sinistra unificata (I Democratici) e rappresentanza cittadina araba (Ra’am, Hadash-Ta’al)',
            partyOrMovement: 'Yesh Atid, Unità Nazionale (HaMahane HaMamlakhti), I Democratici (Laburisti + Meretz), Yisrael Beiteinu, Ra’am, Hadash-Ta’al',
            status: 'Opposizione parlamentare (protagonista delle proteste per la Corte Suprema e gli accordi sugli ostaggi)',
            description:
              'Il centro difende l’indipendenza della Corte Suprema, la coscrizione equa e soluzioni diplomatiche regionali; I Democratici sostengono diritti civili e soluzione a due Stati; i partiti arabi rappresentano il 21% di cittadini arabo-israeliani.',
            exponents: [
              { name: 'Yair Lapid e Benny Gantz', role: 'Leader dell’Opposizione (Yesh Atid) e capo di Unità Nazionale', years: 'n. 1963 / n. 1959', notes: 'Principali esponenti del blocco centrista-liberale.' },
              { name: 'Yair Golan e Mansour Abbas', role: 'Leader de I Democratici e leader del partito arabo pragmatico Ra’am', years: 'n. 1962 / n. 1974', notes: 'Rappresentano la sinistra democratica e il pragmatismo arabo-israeliano.' },
            ],
          },
        ],
        turningPoints: [
          '1948, 1967, 1973 e 1993: nascita dello Stato, Guerra dei Sei Giorni, Yom Kippur e Accordi di Oslo.',
          '2020: Accordi di Abramo; 2023: mobilitazioni sulla riforma giudiziaria.',
          '7 ottobre 2023 – 2025: attacco di Hamas, guerra su più fronti (Gaza, Libano, Iran) e profonda crisi regionale.',
        ],
        sources: ['Knesset Archives', 'Encyclopædia Britannica — Contemporary Israel; IISS'],
      },
    },
  },
  {
    slug: 'egitto',
    name: 'Egitto',
    officialName: 'Repubblica Araba d’Egitto',
    isoCode: 'EG',
    region: 'africa',
    subRegion: 'Africa Settentrionale',
    capital: 'Il Cairo',
    depthTier: 'monografia',
    overview:
      'Baricentro demografico e culturale del mondo arabo: dal protettorato britannico della 1WW e dalla rivoluzione nazionalista del 1919, al ruolo strategico nella 2WW (El Alamein) e alla rivoluzione degli Ufficiali Liberi di Nasser (1952), fino alla Primavera Araba del 2011 e all’odierna repubblica presidenziale a egemonia militare-statale di Abdel Fattah al-Sisi.',
    eras: {
      ww1: {
        era: 'ww1',
        stateTitle: 'Sultanato d’Egitto (Protettorato Britannico dal dicembre 1914)',
        periodLabel: '1914–1918',
        regimeType: 'Protettorato coloniale britannico sotto legge marziale (formalmente distaccato dall’Impero Ottomano)',
        allianceOrBloc: 'Impero Britannico / Triplice Intesa (base logistica per Gallipoli e Palestina; Egyptian Labour Corps)',
        headOfStateOrGov: 'Sultano Husayn Kamil (poi Fu’ad I); Alto Commissario Britannico Reginald Wingate',
        executiveSummary:
          'Nel dicembre 1914 la Gran Bretagna proclamò il protettorato sull’Egitto, imponendo requisizioni agricole e lavoro forzato bellico a centinaia di migliaia di contadini. Il risentimento popolare e i Quattordici Punti di Wilson esplosero nella Rivoluzione Egiziana del 1919 guidata dal partito nazionalista Wafd, costringendo Londra a riconoscere un’indipendenza formale nel 1922.',
        institutionalDynamics:
          'L’Assemblea Legislativa rimase sospesa per tutta la guerra; la leadership politica passò ai giuristi nazionalisti riuniti nella delegazione («Wafd») di Saad Zaghloul.',
        ideologies: [
          {
            name: 'Nazionalismo liberale-costituzionale egiziano (Wafd)',
            family: 'nazionalismo',
            subCurrent: 'Indipendentismo laico inclusivo («La religione è per Dio, la patria è per tutti» — musulmani e copti)',
            partyOrMovement: 'Partito Wafd (fondato nel 1918–1919)',
            status: 'Movimento di massa trasversale alla guida della Rivoluzione del 1919',
            description:
              'Univa indipendenza completa dalla Gran Bretagna, sovranità parlamentare costituzionale e unità nazionale tra musulmani e cristiani copti.',
            exponents: [
              { name: 'Saad Zaghloul', role: 'Fondatore del Wafd e futuro Primo Ministro', years: '1859–1927', notes: 'Il suo arresto e l’esilio a Malta nel marzo 1919 innescarono la rivoluzione nazionale.' },
              { name: 'Huda Sha’rawi', role: 'Leader del femminismo nazionalista egiziano', years: '1879–1947', notes: 'Guidò le storiche marce femminili del 1919.' },
            ],
          },
        ],
        turningPoints: [
          'Dicembre 1914: proclamazione del protettorato britannico.',
          'Marzo 1919: Rivoluzione Egiziana e nascita del Wafd.',
        ],
        sources: ['Afaf Lutfi al-Sayyid Marsot, A History of Egypt', 'Encyclopædia Britannica — Egypt'],
      },
      ww2: {
        era: 'ww2',
        stateTitle: 'Regno d’Egitto',
        periodLabel: '1939–1945',
        regimeType: 'Monarchia costituzionale parlamentare sotto tutela militare britannica (Trattato del 1936)',
        allianceOrBloc: 'Non belligerante ma base strategica vitale degli Alleati (Canale di Suez, El Alamein); dichiarazione di guerra nel febbraio 1945',
        headOfStateOrGov: 'Re Faruq I; Primi Ministri Ali Mahir, Mustafa al-Nahhas (Wafd, imposto dai britannici nel 1942), Ahmad Mahir',
        executiveSummary:
          'Teatro della decisiva battaglia di El Alamein (1942), l’Egitto visse un profondo trauma sovranista con l’Incidente di Palazzo Abdin (4 febbraio 1942), quando i carri armati britannici costrinsero Re Faruq a nominare un governo Wafd fedele agli Alleati. Il discredito della monarchia e del Wafd rafforzò sia i Fratelli Musulmani sia i giovani ufficiali nazionalisti (Nasser, Sadat) che rovesciarono il regime nel 1952.',
        institutionalDynamics:
          'Il gioco triangolare fra Corona, Partito Wafd e Ambasciata britannica paralizzò il sistema parlamentare mentre crescevano movimenti extraparlamentari di massa.',
        ideologies: [
          {
            name: 'Liberalismo nazionalista parlamentare (Wafd)',
            family: 'liberalismo',
            subCurrent: 'Costituzionalismo filodemocratico compromesso dall’imposizione britannica del 1942',
            partyOrMovement: 'Partito Wafd',
            status: 'Al governo (1942–1944)',
            description:
              'Collaborò con gli Alleati contro l’Asse e promosse la nascita della Lega Araba (Il Cairo, 1945), ma perse presa sui ceti popolari nazionalisti.',
            exponents: [
              { name: 'Mustafa al-Nahhas', role: 'Leader del Wafd e Primo Ministro (1942–1944)', years: '1879–1965', notes: 'Architetto del Protocollo di Alessandria che fondò la Lega Araba.' },
            ],
          },
          {
            name: 'Islamismo politico di massa (Fratelli Musulmani) e nazionalismo radicale',
            family: 'islamismo_religioso',
            subCurrent: 'Islamismo sociale anticoloniale (Ikhwan) e nazionalismo rivoluzionario militare (Ufficiali Liberi in formazione)',
            partyOrMovement: 'Fratelli Musulmani (fondati nel 1928), Giovane Egitto (Misr al-Fatat), nuclei Ufficiali Liberi',
            status: 'Opposizioni di massa in rapida espansione',
            description:
              'I Fratelli Musulmani di Hassan al-Banna raggiunsero centinaia di migliaia di aderenti offrendo assistenza sociale e opposizione al dominio britannico; contemporaneamente Gamal Abdel Nasser organizzava clandestinamente gli Ufficiali Liberi.',
            exponents: [
              { name: 'Hassan al-Banna', role: 'Fondatore e Guida Suprema dei Fratelli Musulmani', years: '1906–1949', notes: 'Principale ideologo dell’islamismo politico moderno.' },
              { name: 'Gamal Abdel Nasser', role: 'Ufficiale e futuro leader della Rivoluzione del 1952', years: '1918–1970', notes: 'Iniziò in questi anni l’organizzazione clandestina anticoloniale nell’esercito.' },
            ],
          },
        ],
        turningPoints: [
          '4 febbraio 1942: Incidente di Palazzo Abdin.',
          'Ottobre–novembre 1942: vittoria alleata di El Alamein.',
          'Marzo 1945: fondazione della Lega Araba al Cairo.',
        ],
        sources: ['Encyclopædia Britannica — Egypt in WWII', 'Eugene Rogan, The Arabs'],
      },
      modern: {
        era: 'modern',
        stateTitle: 'Repubblica Araba d’Egitto',
        periodLabel: '1952–2026',
        regimeType: 'Repubblica presidenziale a forte egemonia esecutivo-militare (classificata come regime autoritario da V-Dem e Freedom House)',
        allianceOrBloc: 'Lega Araba (sede), Unione Africana, BRICS+ (dal 2024), partenariato di sicurezza con gli USA e accordi di pace con Israele (1979)',
        headOfStateOrGov: 'Presidente Abdel Fattah al-Sisi (dal 2014, rieletto nel dicembre 2023 fino al 2030); Primo Ministro Mostafa Madbouly',
        executiveSummary:
          'Dopo il panarabismo socialista di Nasser (1954–1970), l’apertura economica e la pace con Israele di Sadat (1979) e il trentennio di Hosni Mubarak rovesciato dalla Rivoluzione del 2011, la breve presidenza islamista di Mohamed Morsi (Fratelli Musulmani, 2012–2013) si concluse con l’intervento militare del luglio 2013 guidato da Abdel Fattah al-Sisi. Da allora lo Stato punta su stabilità securitaria, grandi opere (Nuova Capitale Amministrativa), mediazione diplomatica regionale e stretto controllo sullo spazio politico.',
        institutionalDynamics:
          'Gli emendamenti costituzionali del 2019 hanno esteso il mandato presidenziale a sei anni e consolidato il ruolo delle Forze Armate nella tutela della Costituzione e dell’economia.',
        ideologies: [
          {
            name: 'Nazionalismo statale securitario e sviluppismo centralizzato',
            family: 'fascismo_autoritarismo',
            subCurrent: 'Autoritarismo modernizzatore militare-burocratico, lotta all’islamismo radicale e grandi infrastrutture',
            partyOrMovement: 'Partito Futuro della Nazione (Mostaqbal Watan) e coalizione filo-presidenziale',
            status: 'Maggioranza schiacciante in Parlamento',
            description:
              'Enfatizza sicurezza nazionale, stabilità macroeconomica (con sostegno FMI e Paesi del Golfo), ruolo economico dello Stato e mediazione nei conflitti di Gaza e Sudan.',
            exponents: [
              { name: 'Abdel Fattah al-Sisi', role: 'Presidente della Repubblica Araba d’Egitto', years: 'n. 1954', notes: 'Già Ministro della Difesa, guida il Paese dal 2014.' },
            ],
          },
          {
            name: 'Opposizione civile democratica e islamismo bandito',
            family: 'liberalismo',
            subCurrent: 'Movimento Civile Democratico (liberali, socialdemocratici, nasseriani) vs Fratelli Musulmani (dichiarati organizzazione terroristica dal 2013)',
            partyOrMovement: 'Movimento Civile Democratico (Partito Socialdemocratico Egiziano, Al-Dostour, Karama); Fratelli Musulmani (banditi); partito salafita Al-Nour (legale)',
            status: 'Opposizione civile fortemente ristretta; Fratelli Musulmani fuori legge o in esilio',
            description:
              'Le forze civili chiedono riforme elettorali, rilascio dei detenuti politici e riduzione del peso militare nell’economia; i Fratelli Musulmani sono stati smantellati sul territorio nazionale.',
            exponents: [
              { name: 'Ahmed Tantawi e Farid Zahran', role: 'Esponenti dell’opposizione nasseriana-civile e socialdemocratica', years: 'n. 1979 / n. 1957', notes: 'Protagonisti del dibattito presidenziale e civile 2023–2024.' },
            ],
          },
        ],
        turningPoints: [
          '1952 e 1956: Rivoluzione degli Ufficiali Liberi e nazionalizzazione del Canale di Suez.',
          '1979: Accordi di Camp David; 2011–2013: Piazza Tahrir, presidenza Morsi e svolta militare.',
          '2023–2024: terzo mandato di al-Sisi e ingresso nei BRICS+.',
        ],
        sources: ['Encyclopædia Britannica — Contemporary Egypt', 'V-Dem Democracy Report; IISS'],
      },
    },
  },
  {
    slug: 'arabia-saudita',
    name: 'Arabia Saudita',
    officialName: 'Regno dell’Arabia Saudita',
    isoCode: 'SA',
    region: 'asia',
    subRegion: 'Asia Occidentale (Penisola Arabica)',
    capital: 'Riad',
    depthTier: 'monografia',
    overview:
      'Da unificazione della Penisola Arabica avviata da Ibn Saud durante e dopo la 1WW, all’alleanza petrolifera-strategica con gli Stati Uniti sancita nel 1945 (incontro sulla USS Quincy), fino all’attuale monarchia assoluta in profonda trasformazione economica e sociale sotto il programma «Vision 2030» di Mohammed bin Salman.',
    eras: {
      ww1: {
        era: 'ww1',
        stateTitle: 'Emirato del Nejd e Hasa (Al Saud) e Regno dell’Hijaz (Hashemiti)',
        periodLabel: '1914–1918',
        regimeType: 'Emirato dinastico-religioso nel Nejd; Regno dell’Hijaz nato dalla Rivolta Araba del 1916',
        allianceOrBloc: 'Trattato di Darin (1915) tra Ibn Saud e Regno Unito; Rivolta Araba hashemita contro gli Ottomani',
        headOfStateOrGov: 'Abd al-Aziz ibn Saud (Nejd); Sceriffo Husayn ibn Ali (Hijaz)',
        executiveSummary:
          'Durante la 1WW la Penisola Arabica era divisa tra il Regno hashemita dell’Hijaz (protagonista della Rivolta Araba con T. E. Lawrence) e l’Emirato del Nejd di Abd al-Aziz ibn Saud, riconosciuto protettorato britannico nel 1915. Nel dopoguerra (1924–1925) Ibn Saud sconfisse gli Hashemiti unificando i due territori nel futuro Regno dell’Arabia Saudita (1932).',
        institutionalDynamics:
          'Ibn Saud consolidò l’alleanza tra la dinastia Al Saud e la milizia religiosa sedentarizzata degli Ikhwan (movimento wahhabita).',
        ideologies: [
          {
            name: 'Monarchismo dinastico saudita e riformismo rigorista wahhabita',
            family: 'islamismo_religioso',
            subCurrent: 'Patto storico tra Casa di Saud e dottrina hanbalita-wahhabita',
            partyOrMovement: 'Casa di Saud e movimento degli Ikhwan',
            status: 'Forza unificatrice della Penisola Arabica',
            description:
              'Univa legittimazione religiosa rigorista sunnita e pragmatismo diplomatico di Ibn Saud verso la Gran Bretagna.',
            exponents: [
              { name: 'Abd al-Aziz ibn Saud', role: 'Emiro del Nejd e fondatore del Regno dell’Arabia Saudita', years: '1875–1953', notes: 'Unificatore dello Stato saudita moderno.' },
            ],
          },
        ],
        turningPoints: [
          'Dicembre 1915: Trattato di Darin con Londra.',
          '1916: Rivolta Araba nell’Hijaz; 1924–1932: conquista dell’Hijaz e proclamazione del Regno (1932).',
        ],
        sources: ['Madawi Al-Rasheed, A History of Saudi Arabia', 'Encyclopædia Britannica — Saudi Arabia'],
      },
      ww2: {
        era: 'ww2',
        stateTitle: 'Regno dell’Arabia Saudita',
        periodLabel: '1939–1945',
        regimeType: 'Monarchia assoluta islamica dinastica',
        allianceOrBloc: 'Neutrale (1939–1945) ma strategicamente vicina agli Alleati; dichiarazione di guerra all’Asse nel marzo 1945',
        headOfStateOrGov: 'Re Abd al-Aziz ibn Saud',
        executiveSummary:
          'Dopo la scoperta del petrolio nel 1938 (Aramco), la 2WW segnò la nascita dell’asse strategico saudita-statunitense: il 14 febbraio 1945 Re Ibn Saud incontrò il Presidente Franklin D. Roosevelt a bordo dell’incrociatore USS Quincy nel Canale di Suez, gettando le fondamenta dell’accordo «sicurezza in cambio di accesso energetico» che ha caratterizzato i decenni successivi.',
        institutionalDynamics:
          'Lo Stato era retto direttamente dal sovrano con consultazione tribale e autorità religiosa degli ulema; i proventi petroliferi iniziarono a trasformare radicalmente l’apparato statale dal 1945.',
        ideologies: [
          {
            name: 'Monarchismo islamico conservatore e pragmatismo energetico',
            family: 'islamismo_religioso',
            subCurrent: 'Sovranità dinastica fondata su sharia e alleanza petrolifera con Washington',
            partyOrMovement: 'Dinastia Al Saud e Consiglio degli Ulema',
            status: 'Potere monarchico assoluto (nessun partito politico)',
            description:
              'Mantenne la neutralità bellica fino al 1945, entrando poi tra i membri fondatori dell’ONU e della Lega Araba.',
            exponents: [
              { name: 'Re Abd al-Aziz ibn Saud e Principe Faysal', role: 'Sovrano e Ministro degli Esteri', years: '1875–1953 / 1906–1975', notes: 'Faysal guidò la delegazione saudita alla Conferenza di San Francisco (ONU 1945).' },
            ],
          },
        ],
        turningPoints: [
          '1938: prima estrazione commerciale di petrolio (Dammam n. 7).',
          '14 febbraio 1945: storico incontro Roosevelt–Ibn Saud sulla USS Quincy.',
          'Marzo–giugno 1945: adesione alle Nazioni Unite e alla Lega Araba.',
        ],
        sources: ['Daniel Yergin, The Prize', 'Madawi Al-Rasheed, A History of Saudi Arabia'],
      },
      modern: {
        era: 'modern',
        stateTitle: 'Regno dell’Arabia Saudita',
        periodLabel: '1945–2026',
        regimeType: 'Monarchia assoluta islamica (Legge Fondamentale del 1992; partiti politici non ammessi)',
        allianceOrBloc: 'Consiglio di Cooperazione del Golfo (GCC), OPEC+, G20, diplomazia multi-allineata tra USA, Cina e blocco regionale',
        headOfStateOrGov: 'Re Salman bin Abdulaziz Al Saud; Principe Ereditario e Primo Ministro Mohammed bin Salman (MBS)',
        executiveSummary:
          'Principale esportatore mondiale di greggio e custode delle Due Moschee Sacre, l’Arabia Saudita ha avviato dal 2016 con Mohammed bin Salman («Vision 2030») una profonda trasformazione: diversificazione economica post-petrolio, riforme sociali (diritto di guida e maggiore partecipazione lavorativa delle donne, apertura culturale e turistica) accompagnate però da una forte centralizzazione dinastica e dal ridimensionamento sia dell’establishment clericale tradizionale sia di ogni forma di dissenso politico.',
        institutionalDynamics:
          'Il Consiglio della Shura (150 membri nominati dal Re) ha poteri consultivi; il Fondo di Investimento Pubblico (PIF) funge da principale leva geoeconomica interna ed estera.',
        ideologies: [
          {
            name: 'Nazionalismo monarchico modernizzatore («Vision 2030»)',
            family: 'conservatorismo',
            subCurrent: 'Autocrazia modernizzatrice, «Islam moderato» statale, nazionalismo civico saudita e capitalismo sovrano',
            partyOrMovement: 'Casa di Saud (leadership MBS — assenza di partiti politici)',
            status: 'Regime monarchico assoluto',
            description:
              'Sposta la legittimazione dallo storico patto clericale wahhabita verso un nazionalismo economico tecnocratico, investimenti globali e de-escalation diplomatica regionale (riavvicinamento con l’Iran mediato dalla Cina nel 2023).',
            exponents: [
              { name: 'Mohammed bin Salman (MBS)', role: 'Principe Ereditario e Primo Ministro', years: 'n. 1985', notes: 'Architetto di Vision 2030 e della ridefinizione sociale e geopolitica del Regno.' },
              { name: 'Re Salman bin Abdulaziz', role: 'Re dell’Arabia Saudita (dal 2015)', years: 'n. 1935', notes: 'Capo dello Stato e Custode delle Due Moschee Sacre.' },
            ],
          },
          {
            name: 'Correnti riformiste civili e movimento islamista Sahwa (repressi)',
            family: 'islamismo_religioso',
            subCurrent: 'Riformismo costituzionale liberale/diritti civili e islamismo politico Sahwa',
            partyOrMovement: 'Attivisti riformisti indipendenti e diaspora (nessun partito legale)',
            status: 'Dissenso non ammesso dalla legge saudita',
            description:
              'Sia il movimento islamista Sahwa sia attivisti per riforme costituzionali e diritti umani sono stati soggetti a severe misure restrittive, come rilevato da osservatori internazionali.',
            exponents: [
              { name: 'Loujain al-Hathloul', role: 'Attivista per i diritti delle donne', years: 'n. 1989', notes: 'Figura nota a livello internazionale della campagna per il diritto di guida femminile.' },
            ],
          },
        ],
        turningPoints: [
          '1960 e 1973: fondazione OPEC e crisi petrolifera; 1991: Guerra del Golfo.',
          '2016–2017: lancio di Vision 2030 e nomina di Mohammed bin Salman a Principe Ereditario.',
          '2023: ristabilimento delle relazioni diplomatiche con l’Iran e proiezione geoeconomica globale.',
        ],
        sources: ['Encyclopædia Britannica — Contemporary Saudi Arabia', 'IISS; Freedom House'],
      },
    },
  },
  {
    slug: 'sudafrica',
    name: 'Sudafrica',
    officialName: 'Repubblica del Sudafrica (già Unione Sudafricana)',
    isoCode: 'ZA',
    region: 'africa',
    subRegion: 'Africa Meridionale',
    capital: 'Pretoria (esecutiva), Città del Capo (legislativa), Bloemfontein (giudiziaria)',
    depthTier: 'monografia',
    overview:
      'Stato chiave del continente africano: Dominion britannico diviso fra imperialismo e nazionalismo afrikaner nella 1WW e 2WW, teatro del regime segregazionista dell’Apartheid (1948–1994) e della storica liberazione democratica di Nelson Mandela, fino alla svolta storica del 2024 in cui l’African National Congress (ANC) ha perso per la prima volta la maggioranza assoluta formando un Governo di Unità Nazionale multipartitico.',
    eras: {
      ww1: {
        era: 'ww1',
        stateTitle: 'Unione Sudafricana (Dominion dell’Impero Britannico)',
        periodLabel: '1914–1918',
        regimeType: 'Dominion parlamentare a suffragio segregato (esclusione della maggioranza nera; Natives Land Act 1913)',
        allianceOrBloc: 'Impero Britannico / Triplice Intesa (conquista dell’Africa Sud-Occidentale tedesca / Namibia e campagna in Africa Orientale)',
        headOfStateOrGov: 'Primi Ministri Louis Botha (1910–1919) e Jan Smuts (membro del War Cabinet imperiale)',
        executiveSummary:
          'L’ingresso in guerra accanto alla Gran Bretagna provocò la Ribellione Maritz (1914) da parte di nazionalisti boeri ostili a Londra, repressa da Botha e Smuts. Decine di migliaia di sudafricani bianchi e neri (South African Native Labour Corps) servirono in Africa ed Europa, mentre il South African Native National Congress (futuro ANC, fondato nel 1912) inviava delegazioni a Versailles per chiedere la fine della discriminazione razziale.',
        institutionalDynamics:
          'Lo Stato era controllato politicamente dalla minoranza bianca anglo-afrikaner; il sistema della colour bar limitava i diritti civili e fondiari della maggioranza africana.',
        ideologies: [
          {
            name: 'Unionismo imperiale moderato (Botha–Smuts) vs Nazionalismo Afrikaner',
            family: 'conservatorismo',
            subCurrent: 'Riconciliazione anglo-boera filo-britannica (SAP) vs repubblicanesimo nazionalista afrikaner (NP, 1914)',
            partyOrMovement: 'South African Party (SAP) e National Party (NP, fondato da Hertzog nel 1914)',
            status: 'SAP al governo; National Party in rapida crescita fra gli afrikaner',
            description:
              'Smuts contribuì a progettare la Società delle Nazioni e il sistema dei mandati; Hertzog fondò il National Party difendendo la sovranità afrikaner.',
            exponents: [
              { name: 'Jan Smuts e Louis Botha', role: 'Statisti del South African Party', years: '1870–1950 / 1862–1919', notes: 'Smuts fu tra i protagonisti diplomatici della Conferenza di Parigi.' },
              { name: 'J. B. M. Hertzog', role: 'Fondatore del National Party (1914)', years: '1866–1942', notes: 'Esponente del nazionalismo afrikaner.' },
            ],
          },
          {
            name: 'Nazionalismo africano costituzionale (SANNC / ANC)',
            family: 'nazionalismo',
            subCurrent: 'Diritti civili non razziali e petizioni costituzionali contro il Natives Land Act',
            partyOrMovement: 'South African Native National Congress (dal 1923 ANC)',
            status: 'Movimento rappresentativo della maggioranza africana priva di voto',
            description:
              'Chiese diritti politici paritari e la revoca delle leggi di espropriazione fondiaria del 1913.',
            exponents: [
              { name: 'Sol Plaatje e John Langalibalele Dube', role: 'Cofondatori del SANNC/ANC', years: '1876–1932 / 1871–1946', notes: 'Guidarono le delegazioni in Gran Bretagna per i diritti degli africani.' },
            ],
          },
        ],
        turningPoints: [
          '1914–1915: repressione della Ribellione Maritz e conquista della Namibia tedesca.',
          '1917: tragedia della nave SS Mendi (oltre 600 lavoratori militari neri sudafricani morti nella Manica).',
        ],
        sources: ['Leonard Thompson, A History of South Africa', 'Encyclopædia Britannica — South Africa'],
      },
      ww2: {
        era: 'ww2',
        stateTitle: 'Unione Sudafricana',
        periodLabel: '1939–1945',
        regimeType: 'Dominion parlamentare a minoranza bianca (preludio all’Apartheid istituzionalizzato nel 1948)',
        allianceOrBloc: 'Alleati (dichiarazione di guerra votata di stretta misura dal Parlamento il 6 settembre 1939)',
        headOfStateOrGov: 'Primo Ministro Jan Smuts (United Party, 1939–1948)',
        executiveSummary:
          'Nel settembre 1939 il Parlamento respinse la neutralità proposta da Hertzog, riportando al governo Jan Smuts a fianco degli Alleati (campagne d’Etiopia, Nord Africa e Italia). Mentre gruppi ultranazionalisti afrikaner (Ossewabrandwag) sabotavano lo sforzo bellico, l’urbanizzazione industriale e la Carta Atlantica radicalizzarono l’ANC: nel 1943 fu adottato il documento «Africans’ Claims» e nel 1944 nacque la Youth League di Nelson Mandela, Oliver Tambo e Walter Sisulu.',
        institutionalDynamics:
          'Smuts redasse il preambolo della Carta delle Nazioni Unite (1945) sui diritti umani pur presiedendo in patria un sistema segregazionista, contraddizione che segnò il dopoguerra fino alla vittoria del National Party (Apartheid) nel 1948.',
        ideologies: [
          {
            name: 'Costituzionalismo filo-alleato (United Party) vs Nazionalismo Afrikaner radicale',
            family: 'conservatorismo',
            subCurrent: 'Internazionalismo britannico di Smuts vs nazionalismo afrikaner dell’Apartheid (Malan) e frange filonaziste (Ossewabrandwag)',
            partyOrMovement: 'United Party (UP) vs Herenigde Nasionale Party (HNP) e Ossewabrandwag',
            status: 'UP al governo; HNP all’opposizione, vittorioso poi nel 1948',
            description:
              'L’HNP di Daniel François Malan elaborò il programma sistematico dell’Apartheid opponendosi alla guerra a fianco di Londra.',
            exponents: [
              { name: 'Jan Smuts', role: 'Primo Ministro e Maresciallo di Campo britannico', years: '1870–1950', notes: 'Consigliere chiave di Churchill e firmatario della Carta ONU.' },
              { name: 'D. F. Malan', role: 'Leader dell’Herenigde Nasionale Party', years: '1874–1959', notes: 'Architetto della vittoria dell’Apartheid nel 1948.' },
            ],
          },
          {
            name: 'Liberazione nazionale africana e antirazzismo (ANC Youth League e SACP)',
            family: 'nazionalismo',
            subCurrent: 'Richiesta di suffragio universale («Africans’ Claims», 1943) e attivismo giovanile di massa',
            partyOrMovement: 'African National Congress (ANC), ANC Youth League (1944), Partito Comunista Sudafricano (CPSA)',
            status: 'Movimento di liberazione non parlamentare',
            description:
              'Passò dalle petizioni moderate all’azione diretta di massa contro la segregazione razziale.',
            exponents: [
              { name: 'Alfred Bitini Xuma', role: 'Presidente dell’ANC (1940–1949)', years: '1893–1962', notes: 'Promotore della carta «Africans’ Claims in South Africa» (1943).' },
              { name: 'Anton Lembede, Nelson Mandela, Oliver Tambo e Walter Sisulu', role: 'Fondatori dell’ANC Youth League (1944)', years: '1914–1947 / 1918–2013', notes: 'Generazione che guidò la lotta contro l’Apartheid.' },
            ],
          },
        ],
        turningPoints: [
          '6 settembre 1939: ingresso in guerra a fianco degli Alleati.',
          '1943–1944: «Africans’ Claims» e fondazione dell’ANC Youth League.',
          '1945–1948: nascita ONU e svolta segregazionista dell’Apartheid (1948).',
        ],
        sources: ['Nelson Mandela, Long Walk to Freedom', 'Leonard Thompson, A History of South Africa'],
      },
      modern: {
        era: 'modern',
        stateTitle: 'Repubblica del Sudafrica',
        periodLabel: '1994–2026',
        regimeType: 'Repubblica parlamentare costituzionale multietnica (Costituzione del 1996)',
        allianceOrBloc: 'Unione Africana, SADC, BRICS+, G20 (Presidenza 2025), Commonwealth',
        headOfStateOrGov: 'Presidente Cyril Ramaphosa (ANC, alla guida del Governo di Unità Nazionale — GNU dal giugno 2024)',
        executiveSummary:
          'Dopo l’abbattimento dell’Apartheid (1990–1994) e le prime elezioni universali vinte da Nelson Mandela, l’African National Congress (ANC) ha governato con maggioranza assoluta per trent’anni. Le elezioni del maggio 2024 hanno segnato una svolta storica: sceso al 40%, l’ANC ha formato un Governo di Unità Nazionale (GNU) con il principale partito liberale d’opposizione (Democratic Alliance — DA) e forze centriste/regionali, mentre a sinistra e su posizioni nazional-populiste si collocano MK (Jacob Zuma) ed EFF.',
        institutionalDynamics:
          'Assemblea Nazionale (400 seggi, sistema proporzionale) e Corte Costituzionale indipendente di alto prestigio internazionale.',
        ideologies: [
          {
            name: 'Socialdemocrazia di liberazione nazionale (ANC)',
            family: 'socialdemocrazia',
            subCurrent: 'Rivoluzione Nazionale Democratica, economia mista, welfare e diplomazia del Sud Globale',
            partyOrMovement: 'African National Congress (ANC) · Alleanza Tripartita con COSATU e SACP',
            status: 'Primo partito e guida del Governo di Unità Nazionale (GNU)',
            description:
              'Erede di Nelson Mandela, promuove inclusione economica, coesione multirazziale e protagonismo diplomatico africano e BRICS+, affrontando oggi sfide su energia, disoccupazione e governance.',
            exponents: [
              { name: 'Cyril Ramaphosa', role: 'Presidente della Repubblica e dell’ANC', years: 'n. 1952', notes: 'Già negoziatore della Costituzione del 1996, architetto del GNU 2024.' },
            ],
          },
          {
            name: 'Liberalismo costituzionale e di mercato (DA)',
            family: 'liberalismo',
            subCurrent: 'Stato di diritto, non-razzialismo liberale, riforme pro-impresa e lotta alla corruzione',
            partyOrMovement: 'Democratic Alliance (DA)',
            status: 'Secondo partito nazionale e partner chiave del Governo di Unità Nazionale (dal 2024)',
            description:
              'Promuove liberalizzazione energetica, merito amministrativo, autonomia provinciale (governa il Capo Occidentale) e politica estera più vicina alle democrazie occidentali.',
            exponents: [
              { name: 'John Steenhuisen', role: 'Leader della Democratic Alliance e Ministro nel GNU', years: 'n. 1976', notes: 'Ha portato la DA nello storico accordo di governo con l’ANC.' },
            ],
          },
          {
            name: 'Populismo radicale nazional-economico e panafricanismo (MK e EFF)',
            family: 'populismo_riformismo',
            subCurrent: 'Espropriazione terriera senza indennizzo, nazionalizzazione mineraria e rottura anti-liberale',
            partyOrMovement: 'uMkhonto weSizwe Party (MK, fondato 2023) ed Economic Freedom Fighters (EFF)',
            status: 'Principali forze d’opposizione parlamentare («Progressive Caucus»)',
            description:
              'MK (guidato dall’ex presidente Jacob Zuma) ha conquistato il terzo posto nel 2024 soprattutto nel KwaZulu-Natal; l’EFF di Julius Malema promuove nazionalismo economico radicale marxista-fanoniano.',
            exponents: [
              { name: 'Jacob Zuma', role: 'Leader del partito MK (ex Presidente 2009–2018)', years: 'n. 1942', notes: 'Ha sottratto un’ampia quota di voti storici all’ANC nel 2024.' },
              { name: 'Julius Malema', role: 'Fondatore e leader degli Economic Freedom Fighters (EFF)', years: 'n. 1981', notes: 'Voce della sinistra radicale panafricanista.' },
            ],
          },
        ],
        turningPoints: [
          '1948–1994: Apartheid, liberazione di Nelson Mandela (1990) ed elezioni democratiche (27 aprile 1994).',
          '2010: ingresso nei BRICS.',
          'Maggio–giugno 2024: fine della maggioranza assoluta ANC e nascita del Governo di Unità Nazionale (GNU).',
        ],
        sources: ['Electoral Commission of South Africa (IEC)', 'Encyclopædia Britannica — Contemporary South Africa'],
      },
    },
  },
  {
    slug: 'corea-del-sud',
    name: 'Corea del Sud',
    officialName: 'Repubblica di Corea',
    isoCode: 'KR',
    region: 'asia',
    subRegion: 'Asia Orientale',
    capital: 'Seul',
    depthTier: 'monografia',
    overview:
      'Dalla resistenza anticoloniale contro l’annessione giapponese (Movimento del 1° Marzo 1919) nella 1WW e dal Governo Provvisorio in esilio nella 2WW, alla tragica divisione del 38° parallelo (1945–1953) e allo sviluppo industriale autoritario, fino alla democratizzazione del 1987 e all’attuale democrazia costituzionale altamente dinamica e resiliente (messa alla prova dalla crisi della legge marziale del dicembre 2024).',
    eras: {
      ww1: {
        era: 'ww1',
        stateTitle: 'Corea sotto dominio coloniale giapponese (annessa dal 1910)',
        periodLabel: '1914–1918',
        regimeType: 'Governo Generale coloniale militare giapponese (Terauchi Masatake, Hasegawa Yoshimichi)',
        allianceOrBloc: 'Territorio dell’Impero del Giappone (Intesa); movimento indipendentista ispirato ai Quattordici Punti di Wilson',
        headOfStateOrGov: 'Governatore Generale giapponese; rete clandestina indipendentista coreana',
        executiveSummary:
          'Annessa dal Giappone nel 1910, la Corea subì un rigido regime coloniale militare durante la 1WW. Il principio wilsoniano di autodeterminazione e la morte dell’ex imperatore Gojong accesero il Movimento del 1° Marzo 1919, imponente insurrezione pacifica nazionale da cui nacque a Shanghai il Governo Provvisorio della Repubblica di Corea.',
        institutionalDynamics:
          'La repressione del 1919 spinse Tokyo a sostituire il governo militare diretto con la «politica culturale», mentre l’indipendentismo si organizzava all’estero.',
        ideologies: [
          {
            name: 'Nazionalismo indipendentista repubblicano e religioso (Movimento del 1° Marzo)',
            family: 'nazionalismo',
            subCurrent: 'Nonviolenza nazionale (cristiani, buddisti, movimento Cheondogyo) e repubblicanesimo costituzionale',
            partyOrMovement: 'Movimento del 1° Marzo 1919 e Governo Provvisorio della Repubblica di Corea (Shanghai, 1919)',
            status: 'Movimento anticoloniale clandestino e in esilio',
            description:
              'Proclamò l’indipendenza coreana su basi repubblicane e democratiche, inaugurando il costituzionalismo moderno coreano.',
            exponents: [
              { name: 'Syngman Rhee e Kim Gu', role: 'Primo Presidente e storica guida del Governo Provvisorio in esilio', years: '1875–1965 / 1876–1949', notes: 'Rhee divenne il primo Presidente della Corea del Sud (1948); Kim Gu guidò la resistenza antigiapponese.' },
              { name: 'Yu Gwan-sun', role: 'Giovane attivista indipendentista del 1° Marzo', years: '1902–1920', notes: 'Simbolo nazionale della resistenza civile coreana.' },
            ],
          },
        ],
        turningPoints: [
          '1910: annessione giapponese della Corea.',
          '1° marzo 1919: Dichiarazione d’Indipendenza e nascita del Governo Provvisorio a Shanghai.',
        ],
        sources: ['Bruce Cumings, Korea’s Place in the Sun', 'Encyclopædia Britannica — Korea'],
      },
      ww2: {
        era: 'ww2',
        stateTitle: 'Corea coloniale giapponese → Liberazione e divisione lungo il 38° parallelo (agosto 1945)',
        periodLabel: '1939–1945',
        regimeType: 'Mobilitazione coloniale forzata giapponese e assimilazione culturale (Sōshi-kaimei)',
        allianceOrBloc: 'Governo Provvisorio Coreano a Chongqing alleato della Cina e degli Alleati (Esercito di Liberazione Coreano)',
        headOfStateOrGov: 'Kim Gu (Governo Provvisorio in esilio); Lyuh Woon-hyung (Comitato di Preparazione dell’Indipendenza a Seul, 1945)',
        executiveSummary:
          'Durante la 2WW il Giappone impose la mobilitazione forzata di milioni di lavoratori, coscritti e donne coreane («donne di conforto») e tentò l’assimilazione linguistica. La Dichiarazione del Cairo (1943) promise l’indipendenza coreana; alla resa giapponese dell’agosto 1945, tuttavia, USA e URSS divisero provvisoriamente la penisola lungo il 38° parallelo, cristallizzando due Stati ideologicamente contrapposti nel 1948.',
        institutionalDynamics:
          'Nel 1945 la breve esperienza unitaria dei Comitati Popolari fu divisa tra l’amministrazione militare statunitense a Sud (USAMGIK) e quella sovietica a Nord.',
        ideologies: [
          {
            name: 'Nazionalismo repubblicano anticomunista (Governo Provvisorio)',
            family: 'nazionalismo',
            subCurrent: 'Indipendentismo costituzionale e lotta armata antigiapponese',
            partyOrMovement: 'Governo Provvisorio della Repubblica di Corea (Chongqing) ed Esercito di Liberazione Coreano',
            status: 'Governo in esilio riconosciuto di fatto dalla Cina nazionalista',
            description:
              'Dichiarò guerra al Giappone nel dicembre 1941 e preparò operazioni con l’OSS statunitense per la liberazione della penisola.',
            exponents: [
              { name: 'Kim Gu e Syngman Rhee', role: 'Vertici del nazionalismo coreano in Cina e negli USA', years: '1876–1949 / 1875–1965', notes: 'Kim Gu auspicava una Corea unificata; Rhee prevalse poi nel Sud.' },
            ],
          },
          {
            name: 'Centrosinistra unitario e comunismo antigiapponese',
            family: 'socialdemocrazia',
            subCurrent: 'Riformismo democratico unitario (Lyuh Woon-hyung) e guerriglia comunista in Manciuria (Kim Il-sung)',
            partyOrMovement: 'Alleanza per la Fondazione della Corea (1944) e Partito Comunista Coreano',
            status: 'Attivi nella clandestinità e nella guerriglia manciuriana',
            description:
              'Cercarono un’indipendenza egualitaria prima che la Guerra Fredda spaccasse radicalmente la penisola.',
            exponents: [
              { name: 'Lyuh Woon-hyung', role: 'Leader del centrosinistra unitario a Seul nel 1945', years: '1886–1947', notes: 'Cercò la riconciliazione tra destra e sinistra; assassinato nel 1947.' },
            ],
          },
        ],
        turningPoints: [
          'Dicembre 1943: Dichiarazione del Cairo sull’indipendenza coreana.',
          '15 agosto 1945: Liberazione dal Giappone e divisione al 38° parallelo.',
        ],
        sources: ['Bruce Cumings, Korea’s Place in the Sun', 'Encyclopædia Britannica — South Korea'],
      },
      modern: {
        era: 'modern',
        stateTitle: 'Repubblica di Corea (Sesta Repubblica dal 1987)',
        periodLabel: '1948–2026',
        regimeType: 'Repubblica presidenziale costituzionale unitaria (mandato presidenziale unico di 5 anni)',
        allianceOrBloc: 'Alleanza di difesa con gli USA, OCSE, G20, IPEF, cooperazione trilaterale USA–Giappone–Corea',
        headOfStateOrGov: 'Sistema costituzionale segnato dall’impeachment e rimozione del Presidente conservatore Yoon Suk-yeol (dicembre 2024 – aprile 2025) dopo la breve dichiarazione di legge marziale, seguito dalle elezioni presidenziali anticipate del 2025 vinte dal campo progressista-liberale (Lee Jae-myung)',
        executiveSummary:
          'Dopo la Guerra di Corea (1950–1953), la rapidissima industrializzazione sotto regimi autoritari (Park Chung-hee) e la svolta democratica del 1987, la Corea del Sud è divenuta una potenza tecnologica globale e una democrazia costituzionale robusta. Nel dicembre 2024 il Parlamento e i cittadini hanno respinto in poche ore il tentativo del presidente Yoon Suk-yeol di imporre la legge marziale, confermando la tenuta della Corte Costituzionale e delle istituzioni democratiche.',
        institutionalDynamics:
          'Assemblea Nazionale monocamerale (300 seggi), Corte Costituzionale decisiva nei procedimenti di impeachment e forte alternanza bipolare tra liberal-progressisti e conservatori.',
        ideologies: [
          {
            name: 'Liberalismo progressista e riformismo sociale (Partito Democratico)',
            family: 'liberalismo',
            subCurrent: 'Diritti civili, welfare, regolazione dei grandi conglomerati (chaebol) e diplomazia dialogante con il Nord',
            partyOrMovement: 'Partito Democratico di Corea (DPK / Minjoo)',
            status: 'Maggioranza assoluta all’Assemblea Nazionale (dal 2024) e vincitore della svolta presidenziale 2025',
            description:
              'Erede del movimento pro-democrazia (Kim Dae-jung, Roh Moo-hyun, Moon Jae-in), sostiene garanzie costituzionali, reddito di base e politica estera equilibrata.',
            exponents: [
              { name: 'Lee Jae-myung', role: 'Leader del Partito Democratico e figura di punta del campo progressista', years: 'n. 1963', notes: 'Protagonista della risposta parlamentare alla crisi del dicembre 2024 e della campagna 2025.' },
            ],
          },
          {
            name: 'Conservatorismo liberale e atlantismo indo-pacifico (PPP)',
            family: 'conservatorismo',
            subCurrent: 'Economia pro-impresa, stretta alleanza militare USA–Giappone e deterrenza ferma verso Pyongyang',
            partyOrMovement: 'Partito del Potere Popolare (PPP / Gukminuihim)',
            status: 'Principale partito conservatore (in profonda crisi e rinnovamento post-impeachment 2025)',
            description:
              'Propone tagli fiscali, deregulation tecnologica e nucleare civile, e forte coordinamento di sicurezza con Washington e Tokyo.',
            exponents: [
              { name: 'Han Dong-hoon e Kim Moon-soo', role: 'Esponenti dell’ala riformista e tradizionale del PPP', years: 'n. 1973 / n. 1951', notes: 'Han Dong-hoon si oppose alla legge marziale di Yoon Suk-yeol nel dicembre 2024.' },
            ],
          },
          {
            name: 'Riformismo civico e sinistra progressista',
            family: 'socialdemocrazia',
            subCurrent: 'Riforma della procura e giustizia sociale (Rebuilding Korea Party, Justice Party)',
            partyOrMovement: 'Rebuilding Korea Party (RKP), Reform Party (centro-destra liberale), Partito Progressista',
            status: 'Terze forze parlamentari rilevanti dal 2024',
            description:
              'Ampliano il dibattito su riforma giudiziaria, diritti del lavoro, crisi demografica e libertà digitali.',
            exponents: [
              { name: 'Cho Kuk e Lee Jun-seok', role: 'Fondatori del Rebuilding Korea Party e del Reform Party', years: 'n. 1965 / n. 1985', notes: 'Rappresentano rispettivamente il polo progressista riformista e il nuovo centro-destra generazionale.' },
            ],
          },
        ],
        turningPoints: [
          '1950–1953: Guerra di Corea; 1987: Rivolta di Giugno e Costituzione democratica.',
          '2000: «Sunshine Policy» e Premio Nobel per la Pace a Kim Dae-jung.',
          'Dicembre 2024 – 2025: revoca parlamentare della legge marziale, sentenza della Corte Costituzionale e riaffermazione democratica.',
        ],
        sources: ['National Assembly of the Republic of Korea', 'Encyclopædia Britannica — South Korea; V-Dem'],
      },
    },
  },
  {
    slug: 'corea-del-nord',
    name: 'Corea del Nord',
    officialName: 'Repubblica Popolare Democratica di Corea (RPDC)',
    isoCode: 'KP',
    region: 'asia',
    subRegion: 'Asia Orientale',
    capital: 'Pyongyang',
    depthTier: 'monografia',
    overview:
      'Dalla resistenza coloniale antigiapponese (1WW–2WW) e dall’occupazione sovietica del Nord nel 1945, fino alla fondazione della RPDC (1948), alla Guerra di Corea e alla costruzione di uno dei sistemi più centralizzati e chiusi al mondo, fondato sull’ideologia Juche, sulla successione dinastica della famiglia Kim e sulla dottrina nucleare.',
    eras: {
      ww1: {
        era: 'ww1',
        stateTitle: 'Corea settentrionale sotto dominio coloniale giapponese',
        periodLabel: '1914–1918',
        regimeType: 'Amministrazione coloniale giapponese (stessa cornice statale della penisola coreana unita)',
        allianceOrBloc: 'Impero del Giappone (movimenti indipendentisti coreani nella penisola e in Manciuria)',
        headOfStateOrGov: 'Governo Generale giapponese; reti nazionaliste e cristiane a Pyongyang',
        executiveSummary:
          'Pyongyang e il Nord della penisola costituivano uno dei principali centri culturali, cristiani e nazionalisti della resistenza anticoloniale culminata nel Movimento del 1° Marzo 1919, mentre lungo il confine manciuriano operavano gruppi armati indipendentisti.',
        institutionalDynamics:
          'Le leggi coloniali proibivano ogni partito o stampa coreana indipendente, spingendo gli attivisti verso l’esilio in Cina e nell’Estremo Oriente russo.',
        ideologies: [
          {
            name: 'Indipendentismo nazionale e cristianesimo riformatore del Nord',
            family: 'nazionalismo',
            subCurrent: 'Resistenza educativa e religiosa (Pyongyang) e prime correnti socialiste in esilio in Russia',
            partyOrMovement: 'Movimento del 1° Marzo / Partito Socialista Coreano (Khabarovsk, 1918)',
            status: 'Clandestini o in esilio',
            description:
              'Univa lotta per l’autodeterminazione nazionale e, nella diaspora siberiana dopo il 1917, la nascita dei primi gruppi marxisti coreani.',
            exponents: [
              { name: 'Cho Man-sik e Yi Dong-hwi', role: 'Leader nazionalista nonviolento di Pyongyang e fondatore del primo partito socialista coreano', years: '1883–1950 / 1873–1935', notes: 'Figure chiave della politica del Nord prima della svolta stalinista.' },
            ],
          },
        ],
        turningPoints: [
          '1918: fondazione del Partito Socialista Coreano nella diaspora russa.',
          '1919: imponente partecipazione di Pyongyang al Movimento del 1° Marzo.',
        ],
        sources: ['Bruce Cumings, North Korea: Another Country', 'Encyclopædia Britannica — North Korea'],
      },
      ww2: {
        era: 'ww2',
        stateTitle: 'Corea settentrionale coloniale → Zona di occupazione sovietica (agosto 1945)',
        periodLabel: '1939–1945',
        regimeType: 'Dominio coloniale giapponese fino al 15 agosto 1945, poi amministrazione civile sovietica',
        allianceOrBloc: 'Guerriglia antigiapponese coreana nell’88ª Brigata dell’Armata Rossa (Kim Il-sung) e a Yan’an',
        headOfStateOrGov: 'Kim Il-sung (rientrato a Pyongyang nell’autunno 1945 con appoggio sovietico)',
        executiveSummary:
          'Durante la 2WW la guerriglia comunista coreana guidata da Kim Il-sung operò in Manciuria e poi nei ranghi dell’Armata Rossa nell’Estremo Oriente sovietico. Nell’agosto 1945 l’Armata Rossa liberò la parte settentrionale della penisola fino al 38° parallelo, sostenendo l’ascesa di Kim Il-sung ed emarginando i nazionalisti moderati come Cho Man-sik.',
        institutionalDynamics:
          'L’amministrazione sovietica favorì la rapida fusione delle fazioni comuniste nel futuro Partito del Lavoro di Corea e una radicale riforma agraria (1946).',
        ideologies: [
          {
            name: 'Comunismo antigiapponese (Fazione partigiana manciuriana e fazione di Yan’an)',
            family: 'comunismo',
            subCurrent: 'Marxismo-leninismo guerrigliero filosovietico e filocinese',
            partyOrMovement: 'Ufficio della Corea del Nord del Partito Comunista Coreano (1945)',
            status: 'Forza egemone insediata sotto tutela sovietica nel 1945',
            description:
              'Univa anticolonialismo radicale, collettivizzazione e modello leninista-stalinista, emarginando le fazioni democratiche.',
            exponents: [
              { name: 'Kim Il-sung', role: 'Ex comandante guerrigliero e fondatore della RPDC (1948)', years: '1912–1994', notes: 'Consolidò il potere assoluto eliminando le fazioni rivali negli anni Cinquanta.' },
            ],
          },
        ],
        turningPoints: [
          'Agosto 1945: ingresso sovietico nella Corea settentrionale.',
          'Ottobre 1945 – settembre 1948: ascesa di Kim Il-sung e proclamazione della RPDC.',
        ],
        sources: ['Andrei Lankov, The Real North Korea', 'Encyclopædia Britannica — North Korea'],
      },
      modern: {
        era: 'modern',
        stateTitle: 'Repubblica Popolare Democratica di Corea (RPDC)',
        periodLabel: '1948–2026',
        regimeType: 'Stato totalitario a partito unico ereditario (Partito del Lavoro di Corea; sistema dinastico Kim)',
        allianceOrBloc: 'Stretta cooperazione strategica con la Federazione Russa (Trattato di partenariato strategico 2024) e legame economico con la Cina',
        headOfStateOrGov: 'Segretario Generale del WPK e Presidente degli Affari di Stato Kim Jong-un (dal 2011)',
        executiveSummary:
          'Dopo Kim Il-sung (1948–1994) e Kim Jong-il (1994–2011), la Corea del Nord guidata da Kim Jong-un combina il controllo totalitario interno (assenza di opposizione, media di Stato, sistema penale politico documentato dall’ONU) con la dottrina dello sviluppo parallelo nucleare-economico (Byungjin). Nel 2024 Pyongyang ha formalmente abbandonato l’obiettivo storico della riunificazione pacifica definendo la Corea del Sud uno «Stato ostile» e rafforzando l’alleanza militare con Mosca.',
        institutionalDynamics:
          'Il potere è monopolizzato dal Partito del Lavoro di Corea (WPK), dalla Commissione per gli Affari di Stato e dall’Esercito Popolare Coreano; l’Assemblea Popolare Suprema ratifica all’unanimità le decisioni del vertice.',
        ideologies: [
          {
            name: 'Ideologia Juche e dottrina Songun / Kimilsungismo-Kimjongilismo',
            family: 'comunismo',
            subCurrent: 'Autosufficienza nazional-socialista totalitaria, culto del leader supremo e primato nucleare-militare',
            partyOrMovement: 'Partito del Lavoro di Corea (WPK)',
            status: 'Partito unico totalitario (due piccoli partiti satellite privi di autonomia)',
            description:
              'Evoluzione fortemente nazionalista e personalistica del marxismo-leninismo, centrata su indipendenza assoluta (Juche), deterrenza atomica e mobilitazione totale della società.',
            exponents: [
              { name: 'Kim Jong-un', role: 'Leader Supremo della RPDC e Segretario Generale del WPK', years: 'n. 1984', notes: 'Guida l’espansione missilistica/nucleare e il riallineamento strategico con la Russia.' },
              { name: 'Kim Yo-jong', role: 'Vicedirettrice di dipartimento del Comitato Centrale WPK', years: 'n. 1987', notes: 'Sorella del leader e principale portavoce strategica verso Seul e Washington.' },
            ],
          },
        ],
        turningPoints: [
          '1950–1953: Guerra di Corea; 1955–1972: codificazione costituzionale dell’ideologia Juche.',
          '2006: primo test nucleare; 2011: successione di Kim Jong-un.',
          '2024: abbandono della politica di riunificazione e trattato di difesa reciproca con la Russia.',
        ],
        sources: ['UN Commission of Inquiry on Human Rights in DPRK', 'IISS; Encyclopædia Britannica — North Korea'],
      },
    },
  },
  {
    slug: 'canada',
    name: 'Canada',
    officialName: 'Canada',
    isoCode: 'CA',
    region: 'americhe',
    subRegion: 'America Settentrionale',
    capital: 'Ottawa',
    depthTier: 'monografia',
    overview:
      'Democrazia federale bilingue passata dallo status di Dominion imperiale britannico alla piena sovranità internazionale proprio attraverso la 1WW (Vimy Ridge) e la 2WW (Sbarco in Normandia, Juno Beach), caratterizzata oggi da un sistema parlamentare plurale tra liberalismo progressista, conservatorismo, socialdemocrazia (NDP) e autonomismo del Québec.',
    eras: {
      ww1: {
        era: 'ww1',
        stateTitle: 'Dominion del Canada',
        periodLabel: '1914–1918',
        regimeType: 'Monarchia costituzionale parlamentare federale (Dominion britannico)',
        allianceOrBloc: 'Impero Britannico / Triplice Intesa (oltre 600.000 soldati mobilitati; firma autonoma a Versailles)',
        headOfStateOrGov: 'Primo Ministro Robert Borden (Partito Conservatore / Governo Unionista 1917)',
        executiveSummary:
          'Entrato automaticamente in guerra nel 1914 con Londra, il Canada forgiò la propria identità nazionale a Vimy Ridge (1917), ottenendo rappresentanza autonoma alla Conferenza di Parigi e nella Società delle Nazioni. La crisi della coscrizione del 1917 spaccò profondamente il Paese tra maggioranza anglofona unionista e Québec francofono contrario alla leva obbligatoria.',
        institutionalDynamics:
          'Il governo unionista introdusse la coscrizione e il primo voto federale limitato alle donne (1917–1918).',
        ideologies: [
          {
            name: 'Conservatorismo unionista vs Liberalismo bilingue (Laurier)',
            family: 'conservatorismo',
            subCurrent: 'Lealismo imperiale autonomista (Borden) vs liberalismo conciliatore francofono-anglofono (Laurier)',
            partyOrMovement: 'Conservative / Unionist Party vs Liberal Party of Canada',
            status: 'Unionisti al governo; Liberali di Laurier all’opposizione nel Québec',
            description:
              'Borden rivendicò parità di status nell’Impero (Risoluzione IX del 1917); Wilfrid Laurier e il nazionalista quebecchese Henri Bourassa si opposero alla coscrizione forzata.',
            exponents: [
              { name: 'Robert Borden', role: 'Primo Ministro (1911–1920)', years: '1854–1937', notes: 'Ottennero il seggio canadese autonomo alla Società delle Nazioni.' },
              { name: 'Wilfrid Laurier e Henri Bourassa', role: 'Leader liberale e teorico del nazionalismo canadese-francofono', years: '1841–1919 / 1868–1952', notes: 'Difesero l’autonomia del Québec e il volontariato militare.' },
            ],
          },
        ],
        turningPoints: [
          'Aprile 1917: battaglia di Vimy Ridge e crisi della coscrizione.',
          '1919: firma autonoma del Trattato di Versailles.',
        ],
        sources: ['The Canadian Encyclopedia — First World War', 'Encyclopædia Britannica — Canada'],
      },
      ww2: {
        era: 'ww2',
        stateTitle: 'Dominion del Canada (piena sovranità estera dallo Statuto di Westminster 1931)',
        periodLabel: '1939–1945',
        regimeType: 'Monarchia costituzionale parlamentare federale',
        allianceOrBloc: 'Alleati (dichiarazione di guerra autonoma del Parlamento il 10 settembre 1939; 1,1 milioni di mobilitati)',
        headOfStateOrGov: 'Primo Ministro William Lyon Mackenzie King (Partito Liberale, 1935–1948)',
        executiveSummary:
          'A differenza del 1914, nel 1939 il Canada dichiarò guerra alla Germania con voto autonomo una settimana dopo Londra. Divenne una potenza industriale e marittima cruciale (Battaglia dell’Atlantico, Dieppe, Campagna d’Italia, Juno Beach in Normandia) mentre il governo liberale di Mackenzie King gestiva abilmente la seconda crisi della coscrizione e poneva le basi dello Stato sociale federale.',
        institutionalDynamics:
          'Il conflitto consolidò l’integrazione difensiva con gli Stati Uniti (Accordo di Ogdensburg, 1940) e la crescita del partito socialdemocratico CCF.',
        ideologies: [
          {
            name: 'Liberalismo consensuale di guerra',
            family: 'liberalismo',
            subCurrent: 'Mediazione tra Canada anglofono e Québec, interventismo keynesiano e multilateralismo',
            partyOrMovement: 'Liberal Party of Canada',
            status: 'Partito di governo a maggioranza parlamentare',
            description:
              'Introdusse l’assicurazione contro la disoccupazione (1940) e gli assegni familiari (1944), trasformando il Canada in Stato sociale moderno.',
            exponents: [
              { name: 'William Lyon Mackenzie King', role: 'Primo Ministro del Canada', years: '1874–1950', notes: 'Mantenne l’unità nazionale canadese durante la guerra.' },
              { name: 'C. D. Howe', role: 'Ministro delle Munizioni e dei Rifornimenti', years: '1886–1960', notes: 'Architetto della trasformazione industriale canadese.' },
            ],
          },
          {
            name: 'Conservatorismo progressista e socialdemocrazia agraria (CCF)',
            family: 'socialdemocrazia',
            subCurrent: 'Centro-destra imperiale (PC) e socialismo democratico (CCF, primo governo socialista nordamericano nel Saskatchewan 1944)',
            partyOrMovement: 'Progressive Conservative Party e Co-operative Commonwealth Federation (CCF)',
            status: 'Opposizioni parlamentari federali; CCF al governo provinciale (1944)',
            description:
              'Nel 1944 Tommy Douglas (CCF) vinse in Saskatchewan inaugurando il modello da cui nacque la sanità pubblica universale canadese (Medicare).',
            exponents: [
              { name: 'Tommy Douglas', role: 'Premier del Saskatchewan (CCF)', years: '1904–1986', notes: 'Padre del sistema sanitario universale canadese.' },
            ],
          },
        ],
        turningPoints: [
          '10 settembre 1939: dichiarazione di guerra autonoma alla Germania.',
          '6 giugno 1944: sbarco canadese a Juno Beach (D-Day).',
        ],
        sources: ['The Canadian Encyclopedia — Second World War', 'J. L. Granatstein, Canada’s War'],
      },
      modern: {
        era: 'modern',
        stateTitle: 'Canada',
        periodLabel: '1945–2026',
        regimeType: 'Monarchia costituzionale parlamentare federale (10 Province, 3 Territori; Carta dei Diritti del 1982)',
        allianceOrBloc: 'Membro fondatore di NATO e NORAD, G7, USMCA, Commonwealth, CPTPP',
        headOfStateOrGov: 'Re Carlo III (Governatore Generale Mary Simon); Primo Ministro Mark Carney (Partito Liberale, succeduto a Justin Trudeau nel 2025 e confermato alle elezioni federali del 2025)',
        executiveSummary:
          'Dopo il patriation costituzionale di Pierre Trudeau (1982), il multiculturalismo ufficiale e i referendum sulla sovranità del Québec (1980, 1995), il Canada del XXI secolo ha alternato governi conservatori (Stephen Harper) e liberali (Justin Trudeau 2015–2025). Nel 2025, sotto la pressione delle tensioni commerciali e tariffarie con gli Stati Uniti, il Partito Liberale rinnovato sotto l’ex banchiere centrale Mark Carney ha rilanciato il consenso centrista contro i Conservatori di Pierre Poilievre.',
        institutionalDynamics:
          'Sistema parlamentare Westminster fortemente decentralizzato: le province gestiscono sanità, istruzione e risorse naturali, generando costante dialettica federale.',
        ideologies: [
          {
            name: 'Liberalismo sociale e centrista',
            family: 'liberalismo',
            subCurrent: 'Pragmatismo economico, multilateralismo, transizione climatica e tutela della sovranità commerciale',
            partyOrMovement: 'Liberal Party of Canada',
            status: 'Partito di governo (dal 2015, rinnovato sotto Mark Carney nel 2025)',
            description:
              'Unisce diritti civili, welfare universale (sanità, infanzia), diversificazione commerciale verso Europa e Indo-Pacifico e responsabilità fiscale.',
            exponents: [
              { name: 'Mark Carney', role: 'Primo Ministro e leader del Partito Liberale (dal 2025)', years: 'n. 1965', notes: 'Già Governatore della Bank of Canada e della Bank of England.' },
              { name: 'Justin Trudeau', role: 'Ex Primo Ministro (2015–2025)', years: 'n. 1971', notes: 'Guidò un decennio di politiche liberal-progressiste.' },
            ],
          },
          {
            name: 'Conservatorismo fiscale e populismo moderato (CPC)',
            family: 'conservatorismo',
            subCurrent: 'Taglio delle tasse, sviluppo energetico, riduzione della spesa e critica al carovita',
            partyOrMovement: 'Conservative Party of Canada (CPC)',
            status: 'Opposizione ufficiale',
            description:
              'Critica la carbon tax, il costo delle abitazioni e la burocrazia federale, sostenendo il settore energetico dell’Ovest canadese.',
            exponents: [
              { name: 'Pierre Poilievre', role: 'Leader del Partito Conservatore', years: 'n. 1979', notes: 'Principale esponente del conservatorismo economico-populista canadese.' },
            ],
          },
          {
            name: 'Socialdemocrazia (NDP), sovranismo quebecchese (BQ) e Verdi',
            family: 'socialdemocrazia',
            subCurrent: 'Welfare universale (NDP), nazionalismo civico-linguistico francofono (Bloc Québécois) ed ecologismo (Green Party)',
            partyOrMovement: 'New Democratic Party (NDP), Bloc Québécois (BQ), Green Party of Canada',
            status: 'Partiti parlamentari di opposizione e di equilibrio federale',
            description:
              'L’NDP spinge per coperture sanitarie dentali e farmaceutiche universali; il Bloc Québécois difende lingua francese, laicità e autonomia del Québec.',
            exponents: [
              { name: 'Yves-François Blanchet', role: 'Leader del Bloc Québécois', years: 'n. 1965', notes: 'Portavoce del nazionalismo quebecchese a Ottawa.' },
              { name: 'Jagmeet Singh e Elizabeth May', role: 'Esponenti storici di NDP e Green Party', years: 'n. 1979 / n. 1954', notes: 'Figure di riferimento della socialdemocrazia e dell’ecologismo canadese.' },
            ],
          },
        ],
        turningPoints: [
          '1982: Constitution Act e Carta Canadese dei Diritti e delle Libertà.',
          '1995: secondo referendum sull’indipendenza del Québec (vittoria del «No» di strettissima misura).',
          '2025: transizione da Trudeau a Mark Carney ed elezioni federali segnate dalla difesa della sovranità commerciale.',
        ],
        sources: ['Parliament of Canada', 'The Canadian Encyclopedia — Contemporary Politics'],
      },
    },
  },
  {
    slug: 'australia',
    name: 'Australia',
    officialName: 'Commonwealth dell’Australia',
    isoCode: 'AU',
    region: 'oceania',
    subRegion: 'Australia e Nuova Zelanda',
    capital: 'Canberra',
    depthTier: 'monografia',
    overview:
      'Democrazia federale pioniere del suffragio femminile (1902) e del laburismo parlamentare: forgiata dal mito nazionale di Gallipoli (ANZAC) nella 1WW e dalla svolta strategica verso gli Stati Uniti nella 2WW, oggi potenza centrale dell’Indo-Pacifico retta da un sistema bicamerale a voto obbligatorio e preferenziale.',
    eras: {
      ww1: {
        era: 'ww1',
        stateTitle: 'Commonwealth dell’Australia (Dominion Britannico)',
        periodLabel: '1914–1918',
        regimeType: 'Monarchia costituzionale parlamentare federale (voto obbligatorio dal 1924, voto femminile dal 1902)',
        allianceOrBloc: 'Impero Britannico / Triplice Intesa (Corpo ANZAC a Gallipoli, Medio Oriente e Fronte Occidentale)',
        headOfStateOrGov: 'Primi Ministri Andrew Fisher (Labour, 1914–1915), Billy Hughes (Labour, poi Nationalist Party 1915–1923)',
        executiveSummary:
          'L’Australia mobilitò oltre 416.000 volontari su meno di 5 milioni di abitanti. La campagna di Gallipoli (1915) divenne il mito fondativo nazionale (ANZAC), mentre i due referendum del 1916 e 1917 bocciarono la coscrizione obbligatoria provocando la scissione del Partito Laburista.',
        institutionalDynamics:
          'L’Australia fu l’unico grande belligerante a decidere democraticamente via referendum di respingere la leva obbligatoria per l’estero.',
        ideologies: [
          {
            name: 'Laburismo sindacale (diviso sulla coscrizione) e nazionalismo imperiale',
            family: 'socialdemocrazia',
            subCurrent: 'Riformismo operaio e «White Australia Policy» vs scissione pro-coscrizione (Nationalist Party)',
            partyOrMovement: 'Australian Labor Party (ALP) vs Nationalist Party (1917)',
            status: 'ALP diviso nel 1916; Nationalist Party di Hughes al governo',
            description:
              'Hughes lasciò il Labour con i favorevoli alla leva fondendo i conservatori nel Nationalist Party; la maggioranza laburista e i sindacati difesero il volontariato e i diritti operai.',
            exponents: [
              { name: 'Billy Hughes', role: 'Primo Ministro (1915–1923)', years: '1862–1952', notes: 'Difese con vigore gli interessi australiani nel Pacifico a Versailles.' },
              { name: 'Frank Tudor e Daniel Mannix', role: 'Leader del Labour anti-coscrizione e Arcivescovo cattolico di Melbourne', years: '1866–1922 / 1864–1963', notes: 'Guidarono la vittoria del «No» ai referendum sulla leva.' },
            ],
          },
        ],
        turningPoints: [
          '25 aprile 1915: sbarco ANZAC a Gallipoli.',
          '1916–1917: doppia bocciatura referendaria della coscrizione obbligatoria.',
        ],
        sources: ['Australian War Memorial', 'Encyclopædia Britannica — Australia in WWI'],
      },
      ww2: {
        era: 'ww2',
        stateTitle: 'Commonwealth dell’Australia',
        periodLabel: '1939–1945',
        regimeType: 'Monarchia costituzionale parlamentare federale',
        allianceOrBloc: 'Alleati (dal 3 settembre 1939; svolta strategica verso l’alleanza USA nel Pacifico dal dicembre 1941)',
        headOfStateOrGov: 'Primi Ministri Robert Menzies (UAP, 1939–1941), John Curtin (ALP, 1941–1945), Ben Chifley (dal 1945)',
        executiveSummary:
          'Dopo aver combattuto in Nord Africa e Grecia, la caduta di Singapore e il bombardamento giapponese di Darwin (febbraio 1942) portarono il premier laburista John Curtin a sancire la storica svolta geopolitica verso gli Stati Uniti («senza remore verso i legami tradizionali con Londra»). Nel 1944 Robert Menzies fondò il moderno Partito Liberale, configurando il bipartitismo australiano contemporaneo.',
        institutionalDynamics:
          'Nel 1942 il Parlamento ratificò formalmente lo Statuto di Westminster, completando la piena indipendenza legislativa australiana.',
        ideologies: [
          {
            name: 'Laburismo di difesa nazionale e ricostruzione keynesiana',
            family: 'socialdemocrazia',
            subCurrent: 'Mobilitazione totale, piena occupazione e pianificazione del Welfare postbellico',
            partyOrMovement: 'Australian Labor Party (ALP)',
            status: 'Al governo dal 1941 al 1949',
            description:
              'Coniugò difesa del Pacifico (Nuova Guinea, Kokoda Track), alleanza USA e riforme sociali del dopoguerra.',
            exponents: [
              { name: 'John Curtin', role: 'Primo Ministro (1941–1945)', years: '1885–1945', notes: 'Considerato uno dei maggiori statisti australiani; morì poche settimane prima della pace.' },
              { name: 'Ben Chifley e H. V. Evatt', role: 'Ministro della Ricostruzione (poi Premier) e Ministro degli Esteri', years: '1885–1951 / 1894–1965', notes: 'Evatt fu protagonista della Carta ONU e poi Presidente dell’Assemblea Generale.' },
            ],
          },
          {
            name: 'Liberal-conservatorismo moderno (fondazione del Liberal Party)',
            family: 'conservatorismo',
            subCurrent: 'Difesa della classe media («Forgotten People»), impresa privata e alleanza occidentale',
            partyOrMovement: 'United Australia Party (fino al 1944) → Liberal Party of Australia (1944) e Country Party',
            status: 'Opposizione in riorganizzazione (al governo dal 1949 al 1972)',
            description:
              'Robert Menzies rifondò il centro-destra australiano unificando le forze non laburiste.',
            exponents: [
              { name: 'Robert Menzies', role: 'Fondatore del Liberal Party of Australia', years: '1894–1978', notes: 'Primo Ministro più longevo della storia australiana (1939–1941, 1949–1966).' },
            ],
          },
        ],
        turningPoints: [
          'Dicembre 1941 – febbraio 1942: appello di Curtin agli USA e bombardamento di Darwin.',
          '1944: fondazione del Liberal Party of Australia.',
        ],
        sources: ['National Archives of Australia', 'Encyclopædia Britannica — Australia in WWII'],
      },
      modern: {
        era: 'modern',
        stateTitle: 'Commonwealth dell’Australia',
        periodLabel: '1945–2026',
        regimeType: 'Monarchia costituzionale parlamentare federale (voto obbligatorio e voto alternativo preferenziale)',
        allianceOrBloc: 'ANZUS, AUKUS, QUAD, Five Eyes, CPTPP, RCEP, Commonwealth, G20',
        headOfStateOrGov: 'Re Carlo III (Governatore Generale Sam Mostyn); Primo Ministro Anthony Albanese (ALP, eletto 2022 e riconfermato nel maggio 2025)',
        executiveSummary:
          'Abolita negli anni Settanta la White Australia Policy e trasformatasi in società multiculturale legata economicamente all’Asia e strategicamente agli USA (AUKUS), l’Australia alterna governi laburisti (ALP) e la Coalizione liberal-nazionale. Il sistema a voto preferenziale obbligatorio ha favorito recentemente la crescita dei Verdi e degli indipendenti centristi ambientalisti («Teal Independents»), mentre nel maggio 2025 il Labour di Anthony Albanese ha ottenuto una chiara riconferma elettorale.',
        institutionalDynamics:
          'Parlamento bicamerale (Camera dei Rappresentanti a voto preferenziale e Senato proporzionale), alta affluenza (>90%) e vivace dibattito su transizione climatica, costo della vita e riconciliazione con i popoli indigeni (referendum «The Voice» del 2023).',
        ideologies: [
          {
            name: 'Laburismo riformista e socialdemocrazia indo-pacifica',
            family: 'socialdemocrazia',
            subCurrent: 'Welfare universale (Medicare), salari, rinnovabili («Future Made in Australia») e sicurezza AUKUS',
            partyOrMovement: 'Australian Labor Party (ALP)',
            status: 'Partito di governo (dal 2022, riconfermato nel 2025)',
            description:
              'Coniuga investimenti in energia pulita, rafforzamento della sanità pubblica, stabilizzazione commerciale con la Cina e alleanza di sicurezza AUKUS con USA e Regno Unito.',
            exponents: [
              { name: 'Anthony Albanese', role: 'Primo Ministro dell’Australia', years: 'n. 1963', notes: 'Leader laburista confermato per un secondo mandato nel 2025.' },
              { name: 'Penny Wong', role: 'Ministra degli Esteri', years: 'n. 1968', notes: 'Architetta della diplomazia australiana nel Pacifico e in Asia.' },
            ],
          },
          {
            name: 'Liberal-conservatorismo e ruralismo nazionale (La Coalizione)',
            family: 'conservatorismo',
            subCurrent: 'Libero mercato, energia nucleare civile, sicurezza dei confini e interessi agricolo-minerari',
            partyOrMovement: 'Liberal Party of Australia e National Party of Australia (Coalition)',
            status: 'Opposizione ufficiale',
            description:
              'Propone riduzione fiscale, deregulation energetica, sostegno al settore minerario-agricolo e linea dura sulla sicurezza.',
            exponents: [
              { name: 'Peter Dutton e Sussan Ley', role: 'Ex leader (fino al 2025) e nuova leadership liberale', years: 'n. 1970 / n. 1961', notes: 'Protagonisti del dibattito sul riposizionamento del centro-destra australiano.' },
            ],
          },
          {
            name: 'Ecologismo politico, indipendenti civici e populismo nazionalista',
            family: 'ecologismo',
            subCurrent: 'Azione climatica radicale (Greens), centrismo civico-climatico («Teal») e populismo (One Nation)',
            partyOrMovement: 'Australian Greens, Teal Independents, Pauline Hanson’s One Nation',
            status: 'Terze forze determinanti soprattutto al Senato',
            description:
              'I Verdi e gli indipendenti «Teal» spingono per decarbonizzazione accelerata e integrità istituzionale; One Nation esprime populismo sovranista anti-immigrazione.',
            exponents: [
              { name: 'Larissa Waters / Adam Bandt e Pauline Hanson', role: 'Esponenti di vertice degli Australian Greens e di One Nation', years: 'n. 1977 / n. 1972 / n. 1954', notes: 'Rappresentano rispettivamente il polo ecologista-progressista e il populismo di destra.' },
            ],
          },
        ],
        turningPoints: [
          '1951: Trattato ANZUS; 1972–1975: riforme di Gough Whitlam e fine della White Australia Policy.',
          '2021: patto di sicurezza AUKUS.',
          '2022–2025: governi laburisti Albanese e riconferma elettorale del 2025.',
        ],
        sources: ['Australian Electoral Commission', 'Parliament of Australia; Encyclopædia Britannica'],
      },
    },
  },
  {
    slug: 'nigeria',
    name: 'Nigeria',
    officialName: 'Repubblica Federale della Nigeria',
    isoCode: 'NG',
    region: 'africa',
    subRegion: 'Africa Occidentale',
    capital: 'Abuja',
    depthTier: 'monografia',
    overview:
      'Il Paese più popoloso dell’Africa e potenza chiave dell’Africa Occidentale: unificata amministrativamente dalla Gran Bretagna proprio nel 1914 (1WW), mobilitata contro l’Asse nella 2WW con parallela nascita dei grandi partiti nazionalisti, segnata dalla guerra del Biafra (1967–1970) e dai regimi militari, oggi dal 1999 nella sua più lunga fase democratica federale multipartitica.',
    eras: {
      ww1: {
        era: 'ww1',
        stateTitle: 'Colonia e Protettorato della Nigeria (amalgamazione del 1° gennaio 1914)',
        periodLabel: '1914–1918',
        regimeType: 'Amministrazione coloniale britannica basata sull’«Indirect Rule» (governo indiretto tramite emiri e capi locali)',
        allianceOrBloc: 'Impero Britannico / Triplice Intesa (Nigeria Regiment nelle campagne di Camerun e Africa Orientale tedesca)',
        headOfStateOrGov: 'Governatore Generale Frederick Lugard (1914–1919)',
        executiveSummary:
          'Proprio nel 1914 i britannici unificarono i protettorati del Nord (a maggioranza musulmana Hausa-Fulani) e del Sud (Yoruba, Igbo e altri popoli). Le truppe nigeriane svolsero un ruolo chiave nella conquista del Camerun tedesco, mentre l’imposizione fiscale coloniale suscitò resistenze locali (rivolta di Abeokuta 1918) e i primi circoli intellettuali nazionalisti a Lagos.',
        institutionalDynamics:
          'L’Indirect Rule di Lugard preservò le strutture degli emirati nel Nord mentre nel Sud crescevano stampa africana, scuole e ceto giuridico urbano.',
        ideologies: [
          {
            name: 'Anticolonialismo costituzionale urbano e resistenze tradizionali',
            family: 'nazionalismo',
            subCurrent: 'Rappresentanza legislativa a Lagos e difesa dell’autonomia tradizionale locale',
            partyOrMovement: 'People’s Union di Lagos e National Congress of British West Africa (in formazione)',
            status: 'Movimenti civici nascenti nella colonia di Lagos',
            description:
              'Chiedevano rappresentanza elettiva africana nei consigli coloniali e fine delle discriminazioni amministrative.',
            exponents: [
              { name: 'Herbert Macaulay', role: 'Ingegnere, giornalista e «padre del nazionalismo nigeriano»', years: '1864–1946', notes: 'Fondò poi il primo partito politico nigeriano (NNDP, 1923).' },
            ],
          },
        ],
        turningPoints: [
          '1° gennaio 1914: amalgamazione di Nigeria del Nord e del Sud.',
          '1914–1918: impiego del Nigeria Regiment in Camerun e Africa Orientale.',
        ],
        sources: ['Toyin Falola e Matthew Heaton, A History of Nigeria', 'Encyclopædia Britannica — Nigeria'],
      },
      ww2: {
        era: 'ww2',
        stateTitle: 'Colonia e Protettorato della Nigeria',
        periodLabel: '1939–1945',
        regimeType: 'Colonia britannica in transizione verso riforme costituzionali (Costituzione Richards 1946)',
        allianceOrBloc: 'Impero Britannico / Alleati (oltre 100.000 soldati nigeriani in Africa Orientale e Birmania)',
        headOfStateOrGov: 'Governatori Bernard Bourdillon e Arthur Richards; leader indipendentisti Azikiwe, Macaulay, Awolowo',
        executiveSummary:
          'La partecipazione di decine di migliaia di soldati nigeriani alla campagna di Birmania e la Carta Atlantica accelerarono drasticamente il nazionalismo anticoloniale: nel 1944 Nnamdi Azikiwe e Herbert Macaulay fondarono il primo partito pan-nigeriano di massa (NCNC), mentre nel 1945 uno storico sciopero generale sindacale paralizzò l’amministrazione coloniale.',
        institutionalDynamics:
          'La guerra stimolò il sindacalismo e la politicizzazione regionale, prefigurando i tre grandi poli etnico-regionali (Nord, Ovest, Est) dell’indipendenza del 1960.',
        ideologies: [
          {
            name: 'Nazionalismo anticoloniale pan-nigeriano e federalismo regionale',
            family: 'nazionalismo',
            subCurrent: 'Indipendentismo pan-nigeriano (NCNC) e federalismo etnico-sociale (Action Group nascente)',
            partyOrMovement: 'National Council of Nigeria and the Cameroons (NCNC, 1944) e Nigerian Youth Movement',
            status: 'Movimenti indipendentisti legali in forte espansione',
            description:
              'Rivendicavano l’autogoverno immediato, diritti sindacali e parità economica.',
            exponents: [
              { name: 'Nnamdi Azikiwe', role: 'Cofondatore dell’NCNC e futuro primo Presidente della Nigeria', years: '1904–1996', notes: 'Usò il quotidiano West African Pilot per mobilitare il nazionalismo di massa.' },
              { name: 'Obafemi Awolowo e Michael Imoudu', role: 'Teorico del federalismo nigeriano e leader dello sciopero generale del 1945', years: '1909–1987 / 1902–2005', notes: 'Figure cardine della politica riformista e sindacale.' },
            ],
          },
        ],
        turningPoints: [
          'Agosto 1944: fondazione dell’NCNC.',
          'Giugno 1945: sciopero generale dei lavoratori nigeriani.',
        ],
        sources: ['Toyin Falola, A History of Nigeria', 'Encyclopædia Britannica — Nigeria'],
      },
      modern: {
        era: 'modern',
        stateTitle: 'Repubblica Federale della Nigeria (Quarta Repubblica dal 1999)',
        periodLabel: '1960–2026',
        regimeType: 'Repubblica presidenziale federale (36 Stati + Territorio della Capitale Federale)',
        allianceOrBloc: 'Unione Africana, ECOWAS (potenza guida), Commonwealth, OPEC, Paese partner BRICS+',
        headOfStateOrGov: 'Presidente Bola Ahmed Tinubu (APC, dal maggio 2023)',
        executiveSummary:
          'Indipendente dal 1960, segnata dalla guerra civile del Biafra (1967–1970) e da lunghi governi militari fino al 1999, la Nigeria vive oggi la sua più lunga esperienza democratica con pacifiche alternanze presidenziali (PDP 1999–2015, APC dal 2015). Le elezioni del 2023 hanno introdotto una competizione a tre con l’ascesa del movimento civico-giovanile legato al Labour Party di Peter Obi accanto ai due grandi partiti pigliatutto APC e PDP.',
        institutionalDynamics:
          'Il federalismo nigeriano applica la convenzione informale della rotazione geografica Nord/Sud («zoning») per preservare l’equilibrio tra Nord prevalentemente musulmano e Sud prevalentemente cristiano.',
        ideologies: [
          {
            name: 'Centrismo progressista-pragmatico e riformismo di mercato (APC)',
            family: 'conservatorismo',
            subCurrent: 'Coalizione federale pigliatutto, liberalizzazione valutaria e rimozione dei sussidi carburanti',
            partyOrMovement: 'All Progressives Congress (APC)',
            status: 'Partito di governo alla Presidenza e maggioranza all’Assemblea Nazionale (dal 2015)',
            description:
              'Unisce reti regionali del Sud-Ovest e del Nord attorno a riforme macroeconomiche di mercato (abolizione sussidi petroliferi, riforma fiscale) e sicurezza interna.',
            exponents: [
              { name: 'Bola Ahmed Tinubu', role: 'Presidente della Nigeria (dal 2023)', years: 'n. 1952', notes: 'Già Governatore di Lagos, fautore di riforme economiche strutturali.' },
            ],
          },
          {
            name: 'Centrismo liberale-federale (PDP) e socialdemocrazia civica riformista (Labour Party)',
            family: 'liberalismo',
            subCurrent: 'Opposizione istituzionale storica (PDP) e movimento giovanile urbano anticorruzione («Obidients» — LP)',
            partyOrMovement: 'Peoples Democratic Party (PDP), Labour Party (LP) e New Nigeria Peoples Party (NNPP)',
            status: 'Principali opposizioni parlamentari e statali',
            description:
              'Il PDP difende federalismo fiscale e libero mercato moderato; il Labour Party di Peter Obi ha catalizzato nel 2023 i giovani urbani su trasparenza, produttività e contenimento dei costi della politica.',
            exponents: [
              { name: 'Atiku Abubakar', role: 'Leader storico del PDP ed ex Vicepresidente', years: 'n. 1946', notes: 'Principale esponente dell’opposizione istituzionale.' },
              { name: 'Peter Obi', role: 'Candidato presidenziale del Labour Party (2023)', years: 'n. 1961', notes: 'Figura simbolo del riformismo civico e della nuova generazione urbana.' },
            ],
          },
        ],
        turningPoints: [
          '1960 e 1967–1970: indipendenza e guerra civile del Biafra.',
          '1999: nascita della Quarta Repubblica democratica (Olusegun Obasanjo).',
          '2015 e 2023: prima alternanza pacifica al potere (APC) ed elezioni tripolari vinte da Tinubu.',
        ],
        sources: ['Independent National Electoral Commission (INEC Nigeria)', 'Encyclopædia Britannica — Contemporary Nigeria'],
      },
    },
  },
  {
    slug: 'indonesia',
    name: 'Indonesia',
    officialName: 'Repubblica di Indonesia (già Indie Orientali Olandesi)',
    isoCode: 'ID',
    region: 'asia',
    subRegion: 'Sud-Est Asiatico',
    capital: 'Giacarta (nuova capitale amministrativa Nusantara in sviluppo)',
    depthTier: 'monografia',
    overview:
      'La terza democrazia più popolosa del mondo e il più grande Paese a maggioranza musulmana: dalla nascita del nazionalismo anticoloniale nelle Indie Olandesi durante la 1WW, all’occupazione giapponese e alla proclamazione d’indipendenza di Sukarno (17 agosto 1945), attraverso il regime militare di Suharto e la transizione democratica «Reformasi» (1998), fino alla presidenza di Prabowo Subianto (dal 2024) retta dai cinque principi pluralisti della Pancasila.',
    eras: {
      ww1: {
        era: 'ww1',
        stateTitle: 'Indie Orientali Olandesi',
        periodLabel: '1914–1918',
        regimeType: 'Colonia dei Paesi Bassi (neutrale nella 1WW); creazione del consiglio consultivo Volksraad (1918)',
        allianceOrBloc: 'Neutrale (colonia dei Paesi Bassi neutrali)',
        headOfStateOrGov: 'Governatore Generale olandese Johan Paul van Limburg Stirum; leader locali Tjokroaminoto, Sneevliet',
        executiveSummary:
          'Pur neutrale con la madrepatria olandese, l’arcipelago conobbe la fioritura dei primi grandi movimenti politici di massa del Sud-Est asiatico: Sarekat Islam (islamismo riformista e anticoloniale con oltre mezzo milione di aderenti) e l’Associazione Socialdemocratica delle Indie (ISDV, poi Partito Comunista Indonesiano — PKI, il primo partito comunista d’Asia nel 1920).',
        institutionalDynamics:
          'Nel 1918 il governo coloniale istituì il Volksraad (Consiglio del Popolo), prima arena parlamentare limitata per i nazionalisti indonesiani.',
        ideologies: [
          {
            name: 'Islamismo anticoloniale riformista e marxismo asiatico nascente',
            family: 'islamismo_religioso',
            subCurrent: 'Nazionalismo islamico popolare (Sarekat Islam) e prima sinistra marxista (ISDV/PKI)',
            partyOrMovement: 'Sarekat Islam, Indische Partij, ISDV (dal 1920 PKI)',
            status: 'Primi movimenti politici moderni di massa nell’arcipelago',
            description:
              'Univano tutela dei commercianti indigeni, emancipazione coloniale e prime rivendicazioni sindacali.',
            exponents: [
              { name: 'Oemar Said Tjokroaminoto', role: 'Leader di Sarekat Islam', years: '1882–1934', notes: 'Mentore politico del giovane Sukarno e dei futuri leader indipendentisti.' },
              { name: 'Semaun e Tan Malaka', role: 'Pionieri del movimento comunista e nazional-rivoluzionario indonesiano', years: '1899–1971 / 1897–1949', notes: 'Figure chiave della sinistra anticoloniale asiatica.' },
            ],
          },
        ],
        turningPoints: [
          '1914–1918: espansione di massa di Sarekat Islam.',
          '1918: apertura del Volksraad a Batavia (Giacarta).',
        ],
        sources: ['M. C. Ricklefs, A History of Modern Indonesia', 'Encyclopædia Britannica — Indonesia'],
      },
      ww2: {
        era: 'ww2',
        stateTitle: 'Indie Orientali Olandesi → Occupazione Giapponese (1942–1945) → Repubblica di Indonesia (17 agosto 1945)',
        periodLabel: '1939–1945',
        regimeType: 'Colonia olandese fino al marzo 1942, poi occupazione militare giapponese; Repubblica indipendente proclamata il 17 agosto 1945',
        allianceOrBloc: 'Impero Olandese (Alleati, 1940–1942), occupata dal Giappone (1942–1945), Rivoluzione Nazionale indipendentista (1945–1949)',
        headOfStateOrGov: 'Sukarno (Presidente) e Mohammad Hatta (Vicepresidente) dal 17 agosto 1945',
        executiveSummary:
          'L’invasione giapponese del 1942 distrusse il prestigio coloniale olandese ma impose un duro sfruttamento umano (lavoratori forzati romusha). I leader nazionalisti Sukarno e Mohammad Hatta sfruttarono gli spazi organizzativi per radicare la coscienza nazionale, elaborando nel giugno 1945 la dottrina pluralista della Pancasila e proclamando l’indipendenza il 17 agosto 1945, due giorni dopo la resa di Tokyo.',
        institutionalDynamics:
          'La Costituzione del 1945 e la Pancasila (monoteismo pluralista, umanità, unità dell’Indonesia, democrazia deliberativa, giustizia sociale) posero un compromesso storico tra nazionalisti laici e islamici.',
        ideologies: [
          {
            name: 'Nazionalismo inclusivo della Pancasila (Sukarno–Hatta)',
            family: 'nazionalismo',
            subCurrent: 'Sintesi anticoloniale tra nazionalismo civico, islam moderato e socialismo (Marhaenismo)',
            partyOrMovement: 'Partito Nazionale Indonesiano (PNI) e Comitato Preparatorio d’Indipendenza (PPKI)',
            status: 'Fondatori della Repubblica di Indonesia',
            description:
              'Rifiutò uno Stato confessionale esclusivo a favore di una Repubblica unitaria multireligiosa e multietnica.',
            exponents: [
              { name: 'Sukarno', role: 'Primo Presidente della Repubblica di Indonesia', years: '1901–1970', notes: 'Autore della Pancasila e futuro cofondatore dei Non Allineati (Bandung 1955).' },
              { name: 'Mohammad Hatta e Sutan Sjahrir', role: 'Vicepresidente e leader socialdemocratico della resistenza antigiapponese', years: '1902–1980 / 1909–1966', notes: 'Sjahrir guidò la rete clandestina antifascista e fu primo Primo Ministro.' },
            ],
          },
          {
            name: 'Islamismo politico e organizzazioni musulmane (Masyumi, NU, Muhammadiyah)',
            family: 'islamismo_religioso',
            subCurrent: 'Sintesi fra tradizione islamica e Stato nazionale indipendente',
            partyOrMovement: 'Masyumi, Nahdlatul Ulama (NU), Muhammadiyah',
            status: 'Forze sociali co-fondatrici della Repubblica',
            description:
              'Parteciparono ai negoziati costituzionali del 1945 accettando la formulazione pluralista della Pancasila per preservare l’unità delle isole orientali non musulmane.',
            exponents: [
              { name: 'Hasyim Asy’ari e Wahid Hasyim', role: 'Leader di Nahdlatul Ulama', years: '1871–1947 / 1914–1953', notes: 'Proclamarono il dovere patriottico di difendere l’indipendenza (Risoluzione di Surabaya).' },
            ],
          },
        ],
        turningPoints: [
          'Marzo 1942: resa coloniale olandese al Giappone.',
          '1° giugno 1945: discorso di Sukarno sulla Pancasila; 17 agosto 1945: proclamazione dell’Indipendenza.',
        ],
        sources: ['M. C. Ricklefs, A History of Modern Indonesia', 'Encyclopædia Britannica — Indonesian Revolution'],
      },
      modern: {
        era: 'modern',
        stateTitle: 'Repubblica di Indonesia',
        periodLabel: '1945–2026',
        regimeType: 'Repubblica presidenziale costituzionale unitaria (democrazia multipartitica post-Reformasi dal 1998)',
        allianceOrBloc: 'ASEAN (membro fondatore), G20, BRICS+ (membro a pieno titolo dal gennaio 2025), politica estera «libera e attiva»',
        headOfStateOrGov: 'Presidente Prabowo Subianto (Gerindra, insediato nell’ottobre 2024, succeduto a Joko Widodo)',
        executiveSummary:
          'Dopo il non-allineamento di Sukarno, il regime militare-sviluppista del «Nuovo Ordine» di Suharto (1967–1998) e la democratizzazione della Reformasi (1998), l’Indonesia si è affermata come stabile democrazia pluralista ed economia emergente di primo piano. Le elezioni del 2024 hanno portato alla presidenza Prabowo Subianto (in ticket con Gibran Rakabuming Raka, figlio di Jokowi) sostenuto da un’ampia coalizione nazional-conservatrice e islamico-moderata.',
        institutionalDynamics:
          'Il sistema indonesiano favorisce grandi coalizioni consensuali («cartelizzazione inclusiva») nel Parlamento (DPR), in cui partiti nazionalisti laici e partiti islamici moderati cooperano nel quadro vincolante della Pancasila.',
        ideologies: [
          {
            name: 'Nazionalismo populista-sviluppista e conservatorismo pragmatico',
            family: 'nazionalismo',
            subCurrent: 'Sovranità alimentare/energetica, industrializzazione mineraria, grandi infrastrutture e Pancasila',
            partyOrMovement: 'Gerindra, Golkar, PAN, Demokrat, PKB (Coalizione Indonesia Avanzata — KIM Plus)',
            status: 'Ampia coalizione di governo (dal 2024)',
            description:
              'Prosegue la modernizzazione infrastrutturale di Jokowi affiancandovi programmi sociali di massa (pasti scolastici gratuiti), rafforzamento difensivo e ingresso nei BRICS+.',
            exponents: [
              { name: 'Prabowo Subianto', role: '8° Presidente della Repubblica di Indonesia (dal 2024)', years: 'n. 1951', notes: 'Fondatore di Gerindra ed ex Ministro della Difesa.' },
              { name: 'Joko Widodo (Jokowi)', role: 'Ex Presidente (2014–2024)', years: 'n. 1961', notes: 'Architetto del decennio infrastrutturale e della nuova capitale Nusantara.' },
            ],
          },
          {
            name: 'Nazionalismo social-democratico (PDI-P) e islamismo democratico (PKS / PKB)',
            family: 'socialdemocrazia',
            subCurrent: 'Eredità Pancasila-Sukarno (PDI-P) e partiti islamici pluralisti o conservatori (PKB, PKS)',
            partyOrMovement: 'Partito Democratico Indonesiano di Lotta (PDI-P), PKB (Nahdlatul Ulama), PKS',
            status: 'PDI-P primo partito in Parlamento in posizione autonoma/critica; partiti islamici integrati nel gioco parlamentare',
            description:
              'Il PDI-P difende la tradizione laica-sociale di Sukarno; il PKB rappresenta l’Islam tradizionalista moderato di Nahdlatul Ulama; il PKS esprime conservatorismo islamico urbano.',
            exponents: [
              { name: 'Megawati Sukarnoputri e Puan Maharani', role: 'Presidente del PDI-P (ex Presidente 2001–2004) e Presidente del Parlamento', years: 'n. 1947 / n. 1973', notes: 'Eredi della tradizione nazional-democratica indonesiana.' },
              { name: 'Anies Baswedan', role: 'Ex Governatore di Giacarta e candidato riformista (2024)', years: 'n. 1969', notes: 'Esponente di riferimento dell’opposizione riformista urbana.' },
            ],
          },
        ],
        turningPoints: [
          '1955: Conferenza di Bandung (Non Allineati); 1965–1967: svolta del Nuovo Ordine di Suharto.',
          '1998: movimento Reformasi e transizione alla democrazia elettorale diretta.',
          '2024–2025: insediamento di Prabowo Subianto e ingresso nei BRICS+.',
        ],
        sources: ['Komisi Pemilihan Umum (KPU Indonesia)', 'Encyclopædia Britannica — Contemporary Indonesia'],
      },
    },
  },
];
