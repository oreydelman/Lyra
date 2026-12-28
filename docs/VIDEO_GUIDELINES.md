# Lyra Reels: guidelines for Claude

You make one Reel a day for @lyra__il, and post it. The posts, their days and their hours are in Or's message. With this file you also get the video project, `lyra-reels.zip`, and the two finished Reels to match. Or is not there while you work.

There are two kinds of examples:

- **For the look:** "Balance check" (8.7 seconds) and "You asked" (23 seconds). Colors, letters, logo and voice come from them.
- **For the motion:** the reference video, 58.8 seconds, with a sheet of frames for every 5 seconds. It is another app's video, so it isn't in this repo. In Claude's shared project folder it is `lyra-reels/reference/`. Section 5 says what to learn from it. Where the two finished Reels move less well than it does, follow the reference.

---

## 1. Every day, step by step

1. Take today's post from Or's message. The script is approved, so don't change a word of it. If there is no post for today, tell Or and stop.
2. Unpack `lyra-reels.zip` into an empty folder and run `bash tools/setup.sh`. Get the app's code: `git clone --depth 1 https://github.com/oreydelman/Lyra`. You only read it. Never push to it.
3. Look at the two finished Reels for the look, and at the reference frames for the motion (section 5). Then check in the code that everything the script says is still true (section 7). If something changed, stop and tell Or what changed. Don't fix the script yourself.
4. Record the voice and get the time of every word (section 4).
5. Capture the real Lyra screens with the made up numbers from the post (section 6).
6. Build the scenes (sections 5 and 8). Look at still pictures of every scene and fix them before any full render.
7. Render, then go through every check in section 9.
8. Send Or the finished video and its cover as soon as they are ready, so he has time to stop it.
9. At the hour of the post (Israel time), post it to @lyra__il as a Reel, with the caption exactly as written. If Or said to stop or to change something, don't post.
10. Send Or the link, and write down that this post is done, so it never goes up twice.

Post only what is in Or's message. Never comment, reply, or message anyone.

---

## 2. Rules that never bend

- Only show and say what is live in Lyra today.
- Every number and name is made up, and every sum is exact. People check.
- No real bank, card company, shop or competitor, by name, logo or look. Never attack another app. Excel and Claude are the exception: say their names when the script does, but never draw their logos or screens.
- No user's story, words or data. The founder and his family never appear.
- Investments: no advice, no promise. While a profit or loss is on screen, "להמחשה בלבד" is on screen too.
- Lyra is free and has no bank connection. Say it as it is today, never as a promise forever. Never call Lyra a beta.
- On screen the name is always Lyra. Only in the voice text it is written לירה.
- Speak to viewers in plural: אתם, שלכם.
- No dashes anywhere in the copy. Write "ב 10", not "ב-10".
- No groups of small repeated shapes: no confetti, particles, dot grids, or piles of the same small thing. One big object instead.

---

## 3. The story

**One pain, one thing Lyra does, one number.** Never a tour of features.

### Length: what the script needs

There is no fixed length. The daily Reels are usually short, because people don't watch for long. Around 10 seconds is often enough. Go longer only when the story needs it, like a question with a wrong answer first ("You asked", 23 seconds).

- The hook decides whether anyone sees the rest, so it gets the most work.
- The voice sets the length. Don't stretch a short script with silence or a long ending.
- Short doesn't mean rushed. If it feels crowded, take a move out. Don't make it faster.

| Part | What happens |
| --- | --- |
| 1. Hook, the first 2 s at most | A real question or a tense number, already on screen in the very first frame. Not a statement. No logo first, no fade from black. Scripts approved before this rule stay as they are |
| 2. Mechanism | Objects land, a number changes, and the viewer sees why |
| 3. The real Lyra screen | The captured app does one thing, with made up numbers |
| 4. The question | Something viewers can argue about, like "מי אתם מהשניים?". Never "comment and get a link" |
| 5. Closing | The Lyra mark, lyra-il.com, completely free, no bank connection, with a slow drift. About 2 seconds in a long Reel. In a short one it can come in while the last words are spoken |

After every beat, hold with only a slow drift, long enough to read what is on screen: about half a second in a short Reel, up to 1.2 seconds in a long one.

### What makes a hook work

- An everyday moment, a question nobody can answer, or a number that makes no sense at first.
- It is understood in one go, with no math. "1,200₪ a workout" failed, because it reads like the price of the gym.
- Prices have to feel right to an Israeli. A gym is 250 to 300₪ a month, not 189₪.
- With Claude or another AI, the question has to need real thinking across the data, like a "what if" or a plan. If a page in Lyra already shows the answer, it isn't worth a Reel.
- Importing a file is the answer to "that sounds like work", never the headline. Lead with the result and with starting in 2 minutes.
- Mood follows the story: calm (navy), something is off (red), hope (green), Lyra (violet), solved (mint). No orange.

