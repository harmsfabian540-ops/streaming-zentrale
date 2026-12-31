// Alle Spieldaten. Fahrer, Nummern, Teams, Autos und Punkte: DTM-Saison 2026.
// Fähigkeitswerte und Seltenheit sind für das Spiel festgelegt, die Streckenformen sind vereinfacht.
const FAHRER = [
  // nr, Name, Kürzel, Team, Auto, Bauart, Farben, Punkte 2026, Seltenheit, [Überholen, Verteidigen, Konstanz, Reifen, Sprit, Regen]
  [91,'Thomas Preining','PRE','Manthey','Porsche 911 GT3 R','porsche',['#e8ff0a','#2fd048','#111318'],225,2,[58,55,62,58,52,56]],
  [80,'Maro Engel','ENG','Mercedes-AMG Team Ravenol','Mercedes-AMG GT3','front',['#1c35c8','#e0a51e','#ffffff'],213,2,[57,58,58,55,55,55]],
  [11,'Marco Wittmann','WIT','Schubert Motorsport','BMW M4 GT3 Evo','front',['#0c8a4d','#f4f7f5','#101418'],198,2,[53,58,61,59,56,52]],
  [22,'Lucas Auer','AUE','Mercedes-AMG Team Landgraf','Mercedes-AMG GT3','front',['#1f66dc','#ffffff','#ffffff'],182,2,[57,54,57,55,53,59]],
  [14,'Matteo Cairoli','CAI','Emil Frey Racing','Ferrari 296 GT3 Evo','mid',['#f39ccb','#17235f','#d91a28'],160,2,[59,52,52,53,54,55]],
  [7,'Nicki Thiim','THI','Comtoyou Racing','Aston Martin Vantage GT3','front',['#0b6b58','#e6ff14','#ffffff'],149,1,[56,50,46,47,46,54]],
  [25,'Ben Dörr','DÖR','Dörr Motorsport','McLaren 720S GT3 Evo','mid',['#14161c','#ff7a1f','#ffffff'],139,1,[52,48,46,46,48,49]],
  [36,'Arjun Maini','MAI','HRT Ford Racing','Ford Mustang GT3 Evo','front',['#17389f','#ffc814','#ffffff'],133,1,[49,50,48,47,49,47]],
  [90,'Ricardo Feller','FEL','Manthey','Porsche 911 GT3 R','porsche',['#0fe23c','#d8f21a','#111318'],121,1,[48,47,51,50,47,48]],
  [48,'Jules Gounon','GOU','Mercedes-AMG Team Mann-Filter','Mercedes-AMG GT3','front',['#fff01a','#0f9b45','#0f9b45'],111,1,[49,51,49,50,50,46]],
  [69,'Thierry Vermeulen','VER','Emil Frey Racing','Ferrari 296 GT3 Evo','mid',['#1b2f92','#dd1a26','#ffd21f'],107,1,[50,47,45,45,45,48]],
  [130,'Luca Engstler','EST','Red Bull Team ABT','Lamborghini Temerario GT3','mid',['#172445','#f2dc1a','#d3142b'],99,1,[50,46,45,46,46,49]],
  [63,'Mirko Bortolotti','BOR','TGI Team by GRT','Lamborghini Temerario GT3','mid',['#b8934a','#0d0d10','#ffffff'],97,1,[52,50,45,46,45,46]],
  [3,'Kelvin van der Linde','VDL','Schubert Motorsport','BMW M4 GT3 Evo','front',['#b39455','#d8171f','#ffb22e'],96,1,[53,50,46,45,44,47]],
  [64,'Finn Wiebelhaus','WIE','HRT Ford Racing','Ford Mustang GT3 Evo','front',['#f4f3f7','#c65bd8','#6d2fb3'],78,0,[42,38,37,38,39,38]],
  [29,'Bastian Buus','BUU','Land-Motorsport','Porsche 911 GT3 R','porsche',['#d1121f','#12141c','#ffffff'],66,0,[40,38,40,41,38,37]],
  [10,'Marco Mapelli','MAP','ABT Sportsline','Lamborghini Temerario GT3','mid',['#172445','#e0182a','#ffc906'],57,0,[39,41,38,39,40,37]],
  [84,'Tom Kalender','KAL','Mercedes-AMG Team Landgraf','Mercedes-AMG GT3','front',['#f6f6f7','#d0141f','#d0141f'],49,0,[41,36,36,37,38,39]],
  [16,'Timo Glock','GLO','Dörr Motorsport','McLaren 720S GT3 Evo','mid',['#14161c','#ff7a1f','#1550b8'],30,0,[36,41,40,39,40,41]],
  [19,'Maximilian Paul','PAU','TGI Team by GRT','Lamborghini Temerario GT3','mid',['#b8934a','#0d0d10','#14214f'],14,0,[39,36,34,36,36,42]],
  [8,'Nicolas Baert','BAE','Comtoyou Racing','Aston Martin Vantage GT3','front',['#e6ff14','#0b6b58','#0b6b58'],8,0,[36,36,35,36,37,36]],
].map(a => ({nr:a[0],name:a[1],kurz:a[2],team:a[3],auto:a[4],bau:a[5],farben:a[6],punkte:a[7],selten:a[8],werte:a[9],werbung:({91:'KÜS',90:'KÜS',80:'Ravenol',48:'Mann-Filter',22:'adidas',84:'febi',3:'Shell Helix',11:'Schaeffler',14:'BWT',69:'Red Bull',7:'Mascot',8:'Mascot',25:'YUKAtel',16:'YUKAtel',36:'Ravenol',64:'speedlink',130:'Red Bull',10:'Red Bull',63:'TGI',19:'TGI',29:'Eibach'})[a[0]],marke:{Porsche:'porsche','Mercedes-AMG':'mercedes',BMW:'bmw',Ferrari:'ferrari',Aston:'aston',McLaren:'mclaren',Ford:'ford',Lamborghini:'lamborghini'}[a[4].split(' ')[0]]}));
// Fahrweise im Spiel. Für das Spiel ausgedacht, sie sagt nichts über die echten Fahrer aus
const ARTEN = {
  angreifer:['Angreifer','Greift oft an, auch wenn es eng wird','Reifen halten etwas kürzer'], mauer:['Mauer','Lässt kaum jemanden vorbei','Greift selbst selten an'], regen:['Regenprofi','Im Nassen richtig schnell','Im Trockenen ohne Vorteil'],
  sanft:['Reifenflüsterer','Reifen halten viel länger','Greift selbst selten an'], uhr:['Uhrwerk','Macht halb so viele Fehler','Ohne besondere Angriffe'], fuchs:['Fuchs','Trickst gern und fällt nie auf Finten rein','Innen und außen ganz normal'], wild:['Draufgänger','Mit Attacke noch schneller','Macht mehr Fehler'],
};
const ART_NR = {91:'uhr',80:'mauer',11:'sanft',22:'regen',14:'angreifer',7:'wild',25:'angreifer',36:'fuchs',90:'sanft',48:'fuchs',69:'angreifer',130:'uhr',63:'mauer',3:'wild',64:'angreifer',29:'uhr',10:'fuchs',84:'regen',16:'mauer',19:'wild',8:'sanft',
  5:'fuchs',77:'regen',44:'angreifer',27:'uhr',99:'mauer',12:'sanft',18:'wild',23:'angreifer',31:'mauer',33:'uhr',42:'regen',55:'fuchs',66:'wild',71:'regen',17:'angreifer',21:'sanft',38:'uhr',57:'mauer',72:'wild',88:'fuchs',96:'sanft'};
