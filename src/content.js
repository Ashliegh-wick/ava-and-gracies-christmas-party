// !!! SPOILERS !!!  Ashliegh: you're playing, so stop reading here.
// Everything in this file stays on the server. Screens only get an answer once it has been revealed.
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
//
// The first answer in each list is the right one; the game shuffles them.
const q = (text, answers, fact) => ({ text, answers, fact });

// Two questions are picked from each group, so everybody gets something they know.
export const QUIZ = [
  [ // Telly and films
    q('In Home Alone, which city are the McCallisters flying to when they forget Kevin?', ['Paris', 'London', 'Rome', 'New York'], 'New York is where he gets lost in the second one. Outstanding parenting.'),
    q('Who plays Scrooge in The Muppet Christmas Carol?', ['Michael Caine', 'Patrick Stewart', 'Albert Finney', 'Jim Broadbent'], 'He played it completely straight, as if every Muppet was a serious actor.'),
    q('In the 1996 Only Fools and Horses Christmas special, Del Boy and Rodney run through the fog dressed as who?', ['Batman and Robin', 'Santa and Rudolph', 'Laurel and Hardy', 'The Blues Brothers'], 'They were on their way to a fancy dress party. It turned out to be a wake.'),
    q('Which conductor was "Andrew Preview" in the 1971 Morecambe and Wise Christmas Show?', ['André Previn', 'Simon Rattle', 'James Last', 'Malcolm Sargent'], 'Eric insisted he was playing all the right notes, but not necessarily in the right order.'),
    q('The Snowman first flew on to Channel 4 at Christmas in which year?', ['1982', '1978', '1987', '1991'], 'Channel 4 itself was less than two months old.'),
    q('In Elf, the four main food groups are candy, candy canes, candy corns and…?', ['Syrup', 'Chocolate', 'Cookies', 'Marshmallows'], 'He puts it on spaghetti. Nobody get any ideas for tomorrow.'),
    q('In which Welsh town do Stacey, Bryn and Nessa live in Gavin & Stacey?', ['Barry', 'Swansea', 'Tenby', 'Newport'], "Tidy. What's occurring?"),
    q("In which decade was the Queen's Christmas message first shown on television?", ['1950s', '1960s', '1940s', '1970s'], 'It was 1957, live from Sandringham.'),
  ],
  [ // Food and drink
    q('Stollen, the fruity Christmas loaf with marzipan, comes from which country?', ['Germany', 'France', 'Denmark', 'Italy'], 'Dresden is so proud of it that it holds a whole stollen festival.'),
    q('Brussels sprouts are the same species as which other vegetable?', ['Cabbage', 'Lettuce', 'Pea', 'Leek'], 'So are broccoli, cauliflower and kale. One plant, many disappointments.'),
    q('What did a traditional mince pie contain that ours usually leave out?', ['Meat', 'Cheese', 'Potato', 'Fish'], 'Often mutton. Gracie would like to bring this back.'),
    q('Which nut is wrapped up in The Purple One from Quality Street today?', ['Hazelnut', 'Almond', 'Pecan', 'Walnut'], "It used to be a Brazil nut. And if you've ever put an empty wrapper back in the tin, we know."),
    q('Which fast food do millions of people in Japan eat at Christmas?', ['Fried chicken', 'Burgers', 'Pizza', 'Hot dogs'], 'KFC takes Christmas orders weeks in advance.'),
    q('Panettone is most closely linked with which Italian city?', ['Milan', 'Naples', 'Venice', 'Palermo'], 'It is also the only cake that doubles as a hat box.'),
    q('A Christingle is made using which fruit?', ['An orange', 'An apple', 'A pear', 'A pineapple'], 'The orange stands for the world. The sweets stand no chance.'),
    q('Marzipan is made from sugar and which nut?', ['Almonds', 'Cashews', 'Walnuts', 'Pistachios'], 'There are two kinds of people: those who love it and those who peel it off.'),
  ],
  [ // Traditions
    q('Tom Smith invented the Christmas cracker in the 1840s. What was his day job?', ['Sweet maker', 'Firework maker', 'Magician', 'Bookbinder'], 'He was inspired by French bonbons in twists of paper. The terrible jokes came later.'),
    q('Which country sends the tree for Trafalgar Square every year?', ['Norway', 'Sweden', 'Canada', 'Finland'], 'It has been a thank you for Second World War support since 1947.'),
    q("Boxing Day is also which saint's day?", ['St Stephen', 'St Nicholas', 'St Andrew', 'St Christopher'], 'Good King Wenceslas looked out on it.'),
    q('What colour are mistletoe berries?', ['White', 'Red', 'Black', 'Orange'], 'If someone is waving red berries over your head, that is holly. Run.'),
    q('In The Twelve Days of Christmas, how many lords are a-leaping?', ['Ten', 'Eight', 'Nine', 'Eleven'], 'Nine ladies dancing, ten lords a-leaping, eleven pipers piping. Very loud house.'),
    q('If your true love really sent every gift in The Twelve Days of Christmas, repeats included, how many would you get?', ['364', '78', '144', '212'], 'One for every day of the year except one. Including 42 swans.'),
    q('In which decade was the first commercial Christmas card printed?', ['1840s', '1780s', '1880s', '1910s'], 'Henry Cole had it made in 1843 because he had too many letters to answer.'),
    q('Why did robins end up on so many Christmas cards?', ['Victorian postmen wore red', 'They only sing in December', 'They nest in holly', 'Queen Victoria kept one'], 'Postmen in red coats were nicknamed robins.'),
  ],
  [ // Around the world
    q('In the Swedish city of Gävle, which giant straw animal keeps being burnt down?', ['A goat', 'A reindeer', 'A pig', 'A bear'], 'It is supposed to stay up. It very often does not.'),
    q('How many Yule Lads visit children in Iceland before Christmas?', ['13', '3', '7', '24'], 'They include Spoon-Licker, Door-Slammer and Sausage-Swiper. We know a few of those.'),
    q('In Catalonia, what does the smiling Christmas log do when children hit it with sticks?', ['Poos out presents', 'Sings carols', 'Tells a joke', 'Bursts into flames'], 'He is called Caga Tió. It is exactly as elegant as it sounds.'),
    q("The city of Rovaniemi calls itself Santa's official home town. Which country is it in?", ['Finland', 'Norway', 'Iceland', 'Sweden'], 'He is there all year round, and he has a post office.'),
    q('Christmas Island belongs to which country?', ['Australia', 'New Zealand', 'The UK', 'Indonesia'], 'It was named on Christmas Day 1643, and it is famous for its millions of red crabs.'),
    q('In Caracas, Venezuela, how do many people travel to early church services at Christmas?', ['On roller skates', 'On donkeys', 'By cable car', 'Walking backwards'], 'Roads are closed so everyone can skate safely.'),
    q('What brings good luck on a Christmas tree in Ukraine?', ["A spider's web", 'A horseshoe', 'An old boot', 'A feather'], 'So if anyone mentions the dusting tomorrow, it is a cultural tradition.'),
    q('"God Jul" is how you say Happy Christmas in which language?', ['Norwegian', 'Dutch', 'Polish', 'Finnish'], 'It works in Swedish as well.'),
  ],
  [ // Ava and Gracie's specialist subject
    q("Gracie's ancestors: the Labrador is descended from fishermen's dogs in which place?", ['Newfoundland', 'Labrador', 'Alaska', 'Greenland'], 'They helped fishermen haul in nets. Gracie now helps with sandwiches.'),
    q("What job gave Ava's springer spaniel family its name?", ['Flushing out birds', 'Jumping fences', 'Hunting in spring', 'Bouncing on beds'], 'They "spring" game into the air. The beds are just a hobby.'),
    q('Which bit of Christmas dinner is safe to share with Ava and Gracie?', ['Plain cooked turkey', 'Christmas pudding', 'Onion gravy', 'A mince pie'], 'Just a little: no skin, bones or seasoning. The other three can be poisonous for dogs.'),
    q('What do female reindeer have that other female deer do not?', ['Antlers', 'Beards', 'Webbed feet', 'Stripes'], 'Males usually lose theirs by Christmas, so Santa may well be running an all-girl team.'),
    q("Which of these is NOT one of Santa's reindeer?", ['Domino', 'Vixen', 'Cupid', 'Comet'], 'Domino is a pizza delivery. Different service, similar hours.'),
    q("In winter, the backs of a reindeer's eyes change from gold to what colour?", ['Blue', 'Green', 'Red', 'Silver'], 'It helps them see in the dark Arctic winter.'),
    q('What is a baby turkey called?', ['A poult', 'A gobblet', 'A squab', 'A cygnet'], 'A gobblet would have been much better.'),
    q('How many legs do Ava, Gracie and all of Santa\'s nine reindeer (Rudolph included) have between them?', ['44', '36', '40', '48'], 'Eleven animals, four legs each. One very crowded sofa.'),
  ],
];