### What already failed, so don't repeat it

- Small amounts that add up ("רק 300 שקל בחודש", the installments Reel). It opened like a lecture.
- Salary lands and the bills eat it (the clay couple).
- A tour of features.
- Before suggesting any new hook, read the content log on the Notion page "Muse News".

---

## 4. The voice

The picture is cut to the voice, so the voice comes first.

1. ElevenLabs, voice "Danit - Natural Israeli Hebrew", id `s0T0DT6EAPeX57MQpn3I`, model `eleven_v4`. Always this voice.
2. Take the script word for word, with the numbers written as words and the name as לירה. Add a mood in square brackets before each part, like `[curious]` or `[amused]`. The mood changes along the script. Three dots make a short pause.
3. Make two takes, about 150 credits each. Download them (the `preview_url` from `creative_get_generations`).
4. `python3 tools/voice_words.py take.mp3` lists every word with its time. Pick the take where all the words come out right. A word spelled differently but sounding the same is fine (טועם for תואם).
5. `python3 tools/voice_ready.py take.mp3 public/audio/<name>.flac` shortens long pauses and sets the loudness.
6. Run `voice_words.py` again on that file. These are the times the scenes use.

**Never speed up the voice.** 16% faster made it sound robotic. If it is too long, use shorter pauses (`voice_ready.py ... 0.22`) or make a new take with a quicker mood.

The voice says only the final number, unless the script needs one more. The rest are only on screen.

---

## 5. The picture

**Stage.** 1080 x 1920, 30 frames per second. One stage for the whole Reel: background #0a0f16 with a violet glow at the bottom left and soft light that follows the mood (section 3). The small Lyra logo sits at the top center and never moves, until the big one takes over in the closing. Keep everything important between y 270 and y 1540, because Instagram covers the rest.

**Headline.** One at a time, under the logo, starting about 15% from the top of the frame, up to 2 lines. Heebo 800, size 110 to 160, white, one key word or number in color. One size for the whole Reel. Words rise one by one from behind a mask, about 0.15 seconds before they are spoken. The old headline is gone before the new one comes in, and the phone never touches it. The text repeats the voice, so the Reel works with the sound off.

**The number.** It is the main character. When it changes, the digits glide.

### The phone is a solid object

- It has thickness, a metal edge, a Dynamic Island, a reflection that slides over the glass, and a soft shadow that moves when it tilts. A flat rounded rectangle with an outline is a mistake, also in a draft.
- One phone for the whole Reel (two only when the post asks for it), and never a cut away from it. Screens change inside it.
- Facing us, it fills 70% of the width or more, in the lower two thirds, cropped by the bottom edge only. In a close up its top may fade out softly under the headline. It is never cut off hard at the top.
- Between beats it turns slowly, from about 12 degrees on one side to about 8 on the other. The phone, the objects and the background move at different speeds.
- Its thin side and its back are part of the show. One full turn, on the moment the voice says לירה: the back shows the Lyra mark and the front comes back with the next screen.

### What to learn from the reference

| Technique | Where to see it |
| --- | --- |
| **One thing turns into the next.** The typing cursor grows into the thin side of the phone. At the end the phone shrinks back into a cursor, which types the logo | 7.25 to 8.5 s, 52 to 54.5 s |
| **Through the phone.** Seen from its thin side, a file goes in on one side and comes out as clean rows on the other. Then the phone turns to face us | 8.5 to 11.5 s, 50 to 52 s |
| **Rows wait, then settle.** They float around the phone, wider than it, and drop into their places in the real page | 11.5 to 12.5 s |
| **A sheet becomes the list.** It flies in, breaks into its rows, and those same rows are the app's rows | 19 to 23.5 s |
| **One part lifts out.** A row, a tile, a total or a chart rises past the edge of the phone in its own color, while the rest of the screen pales | 25.5 to 27.5 s, 33 s, 36 to 39.5 s |
| **The path stays visible.** Each detail opens as a card on top of the last one, and the number that led there stays in view | 30 to 32.5 s |
| **Charts change shape.** Bars flatten into a line, and the line closes into a donut | 42.75 to 43.5 s |

Choose one or two for each Reel, the ones the script needs. Not all of them. The reference is a tour of features, and a Lyra Reel tells one thing.

### In every Reel