const artVon = nr => ART_NR[nr] || Object.keys(ARTEN)[nr%7];
// Eigene Fahrer: frei erfunden. Team, Auto und Farben kommen aus der Karriere.
const TALENTE = [
  [5,'Levin Harkort','HAR','de',3,21],[77,'Mika Solvander','SOL','fi',2,20],[44,'Elia Rovantini','ROV','it',3,19],[27,'Noé Carsault','CAR','fr',2,22],[99,'Jannik Brevendahl','BRE','dk',2,20],
  [12,'Tilda Rosenquist','ROS','se',1,19],[18,'Ruben Tasselaar','TAS','nl',1,21],[23,'Kaya Demirhal','DEM','de',1,20],[31,'Oskar Wielinski','WLI','pl',1,22],[33,'Matteo Brunhart','BRU','ch',1,19],[42,'Lio Stadlhuber','STA','at',1,20],[55,'Hanna Kesselring','KES','de',1,18],[66,'Tomás Averedo','AVE','es',1,21],[71,'Finlay Marwick','MRW','gb',1,20],
  [17,'Joris Vandermolen','VMO','be',0,19],[21,'Ben Kaltwasser','KWA','de',0,18],[38,'Emil Sonnfeld','SON','de',0,18],[57,'Paul Drechsel','DRE','de',0,19],[72,'Luca Zanderino','ZAN','it',0,18],[88,'Nele Achterberg','ACH','de',0,18],[96,'Aron Feldmoser','FEM','at',0,19],
].map((a,i)=>({nr:a[0],name:a[1],kurz:a[2],land:a[3],selten:a[4],alter:a[5],eigen:true,werte:FAHRER[i].werte.map((_,k,w)=>w[(k+i)%6]+(a[4]===3?4:0))}));
const LAND = {de:['Deutschland','#111','#d00','#fc0'],fi:['Finnland','#fff','#1550a5','#fff'],it:['Italien','#0a8f4a','#fff','#d22'],fr:['Frankreich','#1a3f9c','#fff','#e2232e'],dk:['Dänemark','#c8102e','#fff','#c8102e'],se:['Schweden','#0a5ca8','#fc0','#0a5ca8'],nl:['Niederlande','#ae1c28','#fff','#21468b'],pl:['Polen','#fff','#fff','#dc143c'],ch:['Schweiz','#d52b1e','#fff','#d52b1e'],at:['Österreich','#ed2939','#fff','#ed2939'],es:['Spanien','#c60b1e','#ffc400','#c60b1e'],gb:['Großbritannien','#012169','#fff','#c8102e'],be:['Belgien','#111','#fae042','#ed2939']};
// Marken für die Karriere: Bonus auf Leistung, Aero, Grip, Zuverlässigkeit, Boxenstopp
const MARKEN = {
  porsche:['Porsche','911 GT3 R',[0,0,3,1,0],'Viel Grip'], bmw:['BMW','M4 GT3 Evo',[1,1,1,1,0],'Ausgeglichen'], mercedes:['Mercedes-AMG','GT3',[1,0,0,4,0],'Sehr zuverlässig'], ferrari:['Ferrari','296 GT3 Evo',[2,2,0,0,0],'Schnell überall'],
  lamborghini:['Lamborghini','Temerario GT3',[4,0,0,0,0],'Viel Leistung'], mclaren:['McLaren','720S GT3 Evo',[0,4,0,0,0],'Starke Aero'], aston:['Aston Martin','Vantage GT3',[0,2,2,0,0],'Gut in Kurven'], ford:['Ford','Mustang GT3 Evo',[2,0,0,0,5],'Schnelle Boxencrew'],
};
const LACKE = [['#e0202b','#ffffff','#111318'],['#1746b8','#ffffff','#ff7a14'],['#111318','#d8a531','#ffffff'],['#ffffff','#e0202b','#1746b8'],['#ff7a14','#111318','#ffffff'],['#7a1fd1','#ffd21f','#ffffff'],['#0f8a5f','#ffffff','#d9e021'],['#aeb6c4','#1746b8','#111318']];
// Karriere: der Winter-Fahrermarkt. Alle Wechsel im Spiel sind erfunden.
const GRUENDE = ['Vertrag nicht verlängert','besseres Angebot bekommen','Streit mit dem Team über die Strategie','unzufrieden mit dem Auto','sucht eine neue Herausforderung','das Team wollte einen Neuanfang','mit dem Renningenieur zerstritten'];
const ENDE = ['möchte mehr Zeit für die Familie','hört nach langer Karriere auf','wechselt auf die Langstrecke','arbeitet künftig als Berater im Fahrerlager'];
const ROUTINIERS = [16,80,10,7,11,3]; // nur diese können im Spiel ihre Karriere beenden
const NEULINGE = [[4,'Tim Rosenau','RSN'],[15,'Felipe Arantz','ARA'],[28,'Moritz Helmbrecht','HEL'],[39,'Dario Fenzoni','FEN'],[50,'Sven Aldermann','ALD'],[61,'Loic Marchetaud','MCH']];
// Belohnungspass: Erfahrung für die nächste Stufe und Belohnung je Stufe
const PASS_STUFEN = 40, passBedarf = n => 160+n*20;
const passLohn = n => n===40?{t:'Profi-Fahrer sicher',a:'epik'}:n%10===0?{t:'Meister-Kiste',a:'gold'}:n%5===0?{t:'Podium-Kiste',a:'silber'}:n%5===1?{t:`${200+n*40} Münzen`,a:'m',n:200+n*40}:n%5===2?{t:'Boxen-Kiste',a:'bronze'}:n%5===3?{t:`${8+Math.floor(n/2)} Credits`,a:'c',n:8+Math.floor(n/2)}:{t:`${4+Math.floor(n/4)} Fahrerkarten`,a:'k',n:4+Math.floor(n/4)};
// Teamzentrale: vier Gebäude mit je fünf Stufen
const ZENTRALE = [['crew','Boxencrew','Schnellere Stopps'],['wind','Entwicklungszentrum','Mehr Aerodynamik und Grip'],['akad','Fahrerakademie','Alle deine Fahrer werden besser'],['fit','Fitnessraum','Bessere Laune nach jedem Rennen'],['fans','Fanshop','Mehr Münzen nach jedem Rennen'],['pokal','Pokalraum','Mehr Münzen für jedes Podium']];
const ZENTRALE_KOSTEN = [1500,4000,9000,18000,35000];
// Abzeichen: [Text, Messwert, Ziel, Credits]
const ABZEICHEN = [['Erstes Rennen','rennen',1,10],['25 Rennen','rennen',25,30],['100 Rennen','rennen',100,100],['50 Autos überholt','ueber',50,25],['500 Autos überholt','ueber',500,100],['Erstes Podium','podien',1,40],['10 Podien','podien',10,80],['Erster Sieg','siege',1,60],['10 Siege','siege',10,150],['Doppelsieg','doppel',1,150],['Sieg im Regen','regen',1,80],['10-mal vor dem Rivalen','rivale',10,60],['Meister der DTM','titel',1,300]];
const WERTE = ['Überholen','Verteidigen','Konstanz','Reifen','Sprit','Regen'];
// Seltenheit der Teile, von 0 bis 5. Farben: --s0 bis --s5 in werk.css und Werk.FARBE
const SELTEN = ['Häufig','Selten','Sehr selten','Episch','Legendär','Mythisch'];
// Können der Fahrer, von 0 bis 3, mit der Farbe aus derselben Reihe: grau, blau, lila, gold
const KOENNEN = ['Anfänger','Durchschnittlicher Fahrer','Profi','Champ'], KOENNEN_FARBE = [0,2,3,4];

