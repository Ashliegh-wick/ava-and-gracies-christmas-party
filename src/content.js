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

// Every group gets a share of both quiz rounds, so everybody gets something they know. Questions already asked go to the back of the queue.
export const QUIZ = [
  [ // Telly, films and music
    q('What is the skyscraper called in Die Hard?', ['Nakatomi Plaza', 'Takagi Tower', 'McClane Heights', 'Century House'], 'Is it a Christmas film? Please discuss quietly. Gracie is resting.'),
    q('What do the burglars call themselves in the first Home Alone?', ['The Wet Bandits', 'The Night Owls', 'The Tinsel Gang', 'The Snow Thieves'], 'They leave the taps running as a calling card. Ava does the same with the water bowl.'),
    q('In Love Actually, which instrument does young Sam learn to impress a girl?', ['The drums', 'The trumpet', 'The guitar', 'The recorder'], 'If it had been the recorder, the film would have ended very differently.'),
    q("What is the angel called in It's a Wonderful Life?", ['Clarence', 'Gabriel', 'Harold', 'Ernest'], 'An angel, second class. He is still waiting for his wings.'),
    q('What does the boy choose as his gift from Santa in The Polar Express?', ['A sleigh bell', 'A toy train', 'A compass', 'A golden ticket'], 'You can only hear it ring if you believe. Dogs hear it anyway.'),
    q('Slade and Wizzard both released Christmas songs in 1973. Which one got to number one?', ['Slade', 'Wizzard', 'Neither of them', 'They tied'], 'Wizzard only got to number four. Roy Wood was robbed.'),
    q('What is the penguin called in The Wrong Trousers?', ['Feathers McGraw', 'Preston', 'Pingu', 'Percy Flipper'], 'He passes as a chicken by wearing a rubber glove. It fooled Gracie.'),
    q("What is the Grinch's dog called?", ['Max', 'Buddy', 'Rex', 'Biscuit'], 'He has to dress up as a reindeer. Ava would do it for half a sausage.'),
  ],
  [ // Food and drink
    q('What was traditionally hidden in the Christmas pudding for luck?', ['A silver sixpence', 'A walnut shell', 'A glass marble', 'A dog biscuit'], 'Good luck for you. Even better luck for your dentist.'),
    q('What are you supposed to make on Stir-up Sunday?', ['The Christmas pudding', 'The gravy', 'The mulled wine', 'Trouble'], 'Everyone has a stir and makes a wish. Ava wished she could have some. She cannot.'),
    q('A French bûche de Noël is a cake made to look like what?', ['A log', 'A star', 'A boot', 'A bell'], 'A log you are allowed to eat. Ava thought they all were.'),
    q('Where were turkeys first farmed?', ['Mexico', 'Turkey', 'India', 'Spain'], 'Not Turkey. Whoever named them has some explaining to do.'),
    q('What goes in a Snowball cocktail with the lemonade?', ['Advocaat', 'Rum', 'Sherry', 'Coconut milk'], 'It was in every drinks cabinet in 1975. Some of those bottles are still there.'),
    q('What does a good fresh cranberry do when you drop it?', ['It bounces', 'It whistles', 'It splits in two', 'It turns blue'], 'It has little air pockets inside. We do not know what is inside Ava.'),
    q("Which animal's head was the star of a grand medieval Christmas feast?", ['A boar', 'A goat', 'A sheep', 'A horse'], 'It was carried in to trumpets. Gracie would like to be carried in to trumpets.'),
    q('In the north of England, which cheese is traditionally eaten with Christmas cake?', ['Wensleydale', 'Brie', 'Edam', 'Halloumi'], 'If a bit falls on the floor, two volunteers are standing by.'),
  ],
  [ // Traditions
    q('Santa is based on St Nicholas, a bishop who lived in what is now which country?', ['Turkey', 'Finland', 'Austria', 'Russia'], 'So Santa is the one thing at Christmas that really does come from Turkey.'),
    q('Which royal usually gets the credit for making Christmas trees popular in Britain?', ['Prince Albert', 'George IV', 'Edward VII', 'William IV'], 'Queen Charlotte had one first, in 1800. He just had better publicity.'),
    q('In The Twelve Days of Christmas, what arrives on the eighth day?', ['Maids a-milking', 'Geese a-laying', 'Drummers drumming', 'Swans a-swimming'], 'Eight maids, plus their cows. Nobody ever mentions the cows.'),
    q('What was tinsel first made from?', ['Real silver', 'Tin', 'Glass', 'Goat hair'], 'It went black in the candle smoke. The dogs are not to eat any kind.'),
    q('The first electric lights on a Christmas tree were put up in 1882 by a colleague of which inventor?', ['Thomas Edison', 'Alexander Graham Bell', 'George Stephenson', 'Guglielmo Marconi'], 'It took about five minutes before somebody asked why half of them were off. Probably.'),
    q('Which panto has Widow Twankey in it?', ['Aladdin', 'Cinderella', 'Dick Whittington', 'Jack and the Beanstalk'], 'She runs the laundry. She is behind you. Oh yes she is.'),
    q('Where does the X in Xmas come from?', ['A Greek letter', 'A kiss', 'A Roman number ten', 'Lazy sign writers'], 'It is chi, the first letter of Christ in Greek. It has been used for centuries.'),
    q('In which country was Silent Night first sung?', ['Austria', 'Switzerland', 'France', 'Belgium'], 'It was 1818, in a village church. There were clearly no spaniels there.'),
  ],
  [ // Around the world
    q("In which country does a witch called La Befana bring children's presents?", ['Italy', 'Spain', 'Portugal', 'Malta'], 'She comes on a broomstick in January and is said to sweep the floor on her way out.'),
    q('In the Philippines, the Christmas season starts in which month?', ['September', 'October', 'November', 'July'], 'The carols start on the first of the month. That is four months of Mariah.'),
    q('In Austria, who turns up with St Nicholas to frighten naughty children?', ['Krampus', 'Rumpelstiltskin', 'The Yeti', 'Baba Yaga'], 'He has horns, chains and a very long tongue. Gracie only has one of those.'),
    q('In New Zealand, the pohutukawa is known as the Christmas what?', ['Tree', 'Cake', 'Beetle', 'Pie'], 'It is covered in bright red flowers in December, right on time.'),
    q('What do people in Norway traditionally hide on Christmas Eve, in case witches steal them?', ['Brooms', 'Candles', 'Socks', 'Spoons'], 'If a sock has gone missing here, it was not a witch. It was a spaniel.'),
    q('"Nadolig Llawen" is Happy Christmas in which language?', ['Welsh', 'Irish', 'Icelandic', 'Scottish Gaelic'], 'Gracie says it is also the noise she makes getting off the sofa.'),
    q('How many dishes are there in a traditional Polish Christmas Eve supper?', ['Twelve', 'Three', 'Five', 'Twenty'], 'One for each apostle. Gracie is looking into flights.'),
    q('In Iceland, which giant pet is said to eat anyone who gets no new clothes for Christmas?', ['A cat', 'A dog', 'A goat', 'A goose'], 'So be grateful for the socks. A dog would only have eaten the socks.'),
  ],
  [ // Ava and Gracie's specialist subject
    q('Labradors come in three official colours: black, yellow and which other?', ['Chocolate', 'Silver', 'Ginger', 'Brindle'], 'Gracie went for black because it is slimming.'),
    q("Which part of a dog is as individual as a person's fingerprint?", ['The nose', 'The tongue', 'The tail', 'The ears'], "So we know exactly who has been pressing theirs on the patio door."),
    q("What breed is Santa's Little Helper in The Simpsons?", ['Greyhound', 'Labrador', 'Beagle', 'Poodle'], 'He came last in a race on Christmas Eve, so Homer and Bart took him home.'),
    q('Where do dogs sweat?', ['Through their paws', 'Behind their ears', 'Through their tails', 'They never sweat'], 'Panting does most of the work. That is what the tongue is for, Gracie.'),
    q('Scientists found that many Labradors always feel hungry because of what?', ['A gene', 'Their big stomachs', 'Cold weather', 'Bad manners'], 'So it is a medical matter, and Gracie will take that sausage now.'),
    q('In A Charlie Brown Christmas, Snoopy wins a competition for what?', ['Decorating his kennel', 'Ice skating', 'Building a snowman', 'Howling carols'], 'Ava decorated her bed too. It was mostly somebody’s slipper.'),
    q("Which reindeer's name comes from the word for lightning?", ['Blitzen', 'Dasher', 'Vixen', 'Prancer'], 'Donner is thunder. Ava would like it known that she does not care for either.'),
    q('Ava and Gracie each pull two crackers with every one of the four of you. How many bangs is that?', ['16', '8', '12', '32'], 'Two dogs, four people, two each. Ava left the room after the first.'),
  ],
];