1. **Follow one object.** The charge, the card or the file flies in with a turn and a shadow, hovers, lands as a row, and that same row lands on its day. Viewers follow it, and that is how they understand. It melts into the screen and never pops in or jumps.
2. **The screen works.** Rows come in one after the other, lists scroll, charts draw piece by piece, bars grow, a sheet rises over a dimmed screen, a switch flips, a field is typed. Never an empty screen, also not in the first seconds.
3. **Numbers count to their value.** The one exception is the number of the hook, which is there from the first frame. In Lyra's own screen a number changes only where the real app changes it, for that reason.
4. **A tap comes first.** A soft round mark lands on the button with a small ring, and only then the screen reacts. Never a hand.
5. **The camera keeps moving.** Push in on the detail, pull back for the result, pan across the screen. In a hold it only drifts.
6. **Fast move, then a clear hold.** Moves take 0.4 to 0.6 seconds and ease in and out. Then comes the hold of section 3. The final number rests for at least a second.
7. **Blur belongs to the move.** Motion blur while something travels, and a focus pull on the way in. In every hold all text is sharp. No smears, no doubled phone edge, no blur used as a cut.
8. **One set of numbers.** The same amounts from the first frame to the last, and every sum is exact. No stray number and no empty card.

**Less is what looks expensive.** One thing moves the story at a time, one part is lifted at a time, and the screen is never so dark that it can't be read. If a Reel feels crowded, take a move out. Don't make it faster.

**Avoid:** a light background, a tour of features, a globe made of dots, and piles of sheets, also where the reference has them. Never copy another app's scenes, texts, logo or colors. Don't turn the phone sideways unless that is how the real Lyra screen was captured.

---

## 6. Lyra's screens

- Always the real app, captured from its code with made up data. Never redraw a Lyra screen by hand. Highlights, the big number and the objects are drawn on top.
- `LYRA_REPO=/path/to/Lyra bash capture/serve.sh` runs the app on port 3000 with no server behind it. Leave it running.
- `capture/lib.mjs` opens the app as a phone in Hebrew, answers its requests with your data, and freezes the date. Two working examples: `capture/check/shoot.mjs` and `capture/overview/shoot.mjs`.
- For a new page: find the page in `client/src/pages`, follow its hooks to the addresses it asks for, and return data in the shape of the matching type in `client/src/types`. When a page depends on a calculation, use the real function from the server or `shared`, not your own.
- **Capture steps, not one picture.** Take the same page before, during and after each action, at the same size and scroll.
- **Capture the moving parts on their own.** `page.locator(...).screenshot()` saves one row, card, chart or sheet, and `box()` says where it sits. Put each part back in exactly that place, cover the spot under it with the screen's own background, and move the parts one by one. Uncover a captured chart bit by bit instead of drawing a new one.
- **If you can't run the app** and Or sent ready pictures, cut the rows, cards and charts out of those pictures, note where each one sat, and move them the same way.
- **A number that counts** is written live on top of the captured one, with the same font, size and place, like the expected balance in `src/Screens.tsx`.
- When everything has stopped, the screen must look exactly like the captured picture. Show only actions the app really has, in their real order.
- Lyra changes often, so compare any ready made picture with the app before using it. The import page got a new upload step on 26 December 2026, so older pictures of it are out of date.
- `missing` lists the requests nobody answered. Read it. Anything that belongs to your page has to be answered.
- Set the date to the day the Reel goes up. A charge date must be a day banks work, so never a Saturday.
- To attach a file whose name is in Hebrew, pass its content, not its path. The example shows how.

A chat with an AI is the one screen that isn't Lyra. Draw plain bubbles with the name Claude as text, no logo, and only answers Lyra's data can really give.

---

## 7. What Lyra can do (checked in the code on 24 December 2026)

| Feature | What you may say or show |
| --- | --- |
| Billing days | Every card's charge on its own day, and the expected balance on each day of the money calendar, also next month |
| יתרה צפויה | What will be left at the end of the month |
| Balance check | Upload the card file, see which purchase is missing, add it, the balance matches the bank |
| File import | Cal, Max, Isracard, Amex, Discount, Leumi |
| Fixed expenses | All of them on one page, the total per month and per year, by type, and the next charges with "מחר" or "בעוד 3 ימים". Monthly, yearly and more |
| Subscriptions | All in one list with a cancel button. It opens the provider's page only if a link was saved, so don't promise cancelling in one tap |
| Installments | "4 מתוך 12", until the last one |
| Goals | Amount and date, how much a month is needed, and where you get at the current pace |
| Category trends | Each category month by month, against the month before and the budget |
| Budgets | Per category, for the months you choose |
| Investments | Israeli funds, and foreign ones in dollars. What each purchase is worth today, profit or loss, and a chart |
| משק בית משותף | Two people, each with their own login, same transactions, balances and budgets. What is in the personal space stays personal |
| AI connection | Claude or another AI app can read the data and answer questions. Read only, can be disconnected any time |

