# Ava & Gracie's Christmas Party

A family Christmas quiz for one TV and everyone's phones, hosted by Ava (springer spaniel) and Gracie (black Lab).

**Spoiler warning:** if you're playing, don't open `src/content.js`. It has all the questions and answers.

## Playing
1. On the TV (or a laptop plugged into it), open `/tv` and choose **Start the party**. Turn the sound up.
2. Everyone scans the QR code, taps their name and answers three secret questions.
3. Anyone taps **Everyone's here, start!** The game then runs itself. Any phone can pause it. To move something on, use Skip on the TV (move the mouse to see it).

**Quick rehearsal** on the TV screen plays a short version with separate practice questions. On your own? Join on your phone, then click **Add pretend players** on the TV.

If a phone dies, open the page on another one and tap the same name: the points carry over.

## Rounds
1. The Big Christmas Quiz: 10 questions
2. Name That Carol: 6 tunes played by the TV
3. Who Said That?: guess who wrote each secret answer
4. Pass the DJ: everyone plays two songs from their own phone, one Christmas and one family favourite
5. Team Ava v Team Gracie: drawing in random pairs. Everyone guesses, for double points
6. The Last Biscuit: bet your points on one question

## Putting it online (Cloudflare, free plan)
Workers & Pages > Create > Import a repository > choose this repo > Deploy. No settings need changing.
Every later push to `main` updates the game. Don't push while people are playing.

## Working on it
`npm install`, then `npm run dev` to run it locally and `npm test` to check the rules.

| File | What it does |
|---|---|
| `src/content.js` | Questions, songs, carols and drawing words (spoilers!) |
| `src/game.js` | Rules, scoring and timings |
| `src/worker.js` | Server: rooms and live connections |
| `public/js/tv.js`, `public/js/phone.js` | The two screens |
| `public/js/dogs.js` | Ava and Gracie |

Based on Year-End Arcade. Fonts: Caprasimo and Hanken Grotesk (Open Font License).