// Truth or Porkies: [claim, is it true?, what the dogs say]. Four true and four false are picked.
export const PORKIES = [
  ['Dogs can be left or right pawed, just like people are left or right handed.', true, 'Gracie uses whichever is closer to the plate.'],
  ['Santa wore green until Coca-Cola dressed him in red.', false, 'He was already in red long before their famous adverts in the 1930s.'],
  ['A wild turkey can run at about 20 miles an hour.', true, 'Ava can beat that. Ava has been waiting for the chance.'],
  ['Dogs only see in black and white.', false, 'They see blues and yellows. Ava knows exactly how good her orange thing looks. Sort of brown.'],
  ['The heaviest turkey on record weighed more than 80 pounds.', true, 'He was called Tyson. Gracie has his picture above her bed.'],
  ['It is against the law to eat mince pies in England on Christmas Day.', false, 'People love to say so, but there is no such law today. Carry on.'],
  ['Labradors have webbed feet.', true, 'Built for icy water. Gracie mostly uses them for the kitchen.'],
  ['Only male reindeer grow antlers.', false, 'Females grow them too, and keep them all winter.'],
  ['The Beatles had the UK Christmas number one three years in a row.', true, '1963, 1964 and 1965. Then they came back for more in 1967.'],
  ['Boxing Day is named after boxing matches.', false, 'It most likely comes from boxes of gifts or money. The fighting is only over the last roast potato.'],
  ['Christmas Day only became a public holiday in Scotland in 1958.', true, 'They were saving themselves for Hogmanay.'],
  ['Mistletoe grows from a bulb, like a daffodil.', false, 'It lives on other trees and steals their food. Gracie respects that.'],
  ['Robins will fight each other over their patch of garden.', true, 'Sweet on the card, furious in the flowerbed.'],
  ["Rudolph is in the original poem, 'Twas the Night Before Christmas.", false, 'He was invented for an American shop in 1939, more than 100 years later.'],
  ['Astronauts on Apollo 8 ate turkey and gravy for Christmas dinner on the way back from the moon.', true, 'If they dropped any, it just floated there. Heaven.'],
  ['By law, a Christmas pudding must have twelve ingredients.', false, 'No law at all, though tradition says thirteen.'],
  ['Dogs sleep less than people do.', false, 'They manage about twelve hours a day. David is catching up.'],
  ['Lurpak is named after an ancient musical instrument.', true, 'The lur, a big bronze horn from Denmark. Ava and Gracie just call it the good stuff, Shell.'],
  ['Tina Turner became a Swiss citizen.', true, 'In 2013. Ash has not applied yet.'],
  ['Dogs often pick socks to steal because they smell of their favourite people.', true, 'So Ava is not a thief. She is a fan.'],
  ['Labradors were once used to help fishermen in Canada.', true, 'They hauled in nets and lines. These days Gracie hauls in crisps.'],
];