// The last question, one is picked at random. `topic` is all you see before betting.
export const FINAL = [
  { topic: 'Christmas number ones', ...q('Which was the first song to be UK Christmas number one twice for the same artist?', ['Bohemian Rhapsody', 'Last Christmas', 'Mistletoe and Wine', "Merry Xmas Everybody"], 'Queen did it in 1975 and again in 1991.') },
  { topic: 'Christmas number ones', ...q("Last Christmas came out in 1984. When did it finally become the UK's Christmas number one?", ['2023', '1984', '2009', '2016'], 'It took 39 years. In 1984 it was beaten by Band Aid, which George Michael also sang on.') },
];

// Songs for the DJ round, played from someone's own phone.
export const HITS = [
  ['All I Want for Christmas Is You', 'Mariah Carey'],
  ['Merry Xmas Everybody', 'Slade'],
  ['Last Christmas', 'Wham!'],
  ['I Wish It Could Be Christmas Everyday', 'Wizzard'],
  ['Fairytale of New York', 'The Pogues and Kirsty MacColl'],
  ['A Spaceman Came Travelling', 'Chris de Burgh'],
  ['Driving Home for Christmas', 'Chris Rea'],
  ['Wonderful Christmastime', 'Paul McCartney'],
  ["Rockin' Around the Christmas Tree", 'Brenda Lee'],
  ['Jingle Bell Rock', 'Bobby Helms'],
  ['Step into Christmas', 'Elton John'],
  ['Lonely This Christmas', 'Mud'],
  ['Stop the Cavalry', 'Jona Lewie'],
  ["Mary's Boy Child", 'Boney M.'],
  ['Mistletoe and Wine', 'Cliff Richard'],
  ["Do They Know It's Christmas?", 'Band Aid'],
  ['2000 Miles', 'Pretenders'],
  ['Stay Another Day', 'East 17'],
  ["Christmas Time (Don't Let the Bells End)", 'The Darkness'],
];