// Teile: je Bereich sechs Stück, eins je Seltenheit. Werte: Leistung, Aero, Grip, Zuverlässigkeit, Boxenstopp
const TEILWERTE = ['Leistung','Aero','Grip','Zuverlässigkeit','Boxenstopp'];
const BEREICHE = [['bremse','Bremsen'],['getriebe','Getriebe'],['heck','Heckflügel'],['front','Splitter'],['fahrwerk','Fahrwerk'],['motor','Motor']];
const TEILE = [
  ['bremse','Stahlscheibe',0,[2,3,6,5,4]],['bremse','Renn-Sechskolben',1,[4,6,6,4,5]],['bremse','Kühlschacht Pro',2,[4,6,8,6,6]],['bremse','Endurance-Anker',3,[6,7,11,9,8]],
  ['getriebe','Sechsgang Basis',0,[6,2,3,5,4]],['getriebe','Kurzer Achsantrieb',1,[8,4,5,4,4]],['getriebe','Schaltwippe Sprint',2,[9,5,5,5,6]],['getriebe','Sequenziell X',3,[12,6,7,8,8]],
  ['heck','Flacher Flügel',0,[6,4,3,4,3]],['heck','Steiler Flügel',1,[3,8,6,4,4]],['heck','Schwanenhals',2,[5,10,6,5,4]],['heck','Hockenheim-Paket',3,[9,12,8,7,5]],
  ['front','Serien-Splitter',0,[3,6,4,4,3]],['front','Dive Planes',1,[3,8,6,4,4]],['front','Tunnel-Splitter',2,[5,10,7,4,4]],['front','Bodenkante Evo',3,[7,13,9,7,5]],
  ['fahrwerk','Straßenfeder',0,[2,4,6,5,3]],['fahrwerk','Curb-Killer',1,[3,4,9,5,4]],['fahrwerk','Vier-Wege-Dämpfer',2,[4,6,11,5,4]],['fahrwerk','Norisring-Setup',3,[7,7,14,8,6]],
  ['motor','Saugmotor',0,[7,2,2,6,3]],['motor','Biturbo',1,[11,3,3,4,4]],['motor','Rennmapping B',2,[12,3,4,6,4]],['motor','Werksmotor 2026',3,[15,5,6,10,6]],
  // Ab hier legendär und mythisch. Neue Teile immer hinten anhängen, die Nummern stehen in den Spielständen
  ['bremse','Carbon-Keramik GT',4,[8,8,14,11,10]],['bremse','Titan-Bremse Rotglut',5,[10,10,17,12,11]],
  ['getriebe','Magnesium-Sechsgang',4,[15,7,9,10,10]],['getriebe','Blitzschalter',5,[18,8,10,12,12]],
  ['heck','Doppeldecker-Flügel',4,[10,16,10,8,7]],['heck','Orkanflügel',5,[12,19,12,9,8]],
  ['front','Vortex-Splitter',4,[8,16,12,8,7]],['front','Asphalt-Hobel',5,[10,19,14,9,8]],
  ['fahrwerk','Drei-Kammer-Dämpfer',4,[8,9,17,10,7]],['fahrwerk','Schwebefahrwerk',5,[10,11,20,11,8]],
  ['motor','Meistermotor',4,[18,6,8,12,7]],['motor','Roter Riese',5,[22,7,9,13,9]],
].map((a,i) => ({id:'t'+i,bereich:a[0],name:a[1],selten:a[2],werte:a[3]}));