// The last question, one is picked at random. `topic` is all you see before betting.
export const FINAL = [
  { topic: 'Snow', ...q('What does the Met Office need to call it a white Christmas in the UK?', ['One snowflake to fall', 'Snow covering the ground', 'An inch of snow', 'Snow in London'], 'Just one, spotted falling somewhere in the UK on Christmas Day.') },
  { topic: 'Space', ...q('Which song did two astronauts play from space in December 1965?', ['Jingle Bells', 'White Christmas', 'Blue Moon', 'Silent Night'], 'On a smuggled harmonica and some little bells, after reporting a sighting of Santa.') },
  { topic: 'Best-selling records', ...q('Which is the best-selling single in the world, according to Guinness World Records?', ['White Christmas', 'Candle in the Wind', 'Last Christmas', 'Bohemian Rhapsody'], 'Bing Crosby, with around 50 million copies. That is a lot of stockings.') },
  { topic: "Santa's team", ...q('Counting Rudolph, how many reindeer does Santa have?', ['Nine', 'Eight', 'Ten', 'Twelve'], 'Eight, until Rudolph joined in 1939 and it all went to his nose.') },
];

// Whoever is last gets one of these. Keep them kind, quick and doable from a chair.
export const DARES = [
  'Bark the first line of Jingle Bells.',
  'Do your best impression of Ava spotting a squirrel.',
  'Howl like a wolf until somebody joins in.',
  'Talk in your poshest voice until the next question.',
  'Shake paws with everyone in the room. Eye contact, please.',
  'Say something lovely about the person on your left. Gracie is listening.',
  'Give the room your very best royal wave.',
  'Tell your worst joke. If nobody groans, tell another.',
  'Pull the face you make when you open a present you hate.',
  'Model your outfit like you are on a catwalk. Sitting down counts.',
  'Look at someone’s snack like Gracie does until they give in.',
  'Sing Happy Birthday to the turkey.',
  'Do your best impression of someone in this room until they are guessed.',
  'Narrate what everyone is doing like a wildlife documentary.',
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

export const WORDS = ['sleigh', 'elf', 'candle', 'wreath', 'holly', 'mince pie', 'christmas jumper', 'polar bear', 'ice skates', 'santa hat', 'sausage dog', 'tangerine', 'party popper', 'north pole', 'roast potato', 'icicle', 'gravy boat', 'advent calendar', 'squirrel', 'snowball fight', 'dog bed', 'slippers', 'bone', 'pantomime horse'];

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
  porkies: [['Dogs have tails so that they can steer the car.', false, 'Just testing. Ava did once sit in the driver’s seat.'], ['Christmas Eve comes the day before Christmas Day.', true, 'Just testing. Well done, though.']],
  dares: ['Give us one bark. Just a little one.', 'Wag. However you like.'],
  final: [{ topic: 'Snowmen', ...q('What is a snowman’s nose usually made from?', ['A carrot', 'A courgette', 'A crayon', 'A candle'], 'In this house it lasts about four seconds.') }],
  hits: [['Frosty the Snowman', 'The Ronettes'], ['Feliz Navidad', 'José Feliciano'], ['Let It Snow! Let It Snow! Let It Snow!', 'Dean Martin'], ['Winter Wonderland', 'Tony Bennett']],
  classics: [['Stayin\' Alive', 'Bee Gees'], ['Karma Chameleon', 'Culture Club'], ['Parklife', 'Blur'], ['Valerie', 'Mark Ronson and Amy Winehouse']],
  carols: [
    { name: 'Jingle Bells', bpm: 180, notes: 'E4 E4 E4:2 E4 E4 E4:2 E4 G4 C4:1.5 D4:.5 E4:4 F4 F4 F4:1.5 F4:.5 F4 E4 E4 E4:.5 E4:.5 E4 D4 D4 E4 D4:2 G4:2' },
    { name: 'Silent Night', bpm: 110, notes: 'G4:1.5 A4:.5 G4 E4:3 G4:1.5 A4:.5 G4 E4:3 D5:2 D5 B4:3 C5:2 C5 G4:3' },
  ],
  words: ['tree', 'dog', 'star', 'hat'],
};
