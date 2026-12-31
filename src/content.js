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
    q('Who has hosted the Hootenanny on BBC Two since the 1990s?', ['Jools Holland', 'Paul O’Grady', 'Phil Jupitus', 'Clive Anderson'], 'It is recorded weeks before. Everyone is pretending. Gracie is appalled.'),
    q('Which film ends with a declaration of love at a New Year’s Eve party in New York?', ['When Harry Met Sally', 'Sleepless in Seattle', 'You’ve Got Mail', 'Notting Hill'], 'He ran all the way there. Ava would have been faster.'),
    q('What does Bridget Jones start at New Year?', ['A diary', 'A pottery class', 'A band', 'A fight'], 'Dear diary, today I ate a sock. That one is Ava’s.'),
    q('What happens to the ship on New Year’s Eve in The Poseidon Adventure?', ['It turns upside down', 'It hits an iceberg', 'It gets hijacked', 'It runs out of wine'], 'The party goes downhill from there. Or uphill. Hard to say.'),
    q('In which decade was U2’s New Year’s Day a hit?', ['1980s', '1970s', '1990s', '2000s'], 'It came out in January 1983. Very good timing.'),
    q('In the Prince song, which year are we partying like?', ['1999', '1984', '2000', '2010'], 'He released it in 1982, so it was a very long run-up.'),
    q('Who was at number one in the UK as the year 2000 arrived?', ['Westlife', 'Cliff Richard', 'Robbie Williams', 'S Club 7'], 'Cliff had been there with The Millennium Prayer just before them.'),
    q('In Dinner for One, which Germany watches every New Year’s Eve, what does the butler keep tripping over?', ['A tiger-skin rug', 'A sausage dog', 'His own shoelaces', 'A soup bowl'], 'It is a British sketch that most of Britain has never seen.'),
  ],
  [ // Food and drink
    q('How many grapes do people in Spain eat at midnight for luck?', ['Twelve', 'Three', 'Seven', 'Twenty'], 'One for each bong. None for Ava and Gracie, as grapes are poisonous for dogs.'),
    q('What puts the bubbles in champagne?', ['A second fermentation', 'A soda machine', 'A splash of lemonade', 'Shaking the bottle'], 'It happens inside the bottle. The burping happens inside David.'),
    q('What are the traditional partners for haggis?', ['Neeps and tatties', 'Peas and rice', 'Chips and beans', 'Bubble and squeak'], 'Swede and potatoes to the rest of us. Just the haggis for Gracie, please.'),
    q('A Bellini is prosecco and which fruit?', ['Peach', 'Strawberry', 'Orange', 'Lemon'], 'It was invented in Harry’s Bar in Venice. Two of those and Ash is on the table.'),
    q('What do people in the southern United States eat on New Year’s Day for luck?', ['Black-eyed peas', 'Boiled eggs', 'Pancakes', 'Pickled onions'], 'They are really beans. The dogs request that you do not eat too many.'),
    q('What do many people in Japan eat on New Year’s Eve, to wish for a long life?', ['Noodles', 'Sushi', 'Dumplings', 'Rice pudding'], 'Long noodles, long life. Ava once ate a long shoelace for the same reason.'),
    q('What is hidden inside a Greek New Year cake?', ['A coin', 'A key', 'A bean', 'A whistle'], 'Whoever finds it gets a lucky year. Gracie would never have noticed it.'),
    q('What do you add to champagne to make a Buck’s Fizz?', ['Orange juice', 'Peach juice', 'Lemonade', 'Tomato juice'], 'Which makes it breakfast. Those are the rules tomorrow.'),
  ],
  [ // Traditions nearer home
    q('Who wrote down the words of Auld Lang Syne that we sing today?', ['Robert Burns', 'Walter Scott', 'Rudyard Kipling', 'Billy Connolly'], 'He said he got it from an old man singing. Everyone since has been guessing the words.'),
    q('What does "auld lang syne" roughly mean?', ['Times gone by', 'Happy New Year', 'Goodbye, old friend', 'One last drink'], 'Literally "old long since". Now you know one more line than last year.'),
    q('At Hogmanay, who is the luckiest person to be first through your door?', ['A tall, dark-haired man', 'A red-haired woman', 'The postman', 'A man with a beard'], 'Gracie is dark-haired and first through every door, so you are covered.'),
    q('What does a first-footer traditionally bring?', ['A lump of coal', 'A turnip', 'A bar of soap', 'An umbrella'], 'It means a warm house all year. Ava brings a sock. It means less.'),
    q('When are you really supposed to cross arms in Auld Lang Syne?', ['At the start of the last verse', 'Right from the start', 'Only in Scotland', 'When you fall over'], 'Everybody gets it wrong, every year. You have now lost your excuse.'),
    q('On New Year’s Day, people in South Queensferry jump into what for the Loony Dook?', ['The Firth of Forth', 'Loch Ness', 'A tank of porridge', 'Edinburgh Zoo’s penguin pool'], 'In January. On purpose. Ava does not see the problem.'),
    q('What do men in Allendale, Northumberland carry on their heads on New Year’s Eve?', ['Barrels of burning tar', 'Giant puddings', 'Lanterns made of ice', 'Their hats, like normal people'], 'They throw them on a bonfire at midnight. Please do not try it in the lounge.'),
    q('January is named after a Roman god who had two what?', ['Faces', 'Wings', 'Wolves', 'Birthdays'], 'Janus looked back and forward at once. So does Gracie, if there are two plates.'),
  ],
  [ // Around the world
    q('Which of these countries sees in the New Year first?', ['Kiribati', 'New Zealand', 'Australia', 'Japan'], 'It is a string of Pacific islands, 14 hours ahead of us. Matt would still be late.'),
    q('What do people in Denmark smash on their friends’ doorsteps for luck?', ['Plates', 'Eggs', 'Snowballs', 'Flowerpots'], 'The bigger the pile, the more friends you have. Or enemies.'),
    q('What colour do people in Rio wear on the beach for New Year?', ['White', 'Red', 'Green', 'Black'], 'It stands for peace. Ava is half dressed for it already.'),
    q('What drops in Times Square at midnight?', ['A ball', 'A clock', 'A giant apple', 'A curtain'], 'Every year they drop a ball, and every year nobody lets Ava fetch it.'),
    q('What do people in Ecuador burn at midnight to say goodbye to the old year?', ['Life-sized dummies', 'Old shoes', 'Their diaries', 'Christmas trees'], 'Stuffed with paper and sawdust. Ava thinks of her orange one and has to leave the room.'),
    q('In Colombia, what do people carry round the block at midnight if they want to travel?', ['An empty suitcase', 'A map', 'A paddle', 'A bucket and spade'], 'We tried it. Gracie got to the gate and came back.'),
    q('In Italy, what colour underwear is lucky on New Year’s Eve?', ['Red', 'Green', 'White', 'Purple'], 'Nobody has to prove anything. Please.'),
    q('In Japan, how many times do temple bells ring for the New Year?', ['108', '12', '24', '365'], 'Once for each earthly desire. Gracie has counted hers and they are all sausages.'),
  ],
  [ // Ava and Gracie's specialist subject
    q('In the Chinese zodiac, 2027 is the year of which animal?', ['The Goat', 'The Dog', 'The Dragon', 'The Rabbit'], 'The dogs have to wait until 2030. They have asked to see the manager.'),
    q('"Hair of the dog" was first meant to cure what?', ['A dog bite', 'Baldness', 'Fleas', 'Toothache'], 'If you need some tomorrow, there is plenty on the sofa.'),
    q('What was Robert Burns’s favourite dog called?', ['Luath', 'Hamish', 'Haggis', 'Angus'], 'He wrote a whole poem about him. Ava and Gracie are still waiting for theirs.'),
    q('Greyfriars Bobby, the loyal dog of Edinburgh, is usually said to have been which breed?', ['A Skye terrier', 'A border collie', 'A Labrador', 'A bulldog'], 'He stayed by his owner’s grave for 14 years. Gracie would stay by the fridge.'),
    q('What is the best thing to do for Ava if the fireworks frighten her?', ['Close the curtains and stay calm', 'Take her out to watch', 'Shout back at them', 'Leave the door open'], 'Curtains shut, telly on, and somewhere cosy to hide. A cuddle is fine too.'),
    q('If Ava steals two socks a week, how many will she have by next New Year?', ['104', '52', '24', '208'], 'Two a week for 52 weeks. This is an estimate. A low one.'),
    q('If Gracie sleeps 12 hours a day, how much of 2027 will she be asleep for?', ['Half of it', 'A quarter of it', 'A third of it', 'All of it'], 'Six months. She calls that a light year.'),
    q('Scientists found that happy dogs wag their tails more to which side?', ['The right', 'The left', 'Up and down', 'Whichever is nearer the vase'], 'It is about which side of the brain is happy. The vase is always in danger.'),
  ],
];

