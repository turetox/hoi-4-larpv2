import { StateRecord } from './types';

export const MONOGRAPHS_EUROPE: StateRecord[] = [
  {
    slug: 'italia',
    name: 'Italia',
    officialName: 'Repubblica Italiana (già Regno d’Italia)',
    isoCode: 'IT',
    region: 'europa',
    subRegion: 'Europa Meridionale',
    capital: 'Roma',
    depthTier: 'monografia',
    overview:
      'Laboratorio politico paradigmatico del Novecento europeo: dallo Stato liberale giolittiano e la frattura interventista della 1WW, attraverso la nascita, il consolidamento e il crollo del regime fascista e la guerra di Resistenza nella 2WW, fino alla Repubblica parlamentare costituzionale, al pluralismo partitico della Prima e Seconda Repubblica e al sistema multipolare contemporaneo.',
    eras: {
      ww1: {
        era: 'ww1',
        stateTitle: 'Regno d’Italia',
        periodLabel: '1914–1918',
        regimeType: 'Monarchia costituzionale parlamentare (Statuto Albertino, suffragio universale maschile dal 1912)',
        allianceOrBloc: 'Neutrale (1914–1915), poi Triplice Intesa (Patto di Londra, 26 aprile 1915)',
        headOfStateOrGov: 'Re Vittorio Emanuele III; Presidenti del Consiglio Antonio Salandra, Paolo Boselli, Vittorio Emanuele Orlando',
        executiveSummary:
          'L’Italia visse la Prima Guerra Mondiale attraverso la profonda spaccatura tra neutralisti (liberali giolittiani, cattolici, socialisti) e interventisti (nazionalisti, liberal-conservatori, democratici risorgimentali, sindacalisti rivoluzionari). L’ingresso in guerra nel maggio 1915 e la mobilitazione totale fino a Caporetto (1917) e Vittorio Veneto (1918) misero in crisi le élite liberali tradizionali e prepararono l’ascesa dei partiti di massa.',
        institutionalDynamics:
          'Lo Statuto Albertino consentì alla Corona e al governo Salandra-Sonnino di negoziare segretamente il Patto di Londra aggirando la maggioranza parlamentare neutralista. La guerra conferì poteri eccezionali al Comando Supremo (Luigi Cadorna, poi Armando Diaz) e trasformò l’economia con il Comitato di Mobilitazione Industriale.',
        ideologies: [
          {
            name: 'Liberalismo costituzionale e giolittismo',
            family: 'liberalismo',
            subCurrent: 'Liberalismo riformatore neutralista vs Destra liberale interventista',
            partyOrMovement: 'Unione Liberale / Galassia parlamentare liberale',
            status: 'Forza di governo (divisa tra giolittiani e salandrini)',
            description:
              'I giolittiani ritenevano il Paese impreparato e puntavano a concessioni territoriali austriache per via diplomatica («parecchio»); la destra liberale di Salandra e Sonnino scelse l’intervento per consolidare l’ordine conservatore e completare i confini nazionali.',
            exponents: [
              { name: 'Giovanni Giolitti', role: 'Leader dell’ala liberale neutralista', years: '1842–1928', notes: 'Cinque volte Presidente del Consiglio, sostenitore della neutralità negoziata.' },
              { name: 'Antonio Salandra', role: 'Presidente del Consiglio (1914–1916)', years: '1853–1931', notes: 'Guidò l’ingresso in guerra con la formula del «sacro egoismo».' },
              { name: 'Sidney Sonnino', role: 'Ministro degli Esteri (1914–1919)', years: '1847–1922', notes: 'Negoziatore del Patto di Londra e della delegazione italiana a Parigi.' },
            ],
          },
          {
            name: 'Socialismo riformista e massimalista',
            family: 'socialdemocrazia',
            subCurrent: 'Neutralismo («Né aderire né sabotare») e internazionalismo di Zimmerwald',
            partyOrMovement: 'Partito Socialista Italiano (PSI) e Partito Socialista Riformista Italiano (PSRI)',
            status: 'Opposizione parlamentare (PSI); interventismo democratico minoritario (PSRI)',
            description:
              'Il PSI fu tra i pochissimi partiti socialisti europei a rifiutare l’unione sacra, adottando la linea «né aderire né sabotare» del segretario Costantino Lazzari, mentre l’ala rivoluzionaria guardava a Lenin e il PSRI di Bissolati appoggiò la guerra contro gli imperi autoritari.',
            exponents: [
              { name: 'Filippo Turati', role: 'Leader dei socialisti riformisti nel PSI', years: '1857–1932', notes: 'Difese il parlamentarismo e, dopo Caporetto, sostenne la difesa del Paese invaso.' },
              { name: 'Giacinto Menotti Serrati', role: 'Direttore dell’Avanti! e leader massimalista', years: '1872–1926', notes: 'Partecipò alle conferenze pacifiste di Zimmerwald e Kienthal.' },
              { name: 'Leonida Bissolati', role: 'Leader del PSRI e ministro', years: '1857–1920', notes: 'Esponente dell’interventismo democratico antiaustriaco.' },
            ],
          },
          {
            name: 'Nazionalismo integrale e irredentismo',
            family: 'nazionalismo',
            subCurrent: 'Nazionalismo imperialista, corporativista e antidemocratico',
            partyOrMovement: 'Associazione Nazionalista Italiana (ANI)',
            status: 'Movimento di pressione extraparlamentare e culturale',
            description:
              'Propugnava la trasformazione dell’Italia in grande potenza imperiale mediterranea, la disciplina produttiva e la critica radicale del parlamentarismo liberale.',
            exponents: [
              { name: 'Enrico Corradini', role: 'Fondatore dell’ANI', years: '1865–1931', notes: 'Elaborò il concetto di «nazione proletaria» contro le potenze plutocratiche.' },
              { name: 'Luigi Federzoni', role: 'Deputato e dirigente nazionalista', years: '1878–1967', notes: 'Raccordo tra nazionalismo, monarchia e conservatorismo.' },
              { name: 'Gabriele D’Annunzio', role: 'Poeta, oratore e aviatore interventista', years: '1863–1938', notes: 'Protagonista delle «radiose giornate di maggio» 1915 e poi dell’impresa di Fiume.' },
            ],
          },
          {
            name: 'Interventismo rivoluzionario e sindacalismo nazionale',
            family: 'anarchismo_sindacalismo',
            subCurrent: 'Rottura dal socialismo e sindacalismo interventista',
            partyOrMovement: 'Fasci d’Azione Rivoluzionaria / Unione Sindacale Italiana (scissione interventista)',
            status: 'Movimento minoritario radicale',
            description:
              'Sosteneva la guerra come levatrice rivoluzionaria capace di abbattere gli imperi reazionari; qui maturò la svolta interventista di Benito Mussolini, espulso dal PSI nel novembre 1914, accanto a sindacalisti rivoluzionari e anarchici antimilitaristi rimasti fedeli all’USI.',
            exponents: [
              { name: 'Benito Mussolini', role: 'Fondatore de Il Popolo d’Italia', years: '1883–1945', notes: 'Espulso dal PSI per la svolta interventista; fondò i Fasci di Combattimento nel 1919.' },
              { name: 'Alceste De Ambris', role: 'Leader del sindacalismo rivoluzionario interventista', years: '1874–1934', notes: 'Successivamente coautore della Carta del Carnaro e poi antifascista in esilio.' },
              { name: 'Armando Borghi', role: 'Segretario dell’USI anarchica antimilitarista', years: '1882–1968', notes: 'Guidò la maggioranza anarcosindacalista contraria al conflitto.' },
            ],
          },
          {
            name: 'Cattolicesimo politico e pacifismo benedettino',
            family: 'cristianesimo_politico',
            subCurrent: 'Cattolicesimo sociale e neutralismo cristiano',
            partyOrMovement: 'Unione Elettorale Cattolica Italiana (preludio al PPI del 1919)',
            status: 'Presenza parlamentare (Patto Gentiloni) e rete sociale diffusa',
            description:
              'Inizialmente contrari alla guerra contro l’Austria cattolica e in sintonia con l’appello di Papa Benedetto XV contro l’«inutile strage» (1917), i cattolici parteciparono poi lealmente allo sforzo nazionale (Filippo Meda ministro).',
            exponents: [
              { name: 'Filippo Meda', role: 'Primo ministro cattolico in un governo italiano (Finanze, 1916)', years: '1869–1939', notes: 'Sancì il pieno reinserimento dei cattolici nello Stato unitario.' },
              { name: 'Don Luigi Sturzo', role: 'Esponente del movimento democratico cristiano', years: '1871–1959', notes: 'Fondatore del Partito Popolare Italiano nel gennaio 1919.' },
            ],
          },
        ],
        turningPoints: [
          '26 aprile 1915: firma segreta del Patto di Londra e «radiose giornate di maggio».',
          'Ottobre 1917: disfatta di Caporetto, governo di unità nazionale Orlando e linea del Piave.',
          'Novembre 1918: vittoria di Vittorio Veneto e crisi del dopoguerra («vittoria mutilata», Biennio Rosso).',
        ],
        sources: [
          'Enciclopedia Treccani — L’Italia nella Prima guerra mondiale',
          'Mario Isnenghi e Giorgio Rochat, La Grande Guerra 1914–1918 (Il Mulino)',
          'Archivio Storico della Camera dei Deputati',
        ],
      },
      ww2: {
        era: 'ww2',
        stateTitle: 'Regno d’Italia (1939–1945) / Repubblica Sociale Italiana (1943–1945)',
        periodLabel: '1939–1945',
        regimeType: 'Dittatura fascista a partito unico fino al 25 luglio 1943; poi coesistenza di Regno del Sud (cobelligerante Alleato) e RSI collaborazionista al Nord',
        allianceOrBloc: 'Potenze dell’Asse (1940–1943); Regno d’Italia cobelligerante Alleato (dal 1943) / RSI alleata del Reich (1943–1945)',
        headOfStateOrGov: 'Re Vittorio Emanuele III; Benito Mussolini (fino al 25 luglio 1943, poi capo RSI); Pietro Badoglio, Ivanoe Bonomi, Ferruccio Parri (Regno/CLN)',
        executiveSummary:
          'Dopo la non belligeranza del 1939, l’Italia fascista entrò in guerra il 10 giugno 1940 a fianco della Germania nazista. Le sconfitte militari e il crollo del consenso portarono il 25 luglio 1943 alla destituzione di Mussolini da parte del Gran Consiglio e del Re, all’armistizio dell’8 settembre e a una guerra di liberazione nazionale e guerra civile tra il Comitato di Liberazione Nazionale (CLN) e la Repubblica Sociale Italiana sostenuta dalla Wehrmacht.',
        institutionalDynamics:
          'Il regime fascista aveva svuotato lo Statuto Albertino con le Leggi Fascistissime (1925–1926), il Gran Consiglio del Fascismo e la Camera dei Fasci e delle Corporazioni (1939). Dopo il 1943, con la «svolta di Salerno» (1944), i sei partiti antifascisti del CLN entrarono nel governo unitario rinviando al dopoguerra la scelta istituzionale tra Monarchia e Repubblica.',
        ideologies: [
          {
            name: 'Fascismo di regime e fascismo repubblicano (RSI)',
            family: 'fascismo_autoritarismo',
            subCurrent: 'Totalitarismo imperfetto, corporativismo statale, leggi razziali (1938) e radicalizzazione collaborazionista di Salò',
            partyOrMovement: 'Partito Nazionale Fascista (PNF), poi Partito Fascista Repubblicano (PFR)',
            status: 'Partito unico di regime fino al luglio 1943; regime satellite tedesco al Nord (1943–1945)',
            description:
              'Univa nazionalismo imperialista, anticomunismo, soppressione delle libertà sindacali e politiche, legislazione antisemita (1938) e, nella fase di Salò (Manifesto di Verona), retorica repubblicana e socializzazione rimasta inattuata sotto controllo nazista.',
            exponents: [
              { name: 'Benito Mussolini', role: 'Capo del Governo e Duce del Fascismo', years: '1883–1945', notes: 'Guidò il regime dal 1922 al 1943 e la RSI fino all’aprile 1945.' },
              { name: 'Dino Grandi', role: 'Presidente della Camera dei Fasci e promotore dell’Ordine del Giorno del 25 luglio', years: '1895–1988', notes: 'Esponente dell’ala moderata/monarchica che sfiduciò Mussolini nel 1943.' },
              { name: 'Alessandro Pavolini', role: 'Segretario del Partito Fascista Repubblicano', years: '1903–1945', notes: 'Organizzatore delle Brigate Nere nella RSI.' },
            ],
          },
          {
            name: 'Comunismo italiano e democrazia progressiva',
            family: 'comunismo',
            subCurrent: 'Marxismo-leninismo gramsciano-togliattiano e unità antifascista',
            partyOrMovement: 'Partito Comunista Italiano (PCI) e Brigate Garibaldi',
            status: 'Clandestino fino al 1943, poi pilastro del CLN e del governo unitario',
            description:
              'Con il rientro di Palmiro Togliatti (svolta di Salerno, 1944), il PCI divenne un «partito nuovo» di massa impegnato nella guerra partigiana (Brigate Garibaldi) e nella costruzione della democrazia costituzionale.',
            exponents: [
              { name: 'Palmiro Togliatti', role: 'Segretario generale del PCI', years: '1893–1964', notes: 'Ideatore della «svolta di Salerno» e poi Ministro della Giustizia.' },
              { name: 'Luigi Longo', role: 'Comandante generale delle Brigate Garibaldi', years: '1900–1980', notes: 'Vicecomandante del Corpo Volontari della Libertà.' },
              { name: 'Pietro Secchia', role: 'Dirigente organizzativo della Resistenza comunista', years: '1903–1973', notes: 'Figura di riferimento dell’ala più intransigente del PCI.' },
            ],
          },
          {
            name: 'Democrazia Cristiana',
            family: 'cristianesimo_politico',
            subCurrent: 'Cattolicesimo democratico interclassista e personalismo',
            partyOrMovement: 'Democrazia Cristiana (DC, fondata clandestinamente nel 1942–1943)',
            status: 'Forza centrale del CLN e dei governi di transizione',
            description:
              'Erede del Partito Popolare di Sturzo e formata dai giovani della FUCI (Codice di Camaldoli, 1943), combinava antifascismo democratico, autonomia dalla sinistra marxista, economia mista e ancoraggio occidentale.',
            exponents: [
              { name: 'Alcide De Gasperi', role: 'Segretario politico della DC e Ministro degli Esteri', years: '1881–1954', notes: 'Architetto della ricostruzione democratica e Presidente del Consiglio dal dicembre 1945.' },
              { name: 'Giuseppe Dossetti', role: 'Esponente della sinistra sociale democristiana', years: '1913–1996', notes: 'Partecipò alla Resistenza emiliana e poi all’Assemblea Costituente.' },
            ],
          },
          {
            name: 'Socialismo democratico e proletario',
            family: 'socialdemocrazia',
            subCurrent: 'Socialismo unitario antifascista',
            partyOrMovement: 'Partito Socialista Italiano di Unità Proletaria (PSIUP, dal 1943) e Brigate Matteotti',
            status: 'Membro del CLN e dei governi post-1944',
            description:
              'Ricostruito unendo la tradizione riformista e l’ala unitaria di Nenni, puntava alla Repubblica e a profonde riforme strutturali, con forti tensioni interne sul patto d’unità d’azione col PCI.',
            exponents: [
              { name: 'Pietro Nenni', role: 'Segretario del PSIUP', years: '1891–1980', notes: 'Leader della campagna per la Repubblica e la Costituente.' },
              { name: 'Sandro Pertini', role: 'Dirigente socialista nella Resistenza', years: '1896–1990', notes: 'Membro del CLNAI, futuro Presidente della Repubblica.' },
              { name: 'Giuseppe Saragat', role: 'Esponente dell’ala socialdemocratica autonomista', years: '1898–1988', notes: 'Guidò nel 1947 la scissione di Palazzo Barberini (PSDI).' },
            ],
          },
          {
            name: 'Azionismo, liberalsocialismo e federalismo europeo',
            family: 'liberalismo',
            subCurrent: 'Repubblicanesimo intransigente, Giustizia e Libertà, federalismo di Ventotene',
            partyOrMovement: 'Partito d’Azione (PdA) e Movimento Federalista Europeo (1943)',
            status: 'Forza di punta della Resistenza (Brigate Giustizia e Libertà)',
            description:
              'Nato dalla convergenza di Giustizia e Libertà e del liberalsocialismo, proponeva una rottura radicale con lo Stato prefascista, autonomie locali, riforma agraria e gli Stati Uniti d’Europa (Manifesto di Ventotene, 1941).',
            exponents: [
              { name: 'Ferruccio Parri', role: 'Vicecomandante del CVL e Presidente del Consiglio (1945)', years: '1890–1981', notes: 'Guidò il primo governo del dopoguerra espresso dalla Resistenza.' },
              { name: 'Altiero Spinelli', role: 'Coautore del Manifesto di Ventotene', years: '1907–1986', notes: 'Fondatore del Movimento Federalista Europeo con Ernesto Rossi.' },
              { name: 'Benedetto Croce', role: 'Presidente del Partito Liberale Italiano ricostituito', years: '1866–1952', notes: 'Riferimento morale del liberalismo antifascista moderato.' },
            ],
          },
        ],
        turningPoints: [
          '10 giugno 1940: dichiarazione di guerra a Francia e Regno Unito.',
          '25 luglio e 8 settembre 1943: caduta di Mussolini, armistizio di Cassibile e nascita del CLN.',
          '25 aprile 1945: insurrezione generale e liberazione del Nord Italia.',
        ],
        sources: [
          'Claudio Pavone, Una guerra civile. Saggio storico sulla moralità nella Resistenza (Bollati Boringhieri)',
          'Renzo De Felice, Mussolini l’alleato; Emilio Gentile, Fascismo. Storia e interpretazione',
          'Enciclopedia Treccani — Resistenza e CLN',
        ],
      },
      modern: {
        era: 'modern',
        stateTitle: 'Repubblica Italiana',
        periodLabel: '1945–2026',
        regimeType: 'Repubblica parlamentare costituzionale (Costituzione in vigore dal 1° gennaio 1948)',
        allianceOrBloc: 'Membro fondatore di Unione Europea, NATO, Consiglio d’Europa, OCSE e G7',
        headOfStateOrGov: 'Presidente della Repubblica Sergio Mattarella; Presidente del Consiglio Giorgia Meloni (governo di centro-destra dal 2022)',
        executiveSummary:
          'Dopo il referendum del 2 giugno 1946 e la Costituzione del 1948, la politica italiana attraversò la lunga stagione della «Prima Repubblica» (egemonia centrista e poi pentapartito guidato dalla DC con il maggior partito comunista d’Occidente, il PCI, all’opposizione), la crisi di Tangentopoli (1992–1994) e il bipolarismo della «Seconda Repubblica», fino all’attuale quadro multipolare strutturato attorno a una coalizione di centro-destra a guida nazional-conservatrice e a un’opposizione articolata tra centro-sinistra, populismo progressista e centro liberale.',
        institutionalDynamics:
          'Bicameralismo paritario (Camera dei Deputati e Senato della Repubblica), forte ruolo di garanzia del Presidente della Repubblica e della Corte Costituzionale, decentramento regionale (Titolo V). Il dibattito costituzionale recente verte su autonomia differenziata e proposte di riforma del premierato.',
        ideologies: [
          {
            name: 'Conservatorismo nazionale e sovranismo europeo',
            family: 'conservatorismo',
            subCurrent: 'Destra nazionale conservatrice, atlantismo, identità culturale e sovranismo moderato',
            partyOrMovement: 'Fratelli d’Italia (FdI) · Famiglia europea ECR',
            status: 'Primo partito italiano e guida del Governo (dal 2022)',
            description:
              'Sintesi tra tradizione post-missina/conservatrice, difesa della sovranità nazionale nel quadro dell’UE e dell’Alleanza Atlantica, sostegno alle imprese e politiche conservative su famiglia e immigrazione.',
            exponents: [
              { name: 'Giorgia Meloni', role: 'Presidente del Consiglio e leader di Fratelli d’Italia', years: 'n. 1977', notes: 'Prima donna Presidente del Consiglio in Italia; già presidente del partito europeo ECR.' },
              { name: 'Ignazio La Russa', role: 'Presidente del Senato', years: 'n. 1947', notes: 'Cofondatore di Fratelli d’Italia.' },
              { name: 'Guido Crosetto', role: 'Ministro della Difesa', years: 'n. 1963', notes: 'Cofondatore di FdI, profilo istituzionale ed economico.' },
            ],
          },
          {
            name: 'Sovranismo federalista e populismo di destra',
            family: 'populismo_riformismo',
            subCurrent: 'Autonomismo regionale, euroscetticismo critico e populismo securitario',
            partyOrMovement: 'Lega per Salvini Premier · Famiglia europea Patrioti per l’Europa',
            status: 'Partner di maggioranza al Governo',
            description:
              'Evoluzione della storica Lega Nord (fondata da Umberto Bossi) verso un partito nazionale sovranista che combina richiesta di autonomia fiscale regionale, critica delle politiche verdi UE e stretta sull’immigrazione.',
            exponents: [
              { name: 'Matteo Salvini', role: 'Segretario federale della Lega e Vicepresidente del Consiglio', years: 'n. 1973', notes: 'Artefice della svolta nazionale e sovranista del partito.' },
              { name: 'Giancarlo Giorgetti', role: 'Ministro dell’Economia e delle Finanze', years: 'n. 1966', notes: 'Esponente dell’ala istituzionale e produttiva della Lega.' },
            ],
          },
          {
            name: 'Liberal-conservatorismo e popolarismo europeo',
            family: 'cristianesimo_politico',
            subCurrent: 'Centro-destra europeista, garantismo e liberismo moderato',
            partyOrMovement: 'Forza Italia (FI) · Famiglia europea PPE',
            status: 'Partner di maggioranza al Governo',
            description:
              'Fondato da Silvio Berlusconi nel 1994, coniuga tradizione liberale, radici cattolico-popolari, forte europeismo atlantista e riduzione della pressione fiscale.',
            exponents: [
              { name: 'Antonio Tajani', role: 'Segretario nazionale di Forza Italia, Vicepremier e Ministro degli Esteri', years: 'n. 1953', notes: 'Già Presidente del Parlamento Europeo; guida il partito dopo Silvio Berlusconi (1936–2023).' },
            ],
          },
          {
            name: 'Socialdemocrazia e progressismo riformista',
            family: 'socialdemocrazia',
            subCurrent: 'Sintesi post-comunista e cattolico-democratica, europeismo federale, diritti sociali e civili',
            partyOrMovement: 'Partito Democratico (PD) · Famiglia europea PSE/S&D',
            status: 'Principale partito d’opposizione',
            description:
              'Nato nel 2007 dalla fusione di DS e Margherita, raccoglie sensibilità socialdemocratiche, ambientaliste, liberal-riformiste e cattolico-sociali in un profilo europeista.',
            exponents: [
              { name: 'Elly Schlein', role: 'Segretaria nazionale del Partito Democratico', years: 'n. 1985', notes: 'Prima donna alla guida del PD, promotrice di un’agenda sociale, ecologista e sui diritti civili.' },
              { name: 'Stefano Bonaccini', role: 'Presidente del PD ed europarlamentare', years: 'n. 1967', notes: 'Riferimento dell’ala riformista e amministrativa del partito.' },
            ],
          },
          {
            name: 'Populismo progressista e riformismo civico',
            family: 'populismo_riformismo',
            subCurrent: 'Antisistema originario evoluto in forza progressista sociale e pacifista',
            partyOrMovement: 'Movimento 5 Stelle (M5S) · Gruppo europeo The Left',
            status: 'Opposizione parlamentare',
            description:
              'Fondato nel 2009 da Beppe Grillo e Gianroberto Casaleggio su democrazia diretta e critica ai partiti tradizionali, si è riposizionato sotto Giuseppe Conte verso welfare (reddito di cittadinanza), transizione ecologica e neutralismo critico sulle spese militari.',
            exponents: [
              { name: 'Giuseppe Conte', role: 'Presidente del Movimento 5 Stelle, già Presidente del Consiglio (2018–2021)', years: 'n. 1964', notes: 'Ha guidato la trasformazione del M5S in forza progressista indipendente.' },
            ],
          },
          {
            name: 'Ecosocialismo, ambientalismo e centro liberale',
            family: 'ecologismo',
            subCurrent: 'Alleanza Verdi-Sinistra e polo liberal-democratico (Azione, Italia Viva, +Europa)',
            partyOrMovement: 'Alleanza Verdi e Sinistra (AVS) / Azione / Italia Viva / +Europa',
            status: 'Opposizioni parlamentari distinte',
            description:
              'Accanto al polo ecosocialista e ambientalista (AVS), opera un’area liberal-democratica e riformista (Renew Europe) incentrata su competitività, integrazione europea e diritti civili.',
            exponents: [
              { name: 'Nicola Fratoianni e Angelo Bonelli', role: 'Leader di Sinistra Italiana ed Europa Verde (AVS)', years: 'n. 1972 / n. 1962', notes: 'Promotori di giustizia climatica e redistribuzione fiscale.' },
              { name: 'Carlo Calenda e Matteo Renzi', role: 'Leader di Azione e Italia Viva', years: 'n. 1973 / n. 1975', notes: 'Esponenti dell’area liberale e riformista centrista.' },
            ],
          },
        ],
        turningPoints: [
          '2 giugno 1946 e 1° gennaio 1948: nascita della Repubblica e della Costituzione.',
          '1992–1994: crisi del sistema dei partiti della Prima Repubblica e transizione al sistema maggioritario.',
          '2018–2022: affermazione del M5S, governo Draghi di unità nazionale (PNRR) e vittoria del centro-destra guidato da FdI.',
        ],
        sources: [
          'Costituzione della Repubblica Italiana e Archivio Storico del Parlamento',
          'Enciclopedia Treccani — Storia dell’Italia repubblicana',
          'Ministero dell’Interno — Archivio Storico delle Elezioni',
        ],
      },
    },
  },
  {
    slug: 'germania',
    name: 'Germania',
    officialName: 'Repubblica Federale di Germania (già Impero Tedesco / Reich Tedesco)',
    isoCode: 'DE',
    region: 'europa',
    subRegion: 'Europa Centrale',
    capital: 'Berlino',
    depthTier: 'monografia',
    overview:
      'Baricentro geopolitico dell’Europa moderna: dall’Impero costituzionale autoritario guglielmino e la Rivoluzione del 1918, attraverso la Repubblica di Weimar e la dittatura totalitaria nazionalsocialista del Terzo Reich, fino alla divisione della Guerra Fredda (RFT/RDT), alla riunificazione del 1990 e al ruolo di motore economico e costituzionale dell’Unione Europea.',
    eras: {
      ww1: {
        era: 'ww1',
        stateTitle: 'Impero Tedesco (Deutsches Kaiserreich)',
        periodLabel: '1914–1918',
        regimeType: 'Monarchia costituzionale federale con esecutivo responsabile davanti al Kaiser e crescente egemonia dello Stato Maggiore (OHL)',
        allianceOrBloc: 'Potenza guida degli Imperi Centrali',
        headOfStateOrGov: 'Imperatore Guglielmo II; Cancellieri Theobald von Bethmann Hollweg, Georg Michaelis, Georg von Hertling, Max von Baden',
        executiveSummary:
          'La Germania affrontò la guerra su due fronti proclamando la tregua politica interna (Burgfrieden, 1914). Con il prolungarsi del conflitto e il blocco navale britannico, il potere effettivo si spostò verso il Comando Supremo (Hindenburg e Ludendorff) mentre il fronte politico si spaccava fra annessionisti nazional-conservatori e una maggioranza parlamentare favorevole a una pace negoziata e alla democratizzazione, culminata nella Rivoluzione di Novembre 1918.',
        institutionalDynamics:
          'Il Reichstag eletto a suffragio universale maschile conviveva con il sistema elettorale prussiano a tre classi e con un Cancelliere nominato dal Kaiser. Solo nell’ottobre 1918, a sconfitta imminente, fu introdotto il parlamentarismo pleno iure.',
        ideologies: [
          {
            name: 'Conservatorismo dinastico, militarismo e pangermanesimo',
            family: 'conservatorismo',
            subCurrent: 'Conservatorismo prussiano (Junker) e nazionalismo annessionista (Vaterlandspartei)',
            partyOrMovement: 'Partito Conservatore Tedesco (DKP), Lega Pangermanica, Deutsche Vaterlandspartei (1917)',
            status: 'Élite burocratico-militare dominante',
            description:
              'Sosteneva le prerogative imperiali, obiettivi di guerra espansionistici (Mitteleuropa, pace di Brest-Litovsk) e l’opposizione a riforme elettorali democratiche.',
            exponents: [
              { name: 'Paul von Hindenburg ed Erich Ludendorff', role: 'Vertici del Comando Supremo (OHL)', years: '1847–1934 / 1865–1937', notes: 'Esercitarono una dittatura militare di fatto dal 1916 al 1918.' },
              { name: 'Alfred von Tirpitz', role: 'Ammiraglio e cofondatore della Vaterlandspartei', years: '1849–1930', notes: 'Fautore della guerra sottomarina indiscriminata e della pace vittoriosa.' },
            ],
          },
          {
            name: 'Socialdemocrazia maggioritaria (MSPD)',
            family: 'socialdemocrazia',
            subCurrent: 'Socialismo riformista e patriottismo costituzionale',
            partyOrMovement: 'Partito Socialdemocratico di Germania (SPD)',
            status: 'Primo partito al Reichstag (dal 1912), promotore della Repubblica nel 1918',
            description:
              'Votò i crediti di guerra nell’agosto 1914 per difendere il Paese dallo zarismo; nel 1917 sostenne la Risoluzione di Pace del Reichstag e nel novembre 1918 assunse la guida della transizione repubblicana.',
            exponents: [
              { name: 'Friedrich Ebert', role: 'Presidente della SPD e poi primo Presidente della Repubblica di Weimar', years: '1871–1925', notes: 'Stabilizzò la Repubblica parlamentare contro insurrezioni e colpi di Stato.' },
              { name: 'Philipp Scheidemann', role: 'Leader parlamentare SPD', years: '1865–1939', notes: 'Proclamò la Repubblica tedesca il 9 novembre 1918.' },
            ],
          },
          {
            name: 'Socialismo indipendente e comunismo spartachista',
            family: 'comunismo',
            subCurrent: 'Pacifismo socialista (USPD) e marxismo rivoluzionario (Spartakusbund)',
            partyOrMovement: 'Partito Socialdemocratico Indipendente (USPD, 1917) e Lega di Spartaco (poi KPD, 1918)',
            status: 'Opposizione radicale alla guerra',
            description:
              'Rifiutò il Burgfrieden e i crediti di guerra; la Lega di Spartaco invocò una rivoluzione dei consigli (Räterepublik) sul modello internazionalista, pur criticando l’autoritarismo bolscevico.',
            exponents: [
              { name: 'Rosa Luxemburg', role: 'Teorica marxista e cofondatrice della Lega di Spartaco/KPD', years: '1871–1919', notes: 'Imprigionata durante la guerra per opposizione antimilitarista, assassinata nel gennaio 1919.' },
              { name: 'Karl Liebknecht', role: 'Deputato socialista, unico a votare contro i crediti di guerra nel dicembre 1914', years: '1871–1919', notes: 'Proclamò la repubblica socialista libera nel novembre 1918.' },
              { name: 'Hugo Haase', role: 'Leader dell’USPD', years: '1863–1919', notes: 'Guidò la scissione pacifista dalla SPD.' },
            ],
          },
          {
            name: 'Cattolicesimo politico (Zentrum) e liberalismo',
            family: 'cristianesimo_politico',
            subCurrent: 'Centro cattolico parlamentare e liberalismo progressista/nazionale',
            partyOrMovement: 'Deutsche Zentrumspartei, Partito Popolare Progressista (FVP), Nazional-Liberali (NLP)',
            status: 'Ago della bilancia parlamentare (Coalizione della Risoluzione di Pace 1917)',
            description:
              'Lo Zentrum passò dal sostegno al governo imperiale alla richiesta di pace senza annessioni (Matthias Erzberger, 1917), alleandosi con SPD e liberali progressisti nella nascente coalizione di Weimar.',
            exponents: [
              { name: 'Matthias Erzberger', role: 'Leader dell’ala democratica dello Zentrum', years: '1875–1921', notes: 'Firmatario dell’armistizio di Compiègne (1918), poi assassinato dall’estrema destra.' },
              { name: 'Gustav Stresemann', role: 'Leader nazional-liberale', years: '1878–1929', notes: 'Inizialmente espansionista in guerra, divenne poi il grande statista democratico di Weimar.' },
            ],
          },
        ],
        turningPoints: [
          '4 agosto 1914: voto dei crediti di guerra e proclamazione del Burgfrieden.',
          'Luglio 1917: Risoluzione di Pace del Reichstag e caduta di Bethmann Hollweg.',
          '9–11 novembre 1918: Rivoluzione di Novembre, abdicazione del Kaiser e armistizio.',
        ],
        sources: [
          'Encyclopædia Britannica — Germany in World War I',
          'Heinrich August Winkler, Germania. La lunga strada verso l’Occidente',
        ],
      },
      ww2: {
        era: 'ww2',
        stateTitle: 'Reich Tedesco (Terzo Reich / Germania Nazionalsocialista)',
        periodLabel: '1939–1945',
        regimeType: 'Dittatura totalitaria a partito unico (Führerstaat), abolizione dello Stato di diritto dal 1933',
        allianceOrBloc: 'Potenza egemone delle Potenze dell’Asse',
        headOfStateOrGov: 'Adolf Hitler (Führer e Cancelliere fino al 30 aprile 1945); Karl Dönitz (maggio 1945)',
        executiveSummary:
          'Il regime nazionalsocialista, salito al potere nel 1933 e consolidato mediante la «sincronizzazione» (Gleichschaltung) di Stato e società, scatenò la Seconda Guerra Mondiale in Europa con l’invasione della Polonia (1° settembre 1939). L’ideologia razziale dello «spazio vitale» (Lebensraum) condusse a una guerra di annientamento a Est e allo sterminio sistematico di sei milioni di ebrei europei (Shoah) e milioni di altre vittime. Le opposizioni interne, rese illegali dal 1933, sopravvissero in esilio o in reti clandestine di Resistenza (Rosa Bianca, Circolo di Kreisau, attentato del 20 luglio 1944, reti comuniste e socialdemocratiche).',
        institutionalDynamics:
          'Sotto il principio del Führerprinzip, il regime operava come sistema policratico in cui apparati del partito (NSDAP), SS-Gestapo, Wehrmacht e ministeri competevano per attuare la volontà di Hitler senza alcun controllo parlamentare o giudiziario indipendente.',
        ideologies: [
          {
            name: 'Nazionalsocialismo (Nazismo)',
            family: 'fascismo_autoritarismo',
            subCurrent: 'Totalitarismo razziale, antisemitismo eliminazionista, Führerprinzip e imperialismo del Lebensraum',
            partyOrMovement: 'Partito Nazionalsocialista Tedesco dei Lavoratori (NSDAP) e apparato SS',
            status: 'Partito unico totalitario al potere (1933–1945)',
            description:
              'Dottrina fondata sul determinismo biologico-razziale, sulla distruzione della democrazia liberale e del marxismo, sulla comunità di popolo (Volksgemeinschaft) e sulla pianificazione della guerra totale e della «Soluzione Finale».',
            exponents: [
              { name: 'Adolf Hitler', role: 'Führer e Cancelliere del Reich', years: '1889–1945', notes: 'Autore di Mein Kampf e vertice assoluto del regime totalitario.' },
              { name: 'Heinrich Himmler', role: 'Reichsführer-SS e Ministro dell’Interno', years: '1900–1945', notes: 'Responsabile dell’apparato poliziesco, dei lager e dello sterminio.' },
              { name: 'Joseph Goebbels', role: 'Ministro della Propaganda', years: '1897–1945', notes: 'Architetto del controllo mediatico e della mobilitazione per la «guerra totale» (1943).' },
            ],
          },
          {
            name: 'Resistenza conservatrice, militare e cristiano-democratica',
            family: 'conservatorismo',
            subCurrent: 'Opposizione morale, costituzionale e cristiana al totalitarismo nazista',
            partyOrMovement: 'Circolo di Kreisau, Chiesa Confessante, congiura militare del 20 luglio 1944, Rosa Bianca',
            status: 'Clandestina e duramente repressa',
            description:
              'Ufficiali, giuristi, teologi protestanti e cattolici e studenti universitari (Rosa Bianca) tentarono di abbattere Hitler e progettare una Germania post-nazista democratica e inserita in un’Europa federale.',
            exponents: [
              { name: 'Claus Schenk von Stauffenberg', role: 'Colonnello e protagonista dell’attentato del 20 luglio 1944', years: '1907–1944', notes: 'Giustiziato dopo il fallimento dell’Operazione Valchiria.' },
              { name: 'Hans e Sophie Scholl', role: 'Studenti fondatori della Rosa Bianca (Weiße Rose)', years: '1918–1943 / 1921–1943', notes: 'Diffusero volantini pacifisti e cristiani contro il regime a Monaco.' },
              { name: 'Dietrich Bonhoeffer', role: 'Teologo protestante della Chiesa Confessante', years: '1906–1945', notes: 'Partecipò alla resistenza etica e cospirativa; giustiziato a Flossenbürg.' },
            ],
          },
          {
            name: 'Socialdemocrazia e comunismo nella clandestinità e in esilio',
            family: 'socialdemocrazia',
            subCurrent: 'Opposizione operaia clandestina e comitati in esilio (Sopade, NKFD)',
            partyOrMovement: 'SPD in esilio (Sopade) e Partito Comunista di Germania (KPD clandestino)',
            status: 'Fuorilegge dal 1933, perseguitati nei campi di concentramento',
            description:
              'Prima forza a subire l’internamento di massa nei lager; i quadri sopravvissuti organizzarono propaganda antifascista clandestina, reti di salvataggio e strutture preparatorie per la rinascita politica del 1945.',
            exponents: [
              { name: 'Kurt Schumacher', role: 'Dirigente SPD internato per dieci anni nei lager', years: '1895–1952', notes: 'Ricostruì la socialdemocrazia nella Germania occidentale nel 1945.' },
              { name: 'Ernst Thälmann', role: 'Segretario del KPD', years: '1886–1944', notes: 'Arrestato nel 1933 e assassinato a Buchenwald nel 1944.' },
              { name: 'Willy Brandt', role: 'Esponente socialista in esilio in Norvegia e Svezia', years: '1913–1992', notes: 'Futuro Cancelliere della RFT e Premio Nobel per la Pace.' },
            ],
          },
        ],
        turningPoints: [
          '1° settembre 1939: invasione della Polonia e inizio della Seconda Guerra Mondiale.',
          '22 giugno 1941 e gennaio 1942: Operazione Barbarossa e Conferenza di Wannsee.',
          '20 luglio 1944 e 8 maggio 1945: fallito attentato a Hitler e resa incondizionata del Reich.',
        ],
        sources: [
          'Ian Kershaw, Hitler (2 voll.); Richard J. Evans, The Third Reich at War',
          'Gedenkstätte Deutscher Widerstand (Memoriale della Resistenza Tedesca, Berlino)',
        ],
      },
      modern: {
        era: 'modern',
        stateTitle: 'Repubblica Federale di Germania (Bundesrepublik Deutschland)',
        periodLabel: '1945–2026',
        regimeType: 'Repubblica parlamentare federale (16 Länder, Legge Fondamentale del 1949)',
        allianceOrBloc: 'Membro fondatore di Unione Europea, NATO, G7, OCSE',
        headOfStateOrGov: 'Presidente Federale Frank-Walter Steinmeier; Cancellierato federale espressione delle coalizioni del Bundestag (transizione dalla coalizione SPD-Verdi-FDP al governo guidato da CDU/CSU dopo le elezioni 2025)',
        executiveSummary:
          'Divisa fino al 1990 tra la democratica Repubblica Federale (RFT, economia sociale di mercato) e la Repubblica Democratica (RDT, regime socialista a partito unico SED), la Germania riunificata è oggi la prima economia dell’UE. Il sistema politico, storicamente bipolare fra CDU/CSU e SPD, si è pluralizzato con il consolidamento dei Verdi, della sinistra e della destra nazional-populista AfD.',
        institutionalDynamics:
          'Democrazia «protetta» (wehrhafte Demokratie) ancorata alla Legge Fondamentale (Grundgesetz) e al controllo della Corte Costituzionale di Karlsruhe, con sistema elettorale proporzionale personalizzato, soglia di sbarramento al 5% e federalismo cooperativo (Bundesrat).',
        ideologies: [
          {
            name: 'Cristianesimo democratico ed economia sociale di mercato',
            family: 'cristianesimo_politico',
            subCurrent: 'Centro-destra cristiano-democratico, europeismo e rigore fiscale',
            partyOrMovement: 'CDU (Unione Cristiano-Democratica) e CSU bavarese · PPE',
            status: 'Forza centrale del sistema politico e perno di governo',
            description:
              'Erede di Konrad Adenauer, Helmut Kohl e Angela Merkel, integra conservatorismo moderato, stato sociale sostenibile, atlantismo e disciplina di bilancio (Schuldenbremse).',
            exponents: [
              { name: 'Friedrich Merz', role: 'Presidente della CDU e Cancelliere federale (dal 2025)', years: 'n. 1955', notes: 'Guida il rilancio liberale-conservatore della CDU e la politica europea e di sicurezza.' },
              { name: 'Markus Söder', role: 'Presidente della CSU e Ministro-Presidente della Baviera', years: 'n. 1967', notes: 'Leader dell’ala conservatrice regionale bavarese.' },
            ],
          },
          {
            name: 'Socialdemocrazia tedesca',
            family: 'socialdemocrazia',
            subCurrent: 'Welfare sociale, cogestione sindacale ed europeismo',
            partyOrMovement: 'Partito Socialdemocratico di Germania (SPD) · PSE/S&D',
            status: 'Partito storico di governo/coalizione',
            description:
              'Il più antico partito parlamentare tedesco; combina tutela del lavoro, salario minimo, multilateralismo europeo e, dal 2022, il riarmo difensivo della «Zeitenwende».',
            exponents: [
              { name: 'Olaf Scholz', role: 'Cancelliere federale (2021–2025), esponente SPD', years: 'n. 1958', notes: 'Guidò la coalizione «semaforo» e la svolta strategica del 2022.' },
              { name: 'Lars Klingbeil e Boris Pistorius', role: 'Vertici politici e governativi della SPD', years: 'n. 1978 / n. 1960', notes: 'Figure chiave della leadership socialdemocratica contemporanea.' },
            ],
          },
          {
            name: 'Ecologismo politico e diritti civili',
            family: 'ecologismo',
            subCurrent: 'Transizione energetica (Energiewende), europeismo federale e politica estera basata sui valori',
            partyOrMovement: 'Alleanza 90/I Verdi (Bündnis 90/Die Grünen)',
            status: 'Forza parlamentare strutturale ed esperienza di governo federale e regionale',
            description:
              'Nati dalla fusione fra i Verdi occidentali e il movimento per i diritti civili della RDT, promuovono decarbonizzazione, economia circolare e difesa dello Stato di diritto.',
            exponents: [
              { name: 'Robert Habeck', role: 'Già Vicecancelliere e Ministro dell’Economia e Clima', years: 'n. 1969', notes: 'Esponente dell’ala pragmatica («Realo») dei Verdi.' },
              { name: 'Annalena Baerbock', role: 'Già Ministra degli Esteri', years: 'n. 1980', notes: 'Figura di riferimento della diplomazia europea e climatica verde.' },
            ],
          },
          {
            name: 'Destra nazional-populista ed euroscettica',
            family: 'populismo_riformismo',
            subCurrent: 'Nazionalismo identitario, critica all’immigrazione e opposizione all’UE attuale',
            partyOrMovement: 'Alternative für Deutschland (AfD)',
            status: 'Principale forza di opposizione nazionalista (soggetta a cordone sanitario degli altri partiti)',
            description:
              'Nata nel 2013 come partito euroscettico-economico, si è spostata verso la destra radicale nazional-identitaria con forte consenso nei Länder orientali; alcune sue sezioni sono monitorate dall’Ufficio federale per la protezione della Costituzione (BfV).',
            exponents: [
              { name: 'Alice Weidel e Tino Chrupalla', role: 'Copresidenti federali di AfD', years: 'n. 1979 / n. 1975', notes: 'Guidano il gruppo parlamentare al Bundestag.' },
            ],
          },
          {
            name: 'Liberalismo economico, sinistra socialista e populismo di sinistra',
            family: 'liberalismo',
            subCurrent: 'Liberalismo di mercato (FDP), socialismo democratico (Die Linke) e sinistra conservatrice (BSW)',
            partyOrMovement: 'FDP (Partito Liberale Democratico), Die Linke, Bündnis Sahra Wagenknecht (BSW)',
            status: 'Soggetti parlamentari ed extraparlamentari in competizione sul centro e sulla sinistra',
            description:
              'La FDP difende imprese, digitalizzazione e rigore fiscale; Die Linke promuove redistribuzione e pacifismo; il BSW (fondato nel 2024) unisce statalismo sociale, posizioni restrittive sull’immigrazione e linea critica verso la NATO.',
            exponents: [
              { name: 'Christian Lindner', role: 'Già Ministro delle Finanze e leader FDP', years: 'n. 1979', notes: 'Esponente del liberalismo economico classico.' },
              { name: 'Sahra Wagenknecht', role: 'Fondatrice del BSW', years: 'n. 1969', notes: 'Già esponente di Die Linke, teorica del «conservatorismo di sinistra».' },
              { name: 'Heidi Reichinnek e Jan van Aken', role: 'Vertici di Die Linke', years: 'n. 1988 / n. 1961', notes: 'Guidano il rilancio della sinistra socialista nel Bundestag.' },
            ],
          },
        ],
        turningPoints: [
          '23 maggio 1949: promulgazione della Legge Fondamentale (RFT) e fondazione della RDT.',
          '9 novembre 1989 e 3 ottobre 1990: caduta del Muro di Berlino e riunificazione tedesca.',
          '2022–2025: svolta della «Zeitenwende» e riallineamento del sistema partitico federale.',
        ],
        sources: [
          'Deutscher Bundestag e Bundeszentrale für politische Bildung (bpb)',
          'Enciclopedia Treccani — Germania contemporanea',
        ],
      },
    },
  },
  {
    slug: 'francia',
    name: 'Francia',
    officialName: 'Repubblica Francese',
    isoCode: 'FR',
    region: 'europa',
    subRegion: 'Europa Occidentale',
    capital: 'Parigi',
    depthTier: 'monografia',
    overview:
      'Culla del repubblicanesimo laico e delle categorie destra/sinistra: dalla Terza Repubblica mobilitata nell’Union sacrée della 1WW, al dramma del crollo del 1940 diviso tra regime di Vichy e Francia Libera di De Gaulle, fino alla Quinta Repubblica semipresidenziale e all’attuale tripolarismo fra centro macronista, destra nazional-populista e blocco di sinistra.',
    eras: {
      ww1: {
        era: 'ww1',
        stateTitle: 'Terza Repubblica Francese',
        periodLabel: '1914–1918',
        regimeType: 'Repubblica parlamentare laica (Leggi costituzionali del 1875)',
        allianceOrBloc: 'Potenza cardine della Triplice Intesa',
        headOfStateOrGov: 'Presidente Raymond Poincaré; Presidenti del Consiglio René Viviani, Aristide Briand, Alexandre Ribot, Paul Painlevé, Georges Clemenceau',
        executiveSummary:
          'Dopo l’assassinio del leader pacifista Jean Jaurès (31 luglio 1914), tutte le famiglie politiche aderirono all’Union sacrée per respingere l’invasione tedesca. Nel 1917, superati gli ammutinamenti e la stanchezza bellica, il governo di Georges Clemenceau incarnò la determinazione repubblicana fino alla vittoria e alla conferenza di Parigi.',
        institutionalDynamics:
          'Il Parlamento mantenne funzioni di controllo attraverso le commissioni militari pur concedendo ampi poteri di guerra all’esecutivo e al comando supremo (Joffre, Nivelle, Pétain, Foch).',
        ideologies: [
          {
            name: 'Radicalismo repubblicano e laicismo',
            family: 'liberalismo',
            subCurrent: 'Repubblicanesimo giacobino, difesa nazionale e laïcité',
            partyOrMovement: 'Partito Repubblicano, Radicale e Radical-Socialista',
            status: 'Asse portante dei governi della Terza Repubblica',
            description:
              'Difendeva i principi del 1789, la scuola laica, la piccola proprietà e la riconquista dell’Alsazia-Lorena.',
            exponents: [
              { name: 'Georges Clemenceau', role: 'Presidente del Consiglio (1917–1920)', years: '1841–1929', notes: 'Soprannominato «il Tigre», incarnò la guerra ad oltranza e la sicurezza francese a Versailles.' },
              { name: 'Joseph Caillaux', role: 'Esponente radicale favorevole a una pace di compromesso', years: '1863–1944', notes: 'Processato nel 1918 per intelligenza con il nemico nel clima di mobilitazione totale.' },
            ],
          },
          {
            name: 'Socialismo francese (SFIO)',
            family: 'socialdemocrazia',
            subCurrent: 'Socialismo democratico patriottico vs minoranza pacifista di Zimmerwald',
            partyOrMovement: 'Sezione Francese dell’Internazionale Operaia (SFIO)',
            status: 'Partecipante ai governi di Union sacrée (1914–1917), poi opposizione critica',
            description:
              'Dopo la morte di Jaurès, la SFIO entrò nei governi nazionali (Jules Guesde, Albert Thomas agli armamenti), prima che la crescita dell’ala pacifista preparasse la scissione del Congresso di Tours (1920, nascita del PCF).',
            exponents: [
              { name: 'Jean Jaurès', role: 'Leader socialista e pacifista', years: '1859–1914', notes: 'Assassinato da un nazionalista alla vigilia della mobilitazione generale.' },
              { name: 'Albert Thomas', role: 'Ministro degli Armamenti', years: '1878–1932', notes: 'Organizzò l’industria bellica francese; poi primo direttore dell’OIL.' },
            ],
          },
          {
            name: 'Nazionalismo integrale e destra conservatrice',
            family: 'nazionalismo',
            subCurrent: 'Nazionalismo monarchico antirepubblicano (Action Française) e repubblicanesimo moderato conservatore',
            partyOrMovement: 'Action Française / Fédération Républicaine / Alliance Démocratique',
            status: 'Sostegno all’Union sacrée e influenza culturale nazionalista',
            description:
              'Mentre la destra repubblicana (Poincaré) sosteneva lo Stato parlamentare e l’impero coloniale, l’Action Française di Maurras abbinava patriottismo bellico e critica radicale della democrazia.',
            exponents: [
              { name: 'Raymond Poincaré', role: 'Presidente della Repubblica (1913–1920)', years: '1860–1934', notes: 'Simbolo del nazionalismo repubblicano moderato e dell’alleanza franco-russa.' },
              { name: 'Charles Maurras', role: 'Teorico dell’Action Française', years: '1868–1952', notes: 'Ideologo del nazionalismo integrale monarchico.' },
            ],
          },
        ],
        turningPoints: [
          '31 luglio 1914: assassinio di Jean Jaurès e nascita dell’Union sacrée.',
          'Novembre 1917: insediamento di Georges Clemenceau.',
          '11 novembre 1918: armistizio di Rethondes e ritorno dell’Alsazia-Lorena.',
        ],
        sources: ['Encyclopædia Britannica — Third Republic in WWI', 'Jean-Jacques Becker, La France en guerre'],
      },
      ww2: {
        era: 'ww2',
        stateTitle: 'Terza Repubblica (1939–1940) / Stato Francese di Vichy e Francia Libera (1940–1944) / Governo Provvisorio (1944–1945)',
        periodLabel: '1939–1945',
        regimeType: 'Repubblica parlamentare fino al luglio 1940; poi regime autoritario collaborazionista di Vichy vs Francia Libera/Resistenza',
        allianceOrBloc: 'Alleati (1939–1940); Vichy collaborazionista con il Reich / Francia Libera tra gli Alleati',
        headOfStateOrGov: 'Édouard Daladier, Paul Reynaud; Philippe Pétain (Vichy); Charles de Gaulle (Francia Libera / GPRF)',
        executiveSummary:
          'Dopo la disfatta militare del maggio-giugno 1940, l’Assemblea Nazionale conferì i pieni poteri al maresciallo Philippe Pétain, che instaurò il regime autoritario e collaborazionista di Vichy. Dall’esilio di Londra (appello del 18 giugno 1940), il generale Charles de Gaulle fondò la Francia Libera, unificando nel 1943 la Resistenza interna (Consiglio Nazionale della Resistenza, CNR) fino alla Liberazione del 1944.',
        institutionalDynamics:
          'Vichy sostituì «Liberté, Égalité, Fraternité» con «Travail, Famille, Patrie», promulgò autonomamente statuti antisemiti e collaborò alle deportazioni. Il Programma del CNR (marzo 1944) definì invece il patto sociale della Francia postbellica (sicurezza sociale, nazionalizzazioni, suffragio femminile).',
        ideologies: [
          {
            name: 'Autoritarismo reazionario e collaborazionismo (Vichy)',
            family: 'fascismo_autoritarismo',
            subCurrent: 'Rivoluzione Nazionale tradizionalista-corporativa vs collaborazionismo fascista parigino',
            partyOrMovement: 'Stato Francese (Vichy), Milice française, Partito Popolare Francese (PPF)',
            status: 'Regime al potere nella zona sud (e poi occupata) 1940–1944',
            description:
              'Univa tradizionalismo antirepubblicano, paternalismo autoritario, antisemitismo di Stato e cooperazione poliziesca ed economica con la Germania nazista.',
            exponents: [
              { name: 'Philippe Pétain', role: 'Capo dello Stato Francese di Vichy', years: '1856–1951', notes: 'Firmatario dell’armistizio e simbolo della Rivoluzione Nazionale.' },
              { name: 'Pierre Laval', role: 'Capo del governo di Vichy (1942–1944)', years: '1883–1945', notes: 'Architetto della collaborazione attiva con il Reich; condannato a morte nel 1945.' },
            ],
          },
          {
            name: 'Gollismo e repubblicanesimo nazionale (Francia Libera)',
            family: 'conservatorismo',
            subCurrent: 'Sovranità nazionale, Stato forte repubblicano e resistenza antifascista',
            partyOrMovement: 'France Libre / Comitato Francese di Liberazione Nazionale (CFLN)',
            status: 'Governo in esilio, poi Governo Provvisorio (1944)',
            description:
              'Rifiutò la legittimità di Vichy, riaffermò la continuità della Repubblica e ottenne il riconoscimento della Francia tra le potenze vincitrici e membro permanente del Consiglio di Sicurezza ONU.',
            exponents: [
              { name: 'Charles de Gaulle', role: 'Capo della Francia Libera e Presidente del GPRF', years: '1890–1970', notes: 'Guidò la liberazione politica e fondò poi la Quinta Repubblica.' },
              { name: 'Jean Moulin', role: 'Unificatore della Resistenza interna (primo presidente del CNR)', years: '1899–1943', notes: 'Catturato e ucciso dalla Gestapo a Lione.' },
            ],
          },
          {
            name: 'Comunismo, socialismo e democrazia cristiana nella Resistenza',
            family: 'comunismo',
            subCurrent: 'Tripartitismo antifascista (PCF, SFIO, MRP)',
            partyOrMovement: 'Partito Comunista Francese (PCF/FTP), SFIO, Movimento Repubblicano Popolare (MRP)',
            status: 'Forze fondanti del CNR e del Governo Provvisorio',
            description:
              'Dopo il 1941 il PCF divenne la principale forza armata della Resistenza interna; insieme ai socialisti di Léon Blum e ai democristiani del MRP redasse il programma sociale della Liberazione.',
            exponents: [
              { name: 'Maurice Thorez', role: 'Segretario generale del PCF', years: '1900–1964', notes: 'Vicepresidente del Consiglio nei governi della Liberazione.' },
              { name: 'Léon Blum', role: 'Leader socialista SFIO', years: '1872–1950', notes: 'Già premier del Fronte Popolare, deportato a Buchenwald.' },
              { name: 'Georges Bidault', role: 'Successore di Jean Moulin al CNR e leader MRP', years: '1899–1983', notes: 'Ministro degli Esteri della Liberazione.' },
            ],
          },
        ],
        turningPoints: [
          '18 giugno 1940: appello di De Gaulle da Londra; luglio 1940: nascita di Vichy.',
          'Maggio 1943: prima riunione del Consiglio Nazionale della Resistenza.',
          'Agosto 1944: Liberazione di Parigi e suffragio universale esteso alle donne.',
        ],
        sources: ['Robert O. Paxton, Vichy France', 'Enciclopedia Treccani — Francia nella Seconda guerra mondiale'],
      },
      modern: {
        era: 'modern',
        stateTitle: 'Quinta Repubblica Francese',
        periodLabel: '1945–2026',
        regimeType: 'Repubblica semipresidenziale unitaria (Costituzione del 1958)',
        allianceOrBloc: 'Membro fondatore di UE e NATO, membro permanente del Consiglio di Sicurezza ONU, potenza nucleare, G7',
        headOfStateOrGov: 'Presidente della Repubblica Emmanuel Macron (eletto 2017, rieletto 2022); governi espressi in un’Assemblea Nazionale tripolare (post-2024)',
        executiveSummary:
          'Dopo la Quarta Repubblica e la decolonizzazione (Indocina, Algeria), la Costituzione del 1958 di De Gaulle instaurò un forte semipresidenzialismo caratterizzato per decenni dall’alternanza tra destra gollista e sinistra socialista. Dal 2017 il sistema si è ristrutturato in tre blocchi concorrenti: centro liberale-europeista, destra nazional-populista e coalizione plurale di sinistra, con una destra gollista ridimensionata.',
        institutionalDynamics:
          'Il Presidente eletto a suffragio universale diretto nomina il Primo Ministro, che risponde all’Assemblea Nazionale (eletta con maggioritario uninominale a doppio turno). Le legislative anticipate del 2024 hanno prodotto un Parlamento senza maggioranza assoluta.',
        ideologies: [
          {
            name: 'Liberalismo centrista ed europeismo riformatore',
            family: 'liberalismo',
            subCurrent: 'Centrismo «né destra né sinistra», pro-business e sovranità europea',
            partyOrMovement: 'Renaissance (con MoDem e Horizons — blocco Ensemble) · Renew Europe',
            status: 'Area presidenziale',
            description:
              'Unisce riforme liberali del mercato del lavoro, attrattività industriale, transizione nucleare-verde e spinta per un’autonomia strategica e di difesa europea.',
            exponents: [
              { name: 'Emmanuel Macron', role: 'Presidente della Repubblica', years: 'n. 1977', notes: 'Fondatore di En Marche / Renaissance, protagonista della ridefinizione del centro francese.' },
              { name: 'François Bayrou e Gabriel Attal', role: 'Leader del MoDem e di Renaissance', years: 'n. 1951 / n. 1989', notes: 'Figure chiave dell’esecutivo e del gruppo parlamentare centrista.' },
            ],
          },
          {
            name: 'Nazional-populismo e sovranismo di destra',
            family: 'populismo_riformismo',
            subCurrent: 'Priorità nazionale, protezionismo sociale ed euroscetticismo riformato',
            partyOrMovement: 'Rassemblement National (RN, già Front National) · Patrioti per l’Europa',
            status: 'Primo partito per voti popolari e forza centrale di opposizione',
            description:
              'Sotto la strategia di «dédiabolisation» di Marine Le Pen, il RN combina controllo rigoroso dell’immigrazione, difesa del potere d’acquisto popolare, sicurezza e opposizione al federalismo UE.',
            exponents: [
              { name: 'Marine Le Pen', role: 'Leader storica e capogruppo parlamentare RN', years: 'n. 1968', notes: 'Finalista alle presidenziali 2017 e 2022.' },
              { name: 'Jordan Bardella', role: 'Presidente del Rassemblement National', years: 'n. 1995', notes: 'Guida il partito alle europee e nel ricambio generazionale.' },
            ],
          },
          {
            name: 'Sinistra radicale, socialdemocrazia ed ecologismo',
            family: 'socialdemocrazia',
            subCurrent: 'Sinistra populista eco-socialista (LFI), socialismo riformista (PS), Verdi (EELV), comunismo (PCF)',
            partyOrMovement: 'La France Insoumise (LFI), Partito Socialista (PS), Les Écologistes, PCF (Nuovo Fronte Popolare 2024)',
            status: 'Principale blocco di sinistra all’Assemblea Nazionale',
            description:
              'Blocco plurale che spazia dal programma di rottura antiliberista e «Sesta Repubblica» di LFI al riformismo europeista di PS e Verdi, unito nella difesa delle pensioni e dei servizi pubblici.',
            exponents: [
              { name: 'Jean-Luc Mélenchon', role: 'Fondatore di La France Insoumise', years: 'n. 1951', notes: 'Principale teorico della sinistra radicale francese contemporanea.' },
              { name: 'Olivier Faure e Raphaël Glucksmann', role: 'Esponenti del Partito Socialista e Place Publique', years: 'n. 1968 / n. 1979', notes: 'Riferimenti dell’ala socialdemocratica ed europeista.' },
              { name: 'Marine Tondelier e Fabien Roussel', role: 'Segretari di Les Écologistes e del PCF', years: 'n. 1986 / n. 1969', notes: 'Rappresentano ambientalismo e sinistra comunista.' },
            ],
          },
          {
            name: 'Conservatorismo gollista',
            family: 'conservatorismo',
            subCurrent: 'Destra repubblicana, autorità dello Stato e liberalismo economico',
            partyOrMovement: 'Les Républicains (LR) · PPE',
            status: 'Forza conservatrice parlamentare e ago della bilancia governativo',
            description:
              'Erede del gollismo storico (Chirac, Sarkozy), difende il rigore di bilancio, la sicurezza interna e le istituzioni della Quinta Repubblica.',
            exponents: [
              { name: 'Bruno Retailleau e Laurent Wauquiez', role: 'Dirigenti nazionali di Les Républicains', years: 'n. 1960 / n. 1975', notes: 'Esponenti dell’ala conservatrice e istituzionale della destra repubblicana.' },
            ],
          },
        ],
        turningPoints: [
          '1958: nascita della Quinta Repubblica; 1962: accordi di Évian (indipendenza algerina).',
          '1981: elezione di François Mitterrand (prima alternanza socialista della Quinta Repubblica).',
          '2017–2024: ascesa di Macron e affermazione del Parlamento tripolare.',
        ],
        sources: ['Assemblée Nationale / Conseil Constitutionnel', 'Enciclopedia Treccani — Quinta Repubblica Francese'],
      },
    },
  },
  {
    slug: 'regno-unito',
    name: 'Regno Unito',
    officialName: 'Regno Unito di Gran Bretagna e Irlanda del Nord',
    isoCode: 'GB',
    region: 'europa',
    subRegion: 'Europa Settentrionale',
    capital: 'Londra',
    depthTier: 'monografia',
    overview:
      'Archetipo del parlamentarismo costituzionale moderno: dalla crisi del Partito Liberale e ascesa del Labour durante la 1WW, al governo di coalizione nazionale guidato da Churchill nella 2WW e alla nascita del Welfare State del 1945, fino al post-Brexit e all’alternanza tra Labour, Conservatori, Liberal Democratici, nazionalisti scozzesi e populisti di Reform UK.',
    eras: {
      ww1: {
        era: 'ww1',
        stateTitle: 'Regno Unito di Gran Bretagna e Irlanda (e Impero Britannico)',
        periodLabel: '1914–1918',
        regimeType: 'Monarchia costituzionale parlamentare (suffragio universale maschile e parziale femminile nel 1918)',
        allianceOrBloc: 'Potenza marittima e finanziaria della Triplice Intesa',
        headOfStateOrGov: 'Re Giorgio V; Primi Ministri H. H. Asquith (1908–1916), David Lloyd George (1916–1922)',
        executiveSummary:
          'Entrato in guerra nell’agosto 1914 dopo l’invasione tedesca del Belgio neutrale, il Regno Unito mobilitò le risorse dell’intero Impero Britannico (Dominion di Canada, Australia, Nuova Zelanda, Sudafrica e India). La guerra introdusse la coscrizione obbligatoria (1916), spaccò il Partito Liberale, accelerò il suffragio femminile (1918) e precipitò la questione irlandese dopo la Rivolta di Pasqua (1916).',
        institutionalDynamics:
          'Nel 1915 si formò un governo di coalizione fra Liberali, Conservatori e Laburisti; dal dicembre 1916 il ristretto War Cabinet di David Lloyd George centralizzò la conduzione strategica ed economica del conflitto.',
        ideologies: [
          {
            name: 'Liberalismo sociale e costituzionale',
            family: 'liberalismo',
            subCurrent: 'New Liberalism riformatore diviso tra fazione Asquith e coalizione Lloyd George',
            partyOrMovement: 'Liberal Party',
            status: 'Partito di governo fino al 1916, poi diviso',
            description:
              'Tradizionalmente favorevole al libero scambio e alle libertà civili, affrontò la contraddizione della coscrizione e dei controlli statali (DORA); la frattura del 1916 ne avviò il declino storico.',
            exponents: [
              { name: 'David Lloyd George', role: 'Primo Ministro (1916–1922)', years: '1863–1945', notes: 'Organizzò il War Cabinet e il Ministero delle Munizioni.' },
              { name: 'H. H. Asquith', role: 'Primo Ministro (1908–1916)', years: '1852–1928', notes: 'Guidò il Paese nella prima fase della guerra prima della spaccatura liberale.' },
            ],
          },
          {
            name: 'Conservatorismo unionista e imperiale',
            family: 'conservatorismo',
            subCurrent: 'Difesa dell’Impero Britannico, unionismo irlandese e riforma tariffaria',
            partyOrMovement: 'Conservative and Unionist Party',
            status: 'Forza centrale della coalizione di guerra dal 1915',
            description:
              'Sostenne la mobilitazione totale, la coscrizione e il mantenimento dell’unione con l’Ulster, emergendo come forza maggioritaria nella coalizione postbellica del 1918.',
            exponents: [
              { name: 'Andrew Bonar Law', role: 'Leader del Partito Conservatore e Cancelliere dello Scacchiere', years: '1858–1923', notes: 'Garante dell’alleanza di guerra con Lloyd George.' },
              { name: 'Arthur Balfour', role: 'Ministro degli Esteri (1916–1919)', years: '1848–1930', notes: 'Firmatario della Dichiarazione Balfour del 1917.' },
            ],
          },
          {
            name: 'Laburismo sindacale e pacifismo socialista',
            family: 'socialdemocrazia',
            subCurrent: 'Socialismo parlamentare trade-unionista vs pacifismo dell’Independent Labour Party',
            partyOrMovement: 'Labour Party e Independent Labour Party (ILP)',
            status: 'Partner minoritario di guerra, poi principale partito d’opposizione dal 1918',
            description:
              'La maggioranza laburista sostenne la guerra entrando nel gabinetto (Arthur Henderson), mentre l’ILP mantenne una linea pacifista; nel 1918 il partito adottò la nuova costituzione socialista (Clausola IV).',
            exponents: [
              { name: 'Arthur Henderson', role: 'Leader laburista nel War Cabinet', years: '1863–1935', notes: 'Architetto della trasformazione del Labour in partito nazionale di massa.' },
              { name: 'Ramsay MacDonald', role: 'Esponente pacifista dell’ILP', years: '1866–1937', notes: 'Si oppose alla guerra; divenne il primo Premier laburista nel 1924.' },
            ],
          },
          {
            name: 'Repubblicanesimo e nazionalismo irlandese',
            family: 'nazionalismo',
            subCurrent: 'Home Rule costituzionale vs indipendentismo repubblicano armato',
            partyOrMovement: 'Irish Parliamentary Party (IPP) e Sinn Féin',
            status: 'Movimento indipendentista vittorioso in Irlanda alle elezioni del 1918',
            description:
              'La repressione della Rivolta di Pasqua (1916) e la crisi della coscrizione del 1918 spostarono il consenso irlandese dal moderato IPP al repubblicanesimo radicale di Sinn Féin.',
            exponents: [
              { name: 'Éamon de Valera', role: 'Leader di Sinn Féin e futuro capo del governo irlandese', years: '1882–1975', notes: 'Comandante superstite del 1916 e figura chiave dell’indipendenza.' },
              { name: 'John Redmond', role: 'Leader dell’Irish Parliamentary Party', years: '1856–1918', notes: 'Sostenne lo sforzo bellico britannico in attesa della Home Rule.' },
            ],
          },
        ],
        turningPoints: [
          '4 agosto 1914: dichiarazione di guerra alla Germania.',
          'Aprile 1916: Rivolta di Pasqua a Dublino; dicembre 1916: governo Lloyd George.',
          'Febbraio 1918: Representation of the People Act (voto alle donne sopra i 30 anni).',
        ],
        sources: ['Encyclopædia Britannica — United Kingdom in WWI', 'A. J. P. Taylor, English History 1914–1945'],
      },
      ww2: {
        era: 'ww2',
        stateTitle: 'Regno Unito di Gran Bretagna e Irlanda del Nord',
        periodLabel: '1939–1945',
        regimeType: 'Monarchia costituzionale parlamentare (Governo di Coalizione Nazionale 1940–1945)',
        allianceOrBloc: 'Potenza guida degli Alleati dal 3 settembre 1939',
        headOfStateOrGov: 'Re Giorgio VI; Primi Ministri Neville Chamberlain (1937–1940), Winston Churchill (1940–1945), Clement Attlee (dal luglio 1945)',
        executiveSummary:
          'Dopo il fallimento dell’appeasement di Monaco (1938), il Regno Unito dichiarò guerra alla Germania il 3 settembre 1939. Dal maggio 1940 il governo di coalizione guidato da Winston Churchill con il vicepremier laburista Clement Attlee sostenne da solo la resistenza europea fino al 1941, mentre sul fronte interno il Rapporto Beveridge (1942) gettava le basi del moderno Stato sociale e della vittoria laburista del luglio 1945.',
        institutionalDynamics:
          'Le elezioni generali furono rinviate per tutta la durata della guerra con consenso bipartisan, ma la Camera dei Comuni mantenne pieno dibattito critico, libertà di stampa essenziale e controllo parlamentare sull’esecutivo.',
        ideologies: [
          {
            name: 'Conservatorismo antifascista e imperiale',
            family: 'conservatorismo',
            subCurrent: 'Linea intransigente di Churchill vs appeasement prebellico di Chamberlain',
            partyOrMovement: 'Conservative Party',
            status: 'Partito di maggioranza relativa alla guida della coalizione (1940–1945)',
            description:
              'Univa la difesa intransigente della libertà parlamentare contro il nazismo alla volontà di preservare l’Impero Britannico e la «relazione speciale» con gli Stati Uniti.',
            exponents: [
              { name: 'Winston Churchill', role: 'Primo Ministro (1940–1945)', years: '1874–1965', notes: 'Leader della resistenza britannica e coautore della Carta Atlantica.' },
              { name: 'Anthony Eden', role: 'Ministro degli Esteri', years: '1897–1977', notes: 'Critico dell’appeasement e principale diplomatico britannico in guerra.' },
            ],
          },
          {
            name: 'Socialdemocrazia laburista e pianificazione del Welfare State',
            family: 'socialdemocrazia',
            subCurrent: 'Riformismo keynesiano, piena occupazione e Servizio Sanitario Nazionale',
            partyOrMovement: 'Labour Party',
            status: 'Partner paritario nel Gabinetto di Guerra, poi governo di maggioranza dal luglio 1945',
            description:
              'Gestì il fronte interno, il lavoro e la pianificazione economica di guerra (Ernest Bevin), vincendo le elezioni del 1945 con il programma «Let Us Face the Future» (NHS, nazionalizzazioni, decolonizzazione indiana).',
            exponents: [
              { name: 'Clement Attlee', role: 'Vice Primo Ministro (1942–1945) e Primo Ministro (1945–1951)', years: '1883–1967', notes: 'Architetto del Welfare State britannico e del consenso postbellico.' },
              { name: 'Ernest Bevin', role: 'Ministro del Lavoro (1940–1945), poi Esteri', years: '1881–1951', notes: 'Leader sindacale che mobilitò l’economia civile senza conflitti sociali.' },
            ],
          },
          {
            name: 'Liberalismo sociale (Beveridge-Keynes) ed estremismi marginali',
            family: 'liberalismo',
            subCurrent: 'Stato sociale liberale; marginalità di fascisti (BUF) e comunisti (CPGB)',
            partyOrMovement: 'Liberal Party; British Union of Fascists (messa fuori legge 1940); CPGB',
            status: 'Liberali nella coalizione; BUF internata per sicurezza nazionale',
            description:
              'I liberali William Beveridge e John Maynard Keynes fornirono le fondamenta intellettuali dello Stato sociale e degli accordi di Bretton Woods; la British Union of Fascists di Oswald Mosley fu sciolta nel 1940.',
            exponents: [
              { name: 'William Beveridge', role: 'Economista liberale, autore del Rapporto Beveridge (1942)', years: '1879–1963', notes: 'Progettò il sistema universale di sicurezza sociale contro i «cinque giganti».' },
              { name: 'Oswald Mosley', role: 'Leader della British Union of Fascists (internato 1940–1943)', years: '1896–1980', notes: 'Esponente del fascismo britannico rimasto privo di seggi parlamentari.' },
            ],
          },
        ],
        turningPoints: [
          '10 maggio 1940: Winston Churchill diventa Primo Ministro e forma la Grande Coalizione.',
          'Dicembre 1942: pubblicazione del Rapporto Beveridge.',
          'Luglio 1945: vittoria elettorale laburista di Clement Attlee.',
        ],
        sources: ['Encyclopædia Britannica — Britain in World War II', 'Paul Addison, The Road to 1945'],
      },
      modern: {
        era: 'modern',
        stateTitle: 'Regno Unito di Gran Bretagna e Irlanda del Nord',
        periodLabel: '1945–2026',
        regimeType: 'Monarchia costituzionale parlamentare con devolution (Scozia, Galles, Irlanda del Nord)',
        allianceOrBloc: 'NATO, Consiglio di Sicurezza ONU (permanente), G7, Commonwealth, AUKUS (fuori dall’UE dal 2020 — Brexit)',
        headOfStateOrGov: 'Re Carlo III; Primo Ministro Keir Starmer (Labour Party, dal luglio 2024)',
        executiveSummary:
          'Dopo la decolonizzazione, il consenso socialdemocratico (1945–1979) e la rivoluzione liberista di Margaret Thatcher (1979–1990), seguita dal New Labour di Tony Blair, il Regno Unito ha vissuto la svolta della Brexit (referendum 2016, uscita 2020) e il ritorno al governo del Labour con un’ampia maggioranza parlamentare nel luglio 2024, in un contesto di crescente frammentazione multipartitica.',
        institutionalDynamics:
          'Costituzione non codificata fondata sulla sovranità parlamentare e sul sistema elettorale uninominale secco (First-Past-the-Post), bilanciata dai parlamenti devoluti di Edimburgo, Cardiff e Belfast.',
        ideologies: [
          {
            name: 'Laburismo riformista e socialdemocrazia moderna',
            family: 'socialdemocrazia',
            subCurrent: 'Pragmatismo economico, investimenti pubblici, transizione energetica e cooperazione europea',
            partyOrMovement: 'Labour Party',
            status: 'Partito di governo (dal luglio 2024)',
            description:
              'Dopo la fase socialista di Jeremy Corbyn (2015–2020), il Labour sotto Keir Starmer combina disciplina fiscale, rafforzamento dell’NHS, diritti dei lavoratori e azienda pubblica per l’energia pulita.',
            exponents: [
              { name: 'Keir Starmer', role: 'Primo Ministro e leader del Labour Party', years: 'n. 1962', notes: 'Ha riportato il Labour a Downing Street dopo 14 anni di governi conservatori.' },
              { name: 'Rachel Reeves', role: 'Cancelliera dello Scacchiere', years: 'n. 1979', notes: 'Prima donna a guidare il Tesoro britannico.' },
            ],
          },
          {
            name: 'Conservatorismo britannico',
            family: 'conservatorismo',
            subCurrent: 'Tensione fra One-Nation conservatism, thatcherismo liberista e conservatorismo nazional-populista',
            partyOrMovement: 'Conservative and Unionist Party',
            status: 'Opposizione ufficiale di Sua Maestà',
            description:
              'Dopo quattordici anni al potere (Cameron, May, Johnson, Truss, Sunak) e la sconfitta del 2024, il partito ridisegna la propria identità tra libero mercato, riduzione dello Stato e controllo dell’immigrazione.',
            exponents: [
              { name: 'Kemi Badenoch', role: 'Leader del Partito Conservatore (dal novembre 2024)', years: 'n. 1980', notes: 'Esponente dell’ala conservatrice liberista e anti-woke.' },
              { name: 'Rishi Sunak', role: 'Già Primo Ministro (2022–2024)', years: 'n. 1980', notes: 'Ha guidato l’esecutivo conservatore fino alle elezioni del 2024.' },
            ],
          },
          {
            name: 'Liberalismo democratico, nazionalismi devoluti e populismo Brexit',
            family: 'liberalismo',
            subCurrent: 'Liberalismo europeista (LibDems), populismo sovranista (Reform UK), indipendentismo scozzese/irlandese (SNP, Sinn Féin) e Verdi',
            partyOrMovement: 'Liberal Democrats, Reform UK, Scottish National Party (SNP), Green Party, Sinn Féin, DUP',
            status: 'Terze forze parlamentari e governi regionali devoluti',
            description:
              'Nel 2024 i Liberal Democratici hanno raggiunto il miglior risultato di seggi in un secolo, mentre Reform UK di Nigel Farage è emerso come polo populista di destra contro immigrazione e politiche Net Zero; in Scozia e Irlanda del Nord restano centrali SNP, Sinn Féin e unionisti.',
            exponents: [
              { name: 'Ed Davey', role: 'Leader dei Liberal Democrats', years: 'n. 1965', notes: 'Fautore di riforma elettorale proporzionale, sanità e riavvicinamento all’UE.' },
              { name: 'Nigel Farage', role: 'Leader di Reform UK e deputato', years: 'n. 1964', notes: 'Protagonista storico della Brexit e del populismo britannico di destra.' },
              { name: 'John Swinney e Michelle O’Neill', role: 'Primi Ministri di Scozia (SNP) e Irlanda del Nord (Sinn Féin)', years: 'n. 1964 / n. 1977', notes: 'Esponenti del nazionalismo civico scozzese e del repubblicanesimo irlandese.' },
            ],
          },
        ],
        turningPoints: [
          '1947–1948: indipendenza dell’India e nascita dell’NHS; 1979: svolta liberista di Margaret Thatcher.',
          '23 giugno 2016 e 31 gennaio 2020: referendum ed esecuzione della Brexit.',
          '4 luglio 2024: vittoria elettorale del Labour Party guidato da Keir Starmer.',
        ],
        sources: ['UK Parliament Archives', 'Encyclopædia Britannica — Contemporary British Politics'],
      },
    },
  },
  {
    slug: 'russia',
    name: 'Russia',
    officialName: 'Federazione Russa (già Impero Russo / Unione Sovietica)',
    isoCode: 'RU',
    region: 'europa',
    subRegion: 'Europa Orientale / Eurasia',
    capital: 'Mosca',
    depthTier: 'monografia',
    overview:
      'Snodo decisivo della storia ideologica del XX e XXI secolo: dal crollo dell’autocrazia zarista e dalla Rivoluzione bolscevica del 1917, attraverso il totalitarismo staliniano e la vittoria sovietica nella Grande Guerra Patriottica (1941–1945), fino al bipolarismo della Guerra Fredda, alla dissoluzione dell’URSS (1991) e all’attuale sistema presidenziale altamente centralizzato e nazional-conservatore.',
    eras: {
      ww1: {
        era: 'ww1',
        stateTitle: 'Impero Russo (1914–1917) / Repubblica Russa (1917) / RSFS Russa (dal novembre 1917)',
        periodLabel: '1914–1918',
        regimeType: 'Autocrazia zarista semiconstituzionale (fino a febbraio 1917), Governo Provvisorio liberale-socialista, poi Stato sovietico bolscevico',
        allianceOrBloc: 'Triplice Intesa (1914–1917), poi pace separata di Brest-Litovsk (3 marzo 1918)',
        headOfStateOrGov: 'Zar Nicola II (fino al marzo 1917); Georgij L’vov e Aleksandr Kerenskij; Vladimir Lenin (dal novembre 1917)',
        executiveSummary:
          'Lo sforzo bellico mise a nudo la fragilità economica e autocratica dell’Impero Russo. Nel febbraio 1917 la rivoluzione rovesciò lo zarismo instaurando un «doppio potere» tra il Governo Provvisorio e i Soviet; nell’ottobre 1917 i bolscevichi di Lenin conquistarono il potere, ritirarono la Russia dalla guerra con il Trattato di Brest-Litovsk e aprirono una sanguinosa Guerra Civile (1918–1921).',
        institutionalDynamics:
          'La Duma imperiale fu scavalcata dal potere personale dello Zar fino al crollo del 1917. Nel gennaio 1918 i bolscevichi sciolsero l’Assemblea Costituente eletta (a maggioranza socialrivoluzionaria), consolidando la dittatura del partito unico e la polizia politica (Čeka).',
        ideologies: [
          {
            name: 'Autocrazia zarista, ortodossia e panslavismo',
            family: 'conservatorismo',
            subCurrent: 'Assolutismo dinastico, conservatorismo nazionalista (Centurie Nere) e monarchismo costituzionale (Ottobristi)',
            partyOrMovement: 'Corte imperiale, Unione del Popolo Russo, Unione del 17 Ottobre',
            status: 'Regime al potere fino al marzo 1917, poi nucleo dell’Armata Bianca',
            description:
              'Fondata sul trinomio «Ortodossia, Autocrazia, Nazionalità» e sulla protezione panslava della Serbia; incapace di integrare le riforme richieste dalla Duma durante la crisi bellica.',
            exponents: [
              { name: 'Nicola II Romanov', role: 'Imperatore di tutte le Russie', years: '1868–1918', notes: 'Abdicò il 15 marzo 1917; giustiziato con la famiglia a Ekaterinburg nel 1918.' },
              { name: 'Aleksandr Gučkov', role: 'Leader degli Ottobristi e Ministro della Guerra (1917)', years: '1862–1936', notes: 'Esponente del conservatorismo costituzionale.' },
            ],
          },
          {
            name: 'Marxismo-leninismo (Bolscevismo)',
            family: 'comunismo',
            subCurrent: 'Partito d’avanguardia rivoluzionario, disfattismo rivoluzionario e potere ai Soviet',
            partyOrMovement: 'POSDR (bolscevichi), poi Partito Comunista Russo (PCR-b, 1918)',
            status: 'Clandestino fino al 1917, poi partito di governo dalla Rivoluzione d’Ottobre',
            description:
              'Con le Tesi d’Aprile («Pace, terra, pane; tutto il potere ai Soviet»), Lenin promosse il passaggio immediato alla rivoluzione socialista e alla trasformazione della guerra imperialista in guerra rivoluzionaria.',
            exponents: [
              { name: 'Vladimir Lenin', role: 'Leader bolscevico e capo del Sovnarkom', years: '1870–1924', notes: 'Architetto della Rivoluzione d’Ottobre e della Terza Internazionale.' },
              { name: 'Lev Trockij', role: 'Presidente del Soviet di Pietrogrado e Commissario alla Guerra', years: '1879–1940', notes: 'Organizzatore dell’insurrezione d’Ottobre e dell’Armata Rossa.' },
            ],
          },
          {
            name: 'Socialismo agrario (Socialrivoluzionari) e menscevismo',
            family: 'socialdemocrazia',
            subCurrent: 'Populismo socialista contadino (SR) e marxismo gradualista (Menscevichi)',
            partyOrMovement: 'Partito Socialista Rivoluzionario (SR) e Menscevichi (POSDR-m)',
            status: 'Maggioritari nei Soviet iniziali e nell’Assemblea Costituente, poi emarginati',
            description:
              'Sostenevano una rivoluzione democratico-costituzionale, la riforma agraria e la difesa rivoluzionaria; si divisero tra ala destra filogovernativa e SR di sinistra temporaneamente alleati dei bolscevichi.',
            exponents: [
              { name: 'Aleksandr Kerenskij', role: 'Capo del Governo Provvisorio (luglio–novembre 1917)', years: '1881–1970', notes: 'Mantenne la Russia nell’Intesa fino alla caduta di ottobre.' },
              { name: 'Julij Martov e Viktor Černov', role: 'Leader dei Menscevichi e dei Socialrivoluzionari', years: '1873–1923 / 1873–1952', notes: 'Oppositori democratici della deriva monopartitica bolscevica.' },
            ],
          },
          {
            name: 'Liberalismo costituzionale (Cadetti) e anarchismo',
            family: 'liberalismo',
            subCurrent: 'Costituzionalismo occidentale (KD) vs anarchismo insurrezionale',
            partyOrMovement: 'Partito Costituzionale Democratico (Cadetti) e gruppi anarchici',
            status: 'Protagonisti della fase di febbraio 1917; poi sconfitti nella Guerra Civile',
            description:
              'I Cadetti guidarono il primo Governo Provvisorio puntando su repubblica costituzionale e fedeltà agli Alleati occidentali.',
            exponents: [
              { name: 'Pavel Miljukov', role: 'Leader dei Cadetti e Ministro degli Esteri (1917)', years: '1859–1943', notes: 'Fautore della democrazia parlamentare e degli impegni con l’Intesa.' },
            ],
          },
        ],
        turningPoints: [
          'Marzo 1917 (febbraio giuliano): crollo dello zarismo e nascita del Governo Provvisorio.',
          '7 novembre 1917 (25 ottobre): Rivoluzione d’Ottobre bolscevica.',
          '3 marzo 1918: Trattato di Brest-Litovsk e avvio della Guerra Civile russa.',
        ],
        sources: ['Orlando Figes, La tragedia di un popolo', 'Enciclopedia Treccani — Rivoluzione Russa'],
      },
      ww2: {
        era: 'ww2',
        stateTitle: 'Unione delle Repubbliche Socialiste Sovietiche (URSS)',
        periodLabel: '1939–1945',
        regimeType: 'Stato federale socialista totalitario a partito unico (stalinismo)',
        allianceOrBloc: 'Patto di non aggressione con la Germania (1939–1941), poi potenza cardine degli Alleati (1941–1945)',
        headOfStateOrGov: 'Iosif Stalin (Segretario Generale PCUS e dal 1941 Capo del Governo e del Comitato di Difesa di Stato)',
        executiveSummary:
          'Dopo il Patto Molotov-Ribbentrop (agosto 1939) e l’occupazione della Polonia orientale, dei Paesi Baltici e della Bessarabia (e la Guerra d’Inverno con la Finlandia), l’URSS subì il 22 giugno 1941 l’invasione nazista (Operazione Barbarossa). La mobilitazione della «Grande Guerra Patriottica» costò circa 27 milioni di vite sovietiche ma portò alla sconfitta decisiva della Wehrmacht (Stalingrado, Kursk, Berlino) e alla nascita del blocco sovietico in Europa orientale.',
        institutionalDynamics:
          'Dopo le Grandi Purghe (1936–1938), ogni opposizione interna era stata eliminata. Durante la guerra Stalin concentrò tutti i poteri nel Comitato di Difesa di Stato (GKO) e riabilitò simboli patriottici russi e la Chiesa Ortodossa per massimizzare la coesione nazionale, mantenendo il controllo repressivo dell’NKVD e del sistema Gulag.',
        ideologies: [
          {
            name: 'Stalinismo e «socialismo in un solo Paese»',
            family: 'comunismo',
            subCurrent: 'Totalitarismo comunista centralizzato, economia pianificata e patriottismo sovietico',
            partyOrMovement: 'Partito Comunista di tutta l’Unione (bolscevico) — VKP(b)',
            status: 'Partito unico totalitario',
            description:
              'Sintesi di marxismo-leninismo dogmatico, industrializzazione forzata, collettivizzazione e nazionalismo patriottico sovietico, affiancato dallo scioglimento del Comintern nel 1943 per rassicurare gli Alleati occidentali.',
            exponents: [
              { name: 'Iosif Stalin', role: 'Segretario Generale del VKP(b) e Comandante Supremo', years: '1878–1953', notes: 'Guida assoluta dello Stato sovietico nella guerra e ai vertici di Teheran, Yalta e Potsdam.' },
              { name: 'Vjačeslav Molotov', role: 'Commissario del Popolo agli Affari Esteri', years: '1890–1986', notes: 'Principale negoziatore diplomatico sovietico dal 1939 al 1945.' },
              { name: 'Lavrentij Berija', role: 'Capo dell’NKVD', years: '1899–1953', notes: 'Responsabile dell’apparato di sicurezza interna, deportazioni e progetto atomico.' },
            ],
          },
          {
            name: 'Opposizioni in esilio e fenomeno collaborazionista anticomunista',
            family: 'nazionalismo',
            subCurrent: 'Emigrazione bianca/menscevica e collaborazionismo antisovietico di Vlasov',
            partyOrMovement: 'Comitato per la Liberazione dei Popoli della Russia (KONR, 1944) / Menscevichi e Trotzkisti in esilio',
            status: 'Esilio o collaborazionismo minoritario con il Reich',
            description:
              'Mentre l’emigrazione democratica e trotzkista (Lev Trockij assassinato in Messico nel 1940) criticava lo stalinismo dall’estero, una parte di prigionieri di guerra guidata dal generale Andrej Vlasov formò l’Esercito Russo di Liberazione sotto egida tedesca.',
            exponents: [
              { name: 'Andrej Vlasov', role: 'Generale sovietico catturato, capo del KONR collaborazionista', years: '1901–1946', notes: 'Giustiziato per tradimento a Mosca nel 1946.' },
            ],
          },
        ],
        turningPoints: [
          '23 agosto 1939: Patto Molotov-Ribbentrop.',
          '22 giugno 1941 e febbraio 1943: Operazione Barbarossa e vittoria di Stalingrado.',
          'Maggio 1945: presa di Berlino e affermazione dell’URSS come superpotenza.',
        ],
        sources: ['Richard Overy, Russia’s War', 'Encyclopædia Britannica — Soviet Union in WWII'],
      },
      modern: {
        era: 'modern',
        stateTitle: 'Federazione Russa',
        periodLabel: '1945–2026',
        regimeType: 'Repubblica federale semipresidenziale ad alta centralizzazione esecutiva (classificata come sistema autoritario consolidato da V-Dem e Freedom House)',
        allianceOrBloc: 'Membro permanente del Consiglio di Sicurezza ONU, BRICS+, SCO, CSTO, Unione Economica Eurasiatica',
        headOfStateOrGov: 'Presidente Vladimir Putin (2000–2008; dal 2012, rieletto nel 2024); Primo Ministro Michail Mišustin',
        executiveSummary:
          'Superpotenza del blocco comunista fino alla perestrojka di Gorbačëv e alla dissoluzione dell’URSS (1991), la Russia ha attraversato le riforme di mercato degli anni Novanta sotto Boris El’cin e, dal 2000, la costruzione della «verticale del potere» di Vladimir Putin. Dopo l’annessione della Crimea (2014) e l’invasione su larga scala dell’Ucraina (2022), la politica interna si è ulteriormente centralizzata su una dottrina statalista, conservatrice e anti-occidentale.',
        institutionalDynamics:
          'La riforma costituzionale del 2020 ha rafforzato la presidenza e consentito nuovi mandati presidenziali. La Duma di Stato ospita il partito egemone Russia Unita e partiti di «opposizione sistemica», mentre l’opposizione extraparlamentare indipendente è soggetta a forti restrizioni giuridiche ed esilio.',
        ideologies: [
          {
            name: 'Conservatorismo statalista, sovranismo e multipolarismo',
            family: 'conservatorismo',
            subCurrent: '«Democrazia sovrana», valori tradizionali, patriottismo imperiale e capitalismo di Stato',
            partyOrMovement: 'Russia Unita (Edinaja Rossija)',
            status: 'Partito di governo egemone',
            description:
              'Rifiuta il liberalismo occidentale, enfatizza lo Stato forte, l’identità ortodossa-tradizionale, il controllo statale dei settori energetici e una visione multipolare delle sfere d’influenza.',
            exponents: [
              { name: 'Vladimir Putin', role: 'Presidente della Federazione Russa', years: 'n. 1952', notes: 'Figura centrale del sistema politico russo dal 2000.' },
              { name: 'Dmitrij Medvedev', role: 'Presidente di Russia Unita e Vicepresidente del Consiglio di Sicurezza', years: 'n. 1965', notes: 'Già Presidente della Federazione Russa (2008–2012).' },
              { name: 'Sergej Lavrov', role: 'Ministro degli Esteri (dal 2004)', years: 'n. 1950', notes: 'Principale interprete della diplomazia multipolare russa.' },
            ],
          },
          {
            name: 'Opposizione sistemica (Comunismo patriottico e nazional-populismo)',
            family: 'comunismo',
            subCurrent: 'Neocomunismo statalista (KPRF) e ultranazionalismo populista (LDPR)',
            partyOrMovement: 'Partito Comunista della Federazione Russa (KPRF), LDPR, Russia Giusta, Nuova Gente',
            status: 'Opposizione parlamentare autorizzata alla Duma',
            description:
              'Il KPRF combina nostalgia sociale sovietica e patriottismo; l’LDPR (fondato da Vladimir Žirinovskij) esprime nazionalismo populista; entrambi sostengono le linee di politica estera del Cremlino.',
            exponents: [
              { name: 'Gennadij Zjuganov', role: 'Segretario del KPRF', years: 'n. 1944', notes: 'Leader storico del comunismo post-sovietico russo.' },
              { name: 'Leonid Sluckij', role: 'Leader dell’LDPR', years: 'n. 1968', notes: 'Successore di Žirinovskij alla guida del partito nazional-populista.' },
            ],
          },
          {
            name: 'Opposizione democratico-liberale e anti-corruzione',
            family: 'liberalismo',
            subCurrent: 'Costituzionalismo democratico, diritti civili, anticorruzione e pacifismo',
            partyOrMovement: 'Fondazione Anti-Corruzione (FBK, bandita in Russia), Jabloko, esponenti in esilio',
            status: 'Emarginata, bandita o attiva dall’esilio',
            description:
              'Propone elezioni competitive, Stato di diritto, fine della guerra in Ucraina e riforme antimonopolistiche; ha subito l’incarcerazione e la morte di leader storici e restrizioni di legge.',
            exponents: [
              { name: 'Aleksej Naval’nyj', role: 'Leader dell’opposizione anti-corruzione', years: '1976–2024', notes: 'Deceduto in colonia penale artica nel febbraio 2024; la moglie Julija Naval’naja ne prosegue l’attività politica all’estero.' },
              { name: 'Grigorij Javlinskij', role: 'Fondatore del partito liberale Jabloko', years: 'n. 1952', notes: 'Esponente storico del liberalismo riformatore russo.' },
              { name: 'Vladimir Kara-Murza e Il’ja Jašin', role: 'Oppositori democratici rilasciati nello scambio del 2024', years: 'n. 1981 / n. 1983', notes: 'Attivi nella diaspora democratica russa.' },
            ],
          },
        ],
        turningPoints: [
          '25 dicembre 1991: dissoluzione dell’URSS e nascita della Federazione Russa.',
          '2000 e 2020: ascesa di Vladimir Putin e riforma costituzionale.',
          '24 febbraio 2022: invasione su larga scala dell’Ucraina e svolta geoeconomica verso l’Eurasia.',
        ],
        sources: ['Enciclopedia Treccani — Russia contemporanea', 'V-Dem Democracy Report; IISS Strategic Survey'],
      },
    },
  },
  {
    slug: 'austria',
    name: 'Austria',
    officialName: 'Repubblica d’Austria (già Impero Austro-Ungarico)',
    isoCode: 'AT',
    region: 'europa',
    subRegion: 'Europa Centrale',
    capital: 'Vienna',
    depthTier: 'monografia',
    overview:
      'Da cuore della Duplice Monarchia asburgica multinazionale nella 1WW, alla Prima Repubblica e all’austrofascismo culminato nell’Anschluss nazista del 1938, fino alla Seconda Repubblica neutrale, membro dell’UE e laboratorio della grande coalizione e della recente ascesa nazional-populista.',
    eras: {
      ww1: {
        era: 'ww1',
        stateTitle: 'Impero Austro-Ungarico (Cisleitania e Transleitania)',
        periodLabel: '1914–1918',
        regimeType: 'Duplice Monarchia costituzionale multinazionale (Compromesso del 1867)',
        allianceOrBloc: 'Potenza fondatrice degli Imperi Centrali',
        headOfStateOrGov: 'Imperatore Francesco Giuseppe I (fino al 1916), poi Carlo I; Primi Ministri Karl von Stürgkh, Ernst Seidler, Heinrich Lammasch',
        executiveSummary:
          'L’attentato di Sarajevo (28 giugno 1914) spinse Vienna all’ultimatum contro la Serbia, innescando la Grande Guerra. La tenuta dell’Impero multinazionale (tedeschi, ungheresi, cechi, slovacchi, polacchi, ucraini, italiani, sloveni, croati, serbi, romeni) cedette nel 1918 sotto la pressione militare, la carestia e i movimenti nazionali indipendentisti.',
        institutionalDynamics:
          'Il Reichsrat di Vienna rimase sospeso dal 1914 al 1917 e il governo operò tramite decreti d’emergenza; alla riapertura nel 1917 esplosero le rivendicazioni federaliste e indipendentiste delle nazionalità.',
        ideologies: [
          {
            name: 'Conservatorismo dinastico asburgico e cristiano-sociale',
            family: 'cristianesimo_politico',
            subCurrent: 'Lealismo imperiale cattolico e riformismo federalista tardivo',
            partyOrMovement: 'Partito Cristiano-Sociale (CS) e nobiltà dinastica',
            status: 'Pilastro del lealismo statale in Cisleitania',
            description:
              'Difendeva l’integrità della monarchia cattolica asburgica e, con l’imperatore Carlo I nel 1918, tentò inutilmente una trasformazione federale dell’Impero.',
            exponents: [
              { name: 'Francesco Giuseppe I e Carlo I d’Asburgo', role: 'Imperatori d’Austria e Re d’Ungheria', years: '1830–1916 / 1887–1922', notes: 'Carlo I cercò una pace separata (affare Sisto) prima del crollo del 1918.' },
              { name: 'Ignaz Seipel', role: 'Teologo e leader cristiano-sociale', years: '1876–1932', notes: 'Ministro nel 1918 e poi Cancelliere della Prima Repubblica.' },
            ],
          },
          {
            name: 'Austromarxismo e socialdemocrazia',
            family: 'socialdemocrazia',
            subCurrent: 'Marxismo democratico e teoria dell’autonomia culturale delle nazionalità',
            partyOrMovement: 'Partito Socialdemocratico dei Lavoratori d’Austria (SDAPÖ)',
            status: 'Forza di massa operaia e protagonista della Repubblica del 1918',
            description:
              'Sviluppò una originale teoria democratica del socialismo e del federalismo personale delle nazionalità, guidando la nascita della Repubblica dell’Austria Tedesca nel novembre 1918.',
            exponents: [
              { name: 'Victor Adler', role: 'Fondatore della SDAPÖ', years: '1852–1918', notes: 'Primo ministro degli Esteri repubblicano nel novembre 1918.' },
              { name: 'Karl Renner e Otto Bauer', role: 'Teorici dell’austromarxismo', years: '1870–1950 / 1881–1938', notes: 'Renner fu il primo Cancelliere repubblicano; Bauer teorizzò la «terza via» democratica.' },
            ],
          },
          {
            name: 'Pangermanesimo e nazionalismi delle nazionalità soggette',
            family: 'nazionalismo',
            subCurrent: 'Nazionalismo tedesco-austriaco vs indipendentismo ceco, jugoslavo e polacco',
            partyOrMovement: 'Partito Nazional-Tedesco / Consiglio Nazionale Cecoslovacco / Comitato Jugoslavo',
            status: 'Forze centrifughe che sciolsero l’Impero nel 1918',
            description:
              'I pangermanisti puntavano all’unione con la Germania, mentre cechi, polacchi, italiani e slavi del sud organizzarono comitati nazionali riconosciuti dall’Intesa.',
            exponents: [
              { name: 'Tomáš Garrigue Masaryk', role: 'Leader dell’indipendentismo cecoslovacco', years: '1850–1937', notes: 'Organizzò dall’estero la nascita della Cecoslovacchia.' },
            ],
          },
        ],
        turningPoints: [
          '28 giugno e 28 luglio 1914: attentato di Sarajevo e dichiarazione di guerra alla Serbia.',
          'Novembre 1916: morte di Francesco Giuseppe e ascesa di Carlo I.',
          'Ottobre–novembre 1918: dissoluzione dell’Impero e proclamazione della Repubblica (12 novembre 1918).',
        ],
        sources: ['Encyclopædia Britannica — Austria-Hungary', 'Pieter M. Judson, The Habsburg Empire'],
      },
      ww2: {
        era: 'ww2',
        stateTitle: 'Ostmark / Reichsgaue della Grande Germania (annessa tramite Anschluss del 1938)',
        periodLabel: '1939–1945',
        regimeType: 'Territorio annesso al Terzo Reich nazionalsocialista (dopo la dittatura austrofascista 1933–1938)',
        allianceOrBloc: 'Integrata nella Germania Nazista; Dichiarazione di Mosca (1943) ne previde la ricostituzione indipendente',
        headOfStateOrGov: 'Adolf Hitler (Reich); Gauleiter Baldur von Schirach a Vienna; dal 27 aprile 1945 Governo Provvisorio di Karl Renner',
        executiveSummary:
          'Scomparsa come Stato indipendente con l’Anschluss del marzo 1938, l’Austria fu pienamente integrata nell’apparato bellico, politico e persecutorio nazista. Un’opposizione clandestina minoritaria ma trasversale (cattolici, socialisti, comunisti, gruppo O5) preparò la rinascita della Seconda Repubblica nell’aprile 1945.',
        institutionalDynamics:
          'Lo Stato corporativo austrofascista (Dollfuss, Schuschnigg) era già stato liquidato dal Reich nel 1938; con la liberazione del 1945 l’Austria fu divisa in quattro zone d’occupazione alleate fino al Trattato di Stato del 1955.',
        ideologies: [
          {
            name: 'Nazionalsocialismo austriaco integrato nel Reich',
            family: 'fascismo_autoritarismo',
            subCurrent: 'Totalitarismo pangermanista e apparato di occupazione nazista',
            partyOrMovement: 'NSDAP (sezioni dell’Ostmark)',
            status: 'Regime unico al potere (1938–1945)',
            description:
              'Molti nazisti austriaci ricoprirono ruoli centrali nell’amministrazione del Reich e nell’apparato delle SS.',
            exponents: [
              { name: 'Arthur Seyss-Inquart', role: 'Giurista nazista austriaco, poi Commissario del Reich nei Paesi Bassi', years: '1892–1946', notes: 'Condannato a morte al processo di Norimberga.' },
              { name: 'Ernst Kaltenbrunner', role: 'Capo dell’RSHA (servizi di sicurezza SS)', years: '1903–1946', notes: 'Austriaco di nascita, tra i massimi responsabili dell’apparato repressivo nazista.' },
            ],
          },
          {
            name: 'Resistenza democratica, cattolica, socialista e comunista',
            family: 'cristianesimo_politico',
            subCurrent: 'Rete O5, cattolici antinazisti, socialisti rivoluzionari e KPÖ',
            partyOrMovement: 'Gruppo O5, Socialisti Rivoluzionari, KPÖ, esponenti ex-CS',
            status: 'Clandestina; fondatrice della Seconda Repubblica nel 1945',
            description:
              'La comune prigionia nei lager tra cattolici e socialdemocratici superò la guerra civile del 1934 e generò lo spirito consensuale della Seconda Repubblica.',
            exponents: [
              { name: 'Leopold Figl', role: 'Esponente cristiano-sociale internato a Dachau, poi Cancelliere (1945–1953)', years: '1902–1965', notes: 'Cofondatore del Partito Popolare Austriaco (ÖVP).' },
              { name: 'Karl Renner', role: 'Statista socialdemocratico', years: '1870–1950', notes: 'Proclamò la rinascita della Repubblica Austriaca il 27 aprile 1945.' },
              { name: 'Franz Jägerstätter', role: 'Obiettore di coscienza cattolico', years: '1907–1943', notes: 'Giustiziato per aver rifiutato il giuramento militare a Hitler.' },
            ],
          },
        ],
        turningPoints: [
          '12 marzo 1938: Anschluss e fine della Prima Repubblica.',
          'Ottobre 1943: Dichiarazione di Mosca degli Alleati sull’indipendenza austriaca.',
          '27 aprile 1945: Dichiarazione d’indipendenza e governo provvisorio Renner.',
        ],
        sources: ['Dokumentationsarchiv des österreichischen Widerstandes (DÖW)', 'Enciclopedia Treccani — Austria'],
      },
      modern: {
        era: 'modern',
        stateTitle: 'Repubblica d’Austria',
        periodLabel: '1945–2026',
        regimeType: 'Repubblica parlamentare federale (9 Länder)',
        allianceOrBloc: 'Unione Europea (dal 1995), neutralità militare costituzionale (dal 1955, non membro NATO)',
        headOfStateOrGov: 'Presidente Federale Alexander Van der Bellen; coalizioni di governo parlamentare post-elezioni 2024 (ÖVP, SPÖ, NEOS)',
        executiveSummary:
          'Con il Trattato di Stato del 1955 l’Austria recuperò piena sovranità adottando la neutralità permanente. Dopo decenni di stabilità consensuale («Proporz» tra popolari ÖVP e socialdemocratici SPÖ), il sistema si è polarizzato con la forte affermazione del partito nazional-populista FPÖ (primo partito alle legislative 2024) e la formazione di una coalizione tripartita centrista nel 2025.',
        institutionalDynamics:
          'Parlamento bicamerale (Nationalrat e Bundesrat), forte partenariato sociale (Sozialpartnerschaft) e Presidente federale eletto direttamente.',
        ideologies: [
          {
            name: 'Nazional-populismo ed euroscetticismo',
            family: 'populismo_riformismo',
            subCurrent: 'Identitarismo austriaco, politica restrittiva sull’asilo e neutralismo critico delle sanzioni',
            partyOrMovement: 'Partito della Libertà Austriaco (FPÖ) · Patrioti per l’Europa',
            status: 'Primo partito per voti (2024), all’opposizione dopo il fallimento dei negoziati 2025',
            description:
              'Evolutosi dalla matrice nazional-liberale al populismo di destra sotto Jörg Haider e oggi Herbert Kickl, contesta immigrazione, vincoli UE e politiche climatiche.',
            exponents: [
              { name: 'Herbert Kickl', role: 'Leader federale della FPÖ', years: 'n. 1968', notes: 'Ha portato la FPÖ al primo posto storico alle elezioni nazionali 2024.' },
            ],
          },
          {
            name: 'Cristianesimo democratico conservatore',
            family: 'cristianesimo_politico',
            subCurrent: 'Centro-destra popolare, europeismo e rigore su economia e migrazioni',
            partyOrMovement: 'Partito Popolare Austriaco (ÖVP) · PPE',
            status: 'Perno della coalizione di governo',
            description:
              'Forza radicata nei Länder e nelle categorie produttive, combina tradizione cattolica, economia di mercato e centralità europea.',
            exponents: [
              { name: 'Christian Stocker', role: 'Cancelliere federale e leader ÖVP (dal 2025)', years: 'n. 1960', notes: 'Ha guidato l’accordo di coalizione ÖVP-SPÖ-NEOS dopo le dimissioni di Karl Nehammer.' },
            ],
          },
          {
            name: 'Socialdemocrazia, liberalismo ed ecologismo',
            family: 'socialdemocrazia',
            subCurrent: 'Socialdemocrazia (SPÖ), liberalismo riformatore (NEOS) ed ecologismo (Die Grünen)',
            partyOrMovement: 'SPÖ, NEOS, Die Grünen',
            status: 'SPÖ e NEOS al governo con ÖVP; Verdi all’opposizione (ma titolari della Presidenza federale)',
            description:
              'La SPÖ difende il modello sociale viennese; NEOS promuove riforme liberali, istruzione e integrazione europea; i Verdi rappresentano la sensibilità climatica e costituzionale.',
            exponents: [
              { name: 'Andreas Babler', role: 'Leader della SPÖ e Vicecancelliere', years: 'n. 1973', notes: 'Esponente dell’ala sociale e municipalista della socialdemocrazia.' },
              { name: 'Beate Meinl-Reisinger', role: 'Leader di NEOS e Ministra degli Esteri', years: 'n. 1978', notes: 'Promotrice del liberalismo europeista.' },
              { name: 'Alexander Van der Bellen', role: 'Presidente Federale (indipendente, ex leader dei Verdi)', years: 'n. 1944', notes: 'Garante costituzionale ed europeista.' },
            ],
          },
        ],
        turningPoints: [
          '15 maggio 1955: Trattato di Stato austriaco e legge sulla neutralità permanente.',
          '1995: ingresso nell’Unione Europea.',
          '2024–2025: primo posto elettorale della FPÖ e nascita della prima coalizione federale a tre (ÖVP-SPÖ-NEOS).',
        ],
        sources: ['Parlament Österreich', 'Enciclopedia Treccani — Austria contemporanea'],
      },
    },
  },
  {
    slug: 'spagna',
    name: 'Spagna',
    officialName: 'Regno di Spagna',
    isoCode: 'ES',
    region: 'europa',
    subRegion: 'Europa Meridionale',
    capital: 'Madrid',
    depthTier: 'monografia',
    overview:
      'Traiettoria europea unica nel XX secolo: neutrale ma socialmente lacerata nella 1WW, reduce dalla devastante Guerra Civile (1936–1939) e retta dalla dittatura franchista non belligerante durante la 2WW, protagonista dal 1975 di una pacifica transizione alla democrazia costituzionale e oggi democrazia parlamentare autonomica fortemente polarizzata tra sinistra progressista, destra conservatrice, sovranismo e nazionalismi catalano e basco.',
    eras: {
      ww1: {
        era: 'ww1',
        stateTitle: 'Regno di Spagna (Restaurazione borbonica)',
        periodLabel: '1914–1918',
        regimeType: 'Monarchia costituzionale parlamentare oligarchica (sistema del «turno pacífico»)',
        allianceOrBloc: 'Stato neutrale (diviso culturalmente tra «aliadófilos» e «germanófilos»)',
        headOfStateOrGov: 'Re Alfonso XIII; Primi Ministri Eduardo Dato, Conte di Romanones, Antonio Maura',
        executiveSummary:
          'Pur restando neutrale, la Spagna visse un boom industriale esportatore accompagnato da inflazione feroce e crollo del sistema bipartitico dinastico (crisi tripla del 1917: giunte militari, assemblea parlamentare riformista e sciopero generale rivoluzionario), aprendo la via al regionalismo e al sindacalismo di massa.',
        institutionalDynamics:
          'La Costituzione del 1876 garantiva l’alternanza controllata tra Conservatori e Liberali tramite il caciquismo; la guerra infranse questo equilibrio lasciando governi di concentrazione instabili.',
        ideologies: [
          {
            name: 'Monarchismo dinastico (Conservatori e Liberali)',
            family: 'conservatorismo',
            subCurrent: 'Sistema della Restaurazione, cattolicesimo monarchico e liberalismo moderato',
            partyOrMovement: 'Partido Liberal-Conservador e Partido Liberal',
            status: 'Partiti dinastici di governo in crisi strutturale',
            description:
              'I conservatori guardavano con simpatia all’ordine tedesco-austriaco pur mantenendo la neutralità; i liberali di Romanones erano più vicini all’Intesa.',
            exponents: [
              { name: 'Eduardo Dato e Antonio Maura', role: 'Leader del Partito Conservatore', years: '1856–1921 / 1853–1925', notes: 'Dato proclamò la neutralità spagnola nel 1914.' },
              { name: 'Álvaro de Figueroa (Conte di Romanones)', role: 'Leader liberale', years: '1863–1950', notes: 'Esponente filointesista del liberalismo dinastico.' },
            ],
          },
          {
            name: 'Anarcosindacalismo e socialismo operaio',
            family: 'anarchismo_sindacalismo',
            subCurrent: 'Sindacalismo rivoluzionario (CNT) e socialismo marxista (PSOE/UGT)',
            partyOrMovement: 'Confederación Nacional del Trabajo (CNT) e PSOE/UGT',
            status: 'Forze sociali in rapida espansione, protagoniste dello sciopero del 1917',
            description:
              'La CNT divenne la maggiore organizzazione anarcosindacalista d’Europa, soprattutto in Catalogna e Andalusia; il PSOE/UGT guidò la mobilitazione per una repubblica democratica.',
            exponents: [
              { name: 'Pablo Iglesias Posse e Francisco Largo Caballero', role: 'Leader del PSOE e della UGT', years: '1850–1925 / 1869–1946', notes: 'Protagonisti del movimento operaio socialista spagnolo.' },
              { name: 'Salvador Seguí', role: 'Leader della CNT catalana', years: '1887–1923', notes: 'Fautore di un sindacalismo di massa organizzato.' },
            ],
          },
          {
            name: 'Nazionalismo catalano e basco',
            family: 'nazionalismo',
            subCurrent: 'Regionalismo autonomista catalano (Lliga) e nazionalismo basco (PNV)',
            partyOrMovement: 'Lliga Regionalista de Catalunya e Partido Nacionalista Vasco (PNV)',
            status: 'Forze parlamentari e territoriali in ascesa',
            description:
              'Rivendicavano autogoverno fiscale e culturale rispetto al centralismo madrileno, promuovendo l’Assemblea dei Parlamentari del 1917.',
            exponents: [
              { name: 'Francesc Cambó', role: 'Leader della Lliga Regionalista', years: '1876–1947', notes: 'Promotore dell’autonomia catalana e ministro nel governo nazionale del 1918.' },
            ],
          },
        ],
        turningPoints: [
          'Agosto 1914: dichiarazione di neutralità ufficiale.',
          'Estate 1917: crisi delle Giunte militari, Assemblea dei Parlamentari e sciopero generale.',
          '1918–1923: instabilità cronica sfociata nella dittatura di Primo de Rivera (1923).',
        ],
        sources: ['Encyclopædia Britannica — Spain in WWI', 'Francisco Romero Salvadó, Spain 1914–1918'],
      },
      ww2: {
        era: 'ww2',
        stateTitle: 'Stato Spagnolo (Regime franchista) e Seconda Repubblica in esilio',
        periodLabel: '1939–1945',
        regimeType: 'Dittatura autoritaria nazional-cattolica e falangista (dopo la vittoria di Franco nella Guerra Civile, 1° aprile 1939)',
        allianceOrBloc: 'Non belligerante filo-Asse (1940–1943, invio della División Azul in URSS), poi ritorno alla neutralità (1943–1945)',
        headOfStateOrGov: 'Generale Francisco Franco (Caudillo e Capo dello Stato); Governo repubblicano in esilio (Juan Negrín)',
        executiveSummary:
          'Uscita devastata dalla Guerra Civile (1936–1939), la Spagna franchista non entrò formalmente in guerra (incontro di Hendaye con Hitler, ottobre 1940), ma fornì materie prime strategiche e volontari (División Azul) alla Germania fino al 1943, riposizionandosi poi come regime anticomunista cattolico per sopravvivere alla sconfitta dell’Asse. Le forze repubblicane (socialisti, comunisti, anarchici, nazionalisti) proseguirono la resistenza nella guerriglia del maquis e nell’esilio.',
        institutionalDynamics:
          'Il decreto di unificazione del 1937 aveva fuso falangisti e carlisti nel partito unico FET y de las JONS; i partiti democratici, i sindacati liberi e gli statuti autonomi catalano e basco furono aboliti con dura repressione postbellica.',
        ideologies: [
          {
            name: 'Franchismo (Nazional-cattolicesimo, falangismo e militarismo)',
            family: 'fascismo_autoritarismo',
            subCurrent: 'Sintesi autoritaria fra Falange fascista, conservatorismo cattolico, monarchici carlisti ed Esercito',
            partyOrMovement: 'FET y de las JONS (Movimiento Nacional)',
            status: 'Partito unico di regime',
            description:
              'Univa corporativismo sindacale verticale, centralismo castigliano, anticomunismo radicale e legittimazione ecclesiastica; dal 1943 attenuò i tratti più apertamente fascisti a favore del nazional-cattolicesimo.',
            exponents: [
              { name: 'Francisco Franco', role: 'Caudillo e Capo dello Stato (1939–1975)', years: '1892–1975', notes: 'Arbitro assoluto tra le «famiglie» del regime.' },
              { name: 'Ramón Serrano Súñer', role: 'Ministro degli Esteri (1940–1942) e leader filotedesco', years: '1901–2003', notes: 'Allontanato da Franco nel 1942 quando mutarono le sorti belliche.' },
            ],
          },
          {
            name: 'Opposizione repubblicana, socialista, comunista e anarchica in esilio e nel maquis',
            family: 'comunismo',
            subCurrent: 'Fronte antifranchista disperso (PCE, PSOE, CNT, repubblicani, PNV, ERC)',
            partyOrMovement: 'Governo della Seconda Repubblica in esilio, PCE, PSOE, CNT, guerriglia del Maquis',
            status: 'Clandestina e in esilio (Francia, Messico, URSS); migliaia combatterono nella Resistenza francese',
            description:
              'Esuli spagnoli liberarono Parigi nella 9ª compagnia («La Nueve») e tentarono l’incursione della Val d’Aran (1944) sperando in un intervento alleato contro Franco.',
            exponents: [
              { name: 'Juan Negrín', role: 'Ultimo Presidente del Consiglio repubblicano e capo del governo in esilio', years: '1892–1956', notes: 'Guidò la resistenza repubblicana.' },
              { name: 'Dolores Ibárruri («La Pasionaria»)', role: 'Segretaria generale del PCE in esilio', years: '1895–1989', notes: 'Simbolo internazionale dell’antifascismo spagnolo.' },
              { name: 'José Antonio Aguirre', role: 'Lehendakari (Presidente basco) in esilio', years: '1904–1960', notes: 'Leader del nazionalismo democratico cristiano basco.' },
            ],
          },
        ],
        turningPoints: [
          '1° aprile 1939: fine della Guerra Civile spagnola e instaurazione del regime di Franco.',
          '23 ottobre 1940: incontro Franco-Hitler a Hendaye (mancato ingresso formale in guerra).',
          '1943–1945: ritiro della División Azul e svolta nazional-cattolica del regime.',
        ],
        sources: ['Paul Preston, Franco', 'Stanley Payne, Franco and Hitler'],
      },
      modern: {
        era: 'modern',
        stateTitle: 'Regno di Spagna',
        periodLabel: '1945–2026',
        regimeType: 'Monarchia parlamentare costituzionale a forte decentramento autonomico (17 Comunità Autonome, Costituzione del 1978)',
        allianceOrBloc: 'Unione Europea (dal 1986), NATO (dal 1982), OCSE, Comunità Iberoamericana',
        headOfStateOrGov: 'Re Filippo VI; Presidente del Governo Pedro Sánchez (PSOE, coalizione progressista dal 2018)',
        executiveSummary:
          'Dopo la morte di Franco (1975), la Transizione democratica consensuale (Patti della Moncloa, Costituzione del 1978) integrò la Spagna nell’Europa democratica. Dal 2015 il bipartitismo PSOE–PP si è evoluto in un sistema pluripartitico con sinistra radicale (Sumar/Podemos), destra sovranista (Vox) e partiti nazionalisti e indipendentisti catalani e baschi decisivi per le maggioranze parlamentari.',
        institutionalDynamics:
          'Cortes Generales bicamerali (Congresso dei Deputati e Senato); lo «Stato delle Autonomie» garantisce ampie competenze a Catalogna, Paesi Baschi, Galizia e alle altre regioni, alimentando costanti negoziati sulla struttura territoriale.',
        ideologies: [
          {
            name: 'Socialdemocrazia e progressismo europeista',
            family: 'socialdemocrazia',
            subCurrent: 'Socialismo democratico, diritti civili, welfare e plurinazionalità dialogante',
            partyOrMovement: 'Partito Socialista Operaio Spagnolo (PSOE) · PSE/S&D',
            status: 'Partito guida del Governo di coalizione',
            description:
              'Unisce riforme del lavoro, salario minimo, transizione verde, difesa dei diritti civili e gestione dialogata (inclusa la legge d’amnistia 2024) della questione catalana.',
            exponents: [
              { name: 'Pedro Sánchez', role: 'Presidente del Governo e Segretario Generale del PSOE', years: 'n. 1972', notes: 'Alla guida dell’esecutivo dal 2018 e presidente dell’Internazionale Socialista.' },
            ],
          },
          {
            name: 'Conservatorismo popolare e liberal-conservatorismo',
            family: 'conservatorismo',
            subCurrent: 'Centro-destra costituzionale, unità nazionale ed economia liberale',
            partyOrMovement: 'Partido Popular (PP) · PPE',
            status: 'Primo partito al Congresso e principale forza d’opposizione nazionale (al governo nella maggioranza delle Comunità Autonome)',
            description:
              'Erede del centro-destra post-transizione, promuove tagli fiscali, difesa rigorosa della Costituzione del 1978 e unità territoriale della Spagna.',
            exponents: [
              { name: 'Alberto Núñez Feijóo', role: 'Presidente del Partido Popular', years: 'n. 1961', notes: 'Leader dell’opposizione parlamentare.' },
              { name: 'Isabel Díaz Ayuso', role: 'Presidente della Comunità di Madrid (PP)', years: 'n. 1978', notes: 'Esponente dell’ala più liberale e combattiva del PP.' },
            ],
          },
          {
            name: 'Nazional-conservatorismo sovranista (Vox)',
            family: 'populismo_riformismo',
            subCurrent: 'Centralismo spagnolo, tradizionalismo culturale ed euroscetticismo',
            partyOrMovement: 'Vox · Patrioti per l’Europa',
            status: 'Terza forza parlamentare',
            description:
              'Propone il ridimensionamento dello Stato delle Autonomie, politiche rigorose contro l’immigrazione irregolare e la critica alle agende progressiste e al Green Deal.',
            exponents: [
              { name: 'Santiago Abascal', role: 'Presidente di Vox', years: 'n. 1976', notes: 'Fondatore e leader del sovranismo spagnolo contemporaneo.' },
            ],
          },
          {
            name: 'Sinistra plurale, ecosocialismo e nazionalismi periferici',
            family: 'ecologismo',
            subCurrent: 'Sinistra ecosocialista (Sumar/Podemos) e nazionalismi catalani/baschi (ERC, Junts, PNV, EH Bildu)',
            partyOrMovement: 'Sumar, Podemos, ERC, Junts per Catalunya, PNV, EH Bildu',
            status: 'Partner di coalizione o appoggio parlamentare esterno decisivo',
            description:
              'Sumar partecipa al governo su agenda lavoristica e climatica; i partiti catalani (sinistra repubblicana ERC e centro-destra indipendentista Junts) e baschi (democristiani PNV e sinistra sovranista EH Bildu) determinano gli equilibri del Congresso.',
            exponents: [
              { name: 'Yolanda Díaz', role: 'Vicepresidente del Governo e leader di Sumar', years: 'n. 1971', notes: 'Ministra del Lavoro e figura della sinistra sociale spagnola.' },
              { name: 'Carles Puigdemont e Oriol Junqueras', role: 'Leader di Junts per Catalunya e di Esquerra Republicana (ERC)', years: 'n. 1962 / n. 1969', notes: 'Protagonisti del movimento indipendentista catalano.' },
            ],
          },
        ],
        turningPoints: [
          '1975–1978: morte di Franco, Transizione democratica e Costituzione.',
          '1986: ingresso nella Comunità Europea.',
          '2017–2024: crisi costituzionale catalana, fine del bipartitismo e governi di coalizione.',
        ],
        sources: ['Congreso de los Diputados', 'Enciclopedia Treccani — Spagna contemporanea'],
      },
    },
  },
  {
    slug: 'polonia',
    name: 'Polonia',
    officialName: 'Repubblica di Polonia',
    isoCode: 'PL',
    region: 'europa',
    subRegion: 'Europa Centrale',
    capital: 'Varsavia',
    depthTier: 'monografia',
    overview:
      'Stato chiave tra Europa centrale e orientale: spartita tra tre imperi fino alla rinascita indipendente del novembre 1918, prima vittima dell’invasione del settembre 1939 e sede del più vasto Stato clandestino europeo nella 2WW, protagonista della caduta del comunismo con Solidarność (1989) e oggi democrazia parlamentare di primo piano in UE e NATO.',
    eras: {
      ww1: {
        era: 'ww1',
        stateTitle: 'Territori polacchi spartiti (Impero Russo, Germania, Austria-Ungheria) → Seconda Repubblica Polacca (11 novembre 1918)',
        periodLabel: '1914–1918',
        regimeType: 'Spartizione imperiale (1914–1918); Regno di Reggenza tedesco-austriaco (1916–1918); Repubblica indipendente (novembre 1918)',
        allianceOrBloc: 'Divisa tra fronti fino al 1918; riconoscimento dell’indipendenza nei Quattordici Punti di Wilson',
        headOfStateOrGov: 'Józef Piłsudski (Capo provvisorio dello Stato dal novembre 1918); Ignacy Jan Paderewski (diplomazia/governo 1919)',
        executiveSummary:
          'Cancellata dalle carte nel 1795, la Polonia fu il principale campo di battaglia orientale della 1WW. Il crollo simultaneo di tutti e tre gli imperi spartitori (Russia, Germania, Austria-Ungheria) permise la rinascita dello Stato polacco l’11 novembre 1918, frutto della competizione tra il campo socialista-insurrezionale di Piłsudski e il nazionalismo filo-Intesa di Dmowski.',
        institutionalDynamics:
          'Durante la guerra operarono sia le Legioni Polacche a fianco dell’Austria sia il Comitato Nazionale Polacco a Parigi; nel novembre 1918 fu convocato un parlamento costituente con suffragio universale maschile e femminile.',
        ideologies: [
          {
            name: 'Nazionalismo democratico (Endecja)',
            family: 'nazionalismo',
            subCurrent: 'Nazionalismo etnico-cattolico polacco filo-Intesa',
            partyOrMovement: 'Democrazia Nazionale (Narodowa Demokracja — Endecja)',
            status: 'Rappresentanza diplomatica riconosciuta dagli Alleati a Parigi',
            description:
              'Proponeva uno Stato polacco etnicamente omogeneo, cattolico e saldamente ancorato a Francia e Regno Unito contro la Germania.',
            exponents: [
              { name: 'Roman Dmowski', role: 'Fondatore dell’Endecja e firmatario di Versailles', years: '1864–1939', notes: 'Principale ideologo del nazionalismo polacco moderno.' },
              { name: 'Ignacy Jan Paderewski', role: 'Pianista, diplomatico e Primo Ministro (1919)', years: '1860–1941', notes: 'Ottennero da Wilson l’inserimento del 13° Punto sulla Polonia indipendente.' },
            ],
          },
          {
            name: 'Socialismo indipendentista e federalismo (Piłsudski)',
            family: 'socialdemocrazia',
            subCurrent: 'Patriottismo socialista e progetto federale «Intermarium»',
            partyOrMovement: 'Partito Socialista Polacco (PPS) e Legioni Polacche / POW',
            status: 'Guida della rinascita statale nel novembre 1918',
            description:
              'Puntava alla lotta armata contro lo zarismo e poi contro gli Imperi Centrali per costruire una Repubblica multietnica federata a Est.',
            exponents: [
              { name: 'Józef Piłsudski', role: 'Comandante delle Legioni e Capo dello Stato (1918–1922)', years: '1867–1935', notes: 'Padre militare dell’indipendenza polacca.' },
              { name: 'Ignacy Daszyński', role: 'Leader socialista e capo del governo provvisorio di Lublino', years: '1866–1936', notes: 'Promosse le prime riforme sociali e il voto alle donne nel 1918.' },
            ],
          },
          {
            name: 'Movimento contadino (Ludowcy) e sinistra internazionalista',
            family: 'populismo_riformismo',
            subCurrent: 'Agrarismo democratico (PSL) vs marxismo internazionalista (SDKPiL)',
            partyOrMovement: 'Partito Popolare Polacco (PSL Piast / Wyzwolenie) e SDKPiL',
            status: 'Forze sociali radicate nelle campagne e nei distretti industriali',
            description:
              'Il movimento contadino rivendicava riforma agraria e democrazia rurale, mentre l’SDKPiL (da cui proveniva Rosa Luxemburg) sosteneva la rivoluzione socialista internazionalista.',
            exponents: [
              { name: 'Wincenty Witos', role: 'Leader contadino del PSL Piast', years: '1874–1945', notes: 'Tre volte Primo Ministro della Seconda Repubblica.' },
            ],
          },
        ],
        turningPoints: [
          'Novembre 1916: Atto del 5 Novembre degli Imperi Centrali.',
          'Gennaio 1918: 13° Punto di Wilson sulla Polonia indipendente con accesso al mare.',
          '11 novembre 1918: proclamazione dell’indipendenza polacca.',
        ],
        sources: ['Norman Davies, God’s Playground: A History of Poland', 'Encyclopædia Britannica — Poland'],
      },
      ww2: {
        era: 'ww2',
        stateTitle: 'Seconda Repubblica Polacca (occupata) / Governo Polacco in esilio e Stato Clandestino',
        periodLabel: '1939–1945',
        regimeType: 'Occupazione nazista e sovietica (1939–1941), poi occupazione totale tedesca (1941–1944) e imposizione del potere filosovietico (1944–1945)',
        allianceOrBloc: 'Membro originario degli Alleati (dal 1° settembre 1939)',
        headOfStateOrGov: 'Władysław Sikorski e Stanisław Mikołajczyk (Governo in esilio a Londra); Bolesław Bierut (comitato filosovietico di Lublino, 1944)',
        executiveSummary:
          'Invase da Germania (1° settembre 1939) e URSS (17 settembre 1939), le terre polacche subirono una devastazione senza precedenti, inclusa la distruzione della quasi totalità dell’ebraismo polacco nella Shoah. La Polonia non ebbe governi collaborazionisti e creò lo Stato Clandestino Polacco e l’Armia Krajowa (AK), protagonisti della Rivolta di Varsavia (1944), prima che gli accordi di Yalta sancissero la sfera sovietica e lo spostamento dei confini verso Ovest.',
        institutionalDynamics:
          'Il Governo in esilio di Londra riuniva quattro partiti democratici (contadini, socialisti, nazional-democratici, cristiano-democratici) con un delegato clandestino in patria, contrapposto dal 1944 al Comitato di Lublino sostenuto da Stalin.',
        ideologies: [
          {
            name: 'Coalizione democratica dello Stato Clandestino (Londra / AK)',
            family: 'cristianesimo_politico',
            subCurrent: 'Unità antifascista e antitotalitaria (Contadini, Socialisti, Nazional-democratici, Partito del Lavoro)',
            partyOrMovement: 'Governo Polacco in esilio e Armia Krajowa (AK)',
            status: 'Legittima autorità costituzionale alleata fino al 1945',
            description:
              'Unì tutte le correnti democratiche polacche per la restaurazione dell’indipendenza e dei confini orientali del 1939, gestendo scuole, tribunali e stampa clandestina.',
            exponents: [
              { name: 'Władysław Sikorski', role: 'Primo Ministro in esilio e Comandante Supremo (1939–1943)', years: '1881–1943', notes: 'Organizzò le forze armate polacche in Occidente; morto nell’incidente di Gibilterra.' },
              { name: 'Stanisław Mikołajczyk', role: 'Leader contadino e Primo Ministro in esilio (1943–1944)', years: '1901–1966', notes: 'Cercò invano un compromesso democratico con Stalin.' },
              { name: 'Witold Pilecki e Jan Karski', role: 'Ufficiali della Resistenza polacca', years: '1901–1948 / 1914–2000', notes: 'Documentarono per primi agli Alleati lo sterminio di Auschwitz e della Shoah.' },
            ],
          },
          {
            name: 'Comunismo filosovietico (PPR / PKWN)',
            family: 'comunismo',
            subCurrent: 'Marxismo-leninismo stalinista appoggiato dall’Armata Rossa',
            partyOrMovement: 'Partito Operaio Polacco (PPR, 1942) e Comitato di Lublino (PKWN, 1944)',
            status: 'Nucleo del futuro regime socialista della Repubblica Popolare',
            description:
              'Promosse l’alleanza con l’URSS, la riforma agraria radicale e l’accettazione della linea Curzon in cambio dei territori ex tedeschi a Ovest.',
            exponents: [
              { name: 'Władysław Gomułka', role: 'Segretario del PPR', years: '1905–1982', notes: 'Fautore di una «via polacca al socialismo», poi leader dal 1956.' },
              { name: 'Bolesław Bierut', role: 'Capo del Consiglio Nazionale di Lublino', years: '1892–1956', notes: 'Principale esponente stalinista del dopoguerra polacco.' },
            ],
          },
        ],
        turningPoints: [
          '1° e 17 settembre 1939: invasione tedesca e sovietica; 1940: massacro di Katyn.',
          'Aprile 1943: Rivolta del Ghetto di Varsavia; agosto–ottobre 1944: Rivolta di Varsavia.',
          'Febbraio 1945: Conferenza di Yalta e imposizione del governo dominato dai comunisti.',
        ],
        sources: ['Timothy Snyder, Bloodlands', 'Museo della Rivolta di Varsavia; Encyclopædia Britannica'],
      },
      modern: {
        era: 'modern',
        stateTitle: 'Repubblica di Polonia (Terza Repubblica dal 1989)',
        periodLabel: '1945–2026',
        regimeType: 'Repubblica parlamentare con Presidente eletto direttamente (Costituzione del 1997)',
        allianceOrBloc: 'NATO (dal 1999), Unione Europea (dal 2004), Triangolo di Weimar, Iniziativa dei Tre Mari',
        headOfStateOrGov: 'Presidente Karol Nawrocki (eletto 2025, succeduto ad Andrzej Duda); Primo Ministro Donald Tusk (Coalizione Civica, dal dicembre 2023)',
        executiveSummary:
          'Dopo il quarantennio comunista e la rivoluzione pacifica guidata dal sindacato Solidarność (1980–1989), la Polonia è divenuta la principale potenza economica e militare dell’Europa centro-orientale. La politica recente è dominata dalla polarizzazione tra il campo liberale-europeista (Coalizione Civica di Donald Tusk) e il campo nazional-conservatore sociale (Diritto e Giustizia — PiS), con tensioni su Stato di diritto e magistratura.',
        institutionalDynamics:
          'Il Sejm (460 deputati) esprime il governo, mentre il Presidente dispone di potere di veto legislativo superabile solo con maggioranza dei tre quinti, generando una fase di coabitazione istituzionale.',
        ideologies: [
          {
            name: 'Liberal-conservatorismo ed europeismo (Coalizione Civica)',
            family: 'liberalismo',
            subCurrent: 'Centro liberal-democratico, Stato di diritto europeo e atlantismo',
            partyOrMovement: 'Koalicja Obywatelska (Piattaforma Civica — PO e alleati) · PPE',
            status: 'Guida della coalizione di governo (con Terza Via e Nuova Sinistra)',
            description:
              'Propone il pieno ripristino dell’indipendenza giudiziaria secondo gli standard UE, modernizzazione economica, forte postura difensiva NATO e sostegno all’Ucraina.',
            exponents: [
              { name: 'Donald Tusk', role: 'Primo Ministro, già Presidente del Consiglio Europeo', years: 'n. 1957', notes: 'Leader storico di Piattaforma Civica e della coalizione pro-europea.' },
              { name: 'Rafał Trzaskowski', role: 'Sindaco di Varsavia ed esponente di punta di PO', years: 'n. 1972', notes: 'Volto dell’ala progressista e urbana della Coalizione Civica.' },
            ],
          },
          {
            name: 'Nazional-conservatorismo sociale cattolico (PiS)',
            family: 'conservatorismo',
            subCurrent: 'Sovranismo nazionale, welfare familiare, tradizionalismo cattolico e atlantismo',
            partyOrMovement: 'Diritto e Giustizia (Prawo i Sprawiedliwość — PiS) · ECR',
            status: 'Principale partito d’opposizione (al governo 2015–2023) e riferimento presidenziale',
            description:
              'Combina generosi programmi sociali (assegno 800+), difesa dell’identità cattolica e della sovranità costituzionale polacca rispetto a Bruxelles e forte spesa militare.',
            exponents: [
              { name: 'Jarosław Kaczyński', role: 'Presidente e fondatore del PiS', years: 'n. 1949', notes: 'Principale stratega del nazional-conservatorismo polacco.' },
              { name: 'Mateusz Morawiecki e Karol Nawrocki', role: 'Ex Premier PiS e Presidente della Repubblica (dal 2025)', years: 'n. 1968 / n. 1983', notes: 'Figure chiave del campo conservatore nazionale.' },
            ],
          },
          {
            name: 'Centro agrario-cristiano, socialdemocrazia e destra libertario-nazionalista',
            family: 'socialdemocrazia',
            subCurrent: 'Terza Via (PSL / Polska 2050), Nuova Sinistra (Lewica) e destra radicale-liberista (Konfederacja)',
            partyOrMovement: 'Trzecia Droga (PSL + Polska 2050), Nowa Lewica, Konfederacja',
            status: 'Terza Via e Lewica nella maggioranza; Konfederacja all’opposizione',
            description:
              'Il PSL rappresenta la storica democrazia agraria; Lewica promuove laicità, diritti civili e welfare; Konfederacja fonde liberismo radicale, euroscetticismo e nazionalismo.',
            exponents: [
              { name: 'Szymon Hołownia e Władysław Kosiniak-Kamysz', role: 'Leader di Polska 2050 e del PSL', years: 'n. 1976 / n. 1981', notes: 'Perno centrista della maggioranza governativa.' },
              { name: 'Włodzimierz Czarzasty e Sławomir Mentzen', role: 'Esponenti di Nowa Lewica e di Konfederacja', years: 'n. 1960 / n. 1986', notes: 'Rappresentano rispettivamente la sinistra parlamentare e la destra libertario-nazionalista.' },
            ],
          },
        ],
        turningPoints: [
          '1980 e 1989: nascita di Solidarność (Lech Wałęsa) e Tavola Rotonda democratica.',
          '1999 e 2004: adesione a NATO e Unione Europea.',
          '2023–2025: ritorno al governo della coalizione guidata da Tusk e coabitazione presidenziale.',
        ],
        sources: ['Sejm Rzeczypospolitej Polskiej', 'Enciclopedia Treccani — Polonia contemporanea'],
      },
    },
  },
  {
    slug: 'ucraina',
    name: 'Ucraina',
    officialName: 'Ucraina',
    isoCode: 'UA',
    region: 'europa',
    subRegion: 'Europa Orientale',
    capital: 'Kiev',
    depthTier: 'monografia',
    overview:
      'Terra di frontiera e nazione europea centrale negli equilibri del continente: dall’effimera Repubblica Popolare Ucraina del 1917–1920 alla tragedia dell’Holodomor e della devastazione della 2WW, fino all’indipendenza del 1991, alle rivoluzioni democratiche del 2004 e 2014 e alla difesa della sovranità nazionale contro l’invasione russa dal 2022.',
    eras: {
      ww1: {
        era: 'ww1',
        stateTitle: 'Territori ucraini in Impero Russo e Austria-Ungheria → Repubblica Popolare Ucraina (UNR, 1917–1920) ed Etmanato (1918)',
        periodLabel: '1914–1918',
        regimeType: 'Spartizione imperiale, poi Repubblica parlamentare socialista (Centralna Rada), Etmanato conservatore (Skoropads’kyj) e Direttorio',
        allianceOrBloc: 'Pace di Brest-Litovsk con gli Imperi Centrali (febbraio 1918), poi conflitto multilaterale (Bolscevichi, Bianchi, Polonia)',
        headOfStateOrGov: 'Mychajlo Hruševs’kyj (Rada); Pavlo Skoropads’kyj (Etmano); Symon Petljura (Direttorio)',
        executiveSummary:
          'Con il crollo degli imperi russo e asburgico, gli ucraini proclamarono sia la Repubblica Popolare Ucraina (UNR) a Kiev sia la Repubblica Popolare dell’Ucraina Occidentale (ZUNR) a Leopoli, unificate nel gennaio 1919 prima che il conflitto con l’Armata Rossa, i Bianchi russi e la Polonia portasse alla spartizione tra URSS e Seconda Repubblica Polacca.',
        institutionalDynamics:
          'La Centralna Rada introdusse autonomie culturali per le minoranze e riforme democratiche, ma l’assenza di un esercito stabile la rese vulnerabile all’intervento tedesco (1918) e poi all’avanzata bolscevica.',
        ideologies: [
          {
            name: 'Socialismo democratico e nazionalismo civico ucraino',
            family: 'socialdemocrazia',
            subCurrent: 'Federalismo democratico evoluto in indipendentismo repubblicano',
            partyOrMovement: 'Centralna Rada (Partito Socialista Rivoluzionario Ucraino e USDRP)',
            status: 'Governo fondatore della UNR',
            description:
              'Coniugava giustizia agraria, democrazia parlamentare e autodeterminazione nazionale ucraina.',
            exponents: [
              { name: 'Mychajlo Hruševs’kyj', role: 'Storico e Presidente della Centralna Rada', years: '1866–1934', notes: 'Padre intellettuale della statualità democratica ucraina.' },
              { name: 'Symon Petljura e Volodymyr Vynnyčenko', role: 'Leader del Direttorio e della socialdemocrazia ucraina', years: '1879–1926 / 1880–1951', notes: 'Guidarono la difesa della UNR nella guerra d’indipendenza.' },
            ],
          },
          {
            name: 'Anarchismo agrario (Makhnovščina), bolscevismo e conservatorismo',
            family: 'anarchismo_sindacalismo',
            subCurrent: 'Territorio Libero anarchico nel Sud-Est; comunismo bolscevico; conservatorismo dell’Etmanato',
            partyOrMovement: 'Esercito Insurrezionale Rivoluzionario d’Ucraina (Machno) / Partito Comunista Bolscevico d’Ucraina / Etmanato',
            status: 'Forze concorrenti nella Guerra Civile',
            description:
              'Nestor Machno creò una vasta zona anarchica autogestita contadina; i bolscevichi instaurarono la RSS Ucraina a Charkiv; Skoropads’kyj guidò un breve regime conservatore appoggiato dalla Germania.',
            exponents: [
              { name: 'Nestor Machno', role: 'Comandante del movimento anarchico contadino', years: '1888–1934', notes: 'Combatté sia i Bianchi sia gli Imperi Centrali prima di essere sconfitto dall’Armata Rossa.' },
              { name: 'Pavlo Skoropads’kyj', role: 'Etmano d’Ucraina (1918)', years: '1873–1945', notes: 'Promosse istituzioni culturali e proprietà terriera sotto tutela tedesca.' },
            ],
          },
        ],
        turningPoints: [
          'Gennaio 1918: Quarto Universale e proclamazione della piena indipendenza della UNR.',
          'Febbraio 1918: Trattato di Brest-Litovsk e breve Etmanato.',
          '22 gennaio 1919: Atto di Unificazione (Akt Zluky) tra UNR e ZUNR.',
        ],
        sources: ['Serhii Plokhy, The Gates of Europe', 'Encyclopædia Britannica — Ukraine'],
      },
      ww2: {
        era: 'ww2',
        stateTitle: 'RSS Ucraina (URSS) / Reichskommissariat Ukraine (occupazione nazista 1941–1944)',
        periodLabel: '1939–1945',
        regimeType: 'Repubblica federata sovietica stalinista; occupazione coloniale-razziale nazista (1941–1944)',
        allianceOrBloc: 'Parte dell’URSS (Alleati); membro fondatore dell’ONU (1945)',
        headOfStateOrGov: 'Nikita Chruščëv (Primo Segretario PCU sovietico); Erich Koch (Reichskommissar nazista)',
        executiveSummary:
          'Dopo l’annessione sovietica della Galizia occidentale (1939), l’Ucraina fu il teatro più devastato del fronte orientale (circa 8 milioni di morti, inclusi 1,5 milioni di ebrei uccisi nella «Shoah mediante fucilazione», come a Babij Jar). Oltre sei milioni di ucraini combatterono nell’Armata Rossa; nelle regioni occidentali operò il movimento nazionalista radicale OUN-UPA, coinvolto in conflitti sia contro sovietici e tedeschi sia in tragiche violenze interetniche contro i polacchi in Volinia.',
        institutionalDynamics:
          'L’occupazione nazista mirava allo sfruttamento agricolo e alla riduzione in servitù della popolazione; nel 1944–1945 il ritorno sovietico unificò quasi tutti i territori etnicamente ucraini (inclusa la Transcarpazia) nella RSS Ucraina.',
        ideologies: [
          {
            name: 'Comunismo sovietico e resistenza partigiana rossa',
            family: 'comunismo',
            subCurrent: 'Stalinismo di guerra e movimento partigiano sovietico',
            partyOrMovement: 'Partito Comunista (bolscevico) d’Ucraina e partigiani sovietici',
            status: 'Regime statale e forza liberatrice militare (Armata Rossa)',
            description:
              'Mobilitò milioni di cittadini ucraini nella guerra contro la Germania nazista reprimendo contemporaneamente ogni tendenza indipendentista.',
            exponents: [
              { name: 'Nikita Chruščëv', role: 'Primo Segretario del PCU e commissario politico al fronte', years: '1894–1971', notes: 'Guidò la mobilitazione e la ricostruzione postbellica in Ucraina.' },
              { name: 'Sydir Kovpak', role: 'Comandante partigiano sovietico ucraino', years: '1887–1967', notes: 'Condusse incursioni dietro le linee tedesche fino ai Carpazi.' },
            ],
          },
          {
            name: 'Nazionalismo integrale ucraino (OUN e UPA)',
            family: 'nazionalismo',
            subCurrent: 'Indipendentismo etnico-nazionalista antisovietico e anticoloniale (correnti OUN-B e OUN-M)',
            partyOrMovement: 'Organizzazione dei Nazionalisti Ucraini (OUN) ed Esercito Insurrezionale Ucraino (UPA)',
            status: 'Movimento clandestino armato soprattutto nell’Ucraina occidentale',
            description:
              'Dopo la proclamazione unilaterale di indipendenza a Leopoli (30 giugno 1941), repressa dai nazisti con l’arresto di Bandera, l’UPA combatté contro l’occupazione tedesca e poi a lungo contro il potere sovietico, macchiandosi di gravi crimini contro i civili polacchi in Volinia-Galizia (1943–1944).',
            exponents: [
              { name: 'Stepan Bandera', role: 'Leader dell’OUN-B (internato dai tedeschi a Sachsenhausen 1941–1944)', years: '1909–1959', notes: 'Figura storica profondamente controversa tra storiografia ucraina, polacca e russa.' },
              { name: 'Roman Šuchevyč', role: 'Comandante supremo dell’UPA (1943–1950)', years: '1907–1950', notes: 'Guidò la guerriglia antisovietica fino alla morte.' },
            ],
          },
        ],
        turningPoints: [
          'Settembre 1941: occupazione di Kiev e massacro di Babij Jar.',
          'Novembre 1943 – ottobre 1944: liberazione di Kiev e dell’intero territorio ucraino.',
          '1945: la RSS Ucraina entra tra i membri fondatori dell’ONU.',
        ],
        sources: ['Timothy Snyder, Bloodlands', 'Serhii Plokhy, The Gates of Europe'],
      },
      modern: {
        era: 'modern',
        stateTitle: 'Ucraina',
        periodLabel: '1945–2026',
        regimeType: 'Repubblica semipresidenziale unitaria (sotto legge marziale dal 24 febbraio 2022 a seguito dell’invasione russa)',
        allianceOrBloc: 'Stato candidato all’Unione Europea (negoziati aperti dal 2024), partenariato strategico con NATO e G7',
        headOfStateOrGov: 'Presidente Volodymyr Zelens’kyj (dal 2019); Primo Ministro Denys Šmyhal’',
        executiveSummary:
          'Indipendente dal 1991, l’Ucraina ha consolidato il proprio orientamento democratico ed europeo attraverso la Rivoluzione Arancione (2004) e l’Euromaidan / Rivoluzione della Dignità (2013–2014). Dopo l’annessione russa della Crimea, la guerra nel Donbass (2014) e l’invasione su larga scala del febbraio 2022, le forze politiche democratiche ucraine hanno formato un fronte di difesa nazionale incentrato su sovranità, riforme anticorruzione e integrazione euro-atlantica.',
        institutionalDynamics:
          'La Verchovna Rada (Parlamento monocamerale) e la presidenza operano in regime costituzionale di legge marziale che sospende le elezioni fino al termine delle ostilità, mantenendo pluralismo parlamentare e forte società civile.',
        ideologies: [
          {
            name: 'Centrismo riformatore, populismo civico ed europeismo',
            family: 'liberalismo',
            subCurrent: 'Riformismo anti-oligarchico, digitalizzazione statale, integrazione UE/NATO',
            partyOrMovement: 'Servitore del Popolo (Sluha Narodu) · ALDE',
            status: 'Partito di maggioranza parlamentare e presidenziale',
            description:
              'Nato nel 2019 come movimento anti-establishment e centrista, dal 2022 guida la difesa nazionale, la diplomazia occidentale e l’allineamento legislativo all’acquis comunitario UE.',
            exponents: [
              { name: 'Volodymyr Zelens’kyj', role: 'Presidente dell’Ucraina', years: 'n. 1978', notes: 'Leader della resistenza statale e diplomatica ucraina dal 2022.' },
            ],
          },
          {
            name: 'Conservatorismo democratico pro-occidentale',
            family: 'conservatorismo',
            subCurrent: 'Nazionalismo civico ucraino, atlantismo e liberal-conservatorismo',
            partyOrMovement: 'Solidarietà Europea (Evropejs’ka Solidarnist’) · osservatore PPE',
            status: 'Principale opposizione democratica parlamentare',
            description:
              'Sostiene il rafforzamento militare, l’identità linguistico-culturale ucraina e il controllo parlamentare sull’esecutivo in tempo di guerra.',
            exponents: [
              { name: 'Petro Porošenko', role: 'Già Presidente dell’Ucraina (2014–2019) e leader di Solidarietà Europea', years: 'n. 1965', notes: 'Firmò l’Accordo di Associazione con l’UE e promosse l’autocefalia della Chiesa Ortodossa d’Ucraina.' },
            ],
          },
          {
            name: 'Social-populismo europeista e riformismo liberale',
            family: 'populismo_riformismo',
            subCurrent: 'Welfare agrario-sociale (Bat’kivščyna) e liberalismo civico (Holos)',
            partyOrMovement: 'Bat’kivščyna (Patria) e Holos (Voce)',
            status: 'Opposizioni parlamentari pro-europee (partiti filorussi sospesi/banditi nel 2022)',
            description:
              'Bat’kivščyna difende piccola impresa e tutela sociale; Holos promuove riforme giudiziarie e anticorruzione. I partiti accusati di collaborazione con l’invasione (es. OPZZh) sono stati sciolti per via giudiziaria nel 2022.',
            exponents: [
              { name: 'Julija Tymošenko', role: 'Leader di Bat’kivščyna, già Primo Ministro', years: 'n. 1960', notes: 'Figura storica della Rivoluzione Arancione.' },
              { name: 'Kira Rudyk', role: 'Leader del partito liberale Holos', years: 'n. 1985', notes: 'Esponente dell’area liberale europeista.' },
            ],
          },
        ],
        turningPoints: [
          '24 agosto 1991: Dichiarazione d’Indipendenza dall’URSS.',
          '2004 e 2013–2014: Rivoluzione Arancione, Euromaidan e inizio del conflitto in Crimea e Donbass.',
          '24 febbraio 2022 e 2024: invasione russa su larga scala e apertura dei negoziati di adesione all’UE.',
        ],
        sources: ['Verchovna Rada dell’Ucraina', 'European Commission — Enlargement Report Ukraine; IISS'],
      },
    },
  },
  {
    slug: 'turchia',
    name: 'Turchia',
    officialName: 'Repubblica di Turchia (già Impero Ottomano)',
    isoCode: 'TR',
    region: 'europa',
    subRegion: 'Europa Sud-Orientale / Asia Occidentale',
    capital: 'Ankara',
    depthTier: 'monografia',
    overview:
      'Ponte strategico fra Europa, Mediterraneo e Medio Oriente: dal tramonto dell’Impero Ottomano governato dai Giovani Turchi nella 1WW e dalla rivoluzione repubblicana laica di Mustafa Kemal Atatürk, alla complessa neutralità attiva nella 2WW, fino al multipartitismo turco contemporaneo segnato dalla tensione tra conservatorismo islamico-nazionale (AKP), kemalismo socialdemocratico (CHP), nazionalismo e movimento curdo.',
    eras: {
      ww1: {
        era: 'ww1',
        stateTitle: 'Impero Ottomano (Devlet-i Aliyye-i Osmâniyye)',
        periodLabel: '1914–1918',
        regimeType: 'Monarchia costituzionale di facciata dominata dal triumvirato monopartitico del Comitato Unione e Progresso (Giovani Turchi)',
        allianceOrBloc: 'Imperi Centrali (dall’ottobre–novembre 1914)',
        headOfStateOrGov: 'Sultano Mehmed V (poi Mehmed VI); Triumvirato dei Tre Pascià: Enver Pascià, Talat Pascià, Cemal Pascià',
        executiveSummary:
          'Entrato in guerra a fianco della Germania per recuperare influenza e liberarsi delle capitolazioni occidentali, l’Impero Ottomano combatté su quattro fronti (Gallipoli, Caucaso, Mesopotamia, Palestina). Il regime dei Giovani Turchi promosse una radicale turchizzazione dello Stato, perpetrando dal 1915 il genocidio degli armeni e persecuzioni contro assiri e greci pontici. L’armistizio di Mudros (1918) sancì la fine dell’Impero e aprì la guerra d’indipendenza nazionale guidata da Mustafa Kemal.',
        institutionalDynamics:
          'Dopo il colpo di Stato del 1913, il Comitato Unione e Progresso (CUP) esercitava un controllo autoritario su governo, esercito e parlamento ottomano, riducendo il Sultano-Califfo a figura simbolica.',
        ideologies: [
          {
            name: 'Nazionalismo turco, panturchismo e modernizzazione autoritaria (Giovani Turchi)',
            family: 'nazionalismo',
            subCurrent: 'Passaggio dall’ottomanismo pluralista al nazionalismo turco etnico-centralizzatore',
            partyOrMovement: 'Comitato Unione e Progresso (İttihat ve Terakki Cemiyeti — CUP)',
            status: 'Partito di governo autoritario (1913–1918)',
            description:
              'Combinava riformismo positivista, centralizzazione statale, nazionalismo etnico turco e strumentalizzazione del panislamismo (proclamazione del jihad nel 1914).',
            exponents: [
              { name: 'Enver Pascià', role: 'Ministro della Guerra', years: '1881–1922', notes: 'Architetto dell’alleanza tedesca e sostenitore del panturchismo.' },
              { name: 'Talat Pascià', role: 'Ministro dell’Interno e Gran Visir (1917–1918)', years: '1874–1921', notes: 'Principale responsabile amministrativo delle deportazioni e del genocidio armeno.' },
              { name: 'Ziya Gökalp', role: 'Sociologo e ideologo del nazionalismo turco', years: '1876–1924', notes: 'Teorizzò la sintesi tra identità turca, islam e civiltà moderna.' },
            ],
          },
          {
            name: 'Liberalismo decentralizzatore ottomano e nazionalismi arabo e armeno',
            family: 'liberalismo',
            subCurrent: 'Costituzionalismo pluralista (Partito Libertà e Intesa) e movimenti autonomisti/indipendentisti',
            partyOrMovement: 'Partito Libertà e Intesa (Hürriyet ve İtilaf), Rivolta Araba, Partito Dashnak',
            status: 'Opposizione repressa o insurrezione regionale',
            description:
              'I liberali ottomani auspicavano decentramento per salvare l’Impero multietnico, mentre lo sceriffo Husayn della Mecca guidò la Rivolta Araba (1916) con sostegno britannico.',
            exponents: [
              { name: 'Principe Sabahaddin', role: 'Teorico del liberalismo decentralizzatore ottomano', years: '1879–1948', notes: 'Esule a Parigi, oppositore del centralismo del CUP.' },
              { name: 'Mustafa Kemal (Atatürk)', role: 'Generale eroe di Gallipoli, critico della subalternità alla Germania', years: '1881–1938', notes: 'Dal 1919 guidò la lotta per la Repubblica turca laica.' },
            ],
          },
        ],
        turningPoints: [
          '1915: difesa di Gallipoli e inizio del genocidio armeno.',
          '1916: Rivolta Araba e Accordi Sykes-Picot.',
          '30 ottobre 1918: Armistizio di Mudros e dissoluzione dell’Impero Ottomano.',
        ],
        sources: ['Erik J. Zürcher, Turkey: A Modern History', 'Encyclopædia Britannica — Ottoman Empire in WWI'],
      },
      ww2: {
        era: 'ww2',
        stateTitle: 'Repubblica di Turchia',
        periodLabel: '1939–1945',
        regimeType: 'Repubblica presidenziale a partito unico (CHP, regime kemalista)',
        allianceOrBloc: 'Neutralità attiva (1939–1945); dichiarazione di guerra simbolica alla Germania e al Giappone nel febbraio 1945 per aderire all’ONU',
        headOfStateOrGov: 'Presidente İsmet İnönü («Milli Şef»); Primi Ministri Refik Saydam, Şükrü Saracoğlu',
        executiveSummary:
          'Dopo la morte di Atatürk (1938), il presidente İsmet İnönü condusse un’abile «neutralità attiva», firmando trattati sia con Regno Unito e Francia (1939) sia un patto di amicizia con la Germania (1941), evitando di trasformare l’Anatolia in campo di battaglia. La pressione sovietica del 1945 sugli Stretti spinse poi la Turchia verso il campo occidentale (Dottrina Truman e NATO 1952) e l’apertura al multipartitismo (1946).',
        institutionalDynamics:
          'Lo Stato operava sotto i «Sei Frecce» del kemalismo (repubblicanesimo, populismo, laicismo, rivoluzionarismo, nazionalismo, statalismo); la legge sull’imposta patrimoniale (Varlık Vergisi, 1942) colpì duramente le minoranze non musulmane.',
        ideologies: [
          {
            name: 'Kemalismo (Repubblicanesimo laico e statalista)',
            family: 'nazionalismo',
            subCurrent: 'Nazionalismo civico-laico, modernizzazione dall’alto e neutralità pragmatica',
            partyOrMovement: 'Partito Popolare Repubblicano (Cumhuriyet Halk Partisi — CHP)',
            status: 'Partito unico di governo (fino al 1946)',
            description:
              'Preservò l’indipendenza e l’integrità territoriale della Repubblica evitando il coinvolgimento bellico e preparando la transizione multipartitica del dopoguerra.',
            exponents: [
              { name: 'İsmet İnönü', role: 'Presidente della Repubblica (1938–1950)', years: '1884–1973', notes: 'Garantì la neutralità turca e poi accettò pacificamente la sconfitta elettorale del 1950.' },
              { name: 'Şükrü Saracoğlu', role: 'Ministro degli Esteri e Primo Ministro (1942–1946)', years: '1887–1953', notes: 'Gestì la diplomazia di equilibrio fra Alleati e Asse.' },
            ],
          },
          {
            name: 'Liberalismo economico emergente (opposizione intra-partitica)',
            family: 'liberalismo',
            subCurrent: 'Critica allo statalismo monopartitico (preludio al Partito Democratico del 1946)',
            partyOrMovement: 'Fazione riformatrice del CHP («Dichiarazione dei Quattro», 1945)',
            status: 'Opposizione nascente legalizzata nel 1946',
            description:
              'Chiese libertà di stampa, economia di mercato e pluralismo elettorale, fondando nel 1946 il Partito Democratico.',
            exponents: [
              { name: 'Celâl Bayar e Adnan Menderes', role: 'Futuri fondatori del Partito Democratico (DP)', years: '1883–1986 / 1899–1961', notes: 'Guidarono la prima alternanza democratica turca nel 1950.' },
            ],
          },
        ],
        turningPoints: [
          '19 ottobre 1939: trattato tripartito anglo-franco-turco.',
          '18 giugno 1941: patto di non aggressione turco-tedesco.',
          '23 febbraio 1945: ingresso formale tra le Nazioni Unite e avvio della svolta multipartitica.',
        ],
        sources: ['Selim Deringil, Turkish Foreign Policy during the Second World War', 'Enciclopedia Treccani — Turchia'],
      },
      modern: {
        era: 'modern',
        stateTitle: 'Repubblica di Turchia',
        periodLabel: '1945–2026',
        regimeType: 'Repubblica presidenziale (riforma costituzionale del 2017; sistema a forte centralizzazione esecutiva)',
        allianceOrBloc: 'NATO (dal 1952), G20, Unione Doganale con l’UE, Organizzazione degli Stati Turchi, diplomazia multi-allineata',
        headOfStateOrGov: 'Presidente Recep Tayyip Erdoğan (AKP; Premier 2003–2014, Presidente dal 2014, rieletto 2023)',
        executiveSummary:
          'Dopo decenni di alternanza fra democrazia parlamentare e interventi militari (1960, 1971, 1980), dal 2002 la Turchia è governata dal Partito della Giustizia e dello Sviluppo (AKP) di Recep Tayyip Erdoğan, che ha trasformato lo Stato in repubblica presidenziale (2017) e promosso una politica estera assertiva tra NATO, Mediterraneo, Caucaso e Medio Oriente. Le elezioni amministrative del 2024 hanno segnato una forte affermazione dell’opposizione socialdemocratica kemalista (CHP).',
        institutionalDynamics:
          'Il sistema presidenziale del 2017 ha abolito la carica di Primo Ministro concentrando i poteri esecutivi nel Presidente; rapporti internazionali (V-Dem, Consiglio d’Europa) segnalano forti criticità su indipendenza giudiziaria e libertà di stampa, pur in presenza di elezioni competitive ad alta partecipazione.',
        ideologies: [
          {
            name: 'Conservatorismo democratico-islamico e nazionalismo',
            family: 'islamismo_religioso',
            subCurrent: 'Conservatorismo religioso, infrastrutture, sovranismo industriale e «Secolo della Turchia»',
            partyOrMovement: 'Partito della Giustizia e dello Sviluppo (AKP) · Alleanza del Popolo (con MHP)',
            status: 'Partito di governo dal 2002',
            description:
              'Rappresenta la borghesia anatolica conservatrice, unendo identità islamica sunnita, sviluppo infrastrutturale, industria della difesa e politica estera autonoma.',
            exponents: [
              { name: 'Recep Tayyip Erdoğan', role: 'Presidente della Repubblica e leader AKP', years: 'n. 1954', notes: 'Figura dominante della Turchia contemporanea.' },
              { name: 'Hakan Fidan', role: 'Ministro degli Esteri', years: 'n. 1968', notes: 'Esponente di primo piano della diplomazia e sicurezza turca.' },
            ],
          },
          {
            name: 'Kemalismo socialdemocratico e laicismo repubblicano',
            family: 'socialdemocrazia',
            subCurrent: 'Repubblicanesimo laico, socialdemocrazia europeista e ritorno al parlamentarismo',
            partyOrMovement: 'Partito Popolare Repubblicano (CHP) · PSE (membro associato)',
            status: 'Principale partito d’opposizione nazionale e primo partito alle amministrative 2024',
            description:
              'Difende la laicità costituzionale di Atatürk, lo Stato di diritto, i diritti sociali e il riequilibrio dei poteri verso il Parlamento.',
            exponents: [
              { name: 'Özgür Özel', role: 'Presidente del CHP (dal 2023)', years: 'n. 1974', notes: 'Ha guidato il rinnovamento del partito.' },
              { name: 'Ekrem İmamoğlu e Mansur Yavaş', role: 'Sindaci metropolitani di Istanbul e Ankara (CHP)', years: 'n. 1970 / n. 1955', notes: 'Principali figure elettorali dell’opposizione (İmamoğlu al centro di procedimenti giudiziari contestati dall’opposizione).' },
            ],
          },
          {
            name: 'Nazionalismo turco (MHP / İYİ) e sinistra pluralista pro-curda (DEM)',
            family: 'nazionalismo',
            subCurrent: 'Nazionalismo idealista (MHP), nazionalismo laico (İYİ Parti) e sinistra autonomista democratica (DEM Parti)',
            partyOrMovement: 'MHP, İYİ Parti, DEM Parti (erede di HDP)',
            status: 'MHP alleato di governo; DEM e İYİ all’opposizione parlamentare',
            description:
              'L’MHP garantisce la maggioranza nazionalista ad Erdoğan; il DEM Parti sostiene diritti culturali curdi, decentramento, ecologismo e parità di genere.',
            exponents: [
              { name: 'Devlet Bahçeli', role: 'Leader del Partito del Movimento Nazionalista (MHP)', years: 'n. 1948', notes: 'Partner strategico dell’Alleanza del Popolo.' },
              { name: 'Tülay Hatimoğulları e Tuncer Bakırhan', role: 'Copresidenti del DEM Parti', years: 'n. 1977 / n. 1970', notes: 'Rappresentano il movimento democratico curdo e la sinistra pluralista.' },
            ],
          },
        ],
        turningPoints: [
          '1952: ingresso nella NATO; 2002: vittoria elettorale dell’AKP.',
          '2016–2017: fallito golpe militare e riforma costituzionale presidenziale.',
          '2023–2024: rielezione presidenziale di Erdoğan e vittoria municipale del CHP.',
        ],
        sources: ['Grande Assemblea Nazionale di Turchia', 'Enciclopedia Treccani — Turchia contemporanea; V-Dem'],
      },
    },
  },
  {
    slug: 'grecia',
    name: 'Grecia',
    officialName: 'Repubblica Ellenica',
    isoCode: 'GR',
    region: 'europa',
    subRegion: 'Europa Meridionale',
    capital: 'Atene',
    depthTier: 'monografia',
    overview:
      'Dallo Scisma Nazionale tra liberali venizelisti e monarchici durante la 1WW, all’eroica resistenza contro l’invasione italo-tedesca e alla tragica guerra civile post-1944, fino al ritorno alla democrazia dopo la dittatura dei Colonnelli (1974), all’adesione all’UE e all’attuale sistema parlamentare a egemonia liberal-conservatrice con opposizioni frammentate.',
    eras: {
      ww1: {
        era: 'ww1',
        stateTitle: 'Regno di Grecia',
        periodLabel: '1914–1918',
        regimeType: 'Monarchia costituzionale lacerata dallo Scisma Nazionale (Ethnikos Dichasmos, 1915–1917)',
        allianceOrBloc: 'Neutrale (1914–1917), poi Triplice Intesa (giugno 1917)',
        headOfStateOrGov: 'Re Costantino I (abdicò 1917), poi Alessandro I; Primo Ministro Eleftherios Venizelos',
        executiveSummary:
          'La 1WW divise la Grecia in due governi rivali: Atene monarchica favorevole alla neutralità e Salonicco guidata dal liberale Eleftherios Venizelos, che voleva l’ingresso con l’Intesa per realizzare la «Megali Idea» (unione dei territori greci). L’intervento franco-britannico (1917) riunificò il Paese sotto Venizelos fino alla vittoria sul fronte macedone.',
        institutionalDynamics:
          'Il conflitto costituzionale oppose la prerogativa regia in politica estera al principio della sovranità parlamentare sostenuto da Venizelos.',
        ideologies: [
          {
            name: 'Liberalismo nazionale (Venizelismo)',
            family: 'liberalismo',
            subCurrent: 'Riformismo costituzionale, modernizzazione borghese e irredentismo della Megali Idea',
            partyOrMovement: 'Partito Liberale (Komma Fileleftheron)',
            status: 'Forza di governo a Salonicco (1916) e ad Atene (1917–1920)',
            description:
              'Univa riforme agrarie e costituzionali a una stretta alleanza con Francia e Regno Unito per l’espansione nell’Egeo e in Asia Minore.',
            exponents: [
              { name: 'Eleftherios Venizelos', role: 'Primo Ministro e leader liberale', years: '1864–1936', notes: 'Principale statista della Grecia del primo Novecento.' },
            ],
          },
          {
            name: 'Conservatorismo monarchico (Antivenizelismo)',
            family: 'conservatorismo',
            subCurrent: 'Lealismo dinastico, neutralità prudente e difesa della «piccola ma onorata Grecia»',
            partyOrMovement: 'Partito Popolare / Blocco monarchico',
            status: 'Opposizione maggioritaria nella Vecchia Grecia',
            description:
              'Sosteneva il ruolo costituzionale del Re e temeva i rischi di un conflitto prolungato e dell’ingerenza dell’Intesa.',
            exponents: [
              { name: 'Re Costantino I e Dimitrios Gounaris', role: 'Sovrano e leader antivenizelista', years: '1868–1923 / 1867–1922', notes: 'Protagonisti dello scontro politico dello Scisma Nazionale.' },
            ],
          },
        ],
        turningPoints: [
          '1915–1916: sbarco alleato a Salonicco e governo provvisorio di Difesa Nazionale.',
          'Giugno 1917: abdicazione di Costantino I e ingresso greco nell’Intesa.',
          '1918–1920: vittoria balcanica e Trattato di Sèvres (poi ribaltato nel 1922).',
        ],
        sources: ['Richard Clogg, A Concise History of Greece', 'Encyclopædia Britannica — Greece'],
      },
      ww2: {
        era: 'ww2',
        stateTitle: 'Regno di Grecia (Regime del 4 Agosto → Occupazione italo-tedesca-bulgara 1941–1944)',
        periodLabel: '1939–1945',
        regimeType: 'Dittatura autoritaria monarchico-conservatrice (Metaxas, 1936–1941); occupazione dell’Asse e governi in esilio/Resistenza',
        allianceOrBloc: 'Alleati (dal 28 ottobre 1940, «Giorno del No»)',
        headOfStateOrGov: 'Re Giorgio II; Ioannis Metaxas (fino al gennaio 1941), Emmanouil Tsouderos, Georgios Papandreou (1944)',
        executiveSummary:
          'Nonostante il regime autoritario di Metaxas, la Grecia respinse l’ultimatum italiano del 28 ottobre 1940 («Ochi!») contrattaccando in Albania, prima di essere occupata dalla Germania nell’aprile 1941. Sotto un’occupazione segnata da carestia e rappresaglie, sorse una potentissima Resistenza divisa tra il fronte di sinistra EAM-ELAS e le formazioni repubblicane EDES, preludio agli scontri di Atene del dicembre 1944 (Dekemvriana) e alla Guerra Civile (1946–1949).',
        institutionalDynamics:
          'Dopo la Liberazione (ottobre 1944), il governo di unità nazionale di Georgios Papandreou si spaccò sul disarmo dell’ELAS sotto supervisione britannica.',
        ideologies: [
          {
            name: 'Autoritarismo conservatore nazionalista (Regime di Metaxas)',
            family: 'fascismo_autoritarismo',
            subCurrent: 'Dittatura paternalistica anticomunista ma strategicamente filo-britannica',
            partyOrMovement: 'Regime del 4 Agosto (1936–1941)',
            status: 'Al potere fino all’occupazione tedesca (1941)',
            description:
              'Abolì i partiti e adottò simbologie corporative, ma difese la sovranità greca contro l’invasione italiana e tedesca.',
            exponents: [
              { name: 'Ioannis Metaxas', role: 'Primo Ministro e dittatore (1936–1941)', years: '1871–1941', notes: 'Respinse l’ultimatum di Mussolini il 28 ottobre 1940.' },
            ],
          },
          {
            name: 'Fronte antifascista di sinistra (EAM-ELAS / KKE)',
            family: 'comunismo',
            subCurrent: 'Resistenza popolare di massa guidata dal Partito Comunista Greco',
            partyOrMovement: 'Fronte di Liberazione Nazionale (EAM) / ELAS / KKE',
            status: 'Principale forza della Resistenza e governo della «Grecia Libera» montana (PEEA)',
            description:
              'Organizzò la maggioranza della resistenza armata e civile contro gli occupanti dell’Asse, promuovendo autogoverno popolare e riforme sociali.',
            exponents: [
              { name: 'Aris Velouchiotis e Giorgis Siantos', role: 'Comandante militare ELAS e leader del KKE in guerra', years: '1905–1945 / 1890–1947', notes: 'Guidarono la resistenza partigiana e la sfida politica del 1944.' },
            ],
          },
          {
            name: 'Repubblicanesimo liberale e resistenza non comunista',
            family: 'liberalismo',
            subCurrent: 'Resistenza repubblicana (EDES) e centro democratico filo-alleato',
            partyOrMovement: 'EDES (Lega Nazionale Repubblicana Greca) e Governo di Unità Nazionale',
            status: 'Forza partigiana in Epiro e guida del governo del 1944',
            description:
              'Contrastò l’occupazione tedesca e il monopolio comunista sul dopoguerra, appoggiandosi alla Gran Bretagna.',
            exponents: [
              { name: 'Napoleon Zervas', role: 'Comandante dell’EDES', years: '1891–1957', notes: 'Guidò la principale formazione partigiana non comunista.' },
              { name: 'Georgios Papandreou', role: 'Primo Ministro della Liberazione (1944)', years: '1888–1968', notes: 'Esponente del centro liberale democratico.' },
            ],
          },
        ],
        turningPoints: [
          '28 ottobre 1940: «Giorno del No» e vittoria difensiva sul fronte greco-albanese.',
          'Aprile 1941: invasione tedesca e inizio della triplice occupazione.',
          'Ottobre–dicembre 1944: Liberazione di Atene e crisi dei Dekemvriana.',
        ],
        sources: ['Mark Mazower, Inside Hitler’s Greece', 'Richard Clogg, A Concise History of Greece'],
      },
      modern: {
        era: 'modern',
        stateTitle: 'Repubblica Ellenica (Terza Repubblica dal 1974)',
        periodLabel: '1945–2026',
        regimeType: 'Repubblica parlamentare unitaria (Costituzione del 1975)',
        allianceOrBloc: 'NATO (dal 1952), Unione Europea (dal 1981), Eurozona',
        headOfStateOrGov: 'Presidente Konstantinos Tasoulas (eletto 2025); Primo Ministro Kyriakos Mitsotakis (Nuova Democrazia, dal 2019)',
        executiveSummary:
          'Dopo la caduta della giunta militare dei Colonnelli (1967–1974) e la transizione democratica di Konstantinos Karamanlis, la Grecia visse decenni di bipartitismo (Nuova Democrazia e PASOK), stravolti dalla crisi del debito sovrano (2010–2018) e dal governo della sinistra radicale SYRIZA (2015–2019). Dal 2019 governa il centro-destra liberal-conservatore di Nuova Democrazia con un’opposizione articolata tra socialdemocratici, sinistra e destra sovranista.',
        institutionalDynamics:
          'Parlamento monocamerale (Vouli, 300 seggi) con premio di maggioranza a scala mobile che favorisce governi monopartitici stabili.',
        ideologies: [
          {
            name: 'Liberal-conservatorismo europeista',
            family: 'conservatorismo',
            subCurrent: 'Riformismo economico pro-mercato, digitalizzazione, difesa dei confini e atlantismo',
            partyOrMovement: 'Nuova Democrazia (Nea Dimokratia — ND) · PPE',
            status: 'Partito di governo a maggioranza assoluta (dal 2019, riconfermato 2023)',
            description:
              'Combina tradizione conservatrice, attrazione di investimenti esteri, rafforzamento della difesa nell’Egeo e riforme civili modernizzatrici.',
            exponents: [
              { name: 'Kyriakos Mitsotakis', role: 'Primo Ministro e leader di Nuova Democrazia', years: 'n. 1968', notes: 'Guida il centro-destra greco dal 2016.' },
            ],
          },
          {
            name: 'Socialdemocrazia e sinistra radicale',
            family: 'socialdemocrazia',
            subCurrent: 'Socialismo democratico (PASOK), sinistra progressista (SYRIZA) e comunismo ortodosso (KKE)',
            partyOrMovement: 'PASOK-KINAL, SYRIZA-Alleanza Progressista, Partito Comunista di Grecia (KKE)',
            status: 'Opposizioni parlamentari di centro-sinistra e sinistra',
            description:
              'Il PASOK è tornato principale opposizione nel 2024–2025 dopo le scissioni interne di SYRIZA; il KKE mantiene una linea marxista-leninista euroscettica stabile.',
            exponents: [
              { name: 'Nikos Androulakis', role: 'Leader del PASOK-KINAL', years: 'n. 1979', notes: 'Guida la ricostruzione socialdemocratica.' },
              { name: 'Sokratis Famellos e Dimitris Koutsoumpas', role: 'Leader di SYRIZA e Segretario del KKE', years: 'n. 1966 / n. 1955', notes: 'Esponenti della sinistra radicale e comunista greca.' },
            ],
          },
          {
            name: 'Nazionalismo religioso e populismo di destra',
            family: 'populismo_riformismo',
            subCurrent: 'Sovranismo ortodosso ed euroscetticismo',
            partyOrMovement: 'Soluzione Greca (Elliniki Lysi), Niki, Voce della Ragione',
            status: 'Opposizioni parlamentari di destra sovranista',
            description:
              'Sostengono identità ortodossa, restrizioni migratorie e critica alle politiche europee; dopo la condanna giudiziaria di Alba Dorata (2020) come organizzazione criminale, l’area si è ristrutturata in partiti nazional-populisti.',
            exponents: [
              { name: 'Kyriakos Velopoulos', role: 'Leader di Soluzione Greca', years: 'n. 1965', notes: 'Principale esponente del sovranismo parlamentare greco.' },
            ],
          },
        ],
        turningPoints: [
          '1974: caduta dei Colonnelli (Metapolitefsi) e referendum repubblicano.',
          '2010–2018: crisi del debito sovrano e governi SYRIZA (Alexis Tsipras).',
          '2019–2023: affermazione stabile di Nuova Democrazia e ripresa macroeconomica.',
        ],
        sources: ['Hellenic Parliament', 'Enciclopedia Treccani — Grecia contemporanea'],
      },
    },
  },
  {
    slug: 'serbia',
    name: 'Serbia',
    officialName: 'Repubblica di Serbia (già Regno di Serbia / Jugoslavia)',
    isoCode: 'RS',
    region: 'europa',
    subRegion: 'Europa Sud-Orientale (Balcani)',
    capital: 'Belgrado',
    depthTier: 'monografia',
    overview:
      'Fulcro della geopolitica balcanica: epicentro della crisi del 1914 e nucleo fondatore del Regno di Jugoslavia nel 1918, teatro della duplice resistenza antifascista (partigiani di Tito e cetnici di Mihailović) nella 2WW, cuore della Jugoslavia socialista non allineata e delle guerre di dissoluzione degli anni Novanta, oggi repubblica parlamentare a partito egemone in equilibrio diplomatico tra candidatura UE, Russia e Cina.',
    eras: {
      ww1: {
        era: 'ww1',
        stateTitle: 'Regno di Serbia → Regno dei Serbi, Croati e Sloveni (1° dicembre 1918)',
        periodLabel: '1914–1918',
        regimeType: 'Monarchia costituzionale parlamentare',
        allianceOrBloc: 'Triplice Intesa (invasa nel 1915, governo ed esercito in esilio a Corfù)',
        headOfStateOrGov: 'Re Pietro I (Reggente Alessandro Karađorđević); Primo Ministro Nikola Pašić',
        executiveSummary:
          'Aggredita dall’Austria-Ungheria il 28 luglio 1914 dopo l’attentato di Sarajevo, la Serbia resistette eroicamente nel 1914 prima della ritirata attraverso l’Albania nel 1915 e della controffensiva vittoriosa del fronte di Salonicco (1918). Con la Dichiarazione di Corfù (1917), Belgrado pose le basi del Regno dei Serbi, Croati e Sloveni (poi Jugoslavia).',
        institutionalDynamics:
          'Il governo parlamentare guidato dai Radicali di Pašić dovette fronteggiare le tensioni interne con la società segreta militare «Mano Nera» (epurata nel processo di Salonicco del 1917).',
        ideologies: [
          {
            name: 'Nazionalismo radicale serbo e jugoslavismo',
            family: 'nazionalismo',
            subCurrent: 'Radicalismo popolare serbo e unificazione degli slavi del sud',
            partyOrMovement: 'Partito Radicale Popolare (Narodna Radikalna Stranka)',
            status: 'Partito dominante di governo',
            description:
              'Combinava parlamentarismo agrario serbo, ortodossia, alleanza con Russia e Francia e ambizione di unificare gli slavi meridionali sotto la dinastia Karađorđević.',
            exponents: [
              { name: 'Nikola Pašić', role: 'Primo Ministro di Serbia (1912–1918)', years: '1845–1926', notes: 'Architetto diplomatico della Serbia in guerra e firmatario della Dichiarazione di Corfù.' },
              { name: 'Dragutin Dimitrijević («Apis»)', role: 'Capo della società segreta Mano Nera', years: '1876–1917', notes: 'Ufficiale ultranazionalista legato ai cospiratori di Sarajevo; giustiziato nel 1917.' },
            ],
          },
          {
            name: 'Socialdemocrazia serba antimilitarista',
            family: 'socialdemocrazia',
            subCurrent: 'Internazionalismo socialista balcanico (Federazione Balcanica)',
            partyOrMovement: 'Partito Socialdemocratico Serbo (SSDP)',
            status: 'Opposizione parlamentare (votò contro i crediti di guerra nel 1914)',
            description:
              'Fu, insieme ai bolscevichi russi, uno dei pochissimi partiti socialisti i cui deputati votarono contro i crediti di guerra nel luglio 1914.',
            exponents: [
              { name: 'Dimitrije Tucović e Dragiša Lapčević', role: 'Leader del socialismo serbo', years: '1881–1914 / 1867–1939', notes: 'Propugnavano una federazione democratica dei popoli balcanici.' },
            ],
          },
        ],
        turningPoints: [
          '28 luglio 1914: dichiarazione di guerra austro-ungarica alla Serbia.',
          'Luglio 1917: Dichiarazione di Corfù sullo Stato jugoslavo.',
          '1° dicembre 1918: proclamazione del Regno dei Serbi, Croati e Sloveni.',
        ],
        sources: ['Christopher Clark, The Sleepwalkers', 'Encyclopædia Britannica — Serbia in WWI'],
      },
      ww2: {
        era: 'ww2',
        stateTitle: 'Regno di Jugoslavia (smembrato nel 1941) / Territorio del Comandante Militare in Serbia',
        periodLabel: '1939–1945',
        regimeType: 'Occupazione tedesca con amministrazione collaborazionista (Nedić) vs duplice resistenza (Partigiani comunisti AVNOJ e Cetnici monarchici)',
        allianceOrBloc: 'Invasa dall’Asse (aprile 1941); Jugoslavia tra gli Alleati (Governo in esilio e movimento partigiano di Tito)',
        headOfStateOrGov: 'Re Pietro II (in esilio); Milan Nedić (collaborazionista); Josip Broz Tito (AVNOJ / Governo Provvisorio 1945)',
        executiveSummary:
          'Dopo il colpo di Stato filobritannico del 27 marzo 1941 che rovesciò l’adesione al Patto Tripartito, la Jugoslavia fu invasa e smembrata dall’Asse. In Serbia e Bosnia divamparono una guerra di liberazione e una feroce guerra civile tra i partigiani multietnici comunisti di Tito (riconosciuti dagli Alleati nel 1943) e i cetnici monarchici serbi di Draža Mihailović, mentre operava il governo collaborazionista di Milan Nedić.',
        institutionalDynamics:
          'L’AVNOJ (Consiglio Antifascista di Liberazione Popolare, 1943) rifondò la Jugoslavia su base federale e repubblicana, emarginando la monarchia nel 1945.',
        ideologies: [
          {
            name: 'Comunismo federale jugoslavo (Partigiani)',
            family: 'comunismo',
            subCurrent: 'Fronte di liberazione multietnico («Fratellanza e Unità»)',
            partyOrMovement: 'Partito Comunista di Jugoslavia (KPJ) / Esercito Popolare di Liberazione (NOVJ)',
            status: 'Forza liberatrice egemone e fondatrice della Jugoslavia socialista',
            description:
              'Unì tutte le nazionalità jugoslave nella lotta intransigente contro gli occupanti tedeschi, italiani e gli ustaša croati, vincendo la guerra senza dipendere interamente dall’Armata Rossa.',
            exponents: [
              { name: 'Josip Broz Tito', role: 'Segretario del KPJ e Maresciallo di Jugoslavia', years: '1892–1980', notes: 'Guidò la più forte resistenza autonoma d’Europa e poi la Jugoslavia non allineata.' },
              { name: 'Aleksandar Ranković e Milovan Đilas', role: 'Dirigenti partigiani del KPJ', years: '1909–1983 / 1911–1995', notes: 'Vertici politici e organizzativi del movimento partigiano.' },
            ],
          },
          {
            name: 'Monarchismo nazionalista serbo (Cetnici) e collaborazionismo',
            family: 'nazionalismo',
            subCurrent: 'Resistenza monarchica anticomunista (Cetnici) vs collaborazionismo di Nedić e fascismo ZBOR',
            partyOrMovement: 'Esercito Jugoslavo in Patria (Cetnici) / Governo di Salvezza Nazionale (Nedić)',
            status: 'Cetnici inizialmente riconosciuti da Londra, poi soppiantati da Tito (1943)',
            description:
              'I cetnici di Mihailović miravano alla restaurazione della monarchia serbo-jugoslava ma scesero in più occasioni a tregue tattiche con gli occupanti contro i partigiani comunisti; Nedić e Dimitrije Ljotić collaborarono direttamente con il Reich.',
            exponents: [
              { name: 'Dragoljub «Draža» Mihailović', role: 'Comandante dei Cetnici e Ministro della Guerra in esilio', years: '1893–1946', notes: 'Processato e giustiziato dal regime jugoslavo nel 1946.' },
              { name: 'Milan Nedić', role: 'Capo dell’amministrazione collaborazionista serba', years: '1878–1946', notes: 'Collaborò con l’amministrazione militare tedesca a Belgrado.' },
            ],
          },
        ],
        turningPoints: [
          'Aprile 1941: invasione e smembramento del Regno di Jugoslavia.',
          'Novembre 1943: seconda sessione dell’AVNOJ a Jajce e svolta alleata pro-Tito.',
          'Ottobre 1944 e novembre 1945: liberazione di Belgrado e proclamazione della Repubblica Federale.',
        ],
        sources: ['Jozo Tomasevich, War and Revolution in Yugoslavia', 'Encyclopædia Britannica — Yugoslavia in WWII'],
      },
      modern: {
        era: 'modern',
        stateTitle: 'Repubblica di Serbia',
        periodLabel: '1945–2026',
        regimeType: 'Repubblica parlamentare con forte centralità presidenziale (classificata come regime ibrido / democrazia elettorale in tensione da V-Dem e Freedom House)',
        allianceOrBloc: 'Stato candidato all’UE (dal 2012), neutralità militare (non NATO), stretti legami economici con UE, Cina e Russia',
        headOfStateOrGov: 'Presidente Aleksandar Vučić (SNS, dal 2017); governi espressione della coalizione SNS–SPS',
        executiveSummary:
          'Dopo il titoismo non allineato, le guerre jugoslave sotto Slobodan Milošević (1991–1999) e la rivoluzione democratica del 2000, la politica serba dal 2012 è dominata dal Partito Progressista Serbo (SNS) di Aleksandar Vučić, che unisce conservatorismo nazional-populista, investimenti infrastrutturali ed equilibrio geopolitico tra Bruxelles, Mosca e Pechino, mentre permane aperta la disputa sul riconoscimento del Kosovo e si sviluppano ampie mobilitazioni civiche e studentesche d’opposizione (2024–2025).',
        institutionalDynamics:
          'L’Assemblea Nazionale (250 seggi) elegge l’esecutivo, ma il baricentro politico risiede nel Presidente Vučić e nell’apparato mediatico-istituzionale dell’SNS; osservatori OSCE/ODIHR hanno rilevato condizioni di competizione elettorale asimmetriche.',
        ideologies: [
          {
            name: 'Conservatorismo nazional-populista e pragmatismo geoeconomico',
            family: 'conservatorismo',
            subCurrent: 'Partito pigliatutto nazional-conservatore, europeismo pragmatico e legami eurasiatici',
            partyOrMovement: 'Partito Progressista Serbo (Srpska Napredna Stranka — SNS) · membro associato PPE',
            status: 'Partito dominante al governo (dal 2012)',
            description:
              'Nato nel 2008 da una scissione europeista del Partito Radicale ultranazionalista, combina stabilità economica, retorica patriottica sul Kosovo e multi-allineamento diplomatico.',
            exponents: [
              { name: 'Aleksandar Vučić', role: 'Presidente della Repubblica di Serbia', years: 'n. 1970', notes: 'Architetto del sistema politico egemonico serbo contemporaneo.' },
              { name: 'Ana Brnabić', role: 'Presidente dell’Assemblea Nazionale (già Primo Ministro 2017–2024)', years: 'n. 1975', notes: 'Esponente di primo piano dell’SNS.' },
            ],
          },
          {
            name: 'Socialismo nazional-statale (SPS)',
            family: 'socialdemocrazia',
            subCurrent: 'Erede riformato del socialismo post-jugoslavo',
            partyOrMovement: 'Partito Socialista di Serbia (SPS)',
            status: 'Partner storico di coalizione dell’SNS',
            description:
              'Unisce tradizione statalista-sociale, lealtà patriottica e continuità nelle coalizioni governative.',
            exponents: [
              { name: 'Ivica Dačić', role: 'Presidente dell’SPS e Vicepremier/Ministro dell’Interno', years: 'n. 1966', notes: 'Figura chiave della continuità di coalizione serba.' },
            ],
          },
          {
            name: 'Opposizione civica pro-europea, ecologista e destra nazionalista',
            family: 'liberalismo',
            subCurrent: 'Blocco pro-UE e anticorruzione («Serbia contro la Violenza») vs destra tradizionalista (NADA)',
            partyOrMovement: 'Partito della Libertà e della Giustizia (SSP), Fronte Verde-Sinistra (ZLF), Movimento Civico, Coalizione NADA',
            status: 'Opposizione parlamentare e mobilitazione civica/studentesca',
            description:
              'L’opposizione europeista ed ecologista chiede Stato di diritto, libertà dei media e riforme anticorruzione (proteste di massa 2023–2025); la destra nazionalista rifiuta qualsiasi concessione sul Kosovo.',
            exponents: [
              { name: 'Marinika Tepić e Dragan Đilas', role: 'Dirigenti del Partito della Libertà e della Giustizia (SSP)', years: 'n. 1974 / n. 1967', notes: 'Esponenti dell’opposizione pro-europea.' },
              { name: 'Radomir Lazović', role: 'Copresidente del Fronte Verde-Sinistra (ZLF)', years: 'n. 1980', notes: 'Voce dell’opposizione ecologista e civica.' },
            ],
          },
        ],
        turningPoints: [
          '1948 e 1961: rottura Tito-Stalin e fondazione del Movimento dei Non Allineati a Belgrado.',
          '1991–2000: guerre jugoslave, caduta di Milošević (5 ottobre 2000) e indipendenza del Montenegro (2006) e del Kosovo (2008, non riconosciuta da Belgrado).',
          '2012–2025: ciclo egemonico dell’SNS e proteste civiche per lo Stato di diritto.',
        ],
        sources: ['OSCE/ODIHR Election Observation Reports', 'European Commission — Serbia Report; Freedom House'],
      },
    },
  },
];