// The family's favourite artists and others like them, leaning towards the 60s to 90s. Half the DJ turns come from here.
export const CLASSICS = [
  // 60s and 70s
  ['Purple Haze', 'Jimi Hendrix'], ['All Along the Watchtower', 'Jimi Hendrix'], ['Hey Joe', 'Jimi Hendrix'],
  ['Whole Lotta Love', 'Led Zeppelin'], ['Stairway to Heaven', 'Led Zeppelin'], ['Rock and Roll', 'Led Zeppelin'],
  ['Layla', 'Derek and the Dominos'], ['Sunshine of Your Love', 'Cream'],
  ['Go Your Own Way', 'Fleetwood Mac'], ['Dreams', 'Fleetwood Mac'], ['The Chain', 'Fleetwood Mac'],
  ["Ain't No Mountain High Enough", 'Diana Ross'], ['Upside Down', 'Diana Ross'], ["I'm Coming Out", 'Diana Ross'], ["You Can't Hurry Love", 'The Supremes'],
  ['Nutbush City Limits', 'Ike & Tina Turner'], ['Respect', 'Aretha Franklin'], ['Superstition', 'Stevie Wonder'],
  ["(I Can't Get No) Satisfaction", 'The Rolling Stones'], ['Dancing Queen', 'ABBA'], ['Another One Bites the Dust', 'Queen'], ['Heart of Glass', 'Blondie'], ['Teenage Kicks', 'The Undertones'],
  // 80s and 90s
  ['The Best', 'Tina Turner'], ["What's Love Got to Do with It", 'Tina Turner'],
  ['I Wanna Dance with Somebody', 'Whitney Houston'], ['How Will I Know', 'Whitney Houston'], ['I Will Always Love You', 'Whitney Houston'],
  ['If I Could Turn Back Time', 'Cher'], ['The Shoop Shoop Song', 'Cher'], ['Believe', 'Cher'], ['Chain Reaction', 'Diana Ross'],
  ["Livin' on a Prayer", 'Bon Jovi'], ['Basket Case', 'Green Day'], ['...Baby One More Time', 'Britney Spears'],
  // A few from the 2000s
  ['Reach', 'S Club 7'], ["Don't Stop Movin'", 'S Club 7'], ['Get the Party Started', 'P!nk'], ['In Too Deep', 'Sum 41'], ['Misery Business', 'Paramore'],
];