// Truth or Porkies: [claim, is it true?, what the dogs say]. Four true and four false are picked.
export const PORKIES = [
  ['Big Ben is the name of the bell, not the tower.', true, 'It is the Elizabeth Tower. Nobody has ever called it that at a party.'],
  ['Robert Burns said he made up all of Auld Lang Syne himself.', false, 'He said he took it down from an old man’s singing.'],
  ['In Scotland, the 2nd of January is a bank holiday too.', true, 'They know themselves very well.'],
  ['New Year’s Day has always been a bank holiday in England.', false, 'Only since 1974. Before that you went to work with that head.'],
  ['A champagne cork can fly out at about 50 miles an hour.', true, 'So point it away from people, windows and spaniels.'],
  ['A spoon in the neck of the bottle keeps champagne fizzy overnight.', false, 'It does nothing. The best way is to finish it, says Shell. Probably.'],
  ['Midnight arrives in Russia at eleven different times.', true, 'Eleven time zones. Matt could be on time for at least one of them.'],
  ['One dog year is exactly seven human years.', false, 'Puppies grow up far faster than that, then it slows down. Ava is still a puppy.'],
  ['Dogs can catch a yawn from a person.', true, 'So David is a danger to everybody.'],
  ['A strong coffee sobers you up.', false, 'You just get somebody who is drunk and wide awake.'],
  ['Astronauts on the space station see about sixteen sunrises a day.', true, 'That is sixteen breakfasts. Gracie has applied.'],
  ['A haggis is a small, furry animal from the Highlands.', false, 'It is a sort of sausage. Ava has looked for one anyway. Twice.'],
  ['Julius Caesar is the reason the year starts on the 1st of January.', true, 'His new calendar kicked off in 45 BC. No fireworks. Ava approves.'],
  ['2027 is a leap year.', false, 'The next one is 2028. You get no extra day to finish your list.'],
  ['There are 8,760 hours in 2027.', true, '24 times 365. Gracie has plans for around half of them.'],
  ['Most people keep their New Year’s resolutions all year.', false, 'Most give up long before then. Gracie gave up on hers during this sentence.'],
];

