import { IdeologyCatalogEntry } from './types';

export const IDEOLOGIES_CATALOG: IdeologyCatalogEntry[] = [
  {
    family: 'liberalismo',
    label: 'Liberalismo (Classico, Costituzionale e Sociale)',
    shortSummary:
      'Tradizione politica centrata sullo Stato di diritto, sulla separazione dei poteri, sui diritti civili individuali, sul parlamentarismo e sull’economia di mercato, declinata tra liberismo classico e liberalismo sociale.',
    ww1Trajectory:
      'Ideologia egemone nelle potenze occidentali dell’Intesa (Regno Unito, Francia, Italia giolittiana, Stati Uniti di Wilson). La mobilitazione bellica ne mise alla prova i presupposti liberoscambisti, spingendo verso il dirigismo di guerra e l’internazionalismo wilsoniano.',
    ww2Trajectory:
      'Nucleo dottrinale delle democrazie alleate contro i totalitarismi dell’Asse; si rinnovò attraverso il New Deal rooseveltiano, il keynesismo e il Rapporto Beveridge, integrando libertà civili e protezione sociale.',
    modernTrajectory:
      'Pilastro dell’architettura costituzionale post-1945 e dell’integrazione europea (ALDE/Renew Europe), articolato oggi tra liberalismo progressista sui diritti, centrisme riformatore e liberalismo economico favorevole al commercio aperto.',
    coreTextsAndThinkers: ['John Locke', 'Montesquieu', 'John Stuart Mill', 'John Maynard Keynes', 'Benedetto Croce', 'John Rawls'],
    sources: ['Enciclopedia Treccani — Liberalismo', 'Stanford Encyclopedia of Philosophy — Liberalism'],
  },
  {
    family: 'conservatorismo',
    label: 'Conservatorismo (Monarchico, Liberale e Nazionale)',
    shortSummary:
      'Orientamento volto alla preservazione delle istituzioni storiche, della coesione nazionale, dell’ordine giuridico, della proprietà e delle tradizioni religiose o culturali, favorevole a riforme graduali.',
    ww1Trajectory:
      'Rappresentò l’ossatura dinastica degli Imperi Centrali (Junker prussiani, aristocrazia asburgica), dei Tory britannici e della destra storica e liberale-conservatrice europea.',
    ww2Trajectory:
      'Si divise nettamente tra il conservatorismo democratico antifascista (Winston Churchill, Charles de Gaulle, resistenza conservatrice tedesca) e settori tradizionalisti che scesero a compromessi con regimi autoritari.',
    modernTrajectory:
      'Uno dei poli dominanti nelle democrazie contemporanee (Conservatives britannici, Partito Repubblicano USA, PLD giapponese, PPE ed ECR in Europa), oggi diviso tra conservatorismo liberale moderato e nazional-conservatorismo.',
    coreTextsAndThinkers: ['Edmund Burke', 'Alexis de Tocqueville', 'Benjamin Disraeli', 'Michael Oakeshott', 'Roger Scruton'],
    sources: ['Encyclopædia Britannica — Conservatism', 'Enciclopedia Treccani — Conservatorismo'],
  },
  {
    family: 'socialdemocrazia',
    label: 'Socialdemocrazia, Laburismo e Socialismo Riformista',
    shortSummary:
      'Corrente del movimento operaio che persegue giustizia sociale, redistribuzione fiscale, diritti sindacali e welfare pubblico entro il quadro della democrazia parlamentare e dell’economia mista.',
    ww1Trajectory:
      'Attraversò la lacerazione della Seconda Internazionale (1914): le maggioranze riformiste (SPD tedesca, SFIO francese, Labour britannico) sostennero la difesa nazionale, avviando dopo il 1918 la fondazione di repubbliche democratiche come Weimar.',
    ww2Trajectory:
      'Partecipò ai governi di unità antifascista (Clement Attlee nel gabinetto Churchill), alla Resistenza europea e alla progettazione del moderno Stato sociale universale (modello nordico e Welfare State britannico del 1945).',
    modernTrajectory:
      'Forza centrale del dopoguerra europeo (SPD, Labour, PSOE, Partito Democratico in Italia, socialdemocrazie nordiche) e di parte dell’America Latina; nel XXI secolo ridefinisce il proprio profilo fra tutela del lavoro, diritti civili e transizione ecologica.',
    coreTextsAndThinkers: ['Eduard Bernstein', 'Filippo Turati', 'Jean Jaurès', 'Clement Attlee', 'Olof Palme', 'Willy Brandt'],
    sources: ['Enciclopedia Treccani — Socialdemocrazia', 'Encyclopædia Britannica — Social Democracy'],
  },
  {
    family: 'comunismo',
    label: 'Comunismo, Marxismo-Leninismo e Socialismo Rivoluzionario',
    shortSummary:
      'Ideologia ispirata al materialismo storico marxista, orientata al superamento del capitalismo tramite la socializzazione dei mezzi di produzione e storicamente declinata nel leninismo, stalinismo, maoismo ed eurocomunismo.',
    ww1Trajectory:
      'Nato dalla frattura internazionalista del 1914–1917 (Zimmerwald, Bolscevichi di Lenin e Trockij, Lega di Spartaco di Rosa Luxemburg), conquistò il potere in Russia con la Rivoluzione d’Ottobre 1917.',
    ww2Trajectory:
      'L’Unione Sovietica di Stalin sostenne il peso principale del fronte orientale europeo; partiti comunisti guidarono ampie reti partigiane in Jugoslavia (Tito), Italia, Francia, Grecia e la lotta antigiapponese di Mao Zedong in Cina.',
    modernTrajectory:
      'Dopo la Guerra Fredda e il crollo dell’URSS (1991), sopravvive al potere in forme eterogenee (socialismo di mercato del PCC in Cina e Vietnam, modelli centralizzati a Cuba, Laos e Corea del Nord) e come sinistra radicale parlamentare in varie democrazie.',
    coreTextsAndThinkers: ['Karl Marx', 'Friedrich Engels', 'Vladimir Lenin', 'Rosa Luxemburg', 'Antonio Gramsci', 'Mao Zedong'],
    sources: ['Enciclopedia Treccani — Comunismo', 'Encyclopædia Britannica — Communism'],
  },
  {
    family: 'nazionalismo',
    label: 'Nazionalismo (Integrale, Civico, Irredentista e Anticoloniale)',
    shortSummary:
      'Dottrina che fonda la legittimità politica sulla sovranità della nazione; assume forme profondamente diverse: nazionalismo civico-costituzionale, irredentismo etnico-linguistico e liberazione anticoloniale.',
    ww1Trajectory:
      'Motore decisivo della crisi del 1914 (irredentismo balcanico e italiano, pangermanesimo, panslavismo) e della dissoluzione degli imperi asburgico e ottomano; al tempo stesso base dei primi movimenti indipendentisti in India, Irlanda ed Egitto.',
    ww2Trajectory:
      'Radice sia dei movimenti di resistenza nazionale contro le occupazioni dell’Asse, sia del nazionalismo anticoloniale asiatico e africano (Congresso Indiano, Kuomintang, nazionalismo indonesiano e maghrebino).',
    modernTrajectory:
      'Determinante nella decolonizzazione (1947–1975) e oggi presente come nazionalismo culturale (es. BJP in India), sovranismo europeo, identità post-sovietica e nazionalismo civico o regionalista.',
    coreTextsAndThinkers: ['Giuseppe Mazzini', 'Ernest Renan', 'Sun Yat-sen', 'Mahatma Gandhi', 'Mustafa Kemal Atatürk', 'Kwame Nkrumah'],
    sources: ['Encyclopædia Britannica — Nationalism', 'Benedict Anderson, Imagined Communities'],
  },
  {
    family: 'fascismo_autoritarismo',
    label: 'Fascismo, Nazionalsocialismo, Corporativismo e Militarismo',
    shortSummary:
      'Spettro di ideologie antiliberali, antidemocratiche e anticomuniste fondate sul partito unico, sul culto del capo, sul corporativismo statale, sul militarismo espansionista e — nel nazismo — sul razzismo biologico totalitario.',
    ww1Trajectory:
      'In fase embrionale durante il conflitto: nazionalismo radicale, interventismo rivoluzionario, reducismo, militarismo prussiano (dittatura di fatto di Hindenburg e Ludendorff) e ultranazionalismo ottomano dei Giovani Turchi.',
    ww2Trajectory:
      'Apice storico nei regimi dell’Asse (Germania nazionalsocialista, Italia fascista, Giappone militarista del Taisei Yokusankai) e nei regimi autoritari o collaborazionisti (Spagna franchista, Portogallo salazarista, Vichy, Croazia ustaša, Ungheria delle Croci Frecciate).',
    modernTrajectory:
      'Sconfitto militarmente e bandito costituzionalmente in Europa nel 1945; nella politologia contemporanea si studiano i regimi autoritari non-fascisti (giunte militari, autocrazie personalistiche) e frange neofasciste o estremiste monitorate dalle istituzioni democratiche.',
    coreTextsAndThinkers: ['Giovanni Gentile', 'Alfredo Rocco', 'Carl Schmitt', 'Hannah Arendt (analisi critica)', 'Emilio Gentile (storiografia)'],
    sources: ['Enciclopedia Treccani — Fascismo / Nazionalsocialismo', 'Stanley Payne, A History of Fascism'],
  },
  {
    family: 'cristianesimo_politico',
    label: 'Cristianesimo Democratico, Popolarismo e Cattolicesimo Sociale',
    shortSummary:
      'Cultura politica ispirata alla dottrina sociale cristiana (Rerum Novarum), centrata su personalismo comunitario, sussidiarietà, economia sociale di mercato, pluralismo democratico e integrazione europea.',
    ww1Trajectory:
      'Presente nel Zentrum cattolico tedesco, nei partiti cattolici belgi e olandesi e nel movimento cattolico italiano che nel 1919 diede vita al Partito Popolare Italiano di Luigi Sturzo.',
    ww2Trajectory:
      'Protagonista della Resistenza democratica in Italia (DC), Francia (MRP), Germania (circoli cattolici e protestanti anti-nazisti) e Belgio, ponendo le basi del costituzionalismo postbellico.',
    modernTrajectory:
      'Architetto storico dell’integrazione europea (De Gasperi, Adenauer, Schuman); oggi rappresentato dal Partito Popolare Europeo (CDU/CSU, ÖVP, CDA) e da formazioni democristiane in America Latina.',
    coreTextsAndThinkers: ['Luigi Sturzo', 'Jacques Maritain', 'Alcide De Gasperi', 'Konrad Adenauer', 'Robert Schuman'],
    sources: ['Enciclopedia Treccani — Democrazia cristiana', 'Jan-Werner Müller, Contesting Democracy'],
  },
  {
    family: 'ecologismo',
    label: 'Ecologismo Politico e Movimenti Verdi',
    shortSummary:
      'Ideologia politica emersa nella seconda metà del Novecento che pone al centro la sostenibilità climatica, la tutela della biodiversità, la giustizia intergenerazionale, la democrazia partecipativa e la transizione energetica.',
    ww1Trajectory:
      'Non ancora strutturato come forza partitica nazionale; esistevano tuttavia associazioni conservazioniste naturalistiche e correnti culturali critiche dell’industrializzazione bellica.',
    ww2Trajectory:
      'Assente come soggetto politico autonomo durante il conflitto; le basi scientifiche dell’ecologia moderna e la critica dell’era nucleare presero forma subito dopo il 1945.',
    modernTrajectory:
      'Consolidatosi dagli anni Settanta-Ottanta (Die Grünen in Germania, Verdi europei, Australian Greens, Green Party in Nuova Zelanda e Nord America), oggi partecipa a governi nazionali e al Green Deal europeo.',
    coreTextsAndThinkers: ['Rachel Carson', 'Arne Næss', 'Petra Kelly', 'Alexander Langer', 'Murray Bookchin'],
    sources: ['Encyclopædia Britannica — Environmentalism', 'European Green Party Archives'],
  },
  {
    family: 'populismo_riformismo',
    label: 'Populismo, Sovranismo e Movimenti Civici Antisistema',
    shortSummary:
      'Stile e famiglia ideologica sottile («thin-centered ideology», Cas Mudde) che contrappone il «popolo sovrano» alle élite politiche, finanziarie o sovranazionali; si declina in varianti di destra sovranista, di sinistra o trasversali.',
    ww1Trajectory:
      'Radici ottocentesche nel Populist Party agrario statunitense, nel narodničestvo russo e nei movimenti radicali anti-oligarchici europei e latinoamericani.',
    ww2Trajectory:
      'Manifestazioni rilevanti soprattutto in America Latina (varguismo brasiliano, peronismo nascente in Argentina, cardenismo messicano) fondate su mobilitazione popolare e riformismo nazional-sociale.',
    modernTrajectory:
      'Uno dei fenomeni più analizzati del XXI secolo in Europa, Americhe e Asia: partiti sovranisti ed euroscettici, populismo di sinistra, movimenti digitali anti-establishment e leaderismo plebiscitario.',
    coreTextsAndThinkers: ['Cas Mudde', 'Ernesto Laclau', 'Juan Domingo Perón', 'Getúlio Vargas', 'Jan-Werner Müller'],
    sources: ['Cas Mudde & Cristóbal Rovira Kaltwasser, Populism (Oxford)', 'Enciclopedia Treccani — Populismo'],
  },
  {
    family: 'islamismo_religioso',
    label: 'Islamismo Politico e Movimenti Confessionali',
    shortSummary:
      'Ampio spettro di correnti che integrano principi islamici o religiosi nella sfera costituzionale e legislativa: dal costituzionalismo islamico-democratico ai movimenti conservatori, fino ai sistemi teocratici e alle correnti radicali.',
    ww1Trajectory:
      'Panislamismo promosso dal Califfato ottomano durante la Grande Guerra, in tensione con il nazionalismo arabo emergente e il riformismo islamico modernista (Salafiyya riformista di al-Afghani e Muhammad Abduh).',
    ww2Trajectory:
      'Espansione dei Fratelli Musulmani in Egitto (fondati da Hassan al-Banna nel 1928), nascita della Jamaat-e-Islami in India britannica (Abul A’la Maududi, 1941) e consolidamento della monarchia saudita wahhabita.',
    modernTrajectory:
      'Include la Repubblica Islamica dell’Iran (dottrina del Velayat-e Faqih dal 1979), partiti islamico-conservatori elettorali (AKP in Turchia, PJD in Marocco, PKS in Indonesia), monarchie del Golfo e movimenti radicali contrastati a livello internazionale.',
    coreTextsAndThinkers: ['Jamal al-Din al-Afghani', 'Hassan al-Banna', 'Abul A’la Maududi', 'Ruhollah Khomeini', 'Rached Ghannouchi'],
    sources: ['Encyclopædia Britannica — Islamism', 'Gilles Kepel; Olivier Roy — Studi sull’Islam politico'],
  },
  {
    family: 'anarchismo_sindacalismo',
    label: 'Anarchismo e Sindacalismo Rivoluzionario',
    shortSummary:
      'Tradizione antiautoritaria che rifiuta lo Stato centralizzato e le gerarchie coercitive in favore di federazioni autogestite, sindacalismo d’azione diretta e mutualismo.',
    ww1Trajectory:
      'Forte radicamento in Spagna (CNT), Italia (USI), Francia (CGT pre-1914), Russia (Makhnovščina in Ucraina dal 1918) e Americhe (IWW); la guerra divise gli anarchici fra antimilitarismo rigoroso (Errico Malatesta) e una minoranza interventista (Manifesto dei Sedici).',
    ww2Trajectory:
      'Culmine nella Rivoluzione sociale spagnola (1936–1939) durante la Guerra Civile contro il franchismo; partecipazione di nuclei anarchici e libertari alle resistenze europee contro l’Asse.',
    modernTrajectory:
      'Presente oggi in movimenti extraparlamentari, collettivi autogestiti, sindacalismo di base, municipalismo libertario e confederalismo democratico (es. esperienze nel Nord-Est della Siria).',
    coreTextsAndThinkers: ['Michail Bakunin', 'Pëtr Kropotkin', 'Errico Malatesta', 'Emma Goldman', 'Georges Sorel', 'Noam Chomsky'],
    sources: ['Enciclopedia Treccani — Anarchismo', 'Stanford Encyclopedia of Philosophy — Anarchism'],
  },
  {
    family: 'libertarismo',
    label: 'Libertarismo e Liberismo Economico Radicale',
    shortSummary:
      'Dottrina centrata sulla massima estensione della libertà individuale e della proprietà privata, con drastica riduzione dell’intervento statale, della spesa pubblica e della regolamentazione fiscale.',
    ww1Trajectory:
      'Radicato nella scuola economica austriaca e nel liberismo classico anti-interventista che criticò l’espansione fiscale e monetaria dello Stato bellico.',
    ww2Trajectory:
      'Riflessione teorica contro il collettivismo e la pianificazione statale: nel 1944 Friedrich von Hayek pubblicò «La via della schiavitù», gettando le basi del neoliberalismo e della Mont Pelerin Society (1947).',
    modernTrajectory:
      'Influente nel dibattito economico globale dal tardo Novecento; oggi rappresentato da correnti libertarie statunitensi, partiti liberal-liberisti europei e dall’anarcocapitalismo al governo in Argentina (La Libertad Avanza).',
    coreTextsAndThinkers: ['Ludwig von Mises', 'Friedrich von Hayek', 'Milton Friedman', 'Robert Nozick', 'Murray Rothbard'],
    sources: ['Stanford Encyclopedia of Philosophy — Libertarianism', 'Encyclopædia Britannica — Libertarianism'],
  },
];
