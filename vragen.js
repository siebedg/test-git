// [vraag, [juist, fout, fout, fout], weetje] - de volgorde wordt in het spel geschud
const RONDES = [
  { naam: "Belgisch bier", vragen: [
    ["Welke trappist staat bekend om zijn flesje zonder etiket?", ["Westvleteren", "Orval", "Chimay", "Rochefort"], "Alle info stond jarenlang gewoon op de kroonkurk."],
    ["Wat heeft de vis in het logo van Orval in zijn bek?", ["Een gouden ring", "Een hopbel", "Een sleutel", "Een kruis"], "Volgens de legende bracht een forel de verloren ring van gravin Mathilde terug."],
    ["Welk dier staat op het etiket van Delirium Tremens?", ["Een roze olifant", "Een groene krokodil", "Een blauwe beer", "Een paarse draak"], "Roze olifanten zien staat voor hallucineren door te veel drank."],
    ["In welk dorp wordt Duvel gebrouwen?", ["Breendonk", "Buggenhout", "Melle", "Watou"], "Brouwerij Duvel Moortgat staat in Breendonk, bij Puurs."],
    ["Hoeveel Belgische abdijbieren dragen nog het officiële trappistenlabel?", ["5", "3", "6", "11"], "Chimay, Orval, Rochefort, Westmalle en Westvleteren. Achel verloor het label in 2021."],
    ["Voor welk beroep werd het Kwak-glas volgens het verhaal bedacht?", ["Koetsier", "Smid", "Mijnwerker", "Visser"], "Het glas hing in een houder aan de koets, zodat de koetsier kon drinken zonder af te stappen."],
    ["Wat was het beroep van Pierre Celis, de man die het witbier van Hoegaarden redde?", ["Melkboer", "Pastoor", "Bakker", "Postbode"], "Hij begon in de jaren 60 opnieuw witbier te brouwen, nadat de laatste witbierbrouwer gestopt was."],
    ["In welk jaar werd de Belgische biercultuur erkend door Unesco?", ["2016", "1998", "2006", "2021"], "Sindsdien is ze officieel immaterieel cultureel erfgoed."],
    ["Uit welke stad komt Rodenbach?", ["Roeselare", "Kortrijk", "Oudenaarde", "Brugge"], "Het roodbruine bier rijpt er in enorme eiken vaten."],
    ["Als wat werd Stella Artois in 1926 gelanceerd?", ["Als kerstbier", "Als zomerbier", "Als tafelbier voor kinderen", "Als bier voor soldaten"], "Stella is Latijn voor ster, een verwijzing naar de kerstster."]
  ]},
  { naam: "Brouwen en stijlen", vragen: [
    ["Welk ingrediënt geeft bier zijn bitterheid?", ["Hop", "Gist", "Mout", "Koriander"], "Hop houdt bier ook langer goed."],
    ["Welk ingrediënt ontbrak in het Duitse Reinheitsgebot van 1516?", ["Gist", "Water", "Hop", "Gerst"], "Men wist toen nog niet precies wat gist deed."],
    ["Wat is geuze?", ["Een mengeling van jonge en oude lambiek", "Pils met kriekensap", "Tripel op wijnvaten", "Witbier zonder kruiden"], "De mengeling gist verder op fles. Vandaar de bubbels."],
    ["Hoe gist lambiek?", ["Spontaan, met wilde gisten uit de lucht", "Met bakkersgist", "Met champagnegist", "Helemaal niet"], "Het hete brouwsel koelt 's nachts af in een open bak: het koelschip."],
    ["Welke krieken horen traditioneel in oude kriek?", ["Schaarbeekse krieken", "Haspengouwse krieken", "Sint-Truidense krieken", "Gentse krieken"], "Ze zijn zeldzaam geworden, dus brouwers gebruiken vaak ook andere soorten."],
    ["Waar staat de I in IPA voor?", ["India", "Imperial", "Irish", "Island"], "India Pale Ale: het lichte, sterk gehopte bier werd naar Brits-Indië verscheept."],
    ["Wat is mout?", ["Gekiemd en gedroogd graan", "Gemalen hop", "Gekookte gist", "Gebrande suiker"], "Meestal gerst. Door het kiemen kan zetmeel later suiker worden."],
    ["Waar krijgt stout zijn donkere kleur van?", ["Gebrande gerst of mout", "Cola", "Zwarte hop", "Lang rijpen in de fles"], "Net als bij koffie zorgt het branden voor kleur en smaak."],
    ["Wat meet je met IBU?", ["Bitterheid", "Alcohol", "Kleur", "Schuim"], "IBU staat voor International Bitterness Units."],
    ["Welk gas zorgt voor de romige schuimkraag van Guinness?", ["Stikstof", "Zuurstof", "Helium", "Waterstof"], "In de blikjes zit daarvoor zelfs een plastic bolletje."]
  ]},
  { naam: "Sterke drank", vragen: [
    ["Van welke plant maak je tequila?", ["Blauwe agave", "Cactusvijg", "Aloë vera", "Maïs"], "Agave lijkt op een cactus, maar is het niet."],
    ["Welke smaak móét gin hebben?", ["Jeneverbes", "Komkommer", "Citroen", "Kardemom"], "Zonder jeneverbes mag het geen gin heten."],
    ["Waarvan wordt rum gemaakt?", ["Suikerriet", "Kokosnoot", "Rijst", "Banaan"], "Vaak uit melasse, het restproduct van de suikerproductie."],
    ["Wat distilleer je om cognac te maken?", ["Witte wijn", "Appelcider", "Bier", "Rode port"], "Daarna rijpt hij minstens twee jaar op eik."],
    ["Wat betekent 'single' in single malt whisky?", ["Van één distilleerderij", "Uit één vat", "Eén keer gedistilleerd", "Van één boerderij"], "Er mogen wel verschillende vaten van die distilleerderij in zitten."],
    ["Hoe lang moet Schotse whisky minstens rijpen?", ["3 jaar", "1 jaar", "8 jaar", "12 jaar"], "En dat moet in Schotland gebeuren, in eiken vaten."],
    ["Wat is de 'angels' share'?", ["Drank die uit het vat verdampt", "Het gratis glas van de barman", "De eerste fles van een vat", "Het bezinksel onderaan"], "In Schotland is dat ongeveer 2 procent per jaar."],
    ["Hoeveel kruiden en plantaardige ingrediënten zitten er in Jägermeister?", ["56", "12", "27", "101"], "Het volledige recept is geheim."],
    ["Welke drank heeft een eigen museum en jaarlijkse feesten in Hasselt?", ["Jenever", "Whisky", "Absint", "Advocaat"], "Tijdens de Jeneverfeesten stroomt er zelfs jenever uit het Borrelmanneke."],
    ["Welke drank kreeg de bijnaam 'de groene fee'?", ["Absint", "Chartreuse", "Pisang", "Crème de menthe"], "België verbood hem van 1905 tot 2005."]
  ]},
  { naam: "Wijn, bubbels en cocktails", vragen: [
    ["Welke druif zit er bijna altijd in een champagne 'blanc de blancs'?", ["Chardonnay", "Pinot noir", "Merlot", "Riesling"], "Het betekent letterlijk: wit van witte druiven."],
    ["Uit welk land komt cava?", ["Spanje", "Italië", "Portugal", "Frankrijk"], "Vooral uit Catalonië, met een tweede gisting op fles zoals bij champagne."],
    ["Van welke druif wordt prosecco gemaakt?", ["Glera", "Chardonnay", "Muscat", "Sauvignon blanc"], "De druif heette vroeger zelf ook prosecco."],
    ["Hoeveel wijn zit er in een magnumfles?", ["1,5 liter", "1 liter", "3 liter", "6 liter"], "Dat zijn twee gewone flessen."],
    ["Hoe krijgt rode wijn zijn kleur?", ["De druivenschillen gisten mee", "Er komt kleurstof bij", "Het sap is van nature rood", "Door het eikenhout"], "Het sap van de meeste blauwe druiven is bijna kleurloos."],
    ["Waarom is port sterker en zoeter dan gewone wijn?", ["Er gaat druivenbrandewijn bij", "Hij wordt ingekookt", "De druiven zijn bevroren", "Hij rijpt 20 jaar"], "De brandewijn stopt de gisting, waardoor er suiker overblijft."],
    ["Welke sterke drank zit er in een mojito?", ["Witte rum", "Wodka", "Gin", "Tequila"], "Met munt, limoen, suiker en bruiswater."],
    ["Wat zit er in een klassieke negroni?", ["Gin, Campari en rode vermout", "Wodka, Aperol en cava", "Whisky, Campari en cola", "Rum, vermout en limoen"], "In gelijke delen, met een stukje sinaasappel."],
    ["Welke sterke drank zit er in een espresso martini?", ["Wodka", "Gin", "Rum", "Whisky"], "Met koffielikeur en verse espresso."],
    ["Met welke drank maak je een caipirinha?", ["Cachaça", "Pisco", "Tequila", "Sake"], "Cachaça komt uit Brazilië en wordt van vers suikerrietsap gemaakt."]
  ]},
  { naam: "Wereld en weetjes", vragen: [
    ["In welk land drinken ze het meeste bier per persoon?", ["Tsjechië", "Duitsland", "België", "Ierland"], "Bijna 150 liter per persoon in 2024, en al meer dan 30 jaar op nummer 1."],
    ["In welke maand begint het Oktoberfest in München?", ["September", "Oktober", "Augustus", "November"], "Het begint meestal halverwege september en eindigt begin oktober."],
    ["Welke brouwerij noemt zichzelf de oudste ter wereld?", ["Weihenstephan", "Guinness", "Pilsner Urquell", "Carlsberg"], "De Beierse brouwerij verwijst naar het jaar 1040."],
    ["Aan welke plant is hop nauw verwant?", ["Cannabis", "Klaver", "Druif", "Brandnetel"], "Ze horen allebei bij de hennepfamilie."],
    ["Door welke discussie ontstond het Guinness Book of Records?", ["Wat is de snelste jachtvogel van Europa?", "Wie drinkt het snelst een pint?", "Wat is het oudste café?", "Wie is de grootste man?"], "De baas van Guinness vond het antwoord in geen enkel boek."],
    ["Voor wat ben je bang als je 'cenosillicafobie' hebt?", ["Een leeg glas", "Bierschuim", "Dronken mensen", "Kroonkurken"], "Het is een grapwoord, geen echte diagnose."],
    ["Hoeveel alcohol mag er in België maximaal in 'alcoholvrij' bier zitten?", ["0,5%", "0,0%", "1,2%", "2%"], "Alcoholvrij is dus niet altijd 0,0."],
    ["Van welk graan wordt sake gemaakt?", ["Rijst", "Gerst", "Gierst", "Tarwe"], "Sake wordt gebrouwen, niet gedistilleerd. Daarin lijkt het op bier."],
    ["Welke soort alcohol zit er in bier, wijn en sterke drank?", ["Ethanol", "Methanol", "Propanol", "Butanol"], "Methanol is giftig. Dat is het gevaar van slecht gestookte drank."],
    ["Wat helpt echt om sneller nuchter te worden?", ["Niets, alleen tijd", "Sterke koffie", "Een koude douche", "Een vettige hap"], "Je lever heeft ongeveer een tot anderhalf uur nodig per glas."]
  ]}
];