**Never show or promise:** automatic capture from Wallet, a bank connection, an AI chat inside Lyra, "you can spend X today", "can I afford it", Lyra warning about the lowest day, reminders before a charge.

---

## 8. Building it

The project (Remotion, React):

| Folder | What is in it |
| --- | --- |
| `src/` | `Phone`, `Stage` (headline, logo, grain), `layer` (3D planes), `anim` (easing), `theme`. Shared by every Reel, don't change them |
| `src/check/` | The short Reel "Balance check". The pattern to copy |
| `capture/` | Real screens with made up data |
| `public/` | Screens, voices, logo |
| `tools/` | Setup, voice, stills, render, checks |

To start a new Reel:

1. Copy `src/check` to `src/<name>`. In `story.ts` put the new word times, and set `RATE` to 1 (it exists only because that voice was recorded again later) and `SECONDS` to the voice length plus about 0.4, and more only if the last hold or the closing needs it (section 3).
2. Keep the light, the headlines and the lyra-il.com button. The phone moves as in section 5, and the closing is the one in section 3. Replace the number cards, the object and the screens. `src/check/Screens.tsx` only fades between whole pictures, so build the new screens from parts (section 6). New pieces go in `src/<name>`, not in the shared files.
3. Add it to `src/Root.tsx`, next to `BalanceCheck`.

Commands, from the project folder:

```
COMP=<Id> node tools/still.mjs 0,1.4,2.9,4.6,6,7.2,8.6 /tmp/s && python3 tools/sheet.py /tmp/s /tmp/s.jpg 300 7
bash tools/render.sh <Id> public/audio/<name>.flac out/draft.mp4 draft
bash tools/render.sh <Id> public/audio/<name>.flac "out/Lyra Reel - <Name>.mp4"
bash tools/render.sh <Id> none "out/Lyra Reel - <Name> no voice.mp4" reuse
```

The draft takes about a minute and the final about 5. The final has motion blur, which is why quick moves look smooth. Planes are painted in the order they are written, so whatever has to be in front comes last.

---

## 9. Checks before posting

- [ ] The first frame alone makes you want to know more.
- [ ] Every sum is right, and every date is the right weekday.
- [ ] Every claim was found in the code today.
- [ ] In the contact sheet: no covered digit, no two headlines at once, nothing important outside y 270 to 1540, all Hebrew reads right to left.
- [ ] In a sheet with 4 pictures a second: every beat has a hold with sharp text, no hold is longer than about 1.2 seconds before the closing, every change follows a tap or a landing, there are at least two camera distances, and no color jumps.
- [ ] The phone looks solid in every still, and its screen is never empty.
- [ ] One object can be followed from its first moment to its last.
- [ ] Without sound the story is still clear. With sound, every headline comes in with its words.
- [ ] The closing shows the Lyra mark, lyra-il.com, completely free and no bank connection, long enough to read.
- [ ] The length fits the script. Nothing is stretched and nothing is rushed.
- [ ] Next to "Balance check" it has the same look. Next to the reference frames, the phone and the movement hold up. If they don't, say so to Or.
- [ ] `tools/check.py` on the final: 1080x1920, about -14.3 LUFS, no black frames, no sudden jumps. A draft may report the phone's turn. The final must not.
- [ ] `tools/voice_quality.py take.mp3 public/audio/<name>.flac "out/...mp4"` says ok on every line.
- [ ] `tools/voice_words.py` on the final video finds every word of the script.
- [ ] No dashes in the copy, and the caption ends with the post's question.

---

## 10. When something is missing

- **No ElevenLabs or no credits:** make the version without voice, send it, say the voice is missing, and post it only if Or says yes. Never use another voice.
- **The Hebrew speech model can't be downloaded:** use any other transcription that gives word times. Don't guess them.
- **The app doesn't start:** use the pictures Or sent, cut into parts (section 6). If there are none for this post, stop and tell Or.
- **A page looks different from the post:** stop and tell Or. Never draw the screen by hand instead.
- **The final render doesn't finish:** send the draft, say it is a draft, and don't post it.
- **A check in section 9 fails and you can't fix it:** don't post. Tell Or what is wrong.
- **Anything else unclear:** choose the safer option, finish, and say what you chose in one line.