// Out-of-copyright carols as [note:beats]. The TV plays them with made-up instruments, so there are no recordings.
export const CAROLS = [
  { name: 'Deck the Halls', bpm: 150, notes: 'G5:1.5 F5:.5 E5 D5 C5 D5 E5 C5 D5:.5 E5:.5 F5:.5 D5:.5 E5:1.5 D5:.5 C5 B4 C5:2 G5:1.5 F5:.5 E5 D5 C5 D5 E5 C5 D5:.5 E5:.5 F5:.5 D5:.5 E5:1.5 D5:.5 C5 B4 C5:2' },
  { name: 'We Wish You a Merry Christmas', bpm: 160, notes: 'G4 C5 C5:.5 D5:.5 C5:.5 B4:.5 A4 A4 A4 D5 D5:.5 E5:.5 D5:.5 C5:.5 B4 G4 G4 E5 E5:.5 F5:.5 E5:.5 D5:.5 C5 A4 G4:.5 G4:.5 A4 D5 B4 C5:2' },
  { name: 'God Rest Ye Merry, Gentlemen', bpm: 150, notes: 'E4 E4 B4 B4 A4 G4 F#4 E4 D4 E4 F#4 G4 A4 B4:3 E4 E4 B4 B4 A4 G4 F#4 E4 D4 E4 F#4 G4 A4 B4:3 B4 C5 A4 B4 C5 D5 E5 B4 A4 G4 E4 F#4 G4 A4:3' },
  { name: 'Good King Wenceslas', bpm: 150, notes: 'G4 G4 G4 A4 G4 G4 D4:2 E4 D4 E4 F#4 G4:2 G4:2 G4 G4 G4 A4 G4 G4 D4:2 E4 D4 E4 F#4 G4:2 G4:2 D5 C5 B4 A4 B4 A4 G4:2 E4 D4 E4 F#4 G4:2 G4:2' },
  { name: 'O Come, All Ye Faithful', bpm: 130, notes: 'G4 G4:2 D4 G4 A4:2 D4:2 B4 A4 B4 C5 B4:2 A4 G4 G4:2 F#4 E4 F#4 G4 A4 B4 F#4:2 E4:1.5 D4:.5 D4:3' },
  { name: 'Joy to the World', bpm: 170, notes: 'C5:2 B4:1.5 A4:.5 G4:3 F4 E4:2 D4:2 C4:3 G4 A4:3 A4 B4:3 B4 C5:4' },
  { name: 'The First Noel', bpm: 120, notes: 'E4:.5 D4:.5 C4:1.5 D4:.5 E4:.5 F4:.5 G4:2 A4:.5 B4:.5 C5 B4 A4 G4:2 A4:.5 B4:.5 C5 B4 A4 G4 A4 B4 C5 G4 F4 E4:2' },
  { name: 'Hark! The Herald Angels Sing', bpm: 140, notes: 'D4 G4 G4:1.5 F#4:.5 G4 B4 B4 A4 D5 D5 D5:1.5 C5:.5 B4 A4 B4:2 D4 G4 G4:1.5 F#4:.5 G4 B4 B4 A4 D5 A4 A4:1.5 F#4:.5 F#4 E4 D4:2' },
  { name: 'O Christmas Tree', bpm: 110, notes: 'D4 G4:.75 G4:.25 G4 A4 B4:.75 B4:.25 B4:1.5 B4:.5 A4:.5 B4:.5 C5 F#4 A4 G4 D4 G4:.75 G4:.25 G4 A4 B4:.75 B4:.25 B4:1.5 B4:.5 A4:.5 B4:.5 C5 F#4 A4 G4:2' },
  { name: 'Ding Dong Merrily on High', bpm: 160, notes: 'G4 G4 A4:.5 G4:.5 F#4:.5 E4:.5 D4:3 D4 E4 G4 G4 F#4 G4:2 G4:2 D5:1.5 C5:.5 B4:.5 C5:.5 D5:.5 B4:.5 C5:1.5 B4:.5 A4:.5 B4:.5 C5:.5 A4:.5 B4:1.5 A4:.5 G4:.5 A4:.5 B4:.5 G4:.5 A4:1.5 G4:.5 F#4:.5 G4:.5 A4:.5 F#4:.5 G4:1.5 F#4:.5 E4:.5 F#4:.5 G4:.5 E4:.5 F#4:1.5 E4:.5 D4 D4 E4 G4 G4 F#4 G4:2 G4:2' },
  { name: 'We Three Kings', bpm: 190, notes: 'B4:2 A4 G4:2 E4 F#4 G4 F#4 E4:3 B4:2 A4 G4:2 E4 F#4 G4 F#4 E4:3 G4:2 G4 A4:2 A4 B4:2 B4 D5 C5 B4 A4 B4 A4 G4:2 F#4 E4:3' },
];