const STUFE_KARTEN = [2,4,8,15,30,60,100,160], STUFE_KOSTEN = [100,250,600,1200,2500,5000,9000,15000];

const STRECKEN = [
  {id:'spielberg',name:'Red Bull Ring',ort:'Spielberg',land:'Österreich',datum:'24.–26. April',real:88,laenge:1300,runden:16,regen:.35,welt:'berge',huegel:7,pkt:[[62,88],[40,88],[18,86],[13,78],[22,62],[30,45],[38,22],[44,12],[53,14],[72,26],[90,37],[90,46],[80,50],[64,46],[54,50],[54,60],[64,66],[80,66],[92,70],[95,80],[86,88]]},
  {id:'zandvoort',name:'Circuit Zandvoort',ort:'Zandvoort',land:'Niederlande',datum:'22.–24. Mai',real:96,laenge:1350,runden:16,regen:.35,welt:'duenen',huegel:4,pkt:[[70,88],[45,88],[20,88],[9,80],[14,71],[28,72],[40,73],[47,66],[40,58],[26,54],[16,42],[16,26],[26,14],[40,10],[52,16],[54,28],[46,38],[52,48],[66,46],[74,34],[84,28],[92,38],[88,52],[80,60],[84,70],[93,76],[90,86],[82,88]]},
  {id:'lausitz',name:'Lausitzring',ort:'Klettwitz',land:'Deutschland',datum:'19.–21. Juni',real:93,laenge:1350,runden:16,regen:.2,welt:'wald',huegel:0,pkt:[[40,88],[62,88],[82,86],[92,76],[86,66],[72,64],[66,54],[76,44],[88,38],[90,24],[78,14],[62,16],[54,28],[46,38],[36,32],[34,18],[22,12],[10,20],[10,38],[20,50],[24,62],[12,70],[10,82],[20,88]]},
  {id:'norisring',name:'Norisring',ort:'Nürnberg',land:'Deutschland',datum:'3.–5. Juli',real:52,laenge:920,runden:16,regen:.2,welt:'stadt',huegel:0,pkt:[[45,70],[70,70],[88,68],[94,60],[88,53],[74,52],[60,50],[52,44],[42,40],[30,42],[14,42],[6,50],[6,62],[14,70],[28,70]]},
  {id:'oschersleben',name:'Motorsport Arena',ort:'Oschersleben',land:'Deutschland',datum:'24.–26. Juli',real:84,laenge:1280,runden:16,regen:.25,welt:'wald',huegel:1.5,pkt:[[60,88],[38,88],[18,86],[12,76],[22,70],[34,72],[42,64],[34,54],[18,50],[10,38],[16,24],[30,20],[40,30],[50,40],[60,34],[62,20],[74,12],[88,16],[90,30],[78,40],[76,54],[88,62],[92,76],[82,87]]},
  {id:'nuerburgring',name:'Nürburgring',ort:'Nürburg',land:'Deutschland',datum:'14.–16. August',real:86,laenge:1330,runden:16,regen:.5,welt:'berge',huegel:5,pkt:[[55,90],[35,90],[17,89],[7,83],[9,74],[19,71],[27,64],[22,54],[12,44],[14,28],[24,14],[34,12],[36,24],[38,40],[48,46],[58,36],[66,20],[80,14],[90,22],[88,38],[78,50],[76,62],[86,68],[90,80],[80,90]]},
  {id:'sachsenring',name:'Sachsenring',ort:'Hohenstein-Ernstthal',land:'Deutschland',datum:'11.–13. September',real:78,laenge:1230,runden:16,regen:.35,welt:'berge',huegel:6,pkt:[[38,88],[60,88],[80,88],[92,82],[91,71],[80,66],[66,66],[60,58],[70,50],[86,46],[92,32],[82,18],[64,12],[46,16],[38,28],[28,38],[14,36],[6,46],[9,58],[16,66],[15,77],[21,86]]},
  {id:'hockenheim',name:'Hockenheimring',ort:'Hockenheim',land:'Deutschland',datum:'9.–11. Oktober',real:98,laenge:1400,runden:16,regen:.3,welt:'wald',huegel:0,pkt:[[58,90],[38,90],[18,88],[12,76],[20,62],[30,50],[24,40],[14,30],[20,14],[40,8],[62,10],[82,16],[92,28],[84,36],[68,34],[56,42],[62,52],[78,54],[90,62],[94,76],[88,88],[76,90]]},
];
const SERIEN = [
  ['Rookie-Test',0,0,150,21,38,[2,4]],['Clubsport',50,100,350,28,43,[0,2]],['Trophy',130,250,800,35,47,[3,4]],['GT-Pokal',240,500,1500,43,53,[1,5]],
  ['Junior-Team',380,900,2600,52,59,[6,0]],['Kundenteam',560,1500,4300,62,66,[3,7]],['Werksteam',780,2500,7000,73,74,[5,1]],['DTM-Elite',1050,4000,11000,85,82,[7,3,6]],
].map((a,i)=>({nr:i+1,name:a[0],flaggen:a[1],einsatz:a[2],gewinn:a[3],auto:a[4],fahrer:a[5],strecken:a[6]}));
// Boxenteam: alle erfunden. [Name, Seltenheit, [Heben, Räder, Freigabe], Lieblingsplatz, Spruch, Aussehen]. Neue immer hinten anhängen
// Aussehen: Kopfform aus Koepfe.LEUTE, dazu Haut, Haare, Größe und Brille
const PLAETZE = [['heber','Wagenheber',0],['vl','Vorne links',1],['vr','Vorne rechts',1],['hl','Hinten links',1],['hr','Hinten rechts',1],['frei','Freigabe',2]];
const KANN = ['Heben','Räder','Freigabe'];
const BOXE = [
  ['Ole Krummbiegel',0,[38,22,20],'heber','Hebt alles, auch seine Laune.',['b1',{}]],
  ['Rieke Dombrowe',0,[20,36,24],'vl','Hat mal ein Rad verkehrt herum montiert. Nur einmal.',['b2',{}]],
  ['Tamo Aslanbek',0,[22,35,22],'vr','Pfeift bei der Arbeit. Immer dasselbe Lied.',['b3',{}]],
  ['Jette Overkamp',0,[18,34,28],'hl','Zählt laut mit. Meistens richtig.',['berta',{haut:'#ecc3a4',haar:'#c79a4b',auge:'#4a7a94'}]],
  ['Kuno Pfannkuch',0,[30,33,16],'hr','Kommt wegen der Brötchen, bleibt wegen der Reifen.',['r1',{haut:'#dba884',haar:'#6b4526',gr:1.05,auge:'#5a7488',lippe:'#a8655a'}]],
  ['Merle Sandvoss',0,[16,24,38],'frei','Schaut dreimal hin. Dann noch einmal.',['r2',{haar:'#3a241a'}]],
  ['Bodo Eisenhaupt',1,[48,30,22],'heber','War früher Möbelpacker. Klaviere, vierter Stock.',['udo',{haar:'#8a8d92',gr:1.06}]],
  ['Nele Quandtmeier',1,[24,47,30],'hr','Trainiert mit Eieruhr.',['ohlsen',{haar:'#e2c06e',brille:'#1c1e26'}]],
  ['Fritjof Lammersen',1,[28,46,26],'vl','Spricht mit den Radmuttern. Sie hören zu.',['mika',{haar:'#b5652e',auge:'#4d8a5c'}]],
  ['Zora Blitzinger',2,[30,57,38],'vr','Kein Rad hält sie länger als zwei Sekunden auf.',['tessa',{}]],
  ['Gero Stemmhagen',2,[58,40,26],'heber','Frühstückt sechs Eier und einen Wagenheber.',['r1',{gr:1.09}]],
  ['Ayla Wachsmut',2,[26,36,57],'frei','Sieht ein Auto kommen, bevor man es hört.',['b2',{haut:'#c98f6a',haar:'#1c1512',auge:'#3a2414'}]],
  ['Magnus Drehmoor',3,[42,67,36],'hl','Sein Schlagschrauber hat einen Namen: Brigitte.',['b3',{haut:'#e6b591',haar:'#d1a453',auge:'#3f78a8',lippe:'#b06a5e',gr:1.06}]],
  ['Pia Funkenflug',3,[34,68,44],'vl','Wechselt Räder schneller als ihre Meinung.',['r2',{haar:'#c8321e'}]],
  ['Lasse Adlerblick',3,[34,44,68],'frei','Blinzelt nur in der Winterpause.',['mika',{haut:'#8d5a3c',haar:'#14100d',auge:'#2a1a10',lippe:'#8a4a42'}]],
  ['Wanda Wuchtig',4,[80,56,44],'heber','Hat das Auto einmal ohne Heber angehoben. Aus Versehen.',['berta',{haut:'#8a5638',haar:'#15110e',auge:'#2a1a10',gr:1.08,lippe:'#8f4640'}]],
  ['Bente Carstorf',4,[46,80,54],'vr','Fertig, bevor das Auto steht. Fast.',['ohlsen',{haar:'#f0ead8',brille:'#d4a017'}]],
  ['Der alte Hinnerk',5,[70,92,72],'hr','Niemand weiß, wie alt er ist. Alle wissen, wie schnell.',['udo',{haar:'#f4f5f7',brille:'#c9a227',gr:1.02}]],
].map((a,i) => ({id:'b'+i,name:a[0],selten:a[1],w:a[2],lieb:a[3],text:a[4],kopf:a[5]}));
const KISTEN = {
  bronze:{name:'Boxen-Kiste',zeit:180,karten:9,stapel:3,muenzen:[80,160],credits:[1,3],chance:[.6,.26,.1,.032,.007,.001],fahrer:[.62,.33,.045,.005],lack:.03,preis:30},
  silber:{name:'Podium-Kiste',zeit:1800,karten:22,stapel:4,muenzen:[250,450],credits:[3,7],chance:[.42,.3,.17,.08,.025,.005],fahrer:[.45,.4,.13,.02],lack:.1,preis:90},
  gold:{name:'Meister-Kiste',zeit:10800,karten:50,stapel:5,muenzen:[800,1400],credits:[8,16],chance:[.25,.29,.23,.15,.065,.015],fahrer:[.25,.43,.26,.06],lack:.3,preis:240},
};
const PUNKTE = [25,20,16,13,11,10,9,8,7,6,5,4,3,2,1], QUALI_PUNKTE = [3,2,1];
// Eigene Bilder: Datei in bilder/ legen und hier mit Startnummer eintragen, z. B. fahrer:{17:'bilder/fahrer-17.png'}
const BILDER = {autos:{}, fahrer:{}, strecken:{}};
if (typeof module !== 'undefined') module.exports = {BOXE,PLAETZE,SELTEN,FAHRER,ARTEN,artVon,TALENTE,TEILE,STRECKEN,SERIEN,KISTEN,PUNKTE};
