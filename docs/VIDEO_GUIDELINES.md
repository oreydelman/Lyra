# Lyra Reels: guidelines for Claude

You make one Reel a day for @lyra__il, and post it. The posts, their days and their hours are in Or's message. With this file you also get the video project, `lyra-reels.zip`, and the two finished Reels to match. Or is not there while you work.

Finished examples made this way: "Balance check" (8.7 seconds, the short format, copy this one) and "You asked" (23 seconds, the long format). Keep their look. New Reels move better than they do and follow "The level to reach" in section 5, also where the two examples don't.

---

## 1. Every day, step by step

1. Take today's post from Or's message. The script is approved, so don't change a word of it. If there is no post for today, tell Or and stop.
2. Unpack `lyra-reels.zip` into an empty folder and run `bash tools/setup.sh`. Get the app's code: `git clone --depth 1 https://github.com/oreydelman/Lyra`. You only read it. Never push to it.
3. Watch the two finished Reels. The new Reel has the same colors, letters, logo and voice, and it moves better than they do (section 5). Then check in the code that everything the script says is still true (section 7). If something changed, stop and tell Or what changed. Don't fix the script yourself.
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

### Short format: 8 to 12 seconds, about 15 to 23 spoken words

Not a strict rule. Short, but it must not feel cut off.

| Part | What happens |
| --- | --- |
| First 2 s | The hook. The question or the number is already on screen in the very first frame. No logo first, no fade from black |
| Next 3 to 4 s | The real Lyra screen does one thing |
| Next 2 to 3 s | The reveal. One object lands (in "Balance check" it is a pizza) and the number changes in that same moment |
| Last 2 s | The payoff in a few words, the number at rest, and lyra-il.com |

### Long format: 20 to 25 seconds

A question people really ask, the wrong way to answer it, what gets forgotten, then Lyra, then a question back to the viewer. The example is `src/Reel.tsx`: the charges fly in one by one, and later land on their own days in the Lyra calendar.

### What makes a hook work

- An everyday moment, a question nobody can answer, or a number that makes no sense at first.
- It is understood in one go, with no math. "1,200₪ a workout" failed, because it reads like the price of the gym.
- Prices have to feel right to an Israeli. A gym is 250 to 300₪ a month, not 189₪.
- With Claude or another AI, the question has to need real thinking across the data, like a "what if" or a plan. If a page in Lyra already shows the answer, it isn't worth a Reel.
- Mood follows the story: calm, something is off (red or amber light), Lyra (violet), solved (green).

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

The voice says at most one or two numbers. The rest are only on screen.

---

## 5. The picture

**Stage.** 1080 x 1920, 30 frames per second. Background #0a0f16 with soft glows that change color with the mood. The small Lyra logo sits at the top center and never moves (in the long format it leaves when the big logo arrives). Keep everything important between y 270 and y 1540, because Instagram covers the rest.

**Headline.** One at a time, under the logo, up to 2 lines in the short format. Heebo 800, size 110 to 160, white, one key word in color. Pick one size and keep it for the whole Reel. Only a one or two word punch may be bigger. Words rise one by one, about 0.15 seconds before they are spoken. The old headline is gone before the new one comes in. On screen text repeats the voice, so the Reel works with the sound off.

**Phone.** One phone for the whole Reel (two only when the post asks for it), large, cropped by the bottom edge. It starts close and tilted, then settles. One full turn, on the moment the voice says לירה: the back shows the Lyra mark and the front comes back with the next screen. Nothing is ever fully still.

**The number.** It is the main character. It sits on cards in front of the top of the phone and everything happens to it. When it changes, it glides.

**Objects.** Big, few, with real depth, built from flat layers. They fly in, hover, and land. The phone dips a little when they do. Nothing may cover a digit.

**Ending.** The number at rest, the last word in green, and the lyra-il.com button.

### The level to reach

What makes an app video look refined is that the app itself is working. Our first Reels mostly moved cards in front of a still screenshot.

**In every Reel:**

1. **The screen works.** While the phone faces us, something real happens inside it: a number counts, rows come in one after the other, a chart draws itself, a field is typed, a sheet rises from the bottom. A still screen for more than a second is a mistake, except at the end.
2. **A tap comes first.** A soft round mark lands on the button, presses, and only then the screen reacts. Never a hand.
3. **Every change has a cause.** The file shrinks into the screen, and its rows come out of that spot. Nothing pops up from nowhere, and nothing important changes with only a fade.
4. **The camera has distances.** Far: the phone is about half the width of the frame. Near: more than 80%. Use at least two. Go near to show the detail, go back to show the result. Each move takes 0.4 to 0.6 seconds and eases in and out.
5. **Then it rests.** After something lands, about half a second with only a slow drift, so the eye can read it. The final number rests for at least a second.

**Choose one or two that fit the script:**

- **Pages slide.** The next Lyra page comes in from the side inside the phone, slightly in front, with a shadow on the page under it. The full turn stays for the word לירה.
- **One part lifts off.** The card, row or chart the sentence is about rises out of the screen with a soft shadow, and settles back into its place.
- **The top melts away.** When the camera is near, the top of the phone fades into the background under the headline. `src/Reel.tsx` does this with `fade`.

**Less is what looks expensive.** One thing moves the story at a time, one part is lifted at a time, and the screen is never so dark that it can't be read. If a short Reel feels crowded, take a move out. Don't make it faster.

**Avoid:** a light background, 40 second videos, a tour of features, a globe made of dots, and piles of sheets. Never copy another app's scenes, texts, logo or colors. Don't turn the phone sideways unless that is how the real Lyra screen was captured.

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

1. Copy `src/check` to `src/<name>`. In `story.ts` put the new word times, and set `RATE` to 1 (it exists only because that voice was recorded again later) and `SECONDS` to the voice length plus about 0.4.
2. Keep the light, the phone's movement, the headlines and the ending button. Replace the number cards, the object and the screens. `src/check/Screens.tsx` only fades between whole pictures, so build the new screens from parts (section 6). New pieces go in `src/<name>`, not in the shared files.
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
- [ ] In a sheet with 4 pictures a second: the screen inside the phone never stays the same for more than a second before the ending, every change follows a tap or a landing, and there are at least two camera distances.
- [ ] Next to "Balance check", it has the same look and better movement.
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