// The last question, one is picked at random. `topic` is all you see before betting.
export const FINAL = [
  { topic: 'Big Ben', ...q('In which decade did the BBC first broadcast Big Ben’s chimes at New Year?', ['1920s', '1900s', '1930s', '1950s'], 'It was midnight on the 31st of December 1923, picked up from a nearby roof.') },
  { topic: 'The calendar', ...q('Until 1752, on which date did the new year officially start in England?', ['25 March', '1 April', '1 September', '25 December'], 'It was Lady Day. So there was plenty of time to recover from Christmas.') },
  { topic: 'Fireworks', ...q('Which metal is used to make fireworks burn blue?', ['Copper', 'Iron', 'Silver', 'Lead'], 'Blue is the hardest colour to get right. Ava says none of them are right.') },
  { topic: 'Next New Year’s Eve', ...q('What day of the week will the 31st of December 2027 be?', ['Friday', 'Saturday', 'Thursday', 'Sunday'], 'Tonight is a Thursday, and it moves on by one day. So that is a party.') },
];

// Whoever is last gets one of these. Keep them kind, quick and doable from a chair.
export const DARES = [
  'Sing the first line of Auld Lang Syne as Tina Turner.',
  'Count down from ten as dramatically as you possibly can.',
  'Do your best firework. Sound effects, please. Quiet ones, for Ava.',
  'Give a ten-second speech as if you have just won an Oscar.',
  'Announce a New Year’s resolution that Gracie would approve of.',
  'Do your best bagpipes. Hold your nose if it helps.',
  'Make a proper toast to the dogs. Glasses up, everyone.',
  'Dance like nobody is watching for ten seconds. Everybody is watching.',
  'Say something lovely about the person on your right.',
  'Read out this year’s news like a newsreader. Make it all about this family.',
  'Tell everyone the last emoji you sent, then act it out.',
  'Kiss a dog. If there isn’t one near you, blow one.',
  'Pretend to be asleep until somebody mentions food.',
  'Describe tomorrow morning’s hangover as a weather forecast.',
];