export const WORDS = ['snowman', 'robin', 'sprout', 'cracker', 'reindeer', 'turkey', 'stocking', 'chimney', 'sledge', 'candy cane', 'paper crown', 'gingerbread man', 'pigs in blankets', 'mistletoe', 'bauble', 'penguin', 'snow globe', 'springer spaniel', 'santa', 'present', 'angel', 'fairy lights'];

// Everyone fills these in on their phone before the game.
export const SECRETS = [
  { ask: 'If I was a dog, I would get told off for…', show: 'If I was a dog, I would get told off for…' },
  { ask: 'The worst Christmas present I ever got was…', show: 'The worst Christmas present I ever got was…' },
  { ask: 'My most annoying habit at Christmas is…', show: 'My most annoying habit at Christmas is…' },
];

// The rehearsal uses its own questions, so a test run never spoils the real thing.
export const REHEARSAL = {
  quiz: [[
    q('What colour is Santa’s suit?', ['Red', 'Blue', 'Purple', 'Beige'], 'Just testing. The real ones are harder.'),
    q('Which of these goes on top of a Christmas tree?', ['A star', 'A kettle', 'A cat', 'A trombone'], 'The cat may disagree.'),
  ]],
  final: [{ topic: 'Snowmen', ...q('What is a snowman’s nose usually made from?', ['A carrot', 'A courgette', 'A crayon', 'A candle'], 'In this house it lasts about four seconds.') }],
  hits: [['Frosty the Snowman', 'The Ronettes'], ['Feliz Navidad', 'José Feliciano'], ['Let It Snow! Let It Snow! Let It Snow!', 'Dean Martin'], ['Winter Wonderland', 'Tony Bennett']],
  classics: [['Stayin\' Alive', 'Bee Gees'], ['Karma Chameleon', 'Culture Club'], ['Parklife', 'Blur'], ['Valerie', 'Mark Ronson and Amy Winehouse']],
  carols: [
    { name: 'Jingle Bells', bpm: 180, notes: 'E4 E4 E4:2 E4 E4 E4:2 E4 G4 C4:1.5 D4:.5 E4:4 F4 F4 F4:1.5 F4:.5 F4 E4 E4 E4:.5 E4:.5 E4 D4 D4 E4 D4:2 G4:2' },
    { name: 'Silent Night', bpm: 110, notes: 'G4:1.5 A4:.5 G4 E4:3 G4:1.5 A4:.5 G4 E4:3 D5:2 D5 B4:3 C5:2 C5 G4:3' },
  ],
  words: ['tree', 'dog', 'star', 'hat'],
};
