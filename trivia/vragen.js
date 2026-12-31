// [vraag, [juist, fout, fout, fout], weetje] - de volgorde wordt in het spel geschud
const RONDES = [
  { naam: "Muziek", vragen: [
    ["Wie componeerde De vier jaargetijden?", ["Vivaldi", "Bach", "Mozart", "Händel"], "Het zijn vier vioolconcerten, eentje per seizoen."],
    ["Hoeveel toetsen heeft een gewone piano?", ["88", "76", "92", "100"], "52 witte en 36 zwarte."],
    ["Uit welke stad kwam Adolphe Sax, de uitvinder van de saxofoon?", ["Dinant", "Luik", "Namen", "Bergen"], "Je vindt er vandaag overal reuzensaxofoons in de stad."],
    ["Wie won in 1986 het Songfestival voor België?", ["Sandra Kim", "Lio", "Viktor Lazlo", "Dana Winner"], "In J'aime la vie zong ze dat ze 15 was. In het echt was ze 13."],
    ["Wat was de echte voornaam van Freddie Mercury?", ["Farrokh", "Frederick", "Fernando", "Farid"], "Hij werd geboren als Farrokh Bulsara, op Zanzibar."],
    ["Welke componist was doof toen zijn Negende symfonie in première ging?", ["Beethoven", "Chopin", "Mozart", "Brahms"], "Men moest hem naar het publiek draaien om het applaus te zien."],
    ["In welke Brusselse gemeente werd Jacques Brel geboren?", ["Schaarbeek", "Anderlecht", "Elsene", "Molenbeek"], "In 1929. Hij werd later wereldberoemd vanuit Parijs."],
    ["Van welk woord is 'Stromae' een omkering?", ["Maestro", "Amsterdam", "Metronoom", "Mistral"], "Lettergrepen omdraaien heet in het Frans 'verlan'."],
    ["Hoeveel snaren heeft een viool?", ["4", "5", "6", "8"], "Ze zijn gestemd op sol, re, la en mi."],
    ["Uit welke stad kwamen The Beatles?", ["Liverpool", "Manchester", "Londen", "Birmingham"], "Ze speelden er honderden keren in de Cavern Club."]
  ]},
  { naam: "Kunst", vragen: [
    ["In welke stad hangt De sterrennacht van Van Gogh?", ["New York", "Amsterdam", "Parijs", "Londen"], "In het MoMA, dus niet in het Van Gogh Museum."],
    ["Welke Belg schilderde 'Ceci n'est pas une pipe'?", ["René Magritte", "Paul Delvaux", "James Ensor", "Constant Permeke"], "Het is geen pijp, want het is maar een afbeelding van een pijp."],
    ["In welke stad woonde en werkte James Ensor bijna heel zijn leven?", ["Oostende", "Gent", "Antwerpen", "Knokke"], "Zijn maskers haalde hij uit de souvenirwinkel van zijn familie."],
    ["Welk paneel van het Lam Gods werd in 1934 gestolen en nooit teruggevonden?", ["De rechtvaardige rechters", "De zingende engelen", "Adam en Eva", "De ridders van Christus"], "In de Gentse kathedraal hangt nu een kopie."],
    ["In welk jaar werd de Mona Lisa uit het Louvre gestolen?", ["1911", "1889", "1945", "1968"], "De dief had in het museum gewerkt. Ze dook pas twee jaar later op in Italië."],
    ["Wie schilderde Guernica?", ["Picasso", "Dalí", "Miró", "Goya"], "Het toont het bombardement op een Baskische stad in 1937."],
    ["Wie schilderde de smeltende klokken?", ["Salvador Dalí", "Magritte", "Picasso", "Andy Warhol"], "Het werk heet De volharding der herinnering en is kleiner dan een A3-blad."],
    ["Hoe groot is het beeld David van Michelangelo ongeveer?", ["5 meter", "1,8 meter", "3 meter", "9 meter"], "Hij werd uit één blok marmer gehakt dat anderen al hadden opgegeven."],
    ["Wie schilderde Het meisje met de parel?", ["Vermeer", "Rembrandt", "Frans Hals", "Jan Steen"], "Niemand weet zeker wie het meisje was."],
    ["Wie schilderde De kus, met echt bladgoud?", ["Gustav Klimt", "Egon Schiele", "Edvard Munch", "Claude Monet"], "Zijn vader was goudgraveur."]
  ]},
  { naam: "Geschiedenis", vragen: [
    ["In welk jaar werd België onafhankelijk?", ["1830", "1789", "1815", "1848"], "De opstand begon na een opera in de Brusselse Munt."],
    ["Wie was de eerste koning der Belgen?", ["Leopold I", "Albert I", "Boudewijn", "Willem I"], "Hij legde de eed af op 21 juli 1831. Vandaar onze nationale feestdag."],
    ["Bij welke stad was de Guldensporenslag van 1302?", ["Kortrijk", "Brugge", "Ieper", "Gent"], "De gouden sporen van de verslagen ridders werden als trofee opgehangen."],
    ["Op welk eiland stierf Napoleon?", ["Sint-Helena", "Elba", "Corsica", "Malta"], "Van Elba was hij eerder ontsnapt, dus stuurden ze hem veel verder weg."],
    ["In welk jaar viel de Berlijnse Muur?", ["1989", "1985", "1991", "1979"], "Op 9 november, mede door een verspreking op een persconferentie."],
    ["Wie was de tweede mens op de maan?", ["Buzz Aldrin", "Michael Collins", "Joeri Gagarin", "Alan Shepard"], "Hij stapte zo'n 20 minuten na Neil Armstrong uit."],
    ["In welk jaar zonk de Titanic?", ["1912", "1905", "1918", "1923"], "Op haar allereerste reis, van Southampton naar New York."],
    ["Voor welke farao werd de grootste piramide van Gizeh gebouwd?", ["Cheops", "Toetanchamon", "Ramses II", "Cleopatra"], "Ze was bijna 4000 jaar het hoogste bouwwerk ter wereld."],
    ["Wie was de laatste tsaar van Rusland?", ["Nicolaas II", "Alexander III", "Peter de Grote", "Ivan de Verschrikkelijke"], "Hij trad af in 1917, tijdens de Russische Revolutie."],
    ["In welk jaar kregen Belgische vrouwen volledig stemrecht?", ["1948", "1919", "1932", "1962"], "Een jaar later stemden ze voor het eerst mee voor het parlement."]
  ]},
  { naam: "Strips, boeken en film", vragen: [
    ["Waar komt de naam Hergé vandaan?", ["Zijn omgekeerde initialen", "De naam van zijn hond", "Het dorp waar hij opgroeide", "Een figuur uit een opera"], "Georges Remi: G.R. wordt R.G., en dat klinkt in het Frans als Hergé."],
    ["Wie bedacht De Smurfen?", ["Peyo", "Franquin", "Morris", "Willy Vandersteen"], "Ze doken in 1958 voor het eerst op in een verhaal van Johan en Pirrewiet."],
    ["Wie tekende Suske en Wiske?", ["Willy Vandersteen", "Marc Sleen", "Jef Nys", "Bob De Moor"], "In het allereerste verhaal deed Suske nog niet mee."],
    ["Hoe heet het paard van Lucky Luke?", ["Jolly Jumper", "Rataplan", "Silver", "Bessy"], "Rataplan is de hond, en niet de slimste."],
    ["Van welk perron vertrekt de Zweinsteinexpres in Harry Potter?", ["9¾", "7½", "13", "10¼"], "In het echte station King's Cross kun je er een foto nemen."],
    ["Wie schreef Frankenstein?", ["Mary Shelley", "Bram Stoker", "Edgar Allan Poe", "Jane Austen"], "Ze was 18 toen ze eraan begon."],
    ["Wie regisseerde E.T. en Jurassic Park?", ["Steven Spielberg", "George Lucas", "James Cameron", "Ridley Scott"], "Ook Jaws en Schindler's List zijn van hem."],
    ["Hoeveel Oscars won de film Titanic?", ["11", "6", "8", "14"], "Evenveel als Ben-Hur en de derde Lord of the Rings."],
    ["Welke nationaliteit heeft speurder Hercule Poirot?", ["Belgisch", "Frans", "Zwitsers", "Luxemburgs"], "In de boeken ergert hij zich als mensen hem voor een Fransman houden."],
    ["In welk land werd schrijver Roald Dahl geboren?", ["Wales", "Noorwegen", "Engeland", "Australië"], "Zijn ouders waren wel Noors."]
  ]},
  { naam: "Wereld en wetenschap", vragen: [
    ["Wat is de hoofdstad van Australië?", ["Canberra", "Sydney", "Melbourne", "Perth"], "Een compromis, want Sydney en Melbourne wilden het allebei zijn."],
    ["Wat is het grootste orgaan van je lichaam?", ["De huid", "De lever", "De longen", "De hersenen"], "Bij een volwassene is ze bijna 2 vierkante meter groot."],
    ["Hoeveel harten heeft een octopus?", ["3", "1", "2", "8"], "En zijn bloed is blauw."],
    ["Wat is de heetste planeet van ons zonnestelsel?", ["Venus", "Mercurius", "Mars", "Jupiter"], "Door haar dikke atmosfeer is het er rond de 460 graden."],
    ["Wat is het scheikundige symbool van goud?", ["Au", "Go", "Ag", "Gd"], "Van het Latijnse aurum. Ag is zilver."],
    ["Welk land heeft de meeste tijdzones?", ["Frankrijk", "Rusland", "Verenigde Staten", "China"], "Dankzij alle overzeese gebieden. China gebruikt er officieel maar één."],
    ["Wat is het langste bot in je lichaam?", ["Het dijbeen", "Het scheenbeen", "De bovenarm", "Het kuitbeen"], "Het is ongeveer een kwart van je lengte."],
    ["Wat is het kleinste land ter wereld?", ["Vaticaanstad", "Monaco", "San Marino", "Liechtenstein"], "Nog geen halve vierkante kilometer groot."],
    ["Welke Belg legde de basis voor de oerknaltheorie?", ["Georges Lemaître", "Ernest Solvay", "Andreas Vesalius", "Simon Stevin"], "Hij was niet alleen wetenschapper, maar ook priester."],
    ["Hoe lang doet zonlicht erover om de aarde te bereiken?", ["Ongeveer 8 minuten", "Ongeveer 8 seconden", "Ongeveer 8 uur", "Een hele dag"], "Je ziet de zon dus zoals ze 8 minuten geleden was."]
  ]}
];