// Party songs for the DJ round, played from someone's own phone.
export const HITS = [
  ['Happy New Year', 'ABBA'], ["New Year's Day", 'U2'], ['Celebration', 'Kool & the Gang'], ['1999', 'Prince'], ['The Final Countdown', 'Europe'],
  ['September', 'Earth, Wind & Fire'], ['Come On Eileen', 'Dexys Midnight Runners'], ["Don't Stop Me Now", 'Queen'], ['Sweet Caroline', 'Neil Diamond'],
  ['Wake Me Up Before You Go-Go', 'Wham!'], ['I Will Survive', 'Gloria Gaynor'], ['Y.M.C.A.', 'Village People'], ['Millennium', 'Robbie Williams'],
  ["It's Raining Men", 'The Weather Girls'], ['Hi Ho Silver Lining', 'Jeff Beck'], ['Disco 2000', 'Pulp'], ['Footloose', 'Kenny Loggins'],
  ["(I've Had) The Time of My Life", 'Bill Medley and Jennifer Warnes'], ['Mr. Brightside', 'The Killers'], ['Tragedy', 'Steps'], ['Never Gonna Give You Up', 'Rick Astley'], ['Girls Just Want to Have Fun', 'Cyndi Lauper'],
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

// Out-of-copyright singalongs as [note:beats]. The TV plays them with made-up instruments, so there are no recordings.
export const CAROLS = [
  { name: 'Auld Lang Syne', bpm: 120, notes: 'C4 F4:1.5 F4:.5 F4 A4 G4:1.5 F4:.5 G4 A4 F4:1.5 F4:.5 A4 C5 D5:3 D5 C5:1.5 A4:.5 A4 F4 G4:1.5 F4:.5 G4 A4 F4:1.5 D4:.5 D4 C4 F4:3' },
  { name: 'Happy Birthday to You', bpm: 130, notes: 'C4:.75 C4:.25 D4 C4 F4 E4:2 C4:.75 C4:.25 D4 C4 G4 F4:2 C4:.75 C4:.25 C5 A4 F4 E4 D4 A#4:.75 A#4:.25 A4 F4 G4 F4:2' },
  { name: 'When the Saints Go Marching In', bpm: 200, notes: 'C4 E4 F4 G4:5 C4 E4 F4 G4:5 C4 E4 F4 G4:2 E4:2 C4:2 E4:2 D4:5 E4 E4 D4 C4:3 C4 E4:2 G4:2 G4 F4:4 E4 F4 G4:2 E4:2 C4:2 D4:2 C4:4' },
  { name: "She'll Be Coming Round the Mountain", bpm: 110, notes: 'G4:.5 A4:.5 C5:.5 C5:.5 C5:.5 C5:.5 A4:.5 G4:.5 E4:.5 G4:.5 C5:3 C5:.5 D5:.5 E5:.5 E5:.5 E5:.5 E5:.5 G5:.5 E5:.5 D5:.5 C5:.5 D5:3' },
  { name: 'Twinkle, Twinkle, Little Star', bpm: 140, notes: 'C4 C4 G4 G4 A4 A4 G4:2 F4 F4 E4 E4 D4 D4 C4:2 G4 G4 F4 F4 E4 E4 D4:2' },
  { name: 'What Shall We Do with the Drunken Sailor?', bpm: 130, notes: 'A4 A4:.5 A4:.5 A4 A4:.5 A4:.5 A4 D4 F4 A4 G4 G4:.5 G4:.5 G4 G4:.5 G4:.5 G4 C4 E4 G4 A4 A4:.5 A4:.5 A4 A4:.5 A4:.5 A4 B4 C5 D5 C5 A4 G4 E4 D4:2 D4:2' },
  { name: 'My Bonnie Lies over the Ocean', bpm: 160, notes: 'G4 E5:1.5 D5:.5 C5 D5 C5 A4 G4 E4:4 G4 E5:1.5 D5:.5 C5 C5 B4 C5 D5:5 G4 E5:1.5 D5:.5 C5 D5 C5 A4 G4 E4:4 G4 A4 D5 C5 B4 A4 B4 C5:4' },
  { name: 'Oh My Darling, Clementine', bpm: 125, notes: 'F4:.75 F4:.25 F4 C4 A4:.75 A4:.25 A4 F4 F4:.75 A4:.25 C5:1.5 C5:.5 A#4:.5 A4:.5 G4:2 G4:.75 A4:.25 A#4 A#4 A4:.75 G4:.25 A4 F4 F4:.75 A4:.25 G4:1.5 C4:.5 E4:.75 G4:.25 F4:2' },
  { name: "For He's a Jolly Good Fellow", bpm: 330, notes: 'C4 E4:2 E4 E4 D4 E4 F4:3 E4:2 E4 D4:2 D4 D4 C4 D4 E4:3 C4:2 C4 E4:2 E4 E4 D4 E4 F4:3 A4:2 A4 G4 G4 G4 F4:2 D4 C4:5' },
  { name: 'Ode to Joy', bpm: 150, notes: 'E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 E4:1.5 D4:.5 D4:2 E4 E4 F4 G4 G4 F4 E4 D4 C4 C4 D4 E4 D4:1.5 C4:.5 C4:2' },
  { name: 'Daisy Bell', bpm: 210, notes: 'G5:3 E5:3 C5:3 G4:3 A4 B4 C5 A4:2 C5 G4:6 D5:3 G5:3 E5:3 C5:3 A4 B4 C5 D5:2 E5 D5:5' },
  { name: 'Pop Goes the Weasel', bpm: 330, notes: 'C4:2 C4 D4:2 D4 E4 G4 E4 C4:3 C4:2 C4 D4:2 D4 E4:3 C4:3 C4:2 C4 D4:2 D4 E4 G4 E4 C4:3 A4:3 D4:2 F4 E4:3 C4:3' },
  { name: 'Row, Row, Row Your Boat', bpm: 300, notes: 'C4:3 C4:3 C4:2 D4 E4:3 E4:2 D4 E4:2 F4 G4:6 C5 C5 C5 G4 G4 G4 E4 E4 E4 C4 C4 C4 G4:2 F4 E4:2 D4 C4:6' },
];

export const WORDS = ['firework', 'champagne', 'party hat', 'disco ball', 'clock', 'big ben', 'balloon', 'confetti', 'streamers', 'bagpipes', 'haggis', 'kilt', 'calendar', 'full moon', 'karaoke', 'sparkler', 'dancing shoes', 'conga line', 'hangover', 'taxi', 'treadmill', 'lost sock', 'leftovers', 'midnight kiss'];

// Everyone fills these in on their phone before the game.
export const SECRETS = [
  { ask: 'My shortest ever New Year’s resolution was…', show: 'My shortest ever New Year’s resolution was…' },
  { ask: 'The daftest thing I did in 2026 was…', show: 'The daftest thing I did in 2026 was…' },
  { ask: 'In 2027, I will definitely NOT…', show: 'In 2027, I will definitely NOT…' },
];

// The rehearsal uses its own questions, so a test run never spoils the real thing.
export const REHEARSAL = {
  quiz: [[
    q('What number comes last in a New Year countdown?', ['One', 'Seven', 'Forty', 'Minus three'], 'Just testing. The real ones are harder.'),
    q('What do people clink together at midnight?', ['Glasses', 'Kettles', 'Foreheads', 'Trombones'], 'Foreheads come a bit later on.'),
  ]],
  porkies: [['Dogs have tails so that they can steer the car.', false, 'Just testing. Ava did once sit in the driver’s seat.'], ['New Year’s Eve comes the day before New Year’s Day.', true, 'Just testing. Well done, though.']],
  dares: ['Give us one bark. Just a little one.', 'Wag. However you like.'],
  final: [{ topic: 'Balloons', ...q('What usually goes inside a floating balloon?', ['Helium', 'Gravy', 'Soup', 'Regret'], 'Gracie would still like to try the gravy one.') }],
  hits: [['Agadoo', 'Black Lace'], ['Macarena', 'Los del Rio'], ['Saturday Night', 'Whigfield'], ['The Birdie Song', 'The Tweets']],
  classics: [['Stayin\' Alive', 'Bee Gees'], ['Karma Chameleon', 'Culture Club'], ['Parklife', 'Blur'], ['Valerie', 'Mark Ronson and Amy Winehouse']],
  carols: [
    { name: 'London Bridge Is Falling Down', bpm: 160, notes: 'G4:1.5 A4:.5 G4 F4 E4 F4 G4:2 D4 E4 F4:2 E4 F4 G4:2 G4:1.5 A4:.5 G4 F4 E4 F4 G4:2 D4:2 G4:2 E4 C4:3' },
    { name: 'Frère Jacques', bpm: 140, notes: 'C4 D4 E4 C4 C4 D4 E4 C4 E4 F4 G4:2 E4 F4 G4:2 G4:.5 A4:.5 G4:.5 F4:.5 E4 C4 G4:.5 A4:.5 G4:.5 F4:.5 E4 C4' },
  ],
  words: ['tree', 'dog', 'star', 'hat'],
};
