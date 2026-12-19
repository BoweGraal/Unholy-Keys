# Testing Unholy Keys

Everything you need to test a live show on one computer, check that a deployed server works, and collect what Claude needs when something goes wrong.

The kit has three parts, all in the `server` folder:

| Command | What it does |
|---|---|
| `npm start` | Runs the relay server, and serves the performer and audience pages at `http://localhost:8080` |
| `npm run check` | Tests a server the way a show uses it: opens a room, joins it, sends notes and chat, times each step, and checks the instrument sample hosts |
| `npm run home` | Hosts a show from your own computer through a free secure tunnel, and prints the links (or double-click **Home Show.bat**) |
| `npm run crowd -- CODE 20` | Sends 20 fake audience members into your room. They walk around, dance, chat, take part in dance rounds, and report what they hear |

---

## One-time setup (Windows)

1. **Install Node.js.** Download the LTS version from [nodejs.org](https://nodejs.org) and run the installer with the default options.
2. **Get the code.** On the repo page on GitHub, click **Code → Download ZIP**, then unzip it somewhere easy, such as `Documents\Unholy-Keys`. (If you use GitHub Desktop, clone it instead, so you can pull updates.)
3. **Open a terminal in the server folder.** In File Explorer, open the `server` folder inside the repo, click the address bar, type `cmd`, and press Enter.
4. **Install the server's one dependency:**
   ```
   npm install
   ```
   You only need to do this once (and again if `package.json` changes).

To check Node is installed, `node -v` should print `v18` or higher.

---

## Part 1: Test a show on your own computer

1. **Start the server** in the terminal from step 3:
   ```
   npm start
   ```
   You should see:
   ```
   Unholy Keys relay server running on port 8080
     Performer page:  http://localhost:8080/
     Audience page:   http://localhost:8080/venue.html
     Health check:    http://localhost:8080/health
   ```
   Leave this window open. Closing it stops the server.

2. **Open the performer page** at `http://localhost:8080/` and click **LIVE**. The button turns red and a 6-letter room code appears. Write it down.

   Use this address, not a double-click on `index.html`. Pages opened as files can't load the Bit Crush effect.

3. **Be your own audience.** Open `http://localhost:8080/venue.html` in a second window. A private/incognito window works best, since it behaves like a separate person. Enter a name and the room code.

4. **Add a fake crowd.** Open a second terminal in the `server` folder (same as setup step 3) and run:
   ```
   npm run crowd -- ABC123 20
   ```
   Replace `ABC123` with your room code. Every 5 seconds it prints a status line:
   ```
   [crowd] 20/20 in the room | notes heard: 37 | instrument: tron flute | key: G Blues | dancing: 6 | chat sent: 4
   ```

5. **Play, and confirm each of these:**

   | Check | Where to look |
   |---|---|
   | Viewer count goes up as the crowd joins | Next to the LIVE button on the performer page |
   | Fake viewers walk around, dance and chat | Your audience window, and the audience panel in jam mode |
   | You can walk with the arrows (bottom left, or arrow keys / WASD), talk (Enter) and dance (Space) | Your audience window |
   | Dance offers Free dance, Step dance and Target dance; the game shows the tempo it found | Your audience window, with music playing |
   | Fake viewers in a game strike poses and show a combo over their heads | Your audience window, and the audience panel in jam mode |
   | Notes you play sound in the audience window | Your audience window (click it once first so the browser allows sound) |
   | `notes heard` goes up as you play | Crowd terminal |
   | Switching instrument or key shows up | Crowd terminal and the audience page's corner display |
   | Picking a video shows it on the big screen | Your audience window |
   | Clicking LIVE again ends the show | The crowd terminal prints "The performer ended the show" and exits |

6. **Stop** with `Ctrl+C` in each terminal.

---

## Part 2: Check a deployed server

Deploy the `server` folder to Railway or Render first ([SETUP.md](SETUP.md)). Your host gives you an address like `https://unholy-keys-production.up.railway.app`.

1. **Open the health page** in any browser: your server address followed by `/health`. You should see something like:
   ```
   {"ok":true,"service":"unholy-keys-relay","rooms":0,"viewers":0,"uptimeSeconds":512,"node":"v20.11.0"}
   ```
   Free tiers go to sleep when unused. If the page takes 30+ seconds the first time, that's the server waking up; reload it.

2. **Run the full check** from the `server` folder on your computer, with your address starting `wss://` instead of `https://`:
   ```
   npm run check -- wss://unholy-keys-production.up.railway.app
   ```
   A healthy server looks like this:
   ```
   PASS health page answers  (0 rooms, 0 viewers, up 512s, node v20.11.0)
   PASS performer connects  (180ms)
   PASS room created  (K3X9QZ, 45ms)
   PASS audience joins the room  (40ms)
   PASS performer sees the viewer count  (count 1)
   PASS notes reach the audience  (median 42ms, worst 61ms)
   PASS audience chat reaches the performer
   PASS audience cannot send performer events
   ...
   All checks passed.
   ```
   Note delay under about 100 ms is fine for a show. Over 150 ms the audience will hear notes noticeably late.

3. **Try a show against it without editing any code.** Add `?ws=` and your server address to the end of the page address. With GitHub Pages turned on for the repo, that looks like:
   ```
   https://bowegraal.github.io/Unholy-Keys/?ws=wss://unholy-keys-production.up.railway.app
   https://bowegraal.github.io/Unholy-Keys/venue.html?ws=wss://unholy-keys-production.up.railway.app
   ```
   The browser remembers it, so after the first visit the plain address works too. `?ws=reset` forgets it. Then run the crowd against it:
   ```
   npm run crowd -- ABC123 20 wss://unholy-keys-production.up.railway.app
   ```

4. **The default server** is `wss://unholy-keys.onrender.com`, set as `WS_URL` in both `index.html` and `venue.html`. If you move hosts, change it in both files.

How the pages pick a server, first match wins:
1. A `?ws=` address (or one remembered from an earlier `?ws=`)
2. The server the page was loaded from, when that's the relay server itself (`http://localhost:8080`, or your Railway/Render address)
3. `WS_URL` in the page

---

## Part 3: Host a show from your own computer (free)

Your computer runs the server for the show, and Cloudflare's free tunnel gives it a secure address, so viewers never see your home address and nothing changes on your router. Your settings, presets and setlists stay where they are, because you keep using the normal site.

**How many viewers:** each viewer takes about 0.27 Mbps of your **upload** with sound and jam visuals. Keep about a third of your upload spare. At 40 Mbps upload that's roughly 100 viewers.

**One-time setup** (after the Windows setup at the top of this page):
1. Open a terminal and run:
   ```
   winget install --id Cloudflare.cloudflared
   ```
   Close the terminal when it finishes.
2. Get the latest code (GitHub Desktop: **Fetch origin**, then **Pull**; or download the ZIP again).

**Every show:**
1. In the `server` folder, double-click **Home Show.bat** (or run `npm run home`). The first time, it installs the server.
2. Wait for the box that says **Your home show is ready**, usually 5–15 seconds. Your performer page opens by itself, and the audience link is already copied: paste it wherever you invite people.
3. Click **LIVE** as usual and give out the room code.
4. **Keep that window open** for the whole show. Closing it ends the show for everyone.

**Good to know:**
- The links change every time you start it, so send the new audience link each show.
- The home address is used for that visit only. Next time you open the site normally, it goes back to the Render server by itself, so nothing to undo.
- Avoid big uploads in the house during a show (cloud backups, someone else streaming).
- If it says cloudflared isn't installed, close the window, open a new one and try again. Windows only finds newly installed programs in new windows.
- Cloudflare's quick tunnels are free and need no account, but they're meant for this kind of temporary use and come with no guarantees. For a fixed address that never changes, you'd need a free Cloudflare account and your own domain. Ask Claude if you want that.

---

## Live sound (what the audience hears)

When you click **LIVE**, Chrome asks to share a tab. Pick **this tab** and keep **"Also share tab audio"** switched on. From then on the audience hears exactly what you hear: your instruments, effects, and whatever backing track or video is playing. In jam mode they also see the visualizer on the venue's big screen (not the music video itself).

- The live panel shows **"Sharing your sound with the audience"**, a **Visuals** on/off switch, and how much server data the show has used.
- If you cancel the share prompt, the audience still hears your notes (played on their own device) but not your backing music. Click **Share sound** to try again.
- Needs Chrome or Edge on a computer. The audience needs a recent browser: iPhone with iOS 26 or later, or current Chrome on Android or a computer. Older phones fall back to notes only, and the venue says "Sound: simplified".
- The audience hears you about half a second to a second behind. Music and notes stay together because they travel as one stream.
- Play backing tracks from your local library rather than YouTube: the audience hears whatever you hear, ads included.

**Data use.** Render's free plan includes about 5 GB of outbound data a month. Sound alone is roughly 45 MB per viewer per hour; with visuals, roughly 110 MB. That's about 20 viewers for 6 hours of sound only, or 2 hours with visuals. The live panel shows the running total for the current show.

**Dance rounds.** In the **Music** tab, under **Dance rounds**, choose what happens when you play a backing track: a Step, Target or Free dance round. Then, while live, play a song from Backing Tracks:

1. The song is checked for its tempo, beats and loud and quiet parts (a few seconds), and one set of steps is written for everyone.
2. The audience gets a countdown (5 to 30 seconds, your choice). The song starts at zero.
3. Step and Target rounds: the highest score when the song ends wins. Free dance rounds: everyone votes for 20 seconds, and your vote counts double.
4. Placings earn show points: 10, 7, 5, 3, then 1 for taking part. The Music tab shows the standings.

**Start a round now** runs a round on whatever is already sounding (YouTube, or you playing). There is no file to check, so each dancer's steps come from the live tempo detector and are not identical. Press **End round** when the song finishes.

**Practice without going live.** The **Dance** button under Mobile / Jam / Live opens dance practice over the app. Pick a mini game, pick a song from your Backing Tracks (or any file on your computer), choose a countdown, difficulty and how many practice dancers, then **Start round**. It's the same round the audience gets: the song is analysed, counted in, played, scored, and the standings add up across practice rounds. Practice dancers score at random skill levels and vote in free dance rounds. Nothing is sent to the server. Esc steps back one level at a time (out of the game, then out of the round, then closes practice). The audience page has the same thing: the link under the join box, or `venue.html?practice`.

To try a round with a fake crowd: go live, run `npm run crowd -- CODE 12`, pick a round type and play a song. The fake viewers join the round, score, and vote. In the console on the audience page, `ukRound()` shows the round, the song position and how much the timing was trimmed.

Steps are kept in time by the live sound itself, so rounds need **Share sound** on. Points are kept by name for the length of the show; two people with the same name share a total, and ending the show clears it.

**Dance games on phones, tablets and computers.** The game always sits in the middle of the screen, with a big version of your character dancing on top of it, and it's sized to the screen.
- **Phones and tablets:** you play by tapping the game itself (the lanes, the targets, or dragging the puppet), so the walking pad and the chat step aside until you stop. Speech bubbles still show over heads.
- **Computers:** the arrow keys and the pad still work, and the chat stays.
- **Phone held sideways:** the leader banner hides while you play, to make room.
- **During a show:** while you play, the performer steps to one side of the stage so the two of you don't overlap.

In the console on the audience page, `ukDevice()` shows what it decided the device is.

**Mobile player.** The Mobile button turns the page into a one-hand player for phones: slide up and down the bar on the right to play, and tap the mode box to switch Impact, Sustain and so on. The page tells iPhones it plays music, so it isn't muted by the silent switch. While an instrument is still downloading, notes play a soft stand-in sound, and the bottom of the screen says it's loading.

**Music videos (karaoke).** Backing Tracks takes music videos as well as songs: MP4, WebM, MOV, M4V and MKV, from a folder, from **Add files**, or dragged onto the panel (files or whole folders). A video's sound plays like any backing track, so the audience hears it, the volume slider works and dance rounds can use it. The picture is only for you: it shows in the Music tab and behind the visuals in jam mode. The audience sees the jam visuals, never the video. MKV files only work if Chrome can play them; MP4 is the safe choice.

**Hold arrows (Step dance).** Some arrows have a tail: hit the arrow and keep it held (key, pad button or finger on the lane) until the tail ends. Let go early and it counts as a miss and ends your combo; hold to the end for an **OK!** and bonus points.
- **Where they go:** on notes the music holds, like a long chord or sustained note.
- **Calm parts:** just the hold.
- **Busier parts and big moments:** other arrows keep coming while you hold, but never on the held arrow.
- **Free play:** the occasional two-beat hold once you have a combo going.
- **Easy:** no holds in rounds.

**Steps follow the song's intensity.** Rounds and practice map how intense every part of the song is: loudness, brightness, how busy the hits are, and whether that part comes back like a chorus. Calm parts get sparse, easy steps; energetic parts add off-beats and doubles; the song's big moments get runs and doubles at every bar start, and while one is on, the game's border is on fire and every hit scores double (🔥 ×2 next to the score). Talking or beatless intros get no steps.

**Free dance spotlight.** In a Free dance round everyone dances and walks around at first. About a third of the way into the song, everyone who has danced is locked in and shuffled. Later, each of them takes the centre of the stage under a spotlight, twice round, with their moves showing live. The performer steps aside while they're up.
- **Timing:** turns start on a bar and last 1 to 4 bars, sized so both rounds finish before the last two bars. With a big crowd it goes round once.
- **Your turn:** the banner says YOUR TURN and your game panel lights up gold.
- **Then:** voting at the end, as before.
- **Your Music tab** shows who has the spotlight.
- **"Start a round now"** (no song length): 8-second turns, starting 15 seconds after the lock.

**Streak power-ups.** In the Step and Target games a long combo charges the dancer up, and everyone sees it, including you on the audience panel:
- **10:** white-blue charging aura
- **25:** gold
- **50:** fire
- **100:** purple with lightning

At 10, 25, 50, 75, 100, 150, 200 and every 100 after, a STREAK number pops over the dancer's head.

**Hotkey pop-ups.** Every hotkey shows what it did in big letters, in jam mode and the normal view. Swapping key shows the new key and whether it's the main or alt key. Tab does nothing now; Sustain is **X**.

**Dance games and tempo.** The audience page listens to the music it is playing and works out the tempo, which sets the pace of the Step and Target games. It needs a few seconds of music with a clear beat. With no beat it uses 120 BPM, and the game says so. In the console on the audience page, `ukBeat()` shows the tempo it found and how sure it is, and `ukDance()` shows the current game, score and upcoming steps.

**Diagnostics.** On either page, open the console (F12) and type `ukStreamStats()`. On the performer page it shows frames captured, dropped and sent. On the venue it shows packets received and decoded, how often the sound buffer ran dry (`rebuffers`), and the last error.

---

**Free dance on the floor.** Free dance no longer opens a game window. Your character stays on the dance floor (a bit bigger on phones and tablets), where you can see the stage, with a handle on each hand and foot.
- Drag a handle to move that limb. Two fingers move two limbs at once. On a computer, D, K, F and J still raise them.
- Tap or click anywhere else on the floor to walk there. The arrows still walk too.
- On your spotlight turn, the handles move with you to the centre of the stage.

**Swoops in Target dance.** Some targets come with a path. Tap the start as its ring closes, then keep your finger (or the mouse button) on the ball as it slides along the path to the end. The ring around the ball turns red when you're off it. Finishing scores a bonus. Letting go early, or staying off the ball for a quarter of a second, drops it and breaks your combo. Nothing else comes up while you're following a swoop. In a round, swoops come from the same long notes that are holds in Step dance.

**Steps stay put when the sound hiccups.** In a show, the steps follow the live sound. If the sound stalls or catches up on a weak connection, the arrows now slow down or speed up a little until they're back in time, instead of jumping or vanishing. Only a jump of more than 1.5 seconds that lasts re-lays the steps, once. If the beat drops out in free play (talking, a break), arrows still on their way fade out and don't count as misses.

**Note highway.** A fourth dance game, based on the pixel-art mockup. Notes fall down seven coloured lanes onto a little keyboard. Play each one as it lands on its box: A S D F G H J on a computer, or tap its key or lane on a phone or tablet. Long bars are holds: keep the key down to the end.
- Across the top: SCORE, a song progress line (in rounds), and a HYPE meter that fills as you hit notes and drops when you miss. The big combo number and PERFECT / GREAT / GOOD / MISS show in the middle.
- Same timing, scoring, streak auras, fire-border bonus and holds as Step dance.
- Where to find it: the Dance menu (or Space then 4), the Note highway button in dance practice, and "Note highway round" in the performer's round menu.
- In a round, everyone gets the same notes. They're worked out from the song's step chart, so runs in the song become runs along the keys, and two arrows at once become a chord.
- While it's on, the letter keys play notes rather than walking you; the arrow keys still walk.

**Shell art (placeholder graphics).** Everything is pixel art drawn in code, in `art.js` (shared by both pages), until the real art arrives.
- **Your character (audience):** the join screen has a character maker with a live preview: skin, hair style and colour, top and colour, bottoms and colour, and an extra (shades, headphones, cap, bandana). Tap the preview to see a dance move. "Surprise me" picks at random. It's remembered on that device.
- **Your character (performer):** the small character next to your stage name, or the "Your character" button under it, opens the same maker. Changes reach the audience straight away during a show.
- **Stage:** brick back wall with an UNHOLY KEYS sign, a lighting truss with swinging beams, speaker stacks and amps that pulse on the beat, and the performer standing at a keyboard whose keys light up with the notes.
- **Dance floor:** dark tiles that light up in waves on the beat, behind a crowd barrier at the front of the stage.
- **For the art team:** each look is 8 characters (one per option). The options and colours are listed at the top of `art.js` (`OPTS`). Body layout and limb angles are described above `drawChar`; the dance games depend on the shoulder and hip positions in `joints`.

**Difficulty ramps up through the show.** Rounds 1 and 2 are Easy, 3 and 4 Normal, and 5 onwards Hard. The round banner and your status line on the performer page show the level. Everyone in a round gets the same notes.
- Easy: about one note a beat at most, no doubles or chords. On the highway, only the middle five keys (S to H).
- Normal: no notes closer than half a beat, except in the big moments; doubles and chords only in the big moments.
- Hard: the song's steps as analysed.
- Big moments still burn and score double, but add less difficulty than before. The highway scrolls slower and is a little more forgiving on timing than Step dance.
- Free play (not a round) starts gentle and adds notes as your combo grows.

**Battle rounds (1 v 1 knockout, any game).** Tick "⚔ Battle (1 v 1s)" next to the round type on the performer page (or pick "Battle" in dance practice), then play a song.
- Everyone free dances at first. About 12% of the way into the song (at least 12 s), everyone who's dancing is drawn into a bracket at random. If the numbers don't make a full bracket, some get a bye through the first round.
- One match at a time. The two step up to centre stage under their own lights, with VS between them, and play the round's game: Step, Target or Note highway, with the same notes for both. Their scores show under their names, with a small live copy of each one's game screen beside them. Everyone else keeps free dancing and watches. Your own match switches your screen to the game, then back to free dance afterwards.
- Free dance battles: the two free dance on the stage, and everyone else votes with the two buttons on their banner (change your mind any time). Your vote on the performer page counts double.
- The final is a showdown during the song's finale (the last 15 to 30 s). Earlier matches are 9 to 25 s each. If the song is too short for everyone, the bracket gets smaller (the extra dancers just watch).
- Results go by how far each dancer got: winner first, then the finalist, then semifinal losers, and so on. The score shown is matches won, and show points work as usual.
- "Start a round now" (no song length): 18 s matches and a 25 s final, starting soon after the draw.
- `npm run crowd` bots play their matches and vote in free dance battles.

**Show effects (performer).** The new **Show** tab in the sidebar controls the venue's effects live, with a preview of what the audience sees.
- Lights: Auto (follows the music), Party, Strobe, Spotlight (on you), Warm, Cool or Off.
- Weather: Clear, Rain, Storm (rain, darkness and lightning) or Snow.
- Fog and Darkness sliders. Darkness leaves pools of light around you and on the stage.
- Extras: Lasers, Sunset (an open-air sky with a skyline at sunset), a Burning building behind the stage, and Fireworks (automatic volleys). **Launch fireworks** fires a volley now. **Reset all** clears everything.
- Changes reach the audience straight away while you're live, and anyone who arrives later sees the same show. Your settings are remembered on this browser and sent again when you go live.

**Free dance styles.** In free dance, dance buttons run down both edges of the screen: Freestyle (drag your own hands and feet, as before), Two-step, Hands on knees, Shake it, Running man, Skank, Robot, The worm and Silly.
- Pick a dance and two dots appear in the middle at the bottom. Drag them with your thumbs (or the mouse) to steer the dance: in Running man the left dot moves you up and down and slides you about; in The worm you slide your thumbs up and down to lift the chest and the hips; in Robot each dot points an arm. Each dance shows a one-line tip. Let go and the dots drift back to the middle while the dance carries on with the beat.
- Under the dots are moves for that dance, such as Running man's Classic, Fast, Moonwalk and Arms pump, or Silly's Chicken, Sprinkler, YMCA, Floss and Macarena. On a computer, keys Z X C V B pick the moves.
- Everyone sees your dance (venue and the performer's audience panel), drawn from the dance, the move and the two dots, so it looks the same everywhere.

**Jumbotron, things that lower in, and crowd surprises (Show tab).**
- **Jumbotron**: Auto, Down or Up. On Auto it lowers on its cables whenever a video plays (or your visuals are on) and goes back up when it stops; Down and Up hold it there. While it's down, the round box slims to a line at the top and you step forward so you're not hidden.
- **Jam view** (also the **Stage** button at the top of jam mode): Classic is the jam screen as before. Stage puts jam on the venue stage, with your video (or visuals) on the Jumbotron and the crowd in front. Remembered on this browser.
- **Lower in**: a Disco ball that drops over the front of the dance floor, and a Banner with your own text (up to 20 letters, numbers and ! ? ' . # * -). The banner moves aside when the Jumbotron is down.
- **Moments**: Balloons and Confetti drop once each time you press them.
- **Crowd**: Sparkle, Fire, Lasers (everyone shoots lasers from their hands at the stage) or Float. It hits everyone at once, you included, and lasts about 7 seconds.
- **Follow my playing**: the lights follow your notes. The wash climbs the back wall and the lit row on the floor moves back with higher notes and drops with lower ones, and the colour follows the note. It works out your range as you play, so it uses the full height whatever octave you're in. It still works if someone in the audience has their sound off. Your preview shows it too (a made-up melody when you're not playing).
- To check: go live, open the venue in another window, then try each one. Late arrivals should see the Jumbotron, disco ball, banner and follow lights as they are, but not balloons, confetti or crowd surprises that already finished.

**Reactions (audience).** A row of buttons above the chat (a column on the right on phones): Jump, Hearts, Big heart, Applause and Whistle. Keys: Q E R Y U.
- Everyone sees them on your character, and so does the performer in the audience panel and in jam's stage view. The panel's header counts the last 15 seconds of reactions.
- Applause and whistles make a soft sound in the venue (quieter for other people's). Hearts and the big heart make a little chime. Nothing plays on the performer's page, so none of it goes out in the live sound.
- Big heart: once every 4 seconds. Tapping fast is capped at a few a second.
- The buttons and the joystick fade when you stand behind them.

**Joystick.** The arrow pad is now a round joystick: press anywhere in the ring and drag. The further you pull, the faster you walk; let go and you stop. Arrow keys and WASD still work, and the knob shows the way you're going. In the step game, a firm push in a direction counts as a step.

**Scenes (Show tab).** "Floating in space": the back wall opens onto stars, nebulae and planets, the floor turns see-through, and everyone floats and slowly turns. "Fill with water": water pours in from both corners and rises over the floor and up the stage in about 9 seconds. Anyone underwater swims, with bubbles and fish. Switch it off to drain it. People who arrive later see either scene as it is.

**The performer's instrument.** Whatever instrument you pick is what your character holds and plays, in the venue, the audience panel, jam's stage view and the Show tab preview. There are 44 kinds of art covering all 376 instruments: grand, upright, electric piano, harpsichord, organ, pipe organ, synth, keytar, handheld chip console, accordion, acoustic, electric, metal and jazz guitar, bass, banjo, sitar, violin, cello, double bass, harp, trumpet, trombone, French horn, tuba, sax, flute, clarinet, bassoon, panpipes, ocarina, harmonica, bagpipes, mallets, glockenspiel, steel drum, kalimba, music box, drum, timpani, zither, voice (a mic), tubular bells and wine glasses.
- The hands follow what you play. Guitars, basses and bowed strings: the fret hand goes to the right string and fret, the strum alternates down and up, and the bow turns round on each new note. Keyboards, mallets and harp: the key, bar or string for the note lights up. Trumpet: real valve fingering. Trombone: the slide moves. Woodwinds: more holes covered for lower notes. Singing: the free arm rises with the pitch.
- A held note keeps moving (the bow, the accordion's bellows, vibrato on the fret hand); letting go relaxes the hands.
- To check: go live, open the venue, then change instruments and play, low notes and high notes.

**Which version am I running?** The performer page shows it at the bottom of the sidebar ("Unholy Keys v1.30.8"), and the venue in the bottom-right corner, on the join screen too. Once you're live (or have joined), the server's version appears next to it.
- Everything matching means you have the new build.
- A red "Out of date: art.js …" line means your browser kept an old copy of a script. Hard refresh with Ctrl+Shift+R (Cmd+Shift+R on a Mac).
- A red "Server is on v…" line means the server hasn't been redeployed yet (on Render: Manual Deploy, then Deploy latest commit).
- The number is set in five places, which should always match: `PAGE_VERSION` in index.html and venue.html, `VERSION` in art.js and instruments.js, and `VERSION` in server/server.js.

The "Click to capture keys" box is gone. Keys play whenever the page has focus (click anywhere on it first).

**Phone play screen (performer, Mobile button).** On the right, a circle in four quadrants (up, right, down, left): tap one to play it straight away, and slide round to switch note once you're past the line. On the left, five zones: hold one for a higher group of notes (zones 2 to 6, the same groups as Space, D, Space+D, Space+E and Space+3), and with no finger on a zone you get the root group. You can slide your thumb between zones while a note holds. Along the top: Oct − / Oct +, the instrument button (your 9 hotkey favourites, tap one to switch) and fullscreen. Tap the mode under the note to change how notes play.

**Fullscreen.** There's a Fullscreen button at the top right of the main page, in jam mode's toolbar and in the phone screen. iPhones can't make a web page fullscreen, so on an iPhone the button explains how: Share, then Add to Home Screen, then open it from the home screen.

**Home Screen app (iPhone).** If the venue gets squeezed into the top of the screen with empty space below (usually after the keyboard closes), it now fixes itself within half a second.

**Charts.** Rap verses, where the vocals sit over a quiet beat, now get steps; songs no longer go empty partway through. On touch screens: never more than two presses at once (while an arrow is held, only single arrows), nothing faster than half beats or 280 ms, and steps sit on the beat.

**Mosh pit round.** Pick "Mosh pit round" under Dance rounds on the performer page, or "Mosh pit" in dance practice. Three parts, timed to the song:
- **Mosh pit** (most of the song): walk with the joystick or arrows and run into people. Bumping someone scores and shoves them. Drag round in circles on the floor to windmill your arms: each turn scores, more on the beat (two scoring turns a second at most). Everyone sees your arms.
- **Wall of death** at the song's biggest drop (the chart now finds it): "WALL OF DEATH", and everyone goes to the side they're on, with a line down the middle and the count for each side. Then 3-2-1 on the beats, everyone charges the middle on the drop, and the two sides slam together in a 10-second **push war**: tap the big PUSH pad as fast as you can (or click, or any key). Each side packs in behind the front line with arms out shoving. The faster side drives the front line back into the other, with dust flying where they meet. The bar at the top shows both sides' pushes live (the server adds them up). When time's up the winners shove through and get 800 points each, and the losers get knocked back.
- **Circle pit** during the song's other big moments: everyone runs round the ring by themselves. Push the joystick forward to sprint, back to slow down, in or out to change lanes. Laps and shoves score.
- A song needs a clear drop with about 15 seconds after it for a wall of death. Without one you get the pit and circle pits. A round started without a song has a circle pit every 70 seconds or so.
- Practice dancers mosh too: they wander the pit, take sides, push in the push war and run the circle. Someone who moshes the whole song should beat them.

**Note highway · 4 keys.** Looks like piano tiles: white tiles in four columns with rows that scroll on the beat, and each note a big tile (blue for the left hand, green for the right). Hit a tile on D F J K (or the arrows), or tap its column, as its bottom edge reaches the red bar. Holds are tall tiles that shrink while you hold, and missed tiles turn red. The notes follow the beat rather than the tune: beats 1 and 3 on the left hand and 2 and 4 on the right, like a kick and snare, switching between the inner and outer key each bar, with half beats on the other hand. Both outer keys together only on bar starts in the big moments, never more than two. It's in the dance menu (key 5), dance practice, and as a round type ("Note highway round (4 keys, on the beat)"), and it works in battles.

**Free dance: jumping.** Space jumps (Esc or the Stop button stops dancing). On phones, and whenever a dance is picked, there's a small Jump button between the two dots. Everyone sees the jump.

**Free dance on a computer.** Once you've picked a dance (not Freestyle), WASD moves the left dot and the arrow keys the right one. Hold two keys for a diagonal, and let go to spring back. The mouse can still drag either dot. In Freestyle the keys work as before (arrows walk; D F J K raise a limb).

**Shamisen.** Its own art now: a square drum with a cream skin, a thin fretless neck, a peg box with three pegs, and the fan-shaped bachi in the strumming hand striking the skin. The other hand slides along the neck with the pitch.

**Room codes** are 4 letters now (no I, L or O, so they're easy to read out). The venue's code box takes 4 and capitalises as you type.

**Leaving dance practice.** A "✕ Leave practice" button sits in the top-left corner the whole time you're practicing. It takes you back to the join screen, which matters in the Home Screen app where there's no address bar.

## Troubleshooting

| What you see | Likely cause | What to do |
|---|---|---|
| LIVE button says **No server** | Nothing at the address the page is using | Hover the button to see the address. Locally: is `npm start` running? Deployed: run `npm run check` against it |
| `ECONNREFUSED` | Nothing is listening at that address | Start the server, or check the port |
| `ENOTFOUND` | The address doesn't exist | Check the spelling of the server address |
| `Unexpected server response` | Something answered, but it isn't the relay server | Check the address, and that the host's root directory is set to `server` |
| Check times out, or the first attempt is slow | Free tier was asleep | Open `/health`, wait for it to load, run the check again |
| Works locally, fails from GitHub Pages | GitHub Pages is `https`, which can only reach `wss://` addresses | Use `wss://`, never `ws://`, for a deployed server |
| **Room not found** | Wrong code, or the performer page is on a different server than the audience | Both pages must use the same server. Check the LIVE button's tooltip on both |
| Crowd joins but `notes heard` stays at 0 | Notes aren't reaching the server | Click the "Click then play!" box on the performer page, then play |
| Audience page is silent but notes arrive | The browser blocks sound until you interact | Click anywhere on the audience page once |
| `audience cannot send performer events` fails | The deployed server is running old code | Redeploy the latest `server.js` |
| Audience hears notes but no backing music | Sound sharing is off, or tab audio wasn't ticked | Click **Share sound** in the live panel and keep "Also share tab audio" on |
| Venue says "Sound: simplified" | That phone or browser is too old for the live sound | Update the browser (iPhone: iOS 26 or later) |
| Live sound is choppy | Slow connection on either end | Turn **Visuals** off; check `ukStreamStats()` on the venue for `rebuffers` |
| A sample host check fails | That sample site is down or blocked on your network | Instruments from that collection won't load. Try another network to tell which |
| Step or Target game says "listening… 120 BPM" | No clear beat found yet | Wait a few seconds after the music starts. Music with no drums or steady pulse may never lock on |
| Arrows feel early or late against the music | Bluetooth speakers or headphones add delay the page can't measure | Use wired or built-in sound for the games |

---

## Getting help from Claude

When something doesn't work, send Claude these three things:

1. **The full output of the check:**
   ```
   npm run check -- <your server address>
   ```
2. **The browser console.** On the page that misbehaves, press `F12`, open the **Console** tab, reproduce the problem, then right-click in the console and choose **Save as…** (or screenshot it). Lines starting `[Unholy Keys]` name the server address the page tried.
3. **The exact page address** you opened, and what you expected versus what happened.

If the server itself crashed, also copy the last 20 lines of the `npm start` window (locally) or your host's **Logs** tab (deployed).

## Venue join screen: fullscreen + practice (v1.30.8)
- On a phone, open venue.html. Near the top, under "Live Venue", a big **🕺 Dance practice** button opens practice without a show.
- The join screen scrolls, so Enter Venue is always reachable, even with the keyboard up.
- A ⛶ button sits top-left on every venue screen: join, show and practice. On PC/Android it toggles fullscreen. On iPhone Safari it explains Share → Add to Home Screen. It's hidden when you're already running from the Home Screen.
- In practice, the fullscreen and Leave practice buttons sit side by side.

## Jumbotron note display (v1.30.8)
- Jam → Stage view, no video. Play a note: the Jumbotron shows the note name big (e.g. D3) in its own colour, with a two-octave keyboard along the bottom lighting the key. It pops on each new note and fades about 1.5 s after you let go.
- The Jumbotron is bigger in stage view and still sits below the jam toolbar, so the toolbar buttons stay clickable.
- Audience: when your visuals stream to the venue, the same note readout is in the stream. The venue Jumbotron is bigger too.
- Venue: the "Room:" label no longer sits under the ⛶ button.

## Key panel on the wall (v1.30.9)
- Jam → Stage view: a small panel hangs on the back wall, top left inside the truss pillar. It has SPACE D E 3 along the top and the arrow cross below, lit live as you press (the arrow takes the colour of the note row it plays).
- Audience: the venue shows the same panel in the same spot. It lights the keys that played each note and goes dark when the note ends. On phones it sits in the corner under the Room label, clear of the Jumbotron.
- It doesn't show in dance practice (there's no performer).

## Whistle (v1.30.10)
- Pick MK Whistle (or any instrument with "whistle" in its name). The performer doesn't hold a flute any more. They stand with hands at their hips and pucker their lips, and music notes drift off from their mouth. Higher notes fly higher and lift the head slightly. Flute and piccolo still get the flute.

## Instrument fixes and sections (v1.31.0)
- **Bassoon** (and contrabassoon): held diagonally across the body, boot at the hip and bell up past the shoulder, with a silver bocal curving to the lips. One hand is low on the boot and one high on the wing.
- **Contrabass**: the fretting hand stays between shoulder and body instead of reaching up by the head, and the bow crosses the body.
- **Tuba**: held beside the performer with the bell up past the shoulder and the lead pipe to the lips. The character stays in view.
- **Blown Bottle**: now a green bottle held under the lips (it was a pan flute).
- **Bagpipe**: the bag breathes slightly instead of ballooning.
- **Sections**: choir sounds (Choir Aahs, Voice Oohs, Synth Choir, Pad: Choir…), string sections (String Ensemble, Synth Strings, Tremolo Strings, Violins…), brass sections (Brass Section, Synth Brass…), Strings + Brass and Orchestra Hit bring 4 players on stage around the performer, who stays in the middle and keeps playing. Choir members sing without mics, hands together. Orchestral Harp stays solo. Same on the performer's stage view and for the audience.

## Jumbotron note lines (v1.31.1)
- The big note name and keyboard on the Jumbotron are gone. The Jumbotron now shows big note lines instead: each note is a thick bar sliding left, higher notes higher up, coloured by key row (same colours as the arrow pad). A held note keeps stretching and pulses at the "now" line on the right. The pitch range follows what you play.
- Same in the Show preview and in the visuals stream the audience sees.

## Walking (v1.32.0)
- Walk around the venue. Steps now follow how far you actually move: push the joystick a little and the steps slow down, all the way and they speed up. One foot stays planted while the other lifts and swings through. The body rises slightly as the legs pass and settles on each footfall. A soft shadow under the feet stays on the floor.
- Walking toward or away from the stage, the feet lift instead of scissoring sideways. Walking left or right, the legs swing.
- When you stop, the step finishes and both feet come down. No sliding to a stop.
- Other people move at a steady walking pace toward where they are instead of gliding and slowing down. Your own character goes exactly where you steer, with no lag.
- Same on the performer's stage view of the crowd.

## Performer in front of the Jumbotron (v1.32.1)
- Jam → Stage view with a video playing (YouTube, a local video or a backing video): the performer, and any section players, stand in front of the video instead of behind it.
- Venue with the Jumbotron down: the performer is drawn in front of the screen.

## Site songs in practice (v1.33.0)
- Put an MP3 in the repo's `songs` folder (see songs/README.md) and commit it. Open venue.html?practice: the song drop-down has an **Unholy Keys songs** group with it, titled from the file name (underscores become spaces).
- Pick it: "Loading…" shows, then the title, and Start lights up.
- Opened from the performer page, your Backing Tracks are listed under **Your Backing Tracks** below the site songs, and the first Backing Track is still picked automatically. Site songs only download when you pick one.
- Running locally with `node server/server.js`, the folder is read straight from disk.

## YouTube songs in practice (v1.34.0)
- Needs desktop Chrome or Edge. Open venue.html?practice → **Add YouTube songs** → paste one or more links → **Add to queue**.
- The browser's share box opens. Pick **this tab** and turn on **Share tab audio**.
- The panel moves to the bottom and shows "listening N%". The song plays in full on the Jumbotron. Leave the tab open and don't pause it (a pause just waits; if too much is missed it says so). **Stop adding** cancels.
- When it finishes: "working out the steps…", then "added for everyone ✓" (with GITHUB_TOKEN on Render, see SETUP.md) or "added on this computer ✓". It then appears in the drop-down under **YouTube songs**.
- Pick it and start a round: the video plays on the Jumbotron from the top. The steps follow the video, and the round ends when the video ends.
- On a phone: YouTube songs in the list play fine (tap ▶ on the video if asked). Adding new ones explains that it needs a computer.
- If you hear silence or "Heard only silence": the tab audio wasn't shared. Try again and tick the box.

## Performer hangs out between songs (v1.35.0)
- Go live, open Jam and click **🚶 Hang out** (under Stage). The view switches to Stage and you step off the stage onto the floor (★ before your name).
- Arrows or WASD walk; click a spot on the floor to walk there. No notes play while you're hanging out.
- Press Enter (or type in the bar at the bottom) and press Enter again: the text shows over your head, over your head in the venue, and in everyone's chat as your name.
- In the venue: the performer is in the crowd instead of on the stage, walking where you walk.
- Esc or **🎤 Back on stage**: you're back at your instrument for everyone, and notes play again. Leaving jam also puts you back.
- The audience can already talk (Enter or Talk) and free dance between songs (Dance → Free dance).

## Just-listen songs and room-filling bots (v1.36.0)
- Music tab → Dance rounds → "When I play a backing track": **no game: everyone just listens & hangs out** (the default). The song plays, with no countdown and no game. The audience walks, talks, reacts, and can Dance → Free dance whenever they like.
- **🤖 Fill the room with bots: up to N people** (2–8, remembered). Go live: bots join until the room has N people. Each real person who joins takes a bot's place, and when someone leaves a bot fills in. Set it to off and they all leave.
- Bots have 🤖 in their names. They walk around, chat now and then (no two say the same line within 2 minutes), react while music plays, and sometimes free dance between songs. In rounds they dance, post decent (rarely winning) scores, vote in free-dance rounds and battles, and push in the mosh pit's wall of death.

## Live song menu (v1.37.0)
- In Jam, click **🎵 Start song** (top, next to Hang out).
  1. **Pick the song**:
     - **Music**: your Backing Tracks, the site's songs folder, **+ Song file**, **📁 Folder**.
     - **Video**: video files. The sound goes to everyone like any track; the picture shows behind the visuals and on the Jumbotron for you.
     - **YouTube**: search or paste a link. Songs added in dance practice show "✓ steps ready".
  2. **Pick the game**: No game (just listen & hang out), Step, Target, Note highway, 4 keys, Free dance or Mosh pit, plus countdown, steps level and Battle.
  3. **Start**.
- **With a game, while live**: the song is checked, the audience gets the countdown, and the song starts at zero. A YouTube song uses its practice steps if it has them, otherwise steps made live from the beat.
- **With no game**: an optional countdown just for you, then the song plays.
- **The bar** at the bottom left shows the song, the game, its time and progress.
  - **❚❚ / ▶** (or P) pauses and resumes. During a round everyone's game holds still and the venue shows "⏸ Paused".
  - **■ End** ends the round (scores counted) and stops the song.
- **When the song ends on its own**: same as End. The Jumbotron goes back up, in the venue and in Stage view (this used to stay down after a YouTube song finished).

## Roller rink, Tab to talk, and fixes (v1.38.0)
- **Roller rink round** (Start song → 🛼 Roller rink, the Music tab round list, or practice):
  - The floor turns into an 80s rink: a maple oval, neon pink and cyan rails, mirror-ball spots, a carpeted island in the middle. The performer plays on the island, both in the venue and in Stage view.
  - Everyone wears quad skates (white boots, neon wheels). Arrows, WASD or the stick push you along and you keep your momentum, bouncing off the rails. The meter top right shows speed.
  - JUMP (Space or the big button) once you're fast enough. Faster means higher and longer.
  - In the air, hold a direction for a trick: ↑ Superman, ↓ Tuck, ← Kick, → Split. Switch between them to chain (each one in a row is worth more). Let go before you land: if you're still holding one you BAIL and lose the points. Laps score too.
  - Everyone sees each other's jumps, tricks and wipe-outs. Bots skate laps and jump.
- **Tab** always opens the chat box: in the venue (Tab again closes it), and for the performer in jam (on stage, hanging out, or mid-song). The performer's message shows over their head on stage.
- **Stage view with a video**: the note lines now show over the video (like classic jam), not hidden under it.
- **Cello**: leans back past the player's shoulder, so you can see them behind it.
- **Show tab → Weather → Intensity** slider: light drizzle to a downpour (rain and storm), a few flakes to a blizzard (snow).

## Render vs self-hosted badge (v1.38.1)
- Performer page: a badge under Jam/Live: **☁️ Render server** or **🏠 Self-hosted · this computer / local network / home tunnel**. It also shows in the live panel next to the room code, in jam's audience panel header and in the version line.
- Venue: the same badge on the join screen, and in the version line.
- Render asleep: "waking up…" until it answers. Wrong address: "not reachable".
- Self-hosting with `UK_HOST="Bowe's PC"` adds the name.

## Keepy uppy (v1.39.0)
- Live song menu or "When I play a backing track": pick **🎈 Keepy uppy**. Venue practice has it too.
- A balloon, a ball, a feather and a second balloon drop onto the floor. Balloon drifts down, the ball drops fast and bounces a few times, the feather floats for ages.
- Move with arrows / WASD / stick. Space (or JUMP) jumps; Space again in the air double jumps for more height.
- Get under something and jump into it: it flies back up and away. Points pop over your head. Feather is worth the most, double-jump hits score double, hits in a row before it lands score more.
- Two phones: one heads the balloon, the other sees it fly up the same way. The stage view shows the same things flying.
- Something that lands sits on the floor for a moment, then drops in again from the top.

## Rink upgrades, ice rink, hold timing (v1.40.0)
- Roller rink: the disco ball drops in lit up (glowing, spots round the room) for the whole round, even if the show's disco is off.
- New **⛸ Ice rink** round (live menu, "When I play a backing track", venue practice): same game on ice, snowbanks, figure skates, and it snows.
- Phone/touch: press **JUMP** and a trick wheel opens round your thumb (SUPERMAN up, TUCK down, KICK left, SPLIT right). Slide to a trick and hold, slide to another to chain. Slide back to the middle (or let go) before you land or you bail.
- Note highway holds: let go as the top of the bar reaches the line. On time = PERFECT/GREAT/GOOD like a tap. Letting go too early is LET GO; holding way past still counts as OK.
- Note highway: no horizontal beat lines; notes fall faster.

## Shuffle dance (v1.41.0)
- Free dance: a new **👟 Shuffle** style (key 0 on a computer), worked out from a Melbourne shuffle clip.
- Moves (Z/X/C/V): **Running man** (knee up on the "and", stomp and slide back on the beat), **T-step** (heel-toe swivel gliding sideways), **Spin**, **Mix it up** (running man → T-step right → T-step left → running man into a spin, every 4 bars).
- Left dot: how far you travel and how low. Right dot: knee lift and arm swing.
- Bots in free-dance rounds now do styles too, often the shuffle.
- Also worked out from clips: **Running man → Classic** (knee right up, hands together at the chest pumping), **Running man → Moonwalk** (smooth glide back 4 beats, then 4 the other way; heel up and knee bent, swapping each beat), **Skank → Classic** (knees up crossing in front, elbows pumping) and a new **Skank → Kicks** (kick out to the side on the off-beat).
- New **🧟 Thriller** style (the "-" key): **Zombie arms** (low lunge, both arms flung out to one side then the other), **Claw walk** (side steps, knees up, claw hands), **Shoulder pop**, **Mix it up**.
- **The worm** reworked from a clip: hands planted, legs kick up behind, then the chest pushes up as the legs drop, once a beat, inching along. New **Dive in** move (replaces Hold): jump up arms out, dive onto the floor, worm, repeat.
- New **💥 Street jam** style (the "=" key), from a clip of a guy dancing through town: **High knees** (prancing, fists pumping), **Strike a pose** (low squat, arm cocked up, leg kick on the 4), **Hop step** (hopping side to side, knee tucked), **Floor spin** (crouched, legs sweeping round), **Mix it up**.
- New **🤖 Cyber goth** style (the "]" key), from an industrial dance clip: heavy wide stomps under every move, plus **Stomp & punch**, **Arm sweep**, **Hands up**, **Windmill**, **Mix it up**. Right dot pushed up doubles the arm speed.
- Cyber goth from a second clip: **Arm roll** (forearms rolling at the chest) and **Chop** (lunging arm chops); Mix it up now runs all six. Moves 6 and 7 are on N and M.
- Phone dance picker: styles split evenly down both sides as compact rows; the move buttons are one row along the bottom that scrolls sideways.
- New **🤘 Headbang** style (the "[" key), from a metal band clip: **Headbang** (top half whips down on the beat, hair falls over the face, flies on the way back up), **Hair windmill**, **Air guitar**, **Rock on** (one arm straight up throwing horns while banging), **Mix it up**. Right dot right doubles the speed.
- Characters can now bow their head (hair hangs over the face) and fling it back (hair flies up).
- New **🔥 Lighters up** style (the "\" key), for the slow one: arm up holding a lit lighter with a flickering flame and warm glow, the crowd swaying every two beats. **Lighter sway**, **Phone light** (white torch glow), **Wave it**, **Both hands**.
- **DJ booth:** pick any EDM synth (Supersaw, Acid 303, Daft Punk, Deadmau5, Trance, Strobe, Sub Bass, Warm Pad) and you stand behind a DJ booth: two decks, a mixer, an LED strip along the front flipping cyan/magenta on the beat. Playing: one hand scratching a deck, the other on the faders. Stop for a couple of seconds: both hands up to the crowd. (FM Bell stays on mallets.)
- **Lights → EDM** (new show button): the room goes dark and washes cyan or magenta, flipping on the beat, with beams sweeping out over the crowd from behind the stage.
- **Extras → 🌃 Neon night** (new show toggle): the room goes black, the stage is traced in glowing tube lights (truss, stage lip, a floor grid), everyone becomes a glowing outline in their shirt colour, and the crowd waves glow sticks. Works with any lights mode (try it with EDM).
- **Lighters up → Glow sticks**: both arms waving glow sticks fast.
- New **🥾 Techno march** style (the "'" key), from a street-parade clip: a heavy stomping march under everything, plus **March**, **Point** (arm thrust out at the crowd on the beat), **Arm swing** (big arcs across the chest), **Flex**, **Mix it up**. Made for the DJ booth and EDM lights.

## Song map, recorded shows, sustain lock (v1.42.0)
- **Start song** menu has new options: **🤖 Bots** (same as the room fill), **🎼 Auto key** (on by default), **🌟 Auto stage**.
- Pick a game while you're not live: the note says Start goes live first. Press Start: it goes live (screen share prompt), the bots come in, and the round begins. No more being blocked.
- **Auto key:** the song is analysed (with a game, as part of the round; with No game, in the background). Your key and scale are set to the song's key, and follow key changes partway through (a "🎼 Key: D major" pop-up). The now-playing bar shows the part and key, e.g. "🔥 Chorus · D major".
- **Parts:** intro, verse, chorus, solo, bridge, breakdown, finale, outro. The audience gets a big banner as each part starts. In the dance games, the finale counts as a big moment the whole way (burning border, double points).
- **Auto stage:** each part gets its own look: intro cool and foggy, verse plain, chorus party lights + lasers, solo spotlight, bridge warm, breakdown strobe in the dark, finale party + lasers + fireworks + confetti, outro cool. (Chorus uses EDM lights if you're on EDM.)
- **⏺ Record show** (on the now-playing bar): press it while a song plays, then make stage changes as you like. End the song (or press it again) to save. Next time that song plays, your show plays back by itself at the same moments ("▶ Show ✕" on the bar; click it to delete the saved show). A saved show takes over from Auto stage.
- **Sustain:** every session starts in Sustain, and Z / X / Ctrl / V no longer change the articulation. Change it in Setup → Play.
- Jumbotron note lines: medium size (between the old small and big ones).
- Bassoon redrawn: black body with silver keys and rings, a white cap on the bell, slimmer.

## Testing without the server (v1.42.1)
- Opening the performer page, jam mode and the Start song menu no longer contacts the server. The badge shows which server it would use; click it to check (that wakes Render).
- The server is only contacted when you go live, open the YouTube tab in the song menu, or click the badge.
- Venue practice reads the processed YouTube songs from the repo's data branch first, so practice never wakes the server.

## More hairstyles (v1.43.0)
- Character creator → Hair now has 23 styles (was 8). New: **Bob, Bangs, Bun, Pigtails, Braid** (over the shoulder), **Curly** (big cloud), **Side swoop** (over one eye), **Long waves, Pixie, Buzz, Bowl cut, Quiff, Messy, Shoulder length, High ponytail**.
- Old saved characters keep their hair. Bots and random looks use the new styles too. Headbanging throws the new styles over the face (not the buzz cut).

## Way more clothes (v1.44.0)
- Character creator: **Top** now has 21 (Suit, Waistcoat, Hi-vis vest, Jersey, Chef coat, Lab coat, Leather jacket, Tuxedo, Polo, Doublet, Robe, Turtleneck, Flannel, Band tee, Uniform, Crop top added). **Bottoms** has 13 (Track pants, Overalls, Long dress, Hose (two-tone legs), Cargo pants, Kilt, Bell-bottoms, Ripped jeans, Shorts & leggings, Mini skirt added).
- New rows: **Shoes** (10: sneakers, white, red, boots, high-tops, dress shoes, sandals, pointy, rain boots, platforms), **Hat** (13: hard hat, chef hat, fire helmet, police cap, top hat, cowboy, wizard, crown, beret, feathered cap, hood, racing helmet), **Face** (10: moustache, beard, goatee, glasses, round glasses, eye patch, freckles, blush, stubble).
- Saved characters still load (the new rows start plain). Bots and random looks wear the new things.

## Any colour + more hair (v1.45.0)
- Character creator: the rows of colour squares are gone. Skin, Hair, Top and Bottoms each have one round colour button. Tap it: a window opens zoomed in on that part (the head for hair and skin, the body for the top, the legs for bottoms) with the standard colours, a colour square to drag across for any colour, the browser's colour picker, and a hex box. Done (or Esc / tap outside) closes it.
- A picked colour travels with your character: everyone in the room sees it (needs the updated server).
- New hair: **Flame spikes**, **Widow's peak**, **Long locks** (full fringe, locks down the sides, long behind), **Bob & headband**, **Side tail**, **Fluffy mop**, **Wild crop**. New standard hair colour: teal. New hat: **Goggles** (pushed up on the head).

## Audience link when live (v1.45.1)
- Go live: the live panel shows **Audience link** with **Copy** (and **Share** on phones). The link opens the venue on the same server you're on (a home show's tunnel address included) with your room code already filled in.
- Jam mode: a **🔗** button next to the room in the audience panel copies it (shares it on a phone).
- On your own server (home show), a pop-up reminds you to send the link.
- `venue.html?room=ABCD` fills in the room code on the join screen.

## v1.45.2 — Note highway: no more silent empty board

- Pick a song from your computer, go live, start a Note highway round. Notes should come down as before.
- Songs longer than 15 minutes are now charted for their first 15 minutes instead of failing.
- If a file can't be read, the performer's round status says so, and the audience board shows "NO NOTES FOR THIS SONG" instead of sitting blank. If you ever see that, tell me the file type and length.
- Server unchanged in behaviour (version bump only), but redeploy Render to keep versions matched.

## v1.46.0 — Tuning lab

Open `venue.html?practice&lab` (or the new **🔧 Tuning lab** link on the join screen). A panel opens on the right (bottom sheet on a phone).

- Tabs: Walking, Step & Target dance, Note highway, Keepy uppy, Roller & Ice rink, Mosh pit. Each has a short explainer and every movement, timing and scoring number for that game, with what it does and its default.
- **▶ Play … now** starts that game in practice with the first song. The panel stays open so you can change a slider and feel it straight away. Changed values turn yellow, ↺ puts one back.
- Changes are saved on this device and apply everywhere you play on it, until you press **Reset everything**. 🔧 Lab button (top right) shows how many are changed.
- **Share box:** **Copy settings** copies a text list of only what you changed, ending in a JSON line. Paste that to me and I bake the values in as the new defaults. You can also paste someone's settings into the box and press **Apply pasted**.
- Check: change Keepy "Jump power" to 150, play Keepy uppy, jump: much taller. Copy, Reset everything, paste, Apply: the value comes back.
- Server unchanged (version bump only). Redeploy Render to keep versions matched.

## v1.47.0 — Graphics lab

Open `gfx.html` (or the new **🎨 Graphics lab** link on the venue join screen). It works on its own, no server needed.

**Stage & lights** (live preview with a performer and dancers, beat at 128 BPM)
- Row under the picture: lights mode, weather, fog, darkness, lasers, fireworks, neon night, disco ball, sunset, fire, follow-the-notes, 💥 burst, BPM.
- Side tabs: Stage lights, Weather & air, Lasers/strobe/fireworks, Neon & disco ball, Colour grade. Each value has a plain explanation, a default and a reset.
- Colour grade (brightness, contrast, saturation, hue, sepia, blur) is a filter over the whole picture, and it also applies in the venue on this device.

**Assets & animation**
- Types: Character (pose by hand), Dance (every style and variation), Instrument (every kind, with a note slider), Prop (keyboard, mic, key panel, keepy objects, rinks, disco ball).
- Dance frames: the loop is 4 beats. Left character = original, right = with your tweaks. Scrub to a frame, move the nudge sliders (arms, legs, bounce, sideways, tilt), **Save frame at this beat**. The change fades in and out around that beat and plays in the game on this device.
- Each asset has brightness, contrast, saturation and hue sliders and a **Save this look**. Those saved looks are for sending to me: they appear in the share box, and I apply them to the artwork.

**Sharing:** the share box lists everything changed plus JSON lines. **Copy changes** → paste to me; I lock them in as defaults. Paste a saved set and press **Apply pasted** to load it. **Reset everything** clears values, dance tweaks and asset looks.

Server unchanged (version bump only); redeploy Render to keep versions matched.

## v1.48.0 — Puppet dance, spins, pull-out dots, move queue

Free dance (all in the free dance panel).

- **Puppet** (new dance, last button on the right): nothing moves by itself. Left dot = body (slide to shift and lean, up to rise, down to crouch). Right dot = limbs (up raises them, left/right swings them). Moves: Arms, Legs, Arms + legs, Cross (one arm up, the other down).
- **Spin** (T) and **Twirl** (G, two fast turns): new buttons in the free dance panel and the reaction bar. Your character turns right round on the spot; everyone in the show sees it.
- **Pull a dot out:** drag a dot only a little past its ring and it just stretches. Pull hard (well past the edge) and it tears out: the ring glows gold and your dancer carries on by itself (Puppet loops your last couple of seconds; the other dances keep dancing). Slide the dot over a dance or move button and it switches after a moment (button lights up). Let go and the dot pops back into its ring and you're in control again.
- **Move queue:** with a dance and move showing, press **＋ Add this move** (up to 8). When it's your turn in the middle, the queue plays in order and splits your turn evenly; the current one is lit gold. Tap a chip to remove it, Clear to empty. Kept on this device.
- Server changed: accepts dance 16 and the spin/twirl reactions. **Redeploy Render** or other players won't see Puppet or spins.

## v1.49.0 — Phone-friendly labs, more graphics sliders, asset looks in the game

- **Phones:** open `venue.html?practice&lab` (Tuning lab) or `gfx.html` (Graphics lab) on your phone. The panel is a bottom sheet with one scrolling row of tabs; the share text box is tucked away. **Copy settings / Copy changes** copies straight to your clipboard. **✎ Text** opens the box to paste a set back in.
- **New section "Sunset, fire & Jumbotron"** in the Graphics lab: sun size and sky strength, flame height, window glow, ember count, Jumbotron light speed and frame thickness. Turn on Sunset or Fire in the effect row to see them.
- **Asset looks now apply in the game:** in the Graphics lab, set an asset's brightness / contrast / saturation / hue and press **Save this look**. Instruments, keyboard, mic stand, keepy objects and both rinks use their saved look in the venue and on the stage on this device. Works in Chrome, Edge and Firefox; Safari ignores it. **Reset look** puts it back.
- Server unchanged (version bump only).

## v1.49.1 - practice menu tucked behind a Dance button
- Practice mode (`venue.html?practice`): the big "Dance practice" menu is hidden behind a **💃 Dance** button top left, under the fullscreen and Leave practice buttons.
- On a phone (narrow screen or touch) the menu starts closed. On a computer it starts open. Tap Dance to open or close it.
- Pressing **Start round** closes the menu. The button hides during a round and returns after.
- The Tuning lab's Play button opens the menu if it needs a song picked first.

## v1.49.2 - Graphics lab one tap away in practice mode
- Practice mode now has a **🎨 Graphics** button under 🔧 Lab (top right). It opens the Graphics lab (stage lights, effects, assets and animation frames) in a new tab. Works on a phone.

## v1.50.0 - Pixel editor (Graphics lab)
- Graphics lab > Assets & animation > Asset type > **🖌 Pixel editor**. Pick a **Part**, then which one (for example Hair style: Mohawk), and paint it one pixel at a time.
- Parts: hair style, hat, face, extras (shades etc), top, bottoms (hips), left/right arm, left/right leg, instrument (with the performer), keyboard, mic stand.
- Tools: Pen, Erase paint, Hole (cut a pixel out; characters only), Fill, Pick (eyedropper), Scroll (pan on a phone). Also Mirror (head and body), Grid, Undo, Redo, Clear this layer, colour picker plus swatches of colours already in the picture.
- Edits save as you go and show in the game for everything that uses that part. Arms and legs are painted hanging straight down and turn with the dancing; head layers follow the head's bow.
- Share box: pixel edits go out as `PIXELS-JSON`; paste back and Apply pasted loads them. Reset everything clears them.
- Check: paint a few pixels on a hair style, go back to the venue practice and confirm characters with that hair show them while dancing.

## v1.50.1 - Pixel editor: part on its own, full screen mode
- The pixel editor now shows only the selected part floating on the checkerboard (the hair, hat, face, top, one arm or leg, or the instrument without the performer), not the whole character.
- **⛶ Full screen editor** button: the editor fills the screen with a bar at the top: ✕ exit, pen, erase, hole, fill, pick colour, ✋ drag, undo, redo, zoom slider, colour and swatches, grid, mirror.
- Zoom goes up to 10x. Use ✋ Drag, then drag on the picture to move around when zoomed in.
- Check: pick Hair style > Mohawk, open full screen, zoom in, drag around, paint with the pen, undo, exit.

## v1.50.2 - Pixel editor: body reference, big undo button
- **👤 Show body** (panel) / 👤 (full screen bar): draws the whole character, or the performer for instruments, faintly behind the part so you can line things up. It is reference only: it is never painted, filled or picked from.
- Full screen: big **Undo** button bottom left with a smaller **Redo** beside it (they left the top bar).
- Check: Hair style > Mohawk > full screen > 👤 shows the head and shoulders behind the mohawk; paint a pixel, tap Undo, tap Redo.

## v1.50.3 - Pixel editor: palettes, saner zoom
- **Palettes**: pick a ready-made set of 5-8 colours that go together (Neon night, Sunset, Skin tones, Hair naturals, Hair wild, Denim, Leather & rock, Pastel, Forest, Ocean, Retro arcade, Gold & steel, Greys) and tap a colour to paint with it.
- **Your own palettes**: ＋ adds the current colour (on a ready-made set it makes your own copy first), New palette, Save picture colours (the colours already in the picture), ✕ then tap a colour to remove it, Delete palette. They are kept on this device and go out in the share box as PALETTES-JSON.
- Palettes show in full screen too: a dropdown, ＋, ✕ and the swatches on the third row.
- **Zoom slider** is now smooth and shorter: the part fits the screen at about 40% of the way, the far right is 4x (it used to reach 10x, so 30% was already very close).
- Check: Hair style > full screen > choose Sunset > tap colours and paint; ＋ to start your own palette.

## v1.50.4 - Pixel editor: two-finger pinch zoom and move
- Two fingers on the picture: pinch to zoom in and out, and drag to move around. The zoom slider, ✋ Drag and 💧 Pick colour buttons are gone. One finger paints as before; putting a second finger down cancels the pixel the first finger just made.
- Mouse: the scroll wheel zooms around the pointer.
- Check: full screen, pinch out, drag with two fingers, pinch in; confirm no stray pixels are painted while you do it.

## v1.51.0 - Mars Rally (kart mini game)
- First version (top-down bike race). Replaced by the v1.52.0 version below.

## v1.52.0 - Mars Rally: UFO intro, space track, stick drives the direction
- **Intro**: the round starts on the normal dance floor. A UFO drops under the performer and they fly to the top-left corner and play from there. The floor fades to space and the camera zooms out to show the dance floor is part of a neon track (track name shows), then everyone pops into a bike, the driving controls slide up and the camera drops in behind you.
- **Dance floor** is a pulsing, beat-synced plaza the start line runs through. It stays under the grid all race.
- **Lights**: 3, 2, 1, GO. **Hold GAS from the "2" and keep holding at GO for a rocket start** (about 1.4 s of boost). Holding it before the 2 shows floods the engine (a short stall).
- **Controls**: push the left stick (or WASD / arrows) the way you want to drive; the bike swings round to face it. Hold **GAS** (or Space) to go. **DRIFT** (or Shift): hold it in a turn and let go for a blue or orange boost. **BRAKE** (or B). Yellow pads boost. Rails along the road and round the dance floor: you slide along them.
- Camera follows you up close; the game no longer turns the track on its side for phones.
- Tuning lab, Mars Rally group: new Intro speed (turn the intro down while testing), Rocket start length, Rail bounce, Turn speed. Auto gas is off by default.
- Server change: **redeploy Render** (bots wait out the intro, then race).
- Check: practice > Mars Rally > Start. Watch the intro (set Intro speed to 0.3 in the lab to test faster). Hold GAS from the 2 for the rocket start. Drive with the stick pointing round a corner and use DRIFT.

## v1.52.1 - Stop old scripts being cached
- Every page now loads its scripts with the version on the end (kart.js?v=1.52.1), so a phone can't keep running an old kart.js or art.js after an update.
- Check: open the venue after a deploy and confirm there is no red "Out of date" line at the bottom and Mars Rally starts with the UFO intro.

## v1.52.2 - Bigger character on the join screen
- Phones: the character preview now sits on top, about twice as big, with the options underneath. Computers: the preview box is bigger too.
- Check: open the venue on a phone and confirm the character fills the box above the Skin / Hair / Top options.

## v1.53.0 - Mars Rally: real karts, stick throttle, hop drift
- **Karts**: a pixel-art kart sprite sheet with 16 turning angles (built from 3D boxes, shaded and outlined), in each player's colour, with your character sitting in the cockpit.
- **Stick = speed and direction**: push the way you want to go, further is faster. Pull the opposite way to brake; keep holding and you reverse. No GAS or BRAKE buttons any more, so there's nothing to juggle with DRIFT.
- **Drift**: tap DRIFT (Space / Shift) and the kart hops. While it's in the air, swing it into the turn with the stick. The angle you land at locks the turn; left / right trims it a little. Keep holding DRIFT to charge sparks (blue, orange, purple) and let go for the matching boost. Land at a bad angle and you'll have to let go early to make the corner.
- **Effects**: animated drift sparks at the back wheels, exhaust flames and embers while boosting, dust when you land.
- **Camera**: the intro now only zooms out to about twice the dance floor distance, and the race stays at that distance.
- **Rocket start**: push the stick when the 2 lights up and keep it pushed at GO.
- Tuning lab Mars Rally group rebuilt for the new controls (hop time, hop swing speed, drift tightness, spark charge times, three turbo lengths, reverse speed).
- Server change: **redeploy Render** (bots now send which way their kart faces).
- Check: practice > Mars Rally. Drive with the stick only. At a corner tap and hold DRIFT, swing the stick into the corner while it's in the air, hold through the turn until the sparks go orange, let go.

## v1.54.0 - Mars Rally: dance-floor road, driver in the seat, Track builder
- **The road is the dance floor**: the same dark checker tiles as the venue floor, glowing in waves on the beat, with the floor's edge lines. The start plaza and the road are one floor.
- **Driver**: sits down in the kart (head, chest and arms above the cockpit), hands on the wheel, and turns their head into each corner.
- **Camera**: the race view is 1.4x further out than the dance floor (the intro starts at floor size and pulls back 1.4x).
- **New template track** "Dance Floor Snake": snakes down the floor in four hairpins and runs back up the left side; about 27 s a lap flat out, 5 boost pads.
- **Track builder** (join screen, or the 🏁 Track button in practice): drag the dots, tap an empty spot to add one, select a dot to delete it or make it the start, reverse direction, change road width, tap the road in Boost pad mode to add or remove pads. Warns in red if the road overlaps itself. Saves on this device by itself. Share copies a TRACK-JSON line to send me; paste one and Apply to load it.
- **Test drive** opens practice and starts Mars Rally on your track straight away, with 3 practice drivers.
- Live shows: the performer page sends your saved track with each Mars Rally round, so everyone races the track you built. Server change: **redeploy Render**.
- Check: open the Track builder, move a few dots, add a pad, press Test drive.

## v1.54.1 - Karts: driver sits properly at every angle
- Checked all 16 kart angles with a driver in. The seat back no longer covers the driver's face (side views); only the low parts in front of the cockpit (nose, bumper, front wheels, or the spoiler when driving away) are drawn over them.
- The kart is 20% bigger and the driver sits lower, so they're in it rather than standing on it.
- Driving away from you shows the back of the driver's head instead of their face.
- Check: practice > Mars Rally, drive a full lap and watch your driver as the kart points left, right, up and down.

## v1.54.2 - Track builder: Reset track
- The old "Template" button is now an orange **↺ Reset track** button. It puts back the original Dance Floor Snake exactly (dots, width, boost pads, name), re-centres the view and saves it. Undo brings your version back.

## v1.54.3 - Track builder: Redraw
- **✍️ Redraw**: the current track fades to a faint ghost and you draw a brand new one over it with one finger, all the way round, then lift. Your line becomes dots (about one every 85 units), smoothed to take out finger wobble, starting where you started and running the way you drew. Boost pads that still sit on the new road are kept; the rest are dropped.
- Press **✕ Cancel redraw** to back out, or Undo afterwards to get the old track back. Two fingers still zoom and move while redrawing.
- Check: Track builder > Redraw > draw a loop over the ghost > lift > drag a few dots to tidy up > Test drive.

## v1.54.4 - Pixel editor: Redraw
- **✍️ Redraw** (side panel and the full screen bar): wipes the part you're editing to nothing and shows the original faintly underneath, so you draw it fresh over the top. Your new pixels are all that shows in the game.
- **👻 Faint original** turns that faint copy on and off. The colour swatches show the original's colours while it's on, so you can pick them.
- Works for every part: character parts (hair, hats, tops, arms...) and the instruments, keyboard and mic (for those the original drawing is skipped entirely once redrawn).
- Undo brings the old picture back; Clear this layer goes back to the untouched original.
- Check: Graphics lab > Assets > Pixel editor > pick a part > Redraw > draw over the faint copy > back to the venue and look at it on a character.

## v1.54.5 - Dance animation: full screen editor
- Graphics lab > Assets > Dance > **⛶ Full screen editor**.
- **Timeline** across the bottom: the 4-beat loop as a line with 16 notches (a frame every quarter beat, tall notches on the beats). Pink dots mark frames you've changed. Tap or drag along it to pick a frame; ◀ ▶ step one frame.
- **▶ Play** to test the loop (speed button cycles 0.25× to 2×). Space plays/pauses on a keyboard, comma / full stop step frames.
- **Drag to pose**: drag a hand or foot handle to swing that arm or leg; drag the square on the body to move the whole body (sideways and bounce).
- **D pad**: moves the selected part one pixel per press (hold to repeat); ⟲ ⟳ turn it a little (for the body that's the tilt). Tap the middle of the D pad, or the 💪 / 🦵 / 🧍 buttons, to pick the part.
- 👻 shows the original dance faintly behind, ↶ undoes, 🗑 clears the frame. Every change saves straight away and goes out in the share box as DANCE-JSON, same as before.

## v1.54.6 - Graphics lab tabs, pixel editor tools
- Top tabs are now **Stage & Lights / Animations / Pixel Editor**.
- **No more automatic black border round your paint**: pixels you paint aren't outlined by the game; you draw any outline yourself.
- **Erase works on the original picture** too (it used to only remove your own paint), including the original's black outline pixels, and on the instruments, keyboard and mic.
- The Hole tool is gone (Erase does that now). New tools:
  - **📏 Line**: drag from one end to the other; it stays dead straight.
  - **〰️ Curve**: drag out a straight line, then drag anywhere on it to bend it (as many times as you like). **✓ Done** (or Enter) keeps it, **✕ Drop curve** throws it away.
  - **⬠ Shapes**: pick a shape (rectangle, rounded, ellipse, triangles, diamond, pentagon, hexagon, four arrows, 4/5/6-point stars, heart, lightning) and drag out its box; it grows as you drag, like MS Paint. **◻ Outline / ◼ Filled** switches between the two.
- **Right click = undo** on a computer (Ctrl+Z / Ctrl+Shift+Z work too). Right click also undoes in the full screen dance editor.

## v1.54.7 - Pixel editor on a computer
- No Full screen editor button on a computer (it's still there on phones and tablets).
- The long help text above the tools is gone.
- On a computer the part opens zoomed in a bit more (scroll wheel still zooms).
- The drawing area is now a light grey and white checker on every device, so the pixels stand out (the cursor square is pink).

## v1.55.0 - Track builder: endless canvas, side boost pads
- **Endless canvas**: dots can go anywhere (about 9000 x 9000 units, the old map was 1000 x 620). A faint grid shows the space. Two fingers zoom and move; on a computer the wheel zooms and right-drag (or Space + drag) moves. **🔍 Fit** shows the whole track. Up to 200 dots.
- Races work on big tracks too: the space backdrop, dance-floor road and the bots all follow the track wherever it is.
- **Boost pads off to the side**: in Boost pad mode, tap the middle of the road for a full-width pad, or nearer an edge for a small pad right where you tapped. Pads keep their side when you reverse, move the start or redraw.
- Server change: **redeploy Render** (positions now cover the bigger area; old and new pages can't race together, so everyone should reload).

## v1.55.1 - Mars Rally: mouse steering, no reverse, practice speed
- **Computer: the mouse steers.** Your kart is the middle of the stick: point the mouse where you want to go, and the further the pointer is from the kart, the faster you go. Hold the **left mouse button** to hop and drift (Space / Shift still work, and WASD / arrows still override the mouse while held).
- **No reverse.** Point the stick or mouse behind you and the kart swings round that way at full turn speed and keeps driving.
- **Practice speed**: a **Speed − / +** box under your place (practice only) sets the top speed in steps of 10 and remembers it. It's the same setting as Top speed in the Tuning lab, so it goes out in the lab's share text.

## v1.55.2 - Performer page: character colour picker on top
- The colour picker (skin, hair, top, bottoms) now opens in front of the "Your character on stage" window instead of behind it.
- While that window or its colour picker is open, typing (like a hex colour) no longer plays notes or swaps the key (Shift used to pop up "alt key").

## v1.55.3 - Your track is the base track
- Mars Rally's built-in track (and the Track builder's ↺ Reset track) is now your Dance Floor Snake: 29 dots, 15 boost pads, about 41 s a lap flat out.
- Anyone without their own saved track gets it. Server change: **redeploy Render** so the practice bots in live shows ride it too.
## v1.56.0 - Characters can turn round (front, side, back, other side)
- Every character now has four views: **front, facing right, back, facing left**. Every part has its side and back version: all 30 hair styles (long hair hangs down the back, ponytails and buns sit where they should), all 13 hats, glasses / beards / patches in profile, headphones and bandanas, every top (hoods hang at the back, the jersey has a number on the back, lab coats have tails), skirts, dresses and overall straps.
- **Character maker** (join screen and the performer's character window): ⟲ ⟳ buttons on the preview, or drag sideways across it, to turn the character round.
- **Mars Rally**: drivers face the way their kart points: you see their face coming towards you, their profile going sideways, and the back of their head driving away.
- Pixel-editor paint still only shows on the front view for now.
- Check: on the join screen tap ⟳ four times with a few different looks (try long hair, a ponytail, a hood, a cowboy hat).

## v1.56.1 - Mars Rally top speed 260
- Top speed is now **260** by default (was 135), for everyone and for the bots. The practice Speed box and the Tuning lab now go up to 400.
- If you'd set your own speed in practice, that saved setting still wins on your device; Reset in the Tuning lab's Mars Rally group goes back to 260.
- Server change: **redeploy Render** so the live-show bots drive at the new speed.

## v1.79.9 - Every game shows the Jumbotron and the performer

A sweep of all 14 mini games, on a computer and an upright phone, with the Jumbotron down and the performer on stage. Before the fix:

| Game | Computer | Phone |
|---|---|---|
| Step dance, Target dance, Note highway, 4-key highway | OK | The game panel covered the performer |
| Free dance, Mosh pit, Roller rink, Keepy uppy, Dance walk race, Mars Rally | OK | OK |
| Half pipe | SUPER meter ran across the Jumbotron | Same |
| Ski, Capture the flag | No Jumbotron (performer was in the corner) | Same |

Fixes:
1. **Ski and Capture the flag** now show the Jumbotron as a small screen in a corner (above the game), so a video on it stays in view. The performer stays in the corner on their stand.
2. **Phone and tablet held upright**: the game panel now starts under the stage, so the performer and the Jumbotron stay visible above it. In practice the round line moves to the top edge.
3. **Half pipe**: the SUPER meter moved under the score.

To check: join a room on a phone with a video on the Jumbotron and start Step dance, Ski and Capture the flag. You should see the Jumbotron and the performer in each. Not covered by the sweep: Ice rink (it uses the same drawing as the Roller rink, which passed) and a live video playing (the sweep forced the Jumbotron down).

## v1.79.8 - Presets you can actually hear

You tried the violin presets in v1.79.7 and all but Haunted sounded the same. That was right: they were tuned to keep the volume level, not to sound different, and most only added a little reverb. The measurements agreed: Haunted's tail was about 13 dB longer than the dry sound, while Concert Hall's was about 2 dB longer.

What changed:
1. Every preset was rebuilt with a strong character (big hall, close room, heavy chorus, deep echo, drive, tape wobble, wah and so on) instead of a light touch.
2. The test now measures how audible a preset is: how much the tone changes, how long the tail gets and how much it wobbles, all against the dry sound. A preset is only kept if it is clearly different from dry AND clearly different from every other preset for that instrument.
3. Levels are still matched to the dry sound within 2 dB, and no preset may peak above -1.5 dBFS.
4. The generic presets are unchanged and still under "More sounds".

| Type | Presets |
|---|---|
| Piano, harpsichord | Concert Hall, Felt Piano, Honky-Tonk, Tape Keys, Dreamy Piano |
| Electric piano | Rhodes Tremolo, Warm Drive, Neo Soul |
| Organ | Cathedral, Rotary Slow, Rock Organ, Gospel Warm |
| Accordion, harmonica, bagpipe | Cafe Room, Blues Harp, Wide Squeeze, Folk Hall |
| Synths, keytar, chip, EDM | 80s Chorus, Sweep Lead, Wide Pad, Arp Echo, Gritty |
| Electric / distorted / jazz guitar | Clean Chorus, Edge of Breakup, Crunch Lead, Ambient Swell, Surf Spring |
| Acoustic guitar, banjo, sitar, harp, zither | Campfire, Shimmer Stereo, Nashville, Cavern, Lo-fi Porch |
| Bass | Tight Studio, Drive Pick, Fretless Chorus, Dub Echo, Lo-fi Sub |
| Violin, cello, double bass | Concert Hall, Warm Section, Cinematic Swell, Folk Fiddle, Haunted |
| Trumpet, trombone, horn, tuba | Big Hall, Fanfare, Mariachi Slap, Warm Section |
| Sax, clarinet, bassoon | Smoky Club, Breathy Hall, Late Night Echo, Wide Section, Funk Sax |
| Flute, pan flute, ocarina, whistle | Dreamy Flute, Canyon Echo, Folk Hall |
| Mallets, bells, music box, kalimba, steel drum | Glass Hall, Music Box Echo, Dreamy Shimmer, Lo-fi Chimes, Island Tremolo |
| Drums, timpani | Tight Room, Big Hall Hits, Lo-fi Break, Dub Space, Crunch |
| Voice, choir | Studio Vocal, Cathedral Choir, Robot Choir |

Everything was tested offline with the real Tone.js against stand-in sounds, because the real instrument samples can not be downloaded from the build machine (91 candidates, 4 renders each). Rejected: Rhodes-style "Chorus Dream", "Funk Wah" on most instruments (it pushed peaks over the limit), "Chamber" on strings and a few more that sounded like another preset or like the dry sound.

Please try the violin again, then a few others, and tell me which ones still sound too alike or too much.

## v1.79.7 - Presets for each type of instrument

Every instrument now shows its own sounds on its picker page: **Studio** plus 3 to 5 presets made for that type of instrument. The generic presets (Lo-fi, 80s Synth, Funk Machine, Guitar Sweep, Dreamy Hall, Warm Tube and the rest) are still there under "More sounds".

| Type | Presets |
|---|---|
| Piano, harpsichord | Concert Hall, Warm Felt, Bar Piano, Tape Keys, Dreamy Piano |
| Electric piano | Rhodes Tremolo, Chorus Dream, Warm Drive, Slap Echo, Neo Soul |
| Organ | Cathedral, Rock Organ, Gospel Warm |
| Accordion, harmonica, bagpipe | Cafe Room, Blues Harp, Wide Squeeze, Folk Hall, Wobble |
| Synths, keytar, chip, EDM | 80s Chorus, Sweep Lead, Wide Pad, Arp Echo, Gritty |
| Electric / distorted / jazz guitar | Edge of Breakup, Crunch Lead, Funk Wah, Ambient Swell, Surf Spring |
| Acoustic guitar, banjo, sitar, harp, zither | Studio Wood, Shimmer Stereo, Nashville, Cavern |
| Bass | Tight Studio, Drive Pick, Fretless Chorus, Dub Echo |
| Violin, cello, double bass | Concert Hall, Warm Section, Chamber, Folk Fiddle, Haunted |
| Trumpet, trombone, horn, tuba | Big Hall, Warm Section, Jazz Club, Fanfare, Mariachi Slap |
| Sax, clarinet, bassoon | Smoky Club, Breathy Hall, Late Night Echo, Gritty Tenor, Wide Section |
| Flute, pan flute, ocarina, whistle | Open Air, Folk Hall, Breathy Lo-fi |
| Mallets, bells, music box, kalimba, steel drum | Glass Hall, Music Box Echo, Dreamy Shimmer, Lo-fi Chimes, Island Tremolo |
| Drums, timpani | Tight Room, Big Hall Hits, Lo-fi Break, Dub Space, Crunch |
| Voice, choir | Studio Vocal, Cathedral Choir, Ethereal, Slap Back Retro, Robot Choir |

How they were tested: all 12 existing presets plus 80 new candidates (69 passed) were rendered offline with the real Tone.js against a stand-in sound for each of 15 instrument types (about 520 renders). The real instrument samples can not be downloaded from the build machine, so the stand-ins are synthesized voices with the right character (a plucked string for guitar, a slow-attack saw for strings and so on). Each preset's loudness was matched to the dry sound (the trim in the table is measured, within 1.5 dB), and presets whose peaks jumped more than 3 dB above the dry sound were dropped. Those were mostly the long-echo versions on loud sustained sounds: Rotary Slow / Fast on organ, Funk Wah on bass, Dreamy Flute and Canyon Echo on flute, Cinematic Swell on strings, Clean Chorus on electric guitar and Campfire on acoustic guitar.

What this does NOT prove: nobody has listened to these on the real samples yet. Please try them and tell me which ones sound wrong, and I will change or replace them.

1. Setup tab > Browse instruments > pick any instrument > tap each sound.
2. Check the volume stays about the same from sound to sound.

## v1.79.6 - New instrument picker with favourites

1. Setup tab, Instrument section: a card shows your current instrument with **Browse instruments** and **Favourites** buttons (the old list is under "Show the classic list"). The performer's instrument button and the phone's favourites screen ("Browse all instruments") open the same picker.
2. Pick a family tile (Keys, Synths, Guitar & Bass, Strings, Brass, Woodwinds, Mallets & Bells, Drums & Perc, Voices, or Everything). Filters sit at the top: collection chips, type chips, and a search box that looks through every instrument. **Back** steps up one level.
3. Tap an instrument: it plays a short phrase. On its page tap **Studio**, **Guitar Sweep**, **Dreamy Hall** or **Warm Tube** to hear it with that sound (the other presets are the small chips below). Prev / Next flips through the list.
4. Tap a numbered slot to save instrument + sound as a favourite. Slots are the same 1-9 hotkeys as before, and loading one now also restores its sound.
5. **Favourites** tile: tap a slot to play it, or Remove it.

## v1.79.5 - Auto level for playing along with songs

1. Open the Volume panel. There is a new **Auto level** button with three positions: **Blend** (sits inside the track), **Lead singer**, **Solo** (cuts through).
2. Start a backing track, turn Auto level on and play a few notes. Your Keys volume moves by itself to sit at the chosen spot against the song. The line under the buttons shows what it is doing.
3. Switch to a much quieter or louder song: your volume follows within a couple of seconds. It only changes between notes, never mid-note.
4. Drag the Keys slider while it is on: that becomes your new offset, and it keeps it from then on.
5. It learns each instrument's own loudness from the notes you play, so a loud synth and a quiet flute both land in the right place. The first few notes of a new instrument are a rough guess.
6. YouTube audio can not be measured from the page, so Auto level only works with uploaded tracks and video files.

Tested with real Tone.js: a -26 dB song brought the Keys to 23%, a -8 dB song pinned it at the top, and Solo sat about 4 dB above Lead singer.

## v1.79.4 - Effects: why the wah sounded bad, and 3 tested presets

**What was wrong.** I rendered every preset offline (a plucked guitar, a strummed guitar and a saw synth) and measured it. Anything with the auto-wah came out about 9 to 10 dB louder than the dry sound and clipped (up to 4% of the samples), because the wah had a built-in 20 dB boost. That's the harsh, loud "sweep". The master limiter doesn't catch it, so anything over full scale just distorts. The crush and lo-fi presets were also 3 to 7 dB louder than dry.

**Fixed.**
- The wah boost is 4 dB now (was 20), with a gentler resonance. This is the biggest change for Funk Machine, Full Board and the Auto-Wah pedal.
- Presets can carry a loudness trim. Funk Machine -4 dB, Full Board -6, Lo-fi Chikk -3, Crushed Lo-fi -3. Touching any effect by hand drops the trim again.
- Presets can set the pedal parameters too (wah range, sweep speed, delay time, tremolo rate). Anything a preset leaves out goes back to the default, so a preset no longer inherits the last one's wah or delay settings.

**3 new presets** (Performance presets list, after Full Board). All three land within about 2 dB of the dry level and peak at least 1.7 dB under full scale.
- **Guitar Sweep:** a smooth auto-wah that opens on every note (200 Hz up about 4.5 octaves), a touch of grit and chorus, a dotted-eighth echo and a small room.
- **Dreamy Hall:** slow chorus, a big hall and a dotted-eighth echo. Good on guitar, strings, keys and pads.
- **Warm Tube:** light tube-style drive, a short slap echo, gentle tremolo and a plate reverb. Adds bite to guitar, keys and brass.

How to check by ear: pick a guitar, tap each of the three presets and play single notes, then chords. The volume should stay about the same as Dry Clean, with no harsh crackle. Try Funk Machine and Full Board too, they should no longer jump in volume.

Page-only change: no Render redeploy needed.

## v1.79.3 - Graphics lab: cleaned up, with a Pixel edit button next to each selection (beta)

Open gfx.html (the Graphics lab).

- **Pixel edit buttons:** a teal **Pixel edit** button sits next to each selection that has pixel art.
  - Animations, Instrument: opens that instrument in the full screen pixel editor.
  - Animations, Prop / object: Keyboard and Mic stand have one (the rest have no pixel art yet, so no button).
  - Animations, Character pose or any Dance: a "Pixel edit this character (beta)" box lists hair, hat, face, extras, top and bottoms, each with its own Pixel edit button.
  - Pixel Editor tab: **Full screen** next to Part and Which.
  - Press **✕** in the full screen editor to come back to where you were.
- **Clean up:** the lab now looks like the game (pixel type, square bevelled buttons, flat panels, no emoji). Each selection has its small label above it. The share box text is tucked away behind **Text**; Copy changes still works.

How to check: Animations, pick Instrument, press Pixel edit, draw a pixel, press ✕, and the instrument shows your edit. Then Character pose, press Pixel edit next to Hair.

Page-only change: no Render redeploy needed.

## v1.79.2 - Main menu: the last non-pixel bits

- The button icons (play, dance, palette, piano, check, back) are now little pixel icons drawn in the game's own style, replacing the emoji.
- The small lines under each button, the Room Code label and box, the Enter Venue button and the server badge (Render / self-hosted) now use the pixel font with square corners. The server badge got a square pixel dot instead of the emoji.
- The name box no longer shows the red spell-check underline.

How to check: open the main menu on a phone, then Join game and Back. Nothing should be rounded or in the plain system font.

Page-only change: no Render redeploy needed.

## v1.79.1 - Phone instrument: the circle can't get stuck

- Fixed: on iPhone the circle could stay stuck on one note, and pressing again did nothing, when the "finger up" never arrived (a system swipe, switching apps, a call). Now a new press always takes over, and everything is let go when the screen loses focus, the phone turns, the page is hidden, or the last finger lifts anywhere on the screen. The zones get the same protection.

How to check: hold the circle, swipe up from the bottom edge or pull down the control centre, come back: no note should be stuck. Press the circle again and it should play.

Page-only change: no Render redeploy needed.

## v1.79.0 - Phone instrument in pixel art, with your character on stage

Open the phone instrument (main menu **Instrument**, or the phone button on the performer page).

- **Your character plays in the middle**, between the zones and the circle, holding the instrument you picked and playing each note as you touch it. From the main menu it's the character you made there. From the performer page it's your stage character. Switch instruments from the top and the character swaps to match: a keyboard has you behind it, a violin or trumpet goes up to your chin, drums and sections bring the band along.
- **The stage:** a lit pad under the character's feet, a spotlight that takes the colour of the note while it plays, little stage lights on top that flash faster while you play, and square pixel sparks on each new note. It redraws when you turn the phone.
- **Pixel buttons everywhere:** the five zones are chunky bevelled blocks in their colours, the top bar and mode chip use the same bevelled pixel buttons as the rest of the game, and the circle uses the pixel stick and knob from the games. The note name moved to the top right of the stage so it never covers the character. The mode chip (Sustain / Impact / ...) is top left.
- Portrait: the stage gets the whole top, the zones and circle sit underneath.

How to check: tap each of the four quadrants, hold a zone, change octave, tap the instrument button and pick a few different ones (piano, drums, harp, trumpet, a string section). The character should always be in the middle and not covered by the note name.

Page-only change: no Render redeploy needed.

## v1.78.0 - Menu extras that missed v1.77.0

These were pushed to #109 after it was merged, so they never reached main.

- **Instrument:** opens the phone instrument (index.html?instrument). It starts behind a big START PLAYING button because phones need a tap before they'll play sound. The ✕ in the instrument brings you back to the menu.
- Your name is saved on this device as you type it, so it's still there after a reload, after practice, or after coming back from the instrument.
- **iPhone:** the fullscreen button is hidden on iPhones, where Safari can't do fullscreen. That covers the audience page, the performer page and the phone instrument. Leave practice moves into its spot. It's also hidden in the Home Screen app, which is already fullscreen. Android, iPad and computers keep the button.
- **Character maker:** the turn buttons and dragging now step through all 8 directions, diagonals included (was 4).
- **Character maker, Male / Female / Both:** a new Style switch at the top. Male hides the women's hairstyles and the skirts. Female hides the men's hairstyles and the facial hair (moustache, beard, goatee, stubble). Both shows everything. Unisex styles show either way. If your current pick doesn't fit when you switch, it moves to the next one that does. Surprise me follows the switch too, and the choice is remembered on this device.
- **Practice buttons:** next to the stick there's now **Free dance**, which starts free dancing right away, and **Start game** (pink), which opens and closes the mini game menu. Start game hides while a round is running. At a live show the button still just says Dance.
- The character on the menu is a size smaller and sits lower, so hats aren't cut off.

Page-only change: no Render redeploy needed.

**Test it:** check the main menu has four buttons (Join game, Practice, Character, Instrument). Type your name and reload: it should still be there. On an iPhone, check the fullscreen button is gone. In the character maker, check the turn buttons go round 8 directions and the Male / Female / Both switch works. In practice, check for the Free dance and Start game buttons.

## v1.77.0 - Main menu

- The first screen is now a main menu. Your character dances on a little stage and turns through all 8 directions, with your name under it and three buttons:
  - **Join game:** goes to the room code screen, then Enter venue.
  - **Practice:** goes straight into the practice zone, with no reload.
  - **Character:** opens the character maker. Done brings you back. Tapping your character on the menu also opens it.
- A link with a room code in it (?room=ABCD) opens straight on the room code screen.
- If you get disconnected, you land back on the room code screen with the message.
- The logo is pixel art, and the join and character panels have square corners.

Page-only change: no Render redeploy needed.

**Test it:** open venue.html. Change your character and press Done, then Practice, then Leave practice. Your name and character should still be there. Then try Join game with a room code from a live show.

## v1.76.0 - Capture the flag sprint and refills, a stand-in performer in practice, one Dance button

Capture the flag:
- **Sprint:** hold the SPRINT button (bottom right), Space or Shift to run 60% faster. It drains a meter in about 2.4 s, and the meter charges back up over about 9 s. You need 30% charge to start a sprint, so it has to charge first. The button fills up as it charges and is dim until it's ready.
- **Sprint refills:** cyan lightning bolts on the map. Run over one and your meter is full at once. It comes back 10 seconds later, with a ring that fills up while you wait. The server referees who got it, so everyone sees the same thing.
- **Twin Forts rebalanced:** the boost pad strips in the top and bottom lanes are now refills, and there are two more refills in the middle. That leaves 6 refills and 14 boost pads (was 26 pads). Boost pads stay in the middle lane and by the forts. If your saved copy is the untouched old Twin Forts, it upgrades by itself. If you've edited it, it's kept as it is.
- **Map designer:** new "⚡ Sprint refill" tool. The status line counts refills.
- **Bots:** they sprint when carrying the flag, chasing a thief, or on a long run with a full meter. When they're low, they grab a refill if one is close.

Practice:
- A stand-in performer ("Stand-in") is on stage in every practice game, playing a riff on the beat. That includes riding the ski lift and standing in the Capture the flag corner.
- There's now one Dance button: the one by the stick opens and closes the practice menu. The extra top-left Dance button is gone.

Needs a Render redeploy (server.js and bots.js changed).

**Test it:** practice → Capture the flag. Hold Space while running to check the meter drains, refills, and that it's dim until 30%. Run over a ⚡ to fill it. Check the Stand-in is on stage in a few games.

## v1.75.0 - 8 directions in every game, the performer rides a ski lift

8 directions (audience and performer screens):
- Before, anyone in a game round faced the front, because a game counts as dancing. In the roller rink, ice rink, Keepy uppy, Mosh pit and free dance, players now face the way they're moving, diagonals included.
- Skaters keep their heading when they slow down. In the other games, standing still faces the stage.
- Mars Rally drivers turn with the kart in 8 directions (before: 4).
- Already 8-direction: Capture the flag, Ski (downhill angles), and walking around between rounds.
- Side-on by design: the Half pipe and the Dance walk race.
- The dance games (Step, Target, Note highway) still face the stage.

Ski lift:
- A ski lift runs down the left side of the run. It has two cables with shadows on the snow, a pylon every so often, and empty red chairs going back up.
- The performer sits on a chair coming down the mountain alongside you, easing along to stay level with you. On the performer's follow view, the chair stays level with the leader.
- There's no performer in practice, but the lift is still drawn there.

Page-only change: no Render redeploy needed.

**Test it:** in practice, try the roller rink and Keepy uppy. Skate or run around and check your character turns to face each of the 8 directions. Then run a live Ski round: the performer should ride a lift chair beside you on the audience screen and beside the leader on yours.

## v1.74.0 - Everyone can see each other in every game, pixel art buttons and joystick

I ran every game live (performer page, an audience page, 6 bots) and checked both screens mid-round.

What was wrong, and what changed:
- **Ski and Capture the flag:** the audience couldn't see the performer at all, because the game covers the whole screen. The performer now plays in the top left corner of those games, the same way they ride the UFO in Mars Rally. Nothing is drawn there in practice, where there's no performer.
- **Step / Target / Note highway rounds:** the performer stepped left to make room for your big dancer and ended up under the round info box. They now step right.
- **Half pipe:** the performer stood behind the SUPER meter and trick callouts. They now stand off to the right of the stage.
- **Free dance:** the round info box covered the top of the dance list on the left. The list moves down.
- **Mars Rally and Ski:** the round info goes back to the top middle there, clear of the performer in the corner. The sign isn't visible in those games anyway.
- **Capture the flag:** the round info sits under the team score, and the arena starts lower to make room. Phones get extra room for it.
- **Performer page (stage view):** the faint arrow and SPACE/D/E/3 key indicators sat in the middle of the floor over the dancers during games. They're hidden while a round is on (the stage has its own controller that lights up).
- All 14 games already showed every player to the performer in real time; no change needed there.

Pixel art controls (audience page):
- The joystick is now a real pixel drawing: a round base with a rim and arrow notches, and a round knob, shown with crisp pixels. The rim turns pink while you hold it. The skating knob uses the same knob.
- Every button (Leave practice, Dance, Talk, Stop, Log, Send, fullscreen, the free dance list, reactions, round and vote buttons, practice menu) has square notched corners, a flat colour with a hard bevel, and the pixel font. Gradients on the "on" buttons are now a flat pink.
- The dance walk pad is a pixel panel with notched corners and a pixel font.

Page-only change: no Render redeploy needed.

**Test it:** start a live show with bots and play Ski and Capture the flag. The performer should be top left on the audience screen. In a Step round, the performer should stand to the right of your big dancer. On a phone, check the joystick and buttons look pixelated.

## v1.73.0 - Half pipe: cleaner screen

- The pipe is a bit smaller: narrower and with lower walls.
- The disco ball now sits in the middle of the pipe, between the two boost pads, and swells and throws rings on every beat. No BEAT label on it.
- The trick guides (Headspin, Thriller, Robot, Shuffle, Boogie) are a row along the bottom right, next to the TRICKS stick. On a phone they sit just above the stick.
- The TRICKS stick is round.
- The 1 2 3 4 style buttons are gone, along with the "1–4 for style" hints.
- The round info (round name, who's leading) now sits top left under the corner buttons on computers and tablets, so it no longer covers the UNHOLY KEYS sign. This applies to every game. On phones it stays centred at the top.

Page-only change: no Render redeploy needed for this one.

**Test it:** practice → Half pipe. Check that the ball pulses between the pads, the guides sit beside the round stick, and the round box sits top left.

## v1.72.0 - Dance walk race: fewer style changes, racers really dance-walk

- The dance style now changes every 32 beats (was every 8), so you get time to settle into each one.
- Racers really walk forward to the beat while doing the active style: the legs stride, and the arms and bounce come from the style. Before, they slid along standing still.
- The cursor circle goes a bit slower: one loop every 5 beats (was 4). Tuning lab: Dance walk race → Beats per loop.
- Also in this version (from #102 and #103, which skipped the version bump): ski divots are curved grooves round the flag that sweep you round and fire you out fast, ski movement snaps to the ski angle frames in straight lines, and Capture the flag uses your Twin Forts as the built-in arena.

Needs a Render redeploy (bots.js changed).

**Test it:** practice → Dance walk race. Watch the racers' legs step on the beat as they move up the track, and check the style banner only changes about every 32 beats.

## v1.71.0 - Half pipe: no more pumping, two sticks, beat boost pads

- **Speed is automatic:** you roll up to cruising speed on your own, enough to reach the lip. There's no pumping any more.
- **Boost pads:** two pads sit on the flat in the middle of the pipe, one near the back and one near the front. They take turns on the beat: back on even beats, front on odd beats. The lit one glows yellow and pulses, the other goes dark. Roll over the lit pad as you cross the middle for BOOST!: extra speed, so your next jump goes higher. Hitting the dark one does nothing (NOT LIT). Extra speed eases back down to cruising if you stop hitting boosts. The disco ball (moved to the bottom left, or the top on a phone) keeps time so you can plan it.
- **Left stick:** up and down moves you between the back and front of the pipe to line up with the lit pad. Left and right lean you on the ramp and spin you in the air. On a computer that's W/S and A/D.
- **Right stick:** the TRICKS stick, always there. Draw a move ending with a flick up (Headspin ↑, Thriller ← ↑, Robot → ↑, Shuffle ↓ ↑, Boogie loop ↑). A harder flick goes higher. On a computer, drag the mouse, or use the arrow keys in order ending with ↑ (Space is a quick Headspin).
- Skaters now show where they really are front to back, on your stage view too.
- **Bots:** they chase the lit pad and get the boosts as well.
- New Tuning lab values: Cruising speed, Boost pad kick and Boost fade.

Needs a Render redeploy (bots.js changed).

**Test it:** practice → Half pipe. Use W/S (or the left stick) to sit on the lit pad as you cross the middle, then flick a trick at the lip.

## v1.70.0 - Half pipe: pump to build speed, draw your trick on the stick

- **PUMP:** the right-hand button is now PUMP. Every tap pumps your feet once (you can see the knees go), so tapping fast builds speed fast. It doesn't matter if you're on the beat. Momentum slowly fades if you stop. Space pumps too.
- **The trick stick:** as you go up the wall to the lip, you can't pump any more. The PUMP button turns into a stick (FLICK!, with a knob that follows your thumb). Draw the move on it, ending with a flick up. How hard you flick sets how high you go:
  - **Headspin:** straight up
  - **Thriller:** left, then up
  - **Robot:** right, then up
  - **Shuffle:** down, then up
  - **Boogie:** spin round in a loop, then up (worth the most)
- A flick a moment before the lip is held until you get there.
- **Guides:** small pixel drawings of each move down the left side show how to draw it. They light up when it's time to flick.
- The **left stick** still sets your angle on the ramp and spins you in the air. 1 to 4 still change stance in the air, and landing still has to line up with the wall.
- **On a computer:** drag the mouse anywhere to draw the move. With keys, A/D or ←/→ lean. For tricks, press the arrows in order ending with ↑: ↑ alone, ← ↑, → ↑, ↓ ↑, or ← ↓ → ↑ for Boogie.
- New Tuning lab values: Momentum per pump and Momentum fade.

No server changes.

**Test it:** practice → Half pipe. Tap PUMP fast until you're climbing high, then draw a trick on the stick at the lip.

## v1.69.1 - Ski: pixel skis that turn in frames, a smaller hop

- **Skis:** they're now pixel art that snaps between 7 set angles (every 30 degrees), like a sprite swapping frames, instead of smoothly rotating rectangles. The skier's facing follows the same frame: front when going straight down, three-quarter for a gentle turn, side-on for a hard turn. A spin trick shows the skis clicking round through the frames. Your stage follow view matches.
- **Hop:** shorter (0.28 s in the air, was 0.35) with a gentler sideways shove, and it no longer adds any speed. Only landing in a divot (SWOOP) speeds you up. A cut still scores CUT and briefly skips the carving slowdown.

No server changes.

**Test it:** practice → Ski. Turn gently and hard both ways and watch the skis click between angles.

## v1.69.0 - Capture the flag (first version) and the Capture the flag designer

A new minigame: **🚩 Capture the flag**. Pick it in Start song (or the crowd vote), or in dance practice.
- **The arena:** the floor turns into a top-down arena of dance-floor tiles with walls, a red base on one side and a blue base on the other. Everyone is put on a team (red or blue, evened out) and starts at their team's spawn. The count-in is 8 beats, then GO.
- **Moving:** arrow keys / WASD, or the stick on a phone.
- **Boost pads** (yellow chevrons) shove you hard the way they point.
- **The flags:** run into the other team's base to grab their flag (+100), then bring it back to your own base while your own flag is at home to score a capture (+500, and the team scores a point).
- **Tagging:** bump into someone from the other team while they're on your half and they're sent back to their spawn (+150, or +250 if they had your flag, which goes straight back to your base).
- The server referees everything, so all screens agree on who has which flag.
- **Stage view:** the whole arena fills your screen with everyone in it, team colours under their feet, the flags, who's carrying what, everyone's points over their heads and RED 0 - 0 BLUE at the top.
- **Bots** play it properly: some attack, some defend, carriers run home, and anyone chases a thief on their side. Bots on the other team's half also dodge defenders.

**Capture the flag designer:** Setup → Creator tools → Capture the flag designer (ctf.html).
- Paint walls, floor, boost pads (click Boost again to turn it: ▶ ▼ ◀ ▲), the red and blue bases, and the red and blue spawns. Drag to paint; right-click rubs out.
- 🪞 **Mirror** (on by default) copies everything to the other side with the teams swapped, so arenas come out fair.
- Small / Medium / Large / Huge sizes, Undo (Ctrl+Z), a name, ↺ Reset (back to the starting arena "Twin Forts"), 🗑 Clear, 📋 Share, and ▶ Test run (a practice game on your arena).
- It saves on your device, and your arena goes out with every Capture the flag round you start.

Needs a Render redeploy (server.js and bots.js changed).

**Test it:** practice → Capture the flag. Then make an arena in the designer, press Test run, and finally go live with bots and start a Capture the flag round.

## v1.68.1 - Dance editor: previous frame outline, copy and paste frames

- In the full-screen dance editor (Graphics lab), the previous frame's pose now shows as a see-through white outline behind the character, so you can pose each frame against the one before (onion skinning).
- The new **Prev frame** button in the top bar turns it on and off. It's on by default. 👻 still shows the original, unedited dance.
- **📋 Copy / 📥 Paste** (or Ctrl+C / Ctrl+V): copy a frame's whole pose and paste it onto any other frame, which then ends up in exactly that pose.
- The separate arm/leg/body buttons are gone from the top bar: pick a limb by grabbing its handle on the character (the D pad still nudges whichever one you last grabbed).

No server changes.

**Test it:** Graphics lab → a dance → full-screen editor. Step through the frames and check the white outline is the frame before.

## v1.68.0 - Ski: slalom flags with divots, swoops, ski-on intro, no more getting stuck on trees

- **Slalom flags:** flag zones now use single flags like the real thing (and SkiFree): red flags with a ← arrow, blue with →. Pass each flag on the side its arrow points. Right side = FLAG points and the streak goes up; wrong side = WRONG SIDE and the streak resets. Clip the pole and you go down.
- **Divots:** beside every flag, on the side you pass, there's a carved bowl in the snow with chevrons pointing the way through.
- **Swoop:** jump (a hop, a ramp or a mogul) and land in a divot and it swoops you out cleanly: pointed at the next flag's side, a burst of speed, +150 SWOOP and the streak goes up.
- **The start:** the round opens zoomed right in on the skiers at the top. Their skis lie either side of them, slide in under their boots and click on (with a sparkle) while they bend down to do up the bindings. Then the view slowly pulls back to show the whole mountain by GO. Your stage follow view does the same zoom out.
- **Trees and rocks:** a crash now throws you clear to the side, and for a moment after you get up you can't hit anything, so you can't get stuck crashing into the same tree over and over.
- Courses made in the Ski designer keep their two-flag gates.

No server changes.

**Test it:** practice → Ski. Watch the skis go on, then pass a few flags on their arrow side, and hop into a divot to get SWOOP.

## v1.67.0 - Mosh pit you can follow, points over heads, longer chat, server-version warning

**Mosh pit, seen from the stage**
- The floor shows which part of the pit it is (MOSH PIT, CIRCLE PIT, WALL OF DEATH, CHARGE!, PUSH WAR!) in the top left, and in the plain pit what's coming next and when ("NEXT: CIRCLE PIT IN 0:12").
- Circle pit: the two rings and arrows running round, the same as the players see.
- Wall of death: the dashed line down the middle, how many are on each side, and the big count-in.
- Push war: the live LEFT vs RIGHT tally bar, then who won.
- A POINTS table on the right during the pit and circle pit.
- Bots now actually mosh: they thrash about in the middle, run laps in the circle pit, split evenly for the wall of death, charge, pack in and push, and the winning side gets the bonus. Their points add up the way a player's do (laps, shoves, bumps, the wall win) instead of a made-up number.
- With two games per song, the mosh pit's wall of death and circle pit are now fitted inside the game's time. Before, they could fall outside it and never happen.

**Points over heads:** in every game except Free dance, each player's points show over their head on your stage view, and a green +N rises when they score. The server now sends you everyone's score every 3 seconds.

**Chat**
- Speech bubbles stay up for 10 seconds, or until that person walks away, whichever comes first.
- The whole message shows: bubbles wrap onto as many lines as they need instead of being cut off with "...". Messages can be up to 300 characters.
- The server lets you send chat faster before it starts dropping messages.

**Server-version warning:** when you go live and the server is older than the page, a red banner tells you to redeploy Render.

Bots also stop showing an old step-dance combo during other games, and their scores in step/target/highway rounds now count from when that game started (matters with two games per song).

Needs a Render redeploy (server.js and bots.js changed).

**Test it:** go live with bots, start a Mosh pit, and watch the stage view through a circle pit and the wall of death.

## v1.66.0 - Ski: flag zones, jump zones, faster, and the pop and cut

- **Layered mountain:** the made-up mountain now goes flag zone, jump zone, flag zone, jump zone, all the way down. A dashed line and FLAG ZONE / JUMP ZONE on the snow mark where each one starts, with a banner as you cross it.
  - **Flag zones:** slalom gates down the line, a little closer together than before, with no ramps.
  - **Jump zones:** a run of ramps along the line, swapping sides, with moguls between them. Tricks are worth ×1.5 here.
  - Courses made in the Ski designer are unchanged.
- **Faster:** top speed 230 (was 170), quicker acceleration, sharper turning, and less speed lost when carving. The camera pulls back a little at full speed so you can see what's coming.
- **The pop:** a hop (Space / HOP) gives a small kick of speed and shoves you sideways the way you're steering (or already sliding), with a puff of snow.
- **The cut:** while you're up from a hop, your skis swing round about 3.5 times faster. Land on a new line (half a radian or more of turn) and you get CUT, a little speed and no carving slowdown for a moment. Arrow keys mid-hop now steer instead of doing tricks; tricks are for ramps and moguls (the trick buttons still work anywhere in the air).
- New Tuning lab sliders: Hop pop speed and Hop pop sideways shove.
- **Fix:** the server's ski bots had gone missing in v1.62.0. In a live Ski round with bots that would have broken the bots (and possibly the server). They're back.

Needs a Render redeploy (bots.js changed).

**Test it:** practice → Ski. Cross a flag zone, then a jump zone. Hop and swing hard left or right while you're up, and check you land on the new line with CUT.

## v1.65.0 - 8 directions for every character

Characters now face 8 ways instead of 4: front, back, left, right, and the four diagonals.
- **Front diagonals** (walking down-left or down-right): the head turns toward the way you're walking, the face sits to that side with an ear showing on the other, and the far arm and leg tuck in, a shade darker.
- **Back diagonals** (walking up-left or up-right): the back view with the head turned, a sliver of cheek and ear showing on the side they're looking toward, and the far side in shadow.
- They're built from each character's own parts, so every hair, hat, top and face option works in all 8 directions, including anything made in the character creator.
- Walking picks the nearest of the 8 directions, with a little stickiness so a heading between two doesn't flicker. They keep facing that way when they stop. Your stage view uses the same 8 directions.
- Dancing still faces the stage. The Half pipe, Ski, walk race and Mars Rally keep their own facing rules for now.

No server changes.

**Test it:** walk around the floor diagonally (two arrow keys, or the stick at an angle) and check the character turns to face each diagonal.

## v1.64.1 - Half pipe: the beat pulses out of a disco ball

- The beat bar is replaced by a pixel disco ball at the bottom of the screen (above the pad and stick on phones).
- On every beat a ring of light and sparks bursts out of the ball and its mirrors flash. Every 4th beat the burst is bigger and yellow.
- A white ring closes in on the ball and touches it right on the next beat, so you can see the timing coming.
- Hit the beat and the burst turns green with NICE!. When it's time to swipe, the ball glows gold with SWIPE!.
- The whole pipe pulses harder with the beat: more of the glowing tiles light up, they flash brighter, and the floor gets a coloured wash on each beat.

No server changes.

**Test it:** practice → Half pipe. Tap BEAT as the white ring touches the ball; the burst should go green.

## v1.64.0 - Two games per song, crowd vote, full show, pixel boost pads

**Pick up to 2 games per song** (Start song menu, step 2). Tap a game to add it; tap again to take it off. Numbered badges show the order.
- The song starts right away with everyone in free dance. The first game starts after an intro (15 to 30 s, longer on long songs).
- Each game runs for 2:30 at most. With two games there's a break of at least 20 s between them, which is when the first game's results show. Whatever's left of the song is free dance at the end.
- If the song is too short for two games of at least 40 s, only the first one is played.
- Free dance and Battle still take the whole song, the same as before.
- The bar at the bottom shows what's on ("Free dance · Half pipe next"), and the round panel counts down to the next game.

**Crowd vote:** pick 🗳 Crowd vote instead of a game (tap it twice to have the crowd pick both games). About 15 s before that game's countdown, everyone gets a panel with 3 games to choose from, with live vote counts. The game with the most votes is played; a tie is decided at random, and so is a vote nobody joins. Bots vote too.

**Full show:** tick 🎪 Full show and a game that's been played won't be offered in the crowd vote again. Once every game has been played, they all come back. ↺ New show starts the list over. The menu shows how many have been played so far.

**Mars Rally boost pads** are now pixel art on the track's pixel grid, with the chevrons sweeping across them in steps.

Needs a Render redeploy (server.js changed: the crowd vote).

**Test it:** go live with bots, open Start song, pick Crowd vote + Half pipe, and play a song of 3 minutes or more. You should get free dance, then the vote, then the winning game, a break with the results, then Half pipe, then free dance to the end.

## v1.63.1 - Half pipe: beat bar and a bigger, shallower pipe

- **Beat bar** along the bottom of the screen (above the pad and stick on phones): blocks slide in from both sides and meet in the box on every beat, so you can see when to tap BEAT. Every 4th beat is a bigger yellow block. The box flashes green when you hit the beat and turns gold with SWIPE! when it's time to swipe.
- **Bigger pipe:** it's wider (nearly the full screen), deeper front to back (9 rows of tiles instead of 6), and the walls are lower.
- Bots ride all the way up the wider walls.

Needs a Render redeploy (bots.js changed).

**Test it:** practice → Half pipe. Tap BEAT as the blocks meet in the box; the box should flash green on each hit.

## v1.63.0 - Pixel art sweep

Everything round, glowing or blended in the games is now drawn the pixel-art way:
- **Circles and ovals** (walk-race circles, target-dance notes, shadows under feet, medals, UFO, roller rink rails and centre line, moon and planets) are stepped pixel shapes on the same pixel grid as the stage.
- **Gradients** (spotlight pools, glows, sky, water, fog) step through flat bands instead of blending smoothly.
- **Soft glows** around the walk circle and rink rails are now chunky pixel halos.
- **Mars Rally**: the whole track is painted in big pixels, with every floor tile exactly 4 x 4 pixels.
- **Jam visualizers** and the phone-mode glow behind the pads are drawn at the stage's pixel size and scaled up blocky.
- **Note blocks** in the jam piano roll have notched pixel corners.
- **In-game text and buttons**: banners (SHUFFLE!, MISSED GATE, SUPER MOVE), scores and combos use a pixel font (Silkscreen) with hard drop shadows. The BEAT, HOP, JUMP, DRIFT and trick buttons and the joystick have notched square corners.
- Menus, chat and setup screens are unchanged, so they stay easy to read.

No server changes.

**Test it:** open practice and try Dance walk race, Half pipe, Ski, Mars Rally and Roller rink. Nothing should look smooth or blurry in the game itself. Then go into Jam mode in classic view: the visualizer behind you should be chunky pixels.

## v1.62.0 - Half pipe v2

The half pipe is rebuilt from scratch around your request.
- **Groups:** players are split into groups of 4 to 5 on the same pipe. You only see your own group, so the pipe never gets crowded.
- **Own pace:** everyone rolls at their own, slower speed. Hit **BEAT** (or Space) on the beat to build momentum; missing beats lets it drain. Momentum keeps building through the song.
- **Lean:** the left stick (A/D or ← →) sets how you hit the lip, and spins you in the air.
- **Swipe:** when the BEAT pad turns into **SWIPE!** near the top of the wall, swipe on it (or drag the mouse anywhere, or press ↑/↓). The direction picks the trick: ↑ Headspin, ← Thriller, → Robot, ↓ Shuffle. A harder, faster swipe goes higher.
- **Landing:** line the board up with the wall (upright, or a full half/whole spin). Close = clean, a bit off = sketchy for half points, way off = bail.
- **Stances:** 1 to 4 (Point, Vogue, Kick, Freeze) change your pose mid-air for bonus points.
- **Super move:** clean landings fill the SUPER bar. When it's full your next trick goes higher and scores triple.
- The pipe is now built from the dance floor's own tiles, bent up the walls, with the glowing tiles pulsing on the beat.
- Bots skate the new way too, and your stage view shows everyone at their real height and spin.

Needs a Render redeploy (server.js and bots.js changed).

**Test it:** practice → Half pipe. Tap BEAT on the beat until the bar fills, swipe at the top, and try to land straight. Then go live with bots and start a Half pipe round.

## v1.61.0 - Ski designer

A map designer for the Ski mountain: **Setup → Creator tools → Ski designer** (ski.html).
- **Placing things:** pick Gate, Tree, Rock, Ramp or Mogul and click (or tap) the slope to place it; Erase removes the nearest thing. Gates alternate red and blue down the course automatically.
- **Getting around:** scroll the mouse wheel to zoom; drag with the right button (or hold Space and drag) to move around. On a phone, drag to scroll and pinch to zoom.
- **Length:** − / + change how long the course is (in 50 m steps). After the end it repeats from the top, so a round never runs out of mountain.
- **Other buttons:** Undo (Ctrl+Z), a name, ↺ Reset (back to the starting mountain), 🗑 Clear, 📋 Share (copy your mountain or paste someone else's) and ▶ Test run (opens a practice ski run on your course).
- It saves on your device. Your course goes out with every Ski round you start. Players, bots and your follow view all use it, and bots ski the line through your gates.
- The trees along the edges of the run are still added automatically.

Needs a Render redeploy (server.js and bots.js changed).

**Test it:** open the Ski designer, add a few gates and a ramp, press Test run. Then go live and start a Ski round: everyone should be on your course.

## v1.60.3 - Ski in pixel art

The ski mountain is now drawn with hand-made pixel-art sprites instead of smooth shapes: two kinds of pine tree with snow on the branches, rocks (some snow-capped), red and blue slalom flags, ice ramps with an arrow, snow moguls, pixel shadows, and snowbanks along the edges of the run. Skiers are drawn bigger, at a whole-number pixel size so they stay crisp. The same art shows in your follow view. On a computer the left stick is hidden (the mouse steers); phones keep it.

**Fix:** a half pipe no longer flashes on screen for a moment when the page first opens (its "flatten back down" animation was timed from page load).

## v1.60.2 - Old Dance menu removed

The Dance button no longer opens the old list of games (Free dance / Step dance / Target dance / Note highway…).
- In Dance practice it opens the practice panel (the newer menu with every minigame).
- At a show with no round on, it starts free dancing straight away. When a round is on it still joins the round, and pressing it again stops.

**Ski on phones:** the left stick is back during Ski. Push it the way you want to go (down is fastest, sideways carves, up stops you). The trick buttons sit above HOP on the right, and on tall phones your skier sits lower so the round banner doesn't cover them.

## v1.60.1 - Your follow view of the Ski round

During a Ski round, jam mode switches to a follow view of the mountain (and back when the round ends):
- The camera rides with whoever's furthest down, on the same course everyone's skiing.
- Every skier is shown where they are, with gold, silver and bronze rings and 1/2/3 badges on the top three.
- Anyone too far back to be on screen gets a tag at the top: "↑ Name · 93 m back".
- A standings list on the right shows everyone's distance down the mountain.
- You're playing on a snowy ledge in the top left.
- The mountain (course, trees, gates, ramps) now lives in art.js, shared by the players' screens and yours, so they always match.

**Test it:** go live with a few bots and play a Ski round; watch the camera follow the leader and the standings reorder.

## v1.60.0 - New minigame: Ski

The dance floor tilts and whites out into a slope, and the camera follows you down an endless SkiFree-style mountain. It starts as narrow as the dance floor (everyone lined up on a strip of it at the top) and opens out wide below.
- **Steering:** point where you want to go with the mouse (or touch and drag on a phone). Straight down is fastest, sideways slows you, pointing uphill stops you. Left / right arrows steer too, down points you straight.
- **Start:** "READY… 3, 2, 1, GO!" on the beat (beat 8).
- **Slalom gates:** go between each pair of flags (alternating red and blue) for points. Gates in a row build a **combo** (×1.1, ×1.2, …); miss one and the combo resets.
- **Air and tricks:** hit a blue ramp (or a mogul) for air, or hop with **Space** / HOP (hop over rocks). In the air: ⬅ 360, ⬆ Backflip, ➡ Daffy. Land a trick to score it; still mid-trick when you land and you wipe out.
- **Crashes:** trees and rocks knock you down for 1.4 s and reset your combo. The sides of the run are thick forest.
- **Scoring:** gates and tricks (with the combo), plus a point for every bit of slope you cover.
- Everyone skis the same course (made from the round number), so you'll see the others when they're near you. **Bots** ski the slalom line at their own pace and sometimes crash.
- In your round picker and Dance practice. **Tuning lab → Ski**: top speed, acceleration, turn speed, hop and ramp air time, crash time, points per gate.

Needs a Render redeploy (server.js and bots.js changed).

**Test it:** Dance practice → Ski with a song. Steer through gates, hit a ramp and try a trick, crash into a tree. Then live with a couple of bots.

## v1.59.1 - Your view of the Half pipe and the Dance walk race

During a Half pipe or Dance walk race round, jam mode switches to the stage view by itself (even if you picked classic; your choice comes back when the round ends), so you can watch the game while you play.
- **Half pipe:** the floor bends up into the pipe, and everyone skates it exactly as they see it on their phones: on the walls, in the air, boards flipping and spinning, bails. It also shows in the small live preview in the audience panel.
- **Dance walk race:** the start and finish lines are on the floor, racers face the finish line, lie flat when they trip and turn to the crowd once they're in.
- The half pipe's shape and drawing now live in art.js, shared by the audience screen and yours, so the two always match.

**Test it:** go live with a few bots and play a Half pipe round, then a Dance walk race, with your view set to classic. Both should switch to the stage view and back.

## v1.59.0 - New minigame: Half pipe

The dance floor bends up into one wide half pipe (it warps up over a couple of seconds when the round starts, and flattens again after) and everyone skates it at once, each in their own lane.
- **Riding:** you swing from wall to wall in time with the music, one crossing every 2 beats.
- **Pumping:** press **Space** or the big **PUMP** button as you pass the bottom, on the beat, to go higher. The bar at the bottom fills as the moment comes; the meter beside PUMP shows how high you're swinging. "PERFECT PUMP" for spot on; pumping at the wrong time ("OFF BEAT") or skipping a swing loses a little height.
- **Air and tricks:** swing high enough and you fly over the lip. In the air, an arrow (or the trick buttons) does a trick: ⬅ Kickflip, ➡ Heelflip, ⬆ Indy grab, ⬇ 360. You can fit two near the top of a big swing.
- **Landing:** finish the trick before you come down and it scores (more for higher air). Clean landings in a row build a **combo** multiplier (×1.25, ×1.5, …). Still mid-trick when you land and you **bail**: you go flat, lose your combo and drop most of your height.
- **Bots** skate too: pumping mostly on the beat, throwing tricks, sometimes bailing.
- In your round picker and Dance practice. **Tuning lab → Half pipe**: pump timing window, pump power, height lost per missed pump, bail time.

Needs a Render redeploy (server.js and bots.js changed).

**Test it:** Dance practice → Half pipe with a song. Pump on the beat until you're getting air, try each trick, and try a trick right before landing to see a bail. Then live with a couple of bots.

## v1.58.0 - New minigame: Dance walk race

Everyone lines up on the left of the dance floor and dance-walks to the finish line.
- **The pad:** a circle glides along an invisible path on your pad (bottom right; bottom middle on phones). Keep your cursor (or finger) inside it to walk at full speed.
- **The dances:** every 8 beats the dance changes (Sway, Spin, Shuffle, Wave, Bounce, Box step) and so does the circle's path. The pad shows the dance now and warns you two beats before the next one. Your character does that dance as they walk.
- **Slipping out:** outside the circle you slow down, the further out the slower. Stay out for about 1.4 seconds and you **trip** (1.3 seconds on the floor). The pad's border goes orange, then red, as you get close to tripping.
- **Start:** "READY… 3, 2, 1, GO!" on the beat (the race starts on beat 8 of the song).
- **Finish:** first across the line wins. The round ends by itself a few seconds after everyone's finished. Places are decided by the server, so every screen agrees.
- **Scoring:** 1st 4,000, 2nd 2,500, 3rd 2,000, then 1,000 + 3,000 ÷ place. Anyone still racing at the end scores by distance (up to 1,000). Show points then split 1,000 per round as usual.
- **Bots** race too, each at their own pace, and sometimes trip.
- In your round picker and in Dance practice. **Tuning lab → Dance walk race** has sliders for race time (40 s at full speed), circle size, slowest speed, time out before tripping, trip time and how fast the circle loops.

Needs a Render redeploy (server.js and bots.js changed).

**Test it:** Dance practice → Dance walk race with a song. Then live with a couple of bots: race, slip out on purpose to trip, and check the round ends once everyone's in.

## v1.57.3 - Every round is worth 1,000 show points, with a high floor

Each round now hands out exactly 1,000 show points (before: 10 / 7 / 5 / 3 / 1 by finishing place).
- **40% is shared equally** by everyone who took part in the round, so nobody walks away with nothing.
- **60% goes by score, softened** (square root), so a blowout win is worth only a bit more than a solid second.
- Example: Mars Rally scores of 2,651 / 2,449 / 1,889 / 1,459 pay 269 / 263 / 243 / 225. A lopsided round of 3,000 / 800 / 500 / 100 still pays the last player 152.
- A game with huge score numbers counts the same as one with small numbers.
- Steady beats spiky: over three rounds, a player who wins one round big then flops finishes behind someone who's a solid second every time, and the gaps stay small enough that a slow starter can catch up.
- Battles split by matches won; free dance by votes. Works the same in Dance practice.

Needs a Render redeploy (server.js changed).

**Test it:** play a few rounds with bots; each round's "+points" add up to 1,000, and the show standings stay close.

## v1.57.2 - Dance floor fills tall phone screens

The floor used to stop at 78% of the screen height (room for the old, always-open chat log), which left a black band at the bottom on tall phones, most noticeably in the Home Screen app. It now runs down to the chat bar, or to the bottom of the screen in Dance practice.

**Test it:** open the Home Screen app on the iPhone, in portrait and landscape, live and in Dance practice: no black band under the floor.

## v1.57.1 - Drift steering tightened

Once a drift has landed, the stick can now only change the turn by 15% (was 35%), and that steering builds up over about two-thirds of a second instead of instantly. Land at a bad angle and you'll have to let go and recover, rather than steering out of it.

Two new Tuning lab sliders under Mars Rally if you want to adjust it: **Drift steering** (how much, default 0.15) and **Drift steering speed** (how fast it builds, default 1.5/s).

**Test it:** practice a Mars Rally, land a drift too sharp for a corner, and try to steer it wider: you shouldn't make the turn.

## v1.57.0 - Stage button, characters face the way they walk, audience screen trimmed

**Performer jam screen**
- The **Stage** button in the bottom bar now opens the stage effects (lights, weather, fog, Jumbotron, banner, balloon drop, confetti, crowd moments) in a pop-up. Click outside or press Esc to close.
- Switching between the classic jam view and the stage view moved to **Setup → Stage view: On/Off**.

**Characters face the way they walk** (audience screen, and your Hang out view)
- Walk right and they turn right, walk left and they turn left, walk up and you see their back, walk down and they face you.
- When they stop, they keep facing the way they were going. Dancing turns them back to face the stage.

**Audience screen**
- The join screen shows only name, room code, character, Join and Dance practice. (This was meant to ship in v1.56.8 but missed the merge.)
- Dance practice no longer shows the Lab / Graphics / Track buttons. They appear only when you open the Tuning lab from your Setup menu, or test-drive from the Track builder.
- Tuning lab, Graphics lab and Track builder are in your Setup menu under **Creator tools**.

**Test it:** in jam mode click Stage and change the lights; Setup → Stage view toggles the view. On the audience page or in Dance practice, walk in each direction and stop.

## v1.56.9 - Caps Lock no longer toggles chords

Caps Lock does nothing in the game now. To use chord mode, open Setup → Play and click the **Chord mode** badge (it reads "Off -- click to turn on"); click it again to turn chords off.

## v1.56.8 - Jam screen tidy-up, chat log folds away, back-view arms

**Performer jam screen**
- Top right: just **Go live** and **Fullscreen**.
- Bottom left: one bar with Stage, FX, the visuals buttons, play controls, Start song and Hang out / Back on stage.
- **Setup** moved to the bottom right (the audience panel sits above it when you're live).
- New **🎸 instrument button** top left: shows what you're playing; click it for a menu of every instrument by family, click one to switch.
- The Jumbotron is about 20% smaller, and the SPACE / D / E / 3 key panel sits just left of it instead of over the sign (on the audience screen too).

**Audience screen**
- The chat log is folded away by default; a **💬 Log** button next to the chat box opens it, with a count of new messages. The controls move down to use the space. It remembers if you leave it open.

**Audience join screen**
- Only what the audience needs: name, room code, character, Join, and Dance practice. The Tuning lab, Graphics lab and Track builder links moved to your Setup menu under **Creator tools** (they open in a new tab).

**Characters**
- Seen from behind, arms that reach forward now go behind the body instead of in front.

**Test it:** open jam mode and check the layout; click the instrument button and switch instruments; on the audience page send a few messages with the log closed (badge counts up), then open it.

## v1.56.7 - After the race, karts after a blip, no right-click menu

- **End of the race:** on the audience screen your UFO now flies you from the top-left corner back to the stage, sets you down and drops away, so you finish the song on stage. On your own screen the race view fades back to your stage view.
- **Karts vanishing (Jed's report):** if a player's connection blipped mid-race, everyone else saw them as a faded figure on the start line for the rest of the race, and they saw everyone else that way too. Karts now re-announce themselves every second, so a rejoined player is back on everyone's track straight away.
- **Right-click:** no browser menu on the performer page or the audience page (text boxes still have it, for paste).

**Test it:** in a race on two phones, turn one phone's Wi-Fi off for a few seconds and back on: the other phone should see their kart come back within a couple of seconds. At the end of the round, watch the UFO bring the performer home.

## v1.56.6 - Race view fixes

- Your character no longer disappears from the UFO when you play a note.
- Karts stay on the road: between position updates they now glide along the track instead of cutting straight across bends.
- The 1/2/3 order is right from the start (a kart's first position before it reached the grid used to confuse the lap counter).
- With Stage view on, the big Jumbotron and the stage copy of you no longer draw over the race.
- If the song has a video, it plays on a little Jumbotron behind you in the top left.

**Test it:** a Mars Rally round with a YouTube or video song, Stage view on. Play notes the whole time; watch karts round the hairpins; check the video sits behind you on the UFO.

## v1.56.5 - Performer sees the Mars Rally race

During a Mars Rally round, jam mode switches to a race view: the whole track from above, with you playing on your UFO in the top left. Every racer's kart is on the track in real time, the top three have gold, silver and bronze rings with a 1/2/3 badge over their kart, and a standings list on the right shows everyone in order plus the leader's lap. It goes back to your normal view when the round ends.

**Test it:** go live, pick Mars Rally with a few bots, start a song. Once the karts pop out (about 6 seconds into the race intro) you should see them move round the track and the standings reorder as they pass each other.

## v1.56.4 - Go live from jam mode

Jam mode now has its own **🔴 Go live** button (next to Hang out), so you don't have to leave jam mode to start a show. Once you're live it turns into a pulsing **🔴 LIVE** badge (or **📡 Reconnecting…** during a blip). Clicking it while live asks before ending the show.

**Test it:** enter jam mode, click Go live, check the audience panel appears and the button reads LIVE. Click it again and pick Cancel: the show keeps going.

## v1.56.3 - Reconnecting after a connection blip

If the performer page loses its connection mid-show (Wi-Fi drop, phone switching networks, a server hiccup), the show no longer ends. The server holds the room, the audience, the round and the scores for a minute while the page reconnects on its own.

**What you see:**
- Performer: a yellow "Connection blip: reconnecting…" toast and the Live button reads **Reconnecting**. When it gets back in, a green "Reconnected" toast appears and the button reads **LIVE** again.
- Audience: a blinking "📡 Performer reconnecting…" banner at the top, which disappears when the performer is back. Nobody gets kicked.
- If the performer can't get back within a minute, the show ends as before ("Performer has left the stage").
- Pressing **Stop** still ends the show straight away for everyone.

**Test it:**
1. Go live and join from a phone or a second tab.
2. On the performer computer, turn Wi-Fi off for 5 to 10 seconds, then back on.
3. The audience tab should show the banner, then clear it. The performer's audience list and the round carry on.
4. Press Stop: the audience should see "Performer has left the stage" immediately.

Needs a Render redeploy (server.js changed).

## v1.56.2 - Fix: live show dropping when a round starts
- The bug: the server cut off any message over 16 KB. A round start carries the song's step chart (and for Mars Rally, your track), and for a longer song that's over 16 KB, so the server disconnected the performer the moment the round started. Everyone then lost the performer: no music, no round, and the performer page stopped seeing the audience.
- The fix: the performer can now send up to 240 KB (everyone else stays capped at 16 KB). The server also logs when it drops an oversized message.
- Server change: **redeploy Render** (this fix only works once the server is updated).
- Check: go live, have someone join, start a round with a full-length song (try Mars Rally too). The round should count in and the music should play for them.

## v1.79.10 - Half pipe: closer camera, less turning
- The camera is in tighter: skaters and boards are drawn 50% bigger, the walls are taller and the pipe fills the full width of the screen.
- Less turning: everyone keeps facing the stage instead of flipping left and right at each wall, the board tilts only a third as far up the walls, and the leaning pose is calmer.
- In-air spinning (left stick) is unchanged, since the tricks depend on it.

**Test it:**
1. Open venue.html?practice, run the half pipe test (`ukPipeTest(3)` in the console), on a computer and on a phone.
2. Watch yourself swing from wall to wall: you should stay big, face forward, and the board should only tilt slightly.
3. Do a trick and spin in the air with the left stick: spinning and landing still work.

## v1.79.11 - Phone: no stand-in name tag, how-to-play text fades
- Practice mode no longer puts a "Stand-in" name under the performer.
- On phones, the how-to-play lines in the mini games (mosh, roller rink, keepy uppy, dance walk, half pipe, ski, capture the flag) now wrap to fit and fade out after about 6 seconds. The round description under the round title fades too, except when it's your turn.

**Test it:**
1. On a phone, open venue.html?practice and start each mini game.
2. The hint text should be readable for a few seconds, then disappear and leave the play area clear.
3. Leave practice: the performer should show no name tag.

## v1.79.12 - How-to-play card before every minigame
- For the last 15 seconds of a round's countdown, a card covers the screen with a looping pixel demo of the game, a one-line goal, **How to play** (touch or keyboard, depending on your device) and **Rules**. A bar shows how long until it starts. The last 3 seconds go back to the big 3-2-1-GO.
- Covers Step dance, Target dance, Note highway (7 and 4 keys), Free dance, Mosh pit, Roller rink, Ice rink, Keepy uppy, Mars Rally, Dance walk race, Half pipe, Ski and Capture the flag. Battle rounds add a line about the knockout.
- **Skip ✕** closes it for that round.
- Countdowns are now at least 18 seconds (15 for the card + 3 for the count): the Countdown setting on the performer page and in practice is 18, 25 or 30 s. Songs in a timed set keep the countdown the set gives them (the card shows for as much of it as fits).

**Test it:**
1. Practice → pick a game → Start game. The card should appear straight away with the demo animating, then clear at 3 seconds for the count.
2. Try a few games, on a phone and a computer. Check the demo matches the game and the text fits without scrolling on a phone.
3. Tap Skip ✕: the card goes and the countdown carries on.
4. Console: `EXPLAIN.show("pipe")` shows any game's card without starting a round.

**Update (same version): the card no longer covers the performer.** It sits below the stage, so the performer stays in view when a game starts partway through a song (the second game in a set). On a wide screen it lays out as demo on the left, text on the right. The round title strip is hidden while the card is up.

## v1.79.13 - Ski: smaller skier, bigger mountain, swoops lined up with the next flag
- The skier is drawn smaller and the mountain (trees, flags, ramps, snow) a bit bigger. The skis stay full size.
- **Flags lined up with the swoops.** A swoop fires you out toward the flag's own side, so the next flag used to be behind you. Now the flags are spread so the run from one swoop to the next is a **45-65 degree line, random for each flag**. Red flags are passed on their left and sit on the left, blue are passed on their right and sit on the right, so the swoops send you across the course in a zigzag.
- Each flag zone opens with 5 plain flags at a fixed 50 degrees on a straight line, 210 apart. The flag zone is straight all the way and longer (1600), then the line eases back into the wave for the jump zone.
- Server change: the ski bots follow the same straight line. **Redeploy Render.**

**Test it:** practice → Ski. Land in a red swoop: you should be fired out toward the next (blue) flag's swoop, then back across to the next red, at a slant, not sideways. Check the skier size on a phone.

## v1.79.14 - Ski: bigger, longer jumps, and a hop at the end of the ramp jumps higher
- Ramps are drawn bigger and spaced further apart (420 instead of 230), and the jump zone is longer to fit them.
- Jumps are longer and higher: the plain ramp jump is about 1.5 s of air (it was about 1.1 s).
- **Hop while you're on a ramp** to take off from it. The nearer the lip, the bigger the jump: up to about 1.5x the air time and 1.9x the height. Late on the ramp you get **PERFECT JUMP!** and 100 points; the middle is **BIG AIR!**. Roll off the end without a hop and you get the plain jump.
- Tuning lab: Ski, Ramp air time is now 1.3 s (it was 1.0).
- Server change: the ski bots use the new zone length. **Redeploy Render.**

**Test it:** practice → Ski, in a jump zone. Roll up a ramp and tap HOP at the start, middle and very end: the jump should get bigger each time. Skip the hop and you still get a decent jump.

## v1.79.15 — half pipe overhaul
- Phone: camera follows you so only the pipe side you're on shows; skater faces 8 directions when moving diagonally.
- Skater pushes off with a foot on the flat; crouches (angle locked) from the incline line until leaving the ground.
- Left stick = power/height (quicker work = higher jump); a gauge each side shows jump strength; power resets after each jump/bail. Jumps and skating are slower.
- Grind: hold right stick down (or up) as you reach the lip, slide along the rail, balance with the left stick, flick right stick sideways/up for moves, release to hop off. Falls off past the red zone.
- Check: practice pipe test, hold right stick down at the lip → BALANCE meter, points; super meter resets on use.

## v1.79.16
- Half pipe camera no longer clamps to the pipe edge while airborne/grinding: skater stays centred mid-jump.

## v1.79.17 — half pipe controls
- Left stick steers only. Press the right stick at the yellow incline line to crouch; flick it at the lip: flick = trick, flick speed = height (no crouch = weaker jump). Side gauges show flick strength live and launched strength in the air.

## v1.79.18
- The "Round N · title / Leading: …" strip fades out when a normal round starts (still shown for free dance, battles and the join prompt).

## v1.79.19
- Kart: Speed -/+ box removed from the game screen (Tuning lab still sets it).
- Practice: top "Leave practice" button hidden while a minigame is on (the bottom STOP does the job).

## v1.79.20
- Practice minigames: the "Viewers: N" counter is hidden (players on screen are untouched).

## v1.79.21 — kart laps
- Race is 5 laps: counter shows LAP n/5, banners "3 LAPS TO GO", "2 LAPS TO GO", "FINAL LAP!", "FINISH!"; lap points stop after lap 5.

## v1.79.22
- Kart rounds inside a show end after about 90 s of racing (other games unchanged).

## v1.79.23 — free dance sticks
- Left stick walks you around the floor while the dance loop keeps going (WASD on a computer); the dance reads the same stick so the footwork follows.
- Right stick (arrows) is the per-dance control; help text for every dance now says what it does.
- Shuffle: right stick UP = step up on toes with high knees, DOWN = low stomp, sideways = arms; left stick sets slide direction and speed.
- Test hook: ukFree(i).

## v1.79.24
- Free dance: dragging a dot out of its ring no longer tears it off to hover over buttons; dances and sub-moves are picked by tapping their buttons.

## v1.79.25
- Free dance: the dancer only turns to face the walking direction when the left stick is pushed right to its edge (others see it as full-pace movement); otherwise they keep facing front and just slide.

## v1.79.26
- Free dance: small buttons above the dots — 180 (half turn and back), 360 (fast full turn with a hop), Spin move (low spin, arms out). Keys Z / X / V. Server accepts the new reactions (redeploy Render).

## v1.79.27
- Half pipe: one FLICK meter (right side). Starts empty, only fills as the right stick moves (faster = more), sets jump height, holds in the air, resets on landing/bail.

## v1.79.28 — eight-way right stick in free dance
- Every dance except Robot, Worm and Puppet (which read the stick directly) has 8 named moves on the right stick (up, up-right, right, down-right, down, down-left, left, up-left); push it out past about half and the move name shows above the buttons. A light push still works as the dance's own control.

## v1.79.29 — more rhythm on touch screens
- The two-thumb chart rule is looser: off-beat steps (quarter-beat grid) stay in, minimum gap about half a beat (190 ms floor), and holds only count as busy thumbs: a hold plus one single arrow, or two holds, but never more than two presses at once. On a synthetic dense chart the notes kept went from 99 to 193 with the maximum still 2.

## v1.79.30 — one chart for everyone
- The two-thumb chart rule now applies to every player, phone or computer, so a round's notes are identical for all (checked: touch and non-touch give byte-identical charts at all three levels).

## v1.79.31 — first place bonus
- First place in a round gets +50 show points on top of the usual 1,000 split (ties for first all get it; needs a score above 0). Battles: the winner of the bracket. Works in practice too. Needs a Render redeploy (server.js).

## v1.79.32 — show leaderboard
- A small STANDINGS panel (top right, tap to shrink) stays up all show with points and ▲/▼ moves since the last round; hidden inside minigames. After each round a toast says who took the lead and who passed who ("Moth takes the lead!", "Phyl passed Rook for 3rd"). Test: ukTotals([...]) twice with different orders.

## v1.79.33 — phone keyboard buttons like the real keyboard
- Phone play screen, left side: two small buttons on top (E and 3, same as Space+E and Space+3), then a peanut: top half = D, bottom half = Space, the waist = both (Space+D). A finger on each half also counts as both, and you can slide between halves to change level. Root (no finger) is unchanged.

## v1.79.34
- Practice: the viewer count is gone, and Leave practice moves into the bottom stack with Dance and Start game, all hugging the right edge. Still hidden while a minigame is on.

## v1.79.35 — real 3D spins
- Spin, Twirl, 180, 360 and Spin move now turn the dancer through all the facings (front, three-quarter, side, back) instead of squeezing flat like paper.
- Your own spin keeps going if you swing the right stick round in a circle (either way; faster swing = faster spin, up to a cap). Let go and it slows and lands facing front. Other players see the button spin only.

## v1.79.36 — hand joysticks, 15 s centre turns
- Free dance: two small hand rings sit above the big sticks (left hand / right hand). Hold one and that arm follows your finger (down = hanging, side = out, up = overhead; across the body works too) while the legs and body keep doing the selected dance. Let go and the arm goes back to the dance. Other players see it.
- Centre turns: each dancer gets 15 s in the middle with 4.5 s between turns, first dancer is called 15 s ahead, and everyone gets two turns when the song is long enough. Free dance rounds already take the whole song.

## v1.79.37 — free dance takes the whole song
- Picking Free dance (alone or with another game) now always plays free dance for the whole song, never sharing it with a second minigame, so every dancer gets two centre turns when the song is long enough. Before, with Free dance as the second pick the first game was the one that ran.

## v1.79.38 — the circle and the planner
- Free dance turns: once the turns are fixed (8 s in) everyone forms an oval on the floor with a gold dashed outline and a "NEXT IN" marker at the top. Whoever is due north walks into the middle for their 15 s, walks back, the whole ring turns one place left, and the next dancer walks in.
- While you wait, the bottom half of the screen is your planner (the sticks come back for your turn): "You're #3 of 8 · turn 1 of 2 · up in 0:44", and the first dancer gets "YOU'RE FIRST · you start in 15 s. Plan your moves!". Pick up to 3 dances and moves, reorder with the arrows, remove with the cross. 1 pick = 15 s, 2 = 7.5 s each, 3 = 5 s each. Picking a dance shows it live on your own dancer.
- Needs the server redeploy (turn timing, ring order sent to late joiners).

## v1.79.39 — start in the Two-step, planner only once the circle forms
- Free dance no longer has the blank Freestyle option: you start in the Two-step and the dance list begins there. Number keys 1–9 pick Two-step … Shuffle, 0 Thriller, then - = ] [ \ ' for the rest.
- Before the circle forms everyone just free dances with the sticks. The planner appears when the circle forms (7 s before the first turn); only the first dancer is called into it early, 15 s before their turn.

## v1.79.40 — no walking to the bottom from the controls
- Free dance: tapping the floor in the lower half of the screen (where the sticks, dance buttons and planner are) no longer walks you there. A tap that just missed a button used to send your dancer to the bottom edge.

## v1.79.41 — no "Add this move" on the sticks screen
- The "Line up moves for your turn / Add this move / Clear" strip is gone from the stick controls; moves are planned in the planner panel. If you have planned moves, a small "Your turn plays:" list shows them during your turn.

## v1.79.42 — 180 keeps you turned, lighter from behind, pixel pass 2
- The 180 button turns you round and you stay facing away until you press 180 again (other players see it too). Spin, twirl and 360 start from whichever way you face.
- The lighter / phone light is drawn in the correct hand when you face away (it floated off to the side before).
- Pixel pass: the practice picker, the round banner, leaderboard panel and toasts, top-left HUD, hints, free dance help text, planner, sticks and hand rings (now the pixel stick art, not smooth circles) all use the pixel font and square corners.

## v1.79.43 — spinning is locked in place
- While you spin (Spin, Twirl, 360, Spin move) the right stick only keeps the spin going; it no longer drives dance moves, lifts or bounces, so the dancer stays put and just turns. Spin move no longer hops.

## v1.79.44 — bending down keeps the dance; scroll-wheel zoom
- Pushing the right stick down / down-diagonal (a bend) keeps the dance's own arm and leg motions (hands on knees stays hands on knees) and just lowers the body with bent, slightly wider knees. Before, it swapped to a generic arms-out pose.
- PC: the scroll wheel zooms the venue floor in and out (up = in, down = out, up to 2.6x). Taps and clicks still land where you point. Remembered between visits. Works in free dance and on the plain floor; other minigames keep their own cameras.

## v1.79.45 — YouTube: not clickable, ads handled before the game starts
- Audience screens: the YouTube overlay can no longer be clicked (no pausing, seeking or clicking through to YouTube). It only becomes clickable while a phone needs its one tap to allow sound.
- Audience ads: the host now tells the room the song's real length. If a screen's video is a different length (an ad), it is hidden and muted with "Ad playing · the music joins when it ends", then unmutes and syncs to the beat.
- Host: picking a YouTube song now loads it muted and hidden first, so any ad plays then. The Now Playing bar says "An ad is playing (muted and hidden). Waiting for it to finish…" and then the song is parked at 1 s. The countdown/game starts only once it is ready (45 s at most), and the song then unmutes and starts from 0.
- NOT tested against real YouTube from the build machine (no network): try one song with an ad on both host and phone.

## v1.79.46 — the big screen always shows the notes and the visualizer
- Host: the visuals stream to the venue's big screen now runs outside jam mode too (jam visualizer behind the note roll), so it no longer falls back to just the YouTube video. Needs sound sharing on (Go live → share tab).
- Venue: if the performer's visuals still aren't arriving while a video is on the big screen (sound sharing off), a note roll is drawn over the video from the notes the room hears.
- Check: go live without opening jam mode and play; the big screen should show the visualizer with notes, not the video.

## v1.79.47 — new shades (graphics defaults)
- Brian's graphics-lab export is now the shipped look for everyone: stage lights (brighter, wider, faster beams, hazier, purple/indigo/mauve/red colours, stronger floor and sign glow), the Two-step bob tweaks, and the purple hair:12 and shades (extra:1) pixel edits. Anyone who has saved their own values on a device keeps those on top.

## v1.79.48 — missed pixel assets
- The STREAK pop-up ("10 STREAK!") is pixel font with a pixel-drawn bolt (flame from 50) instead of emoji; the streak aura/lightning is drawn chunky-pixel.
- All remaining canvas text (scores, combo/judge, pops, tug of war, names, NEXT IN, kart HUD) and the game HUD CSS (score/combo/banners/hints/buttons) now use Silkscreen; emoji icons on score HUDs and banners removed.
- Check: hit a 10 streak in a rhythm minigame; look at each minigame's score text. Silkscreen is wider, so watch for text overflowing buttons.

## v1.79.49 — same track for everyone
- The round's notes now follow the round's shared clock whenever this device's own sound clock drifts more than 4 s from it (slow phone, stalled sound stream), instead of waiting on the bad clock, so nobody gets an empty highway or starts late.
- Check: join a round on a throttled phone; the notes should start with everyone else's.

## v1.79.50 — three preset banks; dark dropdown lists
- The 9 numpad instrument slots (with their FX presets) now come in 3 banks. PC: Num Lock = bank 1, / = bank 2, * = bank 3 (the visualizer random/alt keys on * and / are gone; F5 still cycles). Mobile: a 1/2/3 picker in the top bar. Setup > Presets also shows 1/2/3. Bank 1 is your existing slots.
- Dropdown option lists get a dark background with white text (were white on white).
- Check: set slot 1 in bank 1, press / and set a different one, press Num Lock to go back; reload and confirm all three kept.

## v1.79.51 — pixel editor: one click, one pixel; Brush tool
- Pen/Erase always change exactly the pixel you click. The extra pixel beside it was Mirror (left/right) being on: it paints the mirrored copy, which sits right next to the centre column. With Mirror on, the copies now show as yellow boxes before you click.
- New Brush tool (pixel brush cursor, sizes 1-6, round-cornered from 4) in both the side panel and the full-screen bar.
- Check: Mirror off, click a pixel at the centre line: only that pixel changes. Pick Brush, size 3: a 3x3 dab.

## v1.79.52 — pixel editor: Shift all
- New "Shift all" arrows (up/down/left/right) in the pixel editor, side panel and full screen bar: the whole part, original art and your paint together, moves one pixel. Pixels pushed off the edge are lost; Undo (right click) puts it back.
- Check: open a part, press up: the whole thing is one pixel higher; down returns it.

## v1.79.53 — pixel editor: right click erases
- Right click (and drag) rubs out pixels in the pixel editor; right click no longer undoes. Ctrl+Z undoes, Ctrl+Shift+Z redoes. (With a curve open, right click still drops the curve.)
- Check: right click a pixel: only it disappears; Ctrl+Z brings it back.

## v1.79.54 — AFRO! (new pixel edits, on every angle)
- Shipped Brian's new pixel edits: the afro (hair 5: dark outline and blue crown band), the blue pixel on hair 3, and the new shades (extra 1). The stage lights and dance tweaks in that export were already the shipped values.
- Pixel paint used to show on the front view only. Hair and hat paint (from the forehead up) now also shows on the side and back views (squeezed to the side head's width), glasses/extras paint shows on the side view, and the front three-quarter view shifts the paint with the head. Faces, clothes, arms and legs stay front-only. This applies to any paint, so future edits carry across angles automatically.
- Check: put on the afro and the shades; turn the dancer round (left stick all ways): the blue crown band and shades should read from the side, back and three-quarter views.

## v1.79.55 — pony tail (hair 6) on every angle
- Shipped Brian's pony tail edits (hair 6: blue hair band, trimmed tail). The paint is carried to the side view (tail hangs behind the head) and back view (tail swaps sides, as the back view draws it) as well as the front. Same for the long-hair lock pixel (hair 3).
- Check: pick the ponytail, spin the dancer: band and tail should match from the side and back.

## v1.79.56 — performer can play the round
- Host page: new "Play round" button (next to Dance). While live it opens your own room as a player in an overlay (auto-joins with your stage name, muted so your backing track is the only sound), so you play the minigame instead of your instrument for that round. "Back to instrument" closes it; your instrument keys go to the game while it's open. Not live: it says to go live first.
- Check (needs a live room): go live, start a round from a second device, press Play round, play, close it and confirm the instrument works again. Untested here: the live join itself (no server on the build machine).

## v1.79.57 — Shift all no longer bakes the part
- Shift all used to copy the whole rendered part (including its outline and the current hair colour) into your paint, which gave the thick double outline. It now keeps a shift offset with the part: the original art moves with its own colours and outline, and your paint and holes move with it. Applies to hair, hat, face, extra, top, bottom (other parts shift their paint only). On the side and back views only the up/down part applies.
- If a part was already shifted with the old version, undo (Ctrl+Z) or use Redraw/reset on it.
- Check: open the afro, press up: it moves one pixel with the same single outline; down puts it back.

## v1.79.58 — game panel: no more size jumps, see-through
- The panel's score line (Score · Combo · Best) wrapped onto a second line when the numbers got long, which made the whole panel grow and jump. The line now has a fixed two-line height and a smaller font, so the panel never changes size.
- The panel background is more see-through (and no longer blurred), so the dance floor and the other dancers show through behind the lanes.
- Check: play a round to a big combo/score: the panel stays put. Dancers and floor are visible behind it.

## v1.82.862 — Beat Battle rewards: both tracks in one screen
- Menu → Rewards: the first card is now **Beat Battle rewards** (was Hero rewards).
- It opens BEAT BATTLE REWARDS: your **main level** across the top (level, XP bar, and a scrolling row of every main-level unlock: ✓ got, the next one in gold, the rest locked; it scrolls to the next one), then **HERO TRACKS**: every hero, tap one for their track and loadout as before.
- The in-game menu's Rewards page has one Beat Battle rewards button instead of two.

## v1.82.861 — Hero tracks: Brian's XP table
**Redeploy Render** (the server checks tiers with this table).
- A hero's rewards track, in games: tier 1 ½, 2 at 1, 3 at 1½, 4 at 4, 5 at 6, 6 at 8, 7 (alt weapon) at 10, 8 at 14, 9 at 20, 10 at 30.

## v1.82.860 — Signature trail is now a signature weapon skin
- Heroes screen / hero picker → a hero's loadout: the TRAIL row is now **WEAPON SKIN: Standard / Signature** (tier 2 of that hero's track).
- Signature paints the weapon in that hero's own colour (e.g. Blade dancer purple, Skald gold, Keytar cyan). It beats the main-level weapon skin when it's on.
- Everyone in the match sees it. The old movement trail is gone.
- If you had Signature trail on, Signature weapon skin is on now.

## v1.82.859 — Hero tracks: first tiers quicker
**Redeploy Render** (art.js: the server checks your tier with the same table).
- Beat Battle hero picker: a hero's rewards track. Your heroes' existing XP now reaches further, so some tiers may unlock straight away.
- Tier 1 (Encore skin) after about a quarter of a game, tier 2 under a game, tier 3 (alternate weapon) by ~1.5 games, tier 5 by ~4 games.
- The whole track still takes about 33 games; tiers 8–10 are the grind.

## v1.82.858 — Main level: middle-road XP curve
- Beat Battle hero picker: the LEVEL row. Your existing XP now counts for more, so you'll likely jump up several levels (and get those unlocks).
- New games: levels 2–10 come about every half game to a game; it slows down after 20 and the late levels take ~4 games each.
- Roughly: level 10 ≈ 4 games, 20 ≈ 12, 30 ≈ 25, 40 ≈ 47, 50 ≈ 76 (was ~125).

## v1.82.857 — Event center: slimmer tutorial tracker
- Event center (story → the hub): the tutorial box is now two thin lines (title + level/XP on one line, the zone chips smaller underneath).
- It sits closer to the left edge on a phone in landscape and is a bit see-through.
- Inside a zone the progress bar is thinner too.

## v1.82.856 — Shops from the main menu go back to it
- Main menu → a shop → leave: back on the main menu (even if you were in the jam room earlier).
- Jam room → a shop → leave: back in the jam room.

## v1.82.855 — Shops go back to the jam room
- From the jam room (practice or an online room), open the Stage shop, the garage, the prize counter or the instrument shop.
- Leave (Venue button, the EXIT mat, or Back in the instrument shop): you land straight back in the jam room you came from, not the main menu.
- In an online room you rejoin the same room code (it reconnects, so you appear again). Hosting from your phone: you go back to hosting it.
- Opening the shop from the main menu and leaving still goes to the main menu.

## v1.82.854 — Skald: real axe swings
**Redeploy Render** (art.js: the server sends the new swing moves).
- Beat Battle as the Skald, attack 3 times in a row:
  1. an overhand diagonal slash: the axe-guitar comes from over the shoulder down across the front,
  2. back the other way, flatter (low-front up across),
  3. a big overhead chop.
- Animation lab (venue.html?practice&animlab): Skald → moves ssw1 / ssw2 / ssw3 show the three.

## v1.82.853 — Crowd surf: a new minigame
**Redeploy Render** (new game mode on the server).
- Practice → Party → **🏄 Crowd surf**. Also in host game lists and quick play.
- Everyone lies flat, carried over a crowd of raised hands. The crowd keeps nudging you around.
- Lean with the stick / arrows; **TOSS** (button, Space or click) gets the crowd to throw you that way (about once a second).
- Keys pop up out of the crowd in 6 colours. The 3 boxes at the top are the last 3 keys you grabbed (a 4th pushes the oldest out).
- 3 of one colour = **3 MATCHING!** +1000, and the room's first set gets +500. Every key +50.
- Online: when someone else makes a set, a banner says who (and if they were first).
- Practice bots chase keys of the colour they're collecting.

## v1.82.852 — Stage shop: every SOON item is real
**Redeploy Render** (the server allows the new floors, stage and crowd moments).
- Stage shop: nothing says SOON any more. Lighters up, Phone lights + Crowd wave, Crowd call, Crowd surf, and the Neon / Wooden / Glass / Mirror / Lava dance floors and the Gold stage are all for sale.
- Stage FX → **Dance floor** row: Club / Neon checker / Wooden / Glass light-up / Mirror / Lava. **Stage** row: Normal / Gold.
- Stage FX → Crowd: new **Lighters up** (a lighter held high), **Phone lights** (a glowing phone up), **Crowd wave** (it rolls left to right across the crowd), **Crowd surf** (the performer is carried across the room, lying flat, over everyone's hands), **Crowd call** (everyone jumps and shouts HEY! on the beat).
- Locked ones show the padlock until bought; Club floor and Normal stage stay free.

## v1.82.851 — Speed shoes on solos (Beat Battle, kart)
**Redeploy Render** (Beat Battle speed is set on the server).
- Stage shop → Powers: *Speed shoes on solos* (3♪).
- In a Beat Battle, the performer hits Solo: the toast says SPEED SHOES and everyone in the match moves about 25% faster until the solo ends.
- In a kart race: a higher top speed during the solo.
- On the jam floor nothing changes.

## v1.82.850 — Performer unlocks: floor solo, flaming instrument, coloured fog, backup players, neon solo
**Redeploy Render first** (the server passes the new solo flags and fog colour).
- Stage shop → **Powers**: new *Solo from under the floor* (3♪), *Flaming instrument on solos* (3♪), *Neon glow on solos* (3♪), *Backup drummer / guitarist / bassist* (2♪ each). **Effects**: *Coloured fog machine* (2♪).
- Buy *Solo from under the floor*, then hit Solo while performing: on the venue the performer sinks through the stage, a trapdoor opens in the middle of the dance floor, and they rise up on a lift with their instrument. Solo off: they sink back and come up on the stage again.
- *Flaming instrument*: flames come off the instrument the whole solo, with a burst on each note.
- *Neon glow*: the room goes neon night (glowing outlines, lasers) for the solo.
- Stage FX → **Fog colour** row: Pink / Cyan / Purple / Green / Red / Rainbow. Picking a colour turns the fog on if it was off. Locked until bought; White stays free.
- Auto band: only the players you've bought join (drums, guitar, bass); keys still free. Turning Auto band on with none bought says where to get them.

## v1.82.849 — Couch: SIT button, legs over the edge
- Put the couch down (Bag → Couch) and walk near it: a pink **🛋 SIT** button comes up above Menu.
- Tap it standing near the left end, the middle, then the right end: you go into the seat nearest you.
- A seat someone's already in is skipped (the next nearest).
- Sitting: you face out, and your legs hang over the front of the cushion in your own trousers and shoes.
- The button says **⬇ STAND** while you sit; tap it (or just walk) to get up.

## v1.82.848 — Mocap: props lock on automatically
- Mocap: turn the camera on. There's no Detect prop or Prop mode button now, and tapping the camera picture does nothing.
- Pick up the shaker and hold it still for about a second: a beep, then it lights up green and drives the weapon.
- Put it down: about 2 s later it says it let go.
- The main menu shows v1.82.848 (if not, reload so the phone fetches the new version).

## v1.82.847 — Mocap: Prop mode (always looks in your hands)
- Mocap: turn the camera on, tap **✋ Prop mode** (it remembers it's on next time).
- Pick up the shaker and hold it still for about a second: a beep, then it lights up green and drives the weapon.
- Swing it around: it stays locked.
- Put it down: after about 2 s it says it let go. Pick up something else and it locks on to that.
- An object in each hand: the second one shows pink.
- Your bare hand, hoodie or the wall should never lock on.

## v1.82.846 — Mocap: Detect prop grabs the object itself
- Mocap → ⚙ Detect prop: the first time, it says *Loading the object finder* for a few seconds (keep holding the object).
- Hold the shaker in the yellow box: only the **shaker** should light up green (the black handle and both yellow ends), not the walls, ceiling or hoodie.
- Move and turn it while it's green: the green should follow the shaker.
- Confirm, then swing: the weapon should follow the shaker even in a dim room.
- Tapping the object in the camera view (after the finder has loaded once) also picks the whole object.
- If the finder can't load (no internet), it falls back to colour and says so.

## v1.82.845 — Skald on a phone: two sticks
- Beat Battle on a phone as **Skald · Thunderhorn**: two attack sticks, like the Bard. The red **AXE** stick swings the axe-guitar; the gold **LEAD** stick (right) fires lead-line bolts the way you push it, and keeps firing while you hold it.
- PC and controller are unchanged: fire = axe, alt fire (right mouse / V / RT) = bolts.

## v1.82.844 — New hero: Skald · Thunderhorn (lead guitar, Viking metal)
- **Hero picker → Utility → Skald · Thunderhorn** (330 HP, speed 4.6): ginger braids and beard, horned helm, fur and leather, and an axe-guitar (the body is a Viking double-bit axe head with a lightning inlay).
- **Fire: Axe-guitar** (melee): 28, 28, then a heavy 36 that knocks back. **Alt fire (right mouse / RT / the LUTE-style second stick): Lead lines**, bolts at range (14, about 7 tiles); on the beat a bolt chains to a 2nd enemy.
  - **Riff meter:** 3 swings that land → your next 3 bolts pierce everyone ("RIFF! BOLTS PIERCE").
- **Harmony (Q):** aim at a teammate, and for 5 s everything they hit takes +30% (gold tether, a note over their head, gold echo rings on hits).
- **Pick slide (E):** a 4-tile slide; enemies you pass are hurt (20) and slowed, and your next swing crits.
- **Storm solo (R, the ult):** a storm circle drops on you for 4 s (you move at half speed). Lightning comes down from the top of the screen on every beat onto an enemy inside, working round everyone in it (28 + a short stun). Every 4th bolt forks to a 2nd enemy, and the last beat is a big strike (60, knockback). About 310 on one enemy or 430 across two.
- **Numbers check (sim):** melee 57 DPS (Lighting tech 55, Pyro tech 66). Bots play him: melee close, bolts further out, Harmony on a damage teammate, slide in, storm when 2+ are near.
- **The Shredder's ult is renamed "Wall of sound"** (same move), since the guitar solo is the lead guitarist's now.
- Not done yet: his rewards-track alt skill (tier 6) and alt weapon (tier 7) are empty.
- **art.js changed: redeploy Render.**

## v1.82.843 — Motion capture: room for the picture
- Motion capture on a phone: the bottom bar is two rows: **Camera on/off, the countdown length, Record, who copies you, ⚙ More**.
  - **⚙ More** opens the rest: Flip, camera list, 0.5×, Facing, Trails, Zoom, prop, Moves, Detect prop and Party. Tap it again to tuck them away. It remembers which way you left it.
- **While counting down and recording**, everything else goes and only one big stop button is left ("✕ Cancel" in the countdown, "■ Stop" while recording), so the character and the camera picture get the screen.
- Party mode keeps its own one-row bar as before.

## v1.82.842 — Motion capture: lock the facing
- Motion capture has a new **Facing** menu next to 0.5× / Trails:
  - **Facing: auto** (default): the character turns with you, as before.
  - **🔒 Lock this way:** keeps the way the character faces right now. The menu then shows that way (e.g. "Face: front").
  - **Face: front / ¾ left / ¾ right / left side / right side / back:** always that way, whatever you do. Turning, ducking or a face hidden by your arms won't spin the character mid-move.
- Arms, legs, squats and props still follow you; only the turning is locked. The choice is kept for next time, and it applies when recording too.

## v1.82.841 — Motion capture: no feet guard, legs bend in squats
- Motion capture with the phone low or close (feet at or below the bottom of the picture), in a wide squat: the character's knees go out and bend with yours. Before, it stood straight.
  - **No feet guard:** a leg is no longer thrown out because the feet are cut off. The tracker's guess for the ankle is used when it's half sure; otherwise your real hip-to-knee line is used, with the shin hanging straight down from the knee.
  - A leg only stands straight if the camera can't find the knee at all.
- The yellow warning "Feet out of view: your legs stay straight" is gone. It only says "Knees out of view: step back" when it can't see your knees.

## v1.82.840 — Beat Battle track: where each team pushes
- **Colour-coded halves:** the track is split at the middle. The half that runs to BLUE's end is RED's (red-tinted rails and sleepers), and the half that runs to RED's end is BLUE's (blue-tinted). The stretch the amp has been pushed still lights up in the leading team's colour on top.
- **Arrows:** red chevrons slide along RED's half toward BLUE's end, and blue chevrons along BLUE's half toward RED's end, so you can see which way your team pushes from anywhere on the track.
- **The exact goal:** each end has a gate in the colour of the team that must reach it. It has two posts, a pulsing line across the rails at the exact end, a glow, and a banner reading **RED PUSHES HERE** / **BLUE PUSHES HERE**. The checkered flags are still there.
- **Escort maps:** the whole track is in the attackers' colour, with their arrows toward their goal and only their gate shown.

## v1.82.839 — Couch fixes: your one controller stays player 1; no leftover BOT P2
- **One controller plugged in:** it's always player 1's. Before, if you'd clicked with the mouse in the last 20 s (the READY button, say), pressing A on your controller added you as a second player ("P2"), so you ended up playing someone else.
  - With two or more controllers, the extra ones still join with A or Start as before.
- **After the match:** couch players and the stand-in bots of anyone who left ("BOT P2") are taken off the floor when the game ends. Before, BOT P2 stayed in the lobby and counted as a player in the next games.
- To check: with one controller, click READY with the mouse, press A: no P2 joins. With two controllers, have P2 join, then Start → Leave game, then end the match: back in the lobby only you are on the floor, with your own look and instrument.

## v1.82.838 — Beat Battle end screen: no text on text
- Finish a Beat Battle match (time runs out, or push the amp all the way):
  - "TIME!" / "PUSHED ALL THE WAY!" and "BLUE WINS" sit on a dark band across the screen, so players and effects behind them don't show through.
  - Banners that pop up at the end (level ups and the like) show **under** the result instead of on top of it.

## v1.82.837 — New songs: menu music rotation and tryout tracks
- The six new songs in songs/ already show in practice and every song picker (the list is read from the folder). Checked that each charts cleanly: Before the Morning Breaks 105 BPM, Fluid Through the Fight 80, Green Up, Lock In 87, Level Select 110, Submerged Score 112, Supersaw Sunrise 112.
- **Menu music:** After-hours Entry plays first, then Level Select, Submerged Score, Supersaw Sunrise and Queue Lights in a shuffled order, round and round (it used to be just After-hours Entry and Queue Lights). The same rotation plays on the jam floor between games, under Watch bots and between songs at a party.
- **Arcade / event center "try a game" tours:** the 60 s tryouts play After-hours Entry or one of its three variations instead of any random song.

## v1.82.836 — Free dance: jumping doesn't turn your back
- Free dance with any dance style: face left or right with the stick, then flick it down-and-up to jump. You jump still facing the way you were. It used to turn your back every time, because the flick up also counted as "face up the screen".
- Pushing and holding the stick up (not a flick) still turns you to face away, as before. After a jump the stick turns you again once it has come back to the middle.

## v1.82.835 — Practice menu: games in their own box
- Practice → the games screen: the kinds (Rhythm, Dance, Ride & race, Water, Team, Party) sit on top, and that kind's games sit below them inside their own gold-bordered box, so the two rows are easy to tell apart.

## v1.82.834 — Practice menu: pick a game, then its settings
- Main menu → Practice (or Start game / Dance): **screen 1 is just the games.**
  - The kinds of game sit on top in a 3-wide grid (Rhythm, Dance, Ride & race, Water, Team, Party).
  - That kind's games sit below as big buttons, two across. The game you last played is highlighted.
- **Tap a game → screen 2** shows that game's name with a **◀ Games** button, then the song list, song from computer, Add YouTube songs, countdown, level, song effects, team size, game length, maps and Chart, with a big full-width **Start round** at the bottom.
- ◀ Games (or Esc / B) goes back to the games; Esc on the games screen closes the menu.
- Opening the menu from its buttons always starts on the games. When a round ends and the menu comes back by itself, it stays on that game's settings so you can play again quickly.

## v1.82.833 — Beat Battle name sweep
- Beat Battle's top bar says **RED · PUSH THE AMP →** (BLUE: ← PUSH THE AMP). It said PUSH IT, the game's old name.
- Every player-facing title, menu, picker and card already said Beat Battle. This sweep renamed the last "Push the beat" / "Push it" left in the code notes and server comments, so the old names are gone from the code.
- Gameplay lines that say "push the amp into their end" stay, since that's what you do. Old entries in this file keep the names they had at the time.

## v1.82.832 — Charts: half-time fix, swing, YouTube songs on the new builder
- **After-hours Entry** now reads **109 BPM** (it read 218, so Hard and Expert were twice as dense). Any song detected above 170 BPM is halved, keeping the every-other beats on the stronger hits. The other five songs are unchanged (Dip 100, Queue Lights 109, Deep 808 Groove 80, pixels in the sky 100, Weightless Depths 102.6).
- **Swing:** a swung song (the off-beat 8th lands two thirds of the way through the beat) is detected, and its off-beat arrows go on the triplet instead of halfway. Tested on a made-up swung drum loop (arrows at 0.67 of the beat) and a straight one (0.5). None of the six songs in songs/ swings, and none get flagged.
- **Saved YouTube songs** use the new chart builder now:
  - New saves keep the 16th-note grid.
  - Older saves get a grid rebuilt from the rhythm envelope they already have, a bit less sure of kick vs snare.
  - The "analysis is from before the new chart builder" note shouldn't appear any more.
- **Server change (the YouTube song store checks the new grid field): redeploy Render.**

## v1.82.831 — The portable couch works on the jam floor
- Get the couch from the prize counter, then use it on the jam floor (bag → Put down / pack up, or the quick slot): it goes down where you stand and you sit in the middle seat.
- Anyone who stands still on one of the three seats sits on it. Practice dancers wander over now and then, flop on a side seat for 10–20 s and get up again. Nobody gets nudged off a seat by the personal-space push.
- Walk off to get up; use it again to pack it up. Everyone in a room sees your couch (one per person; it hides during games).
- **Server change (the couch is a new jam floor item): redeploy Render.**

## v1.82.830 — Exit game is in the menu
- In any practice game (Beat Battle, dance games, karts…) the pink ✕ EXIT button in the top left corner is gone. Tap the key button (or Start / Esc): **✕ Exit game** is right under Resume, and it ends the game the same way.
- In a room, the same menu item ends your game (it was "Leave this game", at the bottom).
- Free dance's WIDE / NEAR buttons sit just right of the key button now (they used to sit right of the EXIT button).

## v1.82.829 — Beat Battle swings: trails and depth
- Beat Battle with a melee hero (Roadie, Blade dancer, Bouncer, Punk, Pit boss…): each swing leaves a short white streak over the path the weapon just swept. It fades in about 0.2 s, and only shows while the weapon moves fast, so aiming and standing still leave nothing.
- Depth while swinging: a weapon swung up the screen (away from you) goes behind the body and gets a little shorter; swung toward you it shortens too, as it did already.
- To turn the trails off: run `localStorage.uk_bb_trails="0"` in the console (say if you want a menu switch).

## v1.82.828 — Art studio: Approve & add to the game
- **One-time setup on Render** (Environment tab): add `GITHUB_TOKEN`, a fine-grained GitHub token for BoweGraal/Unholy-Keys only, with *Contents: Read and write* and *Pull requests: Read and write*. Then redeploy.
- In the art studio, open a piece with a submission. As the owner you get a third button, **Approve & add to the game**. It approves the latest submission, then the server commits that PNG to the repo:
  - art slots → `Assets/slots/<id>.png`, and the id is added to `Assets/slots/manifest.json`
  - other art → `art/<section>/<key>.png`
- Everything goes on the **art-studio** branch with one pull request ("Art from the studio") kept open for it, which opens in a new tab. Nothing reaches the live game until you merge it.
- Only the owner can use it: the server checks your sign-in with Supabase and your role in the studio team. Without the token set, the button says the server has no GITHUB_TOKEN.

## v1.82.827 — Own art for four synth instruments
- Pick each of these and play a few notes; each should look like nothing else in the game:
  - **Lead: Square:** a little orange monosynth with a green scope behind it drawing a square wave (faster on higher notes).
  - **Lead: Calliope:** a red-and-gold circus calliope with a row of brass steam whistles; the whistle for the note puffs steam. (It used to be the church organ's pipes.)
  - **Lead: Charang:** a synth guitar, a dark wedge with cyan and pink neon trim and three pads that light as you play. (It used to be the metal guitar.)
  - **Synth Bass 1 and 2:** a short silver keyboard with a bass box beside it: six big knobs and red step lights running along it. (It used to be the plain synth.)
- NES Square, the pads and Church Organ keep their old art.

## v1.82.826 — Someone leaving a hosted Beat Battle gets a stand-in bot
- Host a room with room bots OFF, start Beat Battle with 2+ people, and have one leave mid-match (close the page, or a couch player holds View/Share to leave): a bot named 🤖 <their name> takes their place: same team, hero, health and spot. Their team sees "<NAME> LEFT · A BOT TAKES OVER". The stand-in leaves when the match ends.
- With room bots on, nothing changes (the room's fill bots already cover it).
- **Server change: redeploy Render.**

## v1.82.825 — Soccer Kart in Watch bots keeps going
- Main menu → Watch bots → Soccer Kart, 1-minute matches: every match now ends when its clock hits 0:00 and the next one starts. Before, only the first match could ever end; from the second one on the clock sat at 0:00 forever.

## v1.82.824 — Ski on the TV and performer screen
- Host a room and start Ski, then look at the performer view (or a TV link):
  - The start at the top of the run is a wooden deck with railings and a red START banner (it was a big dark checkered box).
  - The camera follows the leading skier down the run instead of staying at the start, and there's no stray skier for the TV itself.
  - The live board sits under the corner Jumbotron instead of on top of it.

## v1.82.823 — Bots keep their space on the jam floor
- Practice or a room with bots, between games: the bots walk around without standing on top of each other or on you. If someone is on their spot they stop a body's width away and soon walk somewhere else.

## v1.82.822 — Raver bot heals properly
- Beat Battle with a Raver bot on your team: she puts her Glow ring on you (or whoever's most hurt in reach), even from several tiles away, and keeps tossing glow sticks at hurt teammates whether or not an enemy is near (about 600 healing in 10 s on one hurt teammate in the sim).
- Playing the Raver yourself: aiming the Glow ring at a teammate further than 3 tiles away now lands on them (it used to drop on you).

## v1.82.821 — Shop exit mats
- Arcade, Garage and Stage shop: the mat you come in on says EXIT. Stand on it and tap Look (it says Exit), or walk off it and back onto it: back to the jam room.

## v1.82.820 — Resting stances + prop tracking line
- Beat Battle: stand still for half a second and your hero eases into their own rest pose (move or attack and it snaps back out):
  - Ready to strike: Blade dancer (daggers up, low and wide), Drummer (sticks up), Resonator (fork raised), Pyro tech (sparkler raised), Punk (lance levelled, wide), Bassist (maul cocked), Pit boss (amp-gun up), Conductor (baton poised), Lighting tech.
  - Braced: Bass drummer, Bouncer (wide, low). Relaxed: Bard (axe-lute lowered), Roadie (wrench hanging), Singer (mic easy), DJ (nodding), Fairy, Raver, Keytar, Shane.
  - The weapon breathes slightly while resting.
- Beat Battle: a held weapon pointing down the screen (towards the camera in this view) looks a little shorter.
- Motion capture: once an object is locked on, the camera picture shows a yellow line along it (pink for the 2nd), with dots on its ends, like the blue skeleton, so you can see how it's tracked.

## v1.82.819 — Detect prop: confirm, and a 2nd prop
- Motion capture → 🎯 Detect prop → 5 s countdown → what it found lights up GREEN on the camera picture: ✓ Confirm / ↺ Try again / ✕ Cancel.
- After Confirm: ＋ 2nd prop (dual swords, two sticks) runs the same thing for a second object (lit up PINK), or Done.
- With two objects: the weapon in your other hand follows the second one (the Blade dancer's second dagger, the Drummer's other stick, or a copy of any other hero's weapon).

## v1.82.818 — Swings that feel 3D (motion capture)
- Behind / in front: reach back behind your body (wind-up) and the weapon goes behind the character's body (heroes: the arm too); bring it across in front of you and it's drawn over the body.
- Foreshortening: point the weapon (or your forearm) straight at the camera, or away: it gets shorter, like it's coming out of the screen; side-on it's full length. With Detect prop, your object's own length drives it.
- The weapon stays in the hand that's reaching, counting reaching towards the camera too.
- ✨ Trails button (off to start): a pale streak along the path the weapon just swept on fast swings. Remembered.

## v1.82.817 — Knees bend in squats (for real this time)
- Motion capture, facing the camera, squat: regular characters' knees bow out past the shirt (strongly in a deep squat), heroes with legs (e.g. the Bouncer) bend at both depths. A real squat moves your knees out a little too, which used to switch the bend off.

## v1.82.816 — Overhead swings don't turn you round
- Motion capture (any hero, e.g. the Bouncer): raise your arms and swing down in front of you: the character keeps facing the camera with the arms in front (your arms hiding your face used to make it think you'd turned your back, so the arms went behind the body).
- Turn your back to the camera for real: the character still turns round.
- Same for camera dance in the jam room.

## v1.82.815 — Held weapons swing with you
- Motion capture → any hero's weapon, no object colour picked: the weapon sticks straight on from your forearm, in the hand that's reaching out: arm down = pointing down, arm out = pointing out, arm up = pointing up, swinging round as you move (it used to sit at one flat angle).
- With an object detected (Detect prop): only that colour near your hands counts now, so a wall or couch of the same colour can't pin the weapon's angle; it follows the stick you're holding.

## v1.82.814 — Bag opens on its categories
- Open the Bag: under your character and quick slot, a grid of category tiles (Instruments, Dances, Clothes, Fishing, Lumber, Mining, Tools, Items, Gear, Tokens & keys), each with a picture and how many items, empty ones dimmed. No items on this page.
- Tap a tile: that category's items open, with "← Bag" to go back to the tiles.
- Anything that opens the bag on a set category (e.g. Gear from the jam room) still goes straight there.

## v1.82.813 — Punk and Raver buffs
- Punk (Road Warrior): mic-stand thrusts 26 / 26 / 42 (were 24 / 24 / 38), about 58 damage a second; Feedback super 90 damage and a 1.2 s stun (was 60, 1 s). The Obsidian lancer (single player) is unchanged.
- Raver (Pulse): Glow toss heals 28 / hurts 18 (was 24 / 14); Glow ring heals 9 a second (was 6); Rave heals 24 a second (was 20). Light trail unchanged (it works: about 90 healing to a teammate following her for 4 s).

## v1.82.812 — Resonator buff
- Beat Battle as the Resonator (Bassline): the swing hits harder (26, was 22) and reaches a little further (2.2 tiles): about 87 damage a second held, the most of any close-range damage hero.
- Tune up 95 (was 70), Frequency dash 55 (was 40), Resonance 45 per wave (was 30; 225 over all five). The hero info shows the new numbers.

## v1.82.811 — Camera stops freezing on open
- Motion capture on iPhone: Camera on → the picture keeps moving (the watchdog from 1.82.810 restarted a working camera every few seconds, because an iPhone's live-video clock doesn't tick; it now counts real camera frames, and only reopens once if none come for 4 s).
- With 0.5×, the front camera opens the front ultra-wide lens again (the setup that worked); Flip front ↔ back still works, letting the old camera go first.

## v1.82.810 — Camera watchdog
- Motion capture / camera dance: if the camera picture ever stops moving, it's nudged to play after 1.5 s, and if it's still stuck after 3 s the camera reopens by itself ("The camera picture got stuck: restarting it..."), up to 3 times a minute.

## v1.82.809 — Camera opens on the front, no freeze swapping
- Phone: motion capture opens on the front (selfie) camera every time, even if a camera was picked from the list before.
- Flip back → front → back several times: the picture keeps moving each time (there's a short blink while it swaps). Back with 0.5× uses the back ultra-wide.
- Same for camera dance in the jam room.

## v1.82.808 — Back camera and Flip work again
- Motion capture on an iPhone with a front ultra-wide camera: ⇄ Flip goes front ↔ back again; with 0.5× on, the back camera uses the back ultra-wide lens and the front uses the front ultra-wide (it used to always grab the front ultra-wide).
- Same for camera dance in the jam room.

## v1.82.807 — Motion capture: jitter guard
- Stand still in motion capture / Party / camera dance: your character holds still instead of trembling (about half the wobble).
- Move for real (raise an arm, kick, turn): it still follows straight away (a big move lands in about a tenth of a second).

## v1.82.806 — Motion capture zoom + leg guard
- Motion capture: 🔍 button next to 0.5×: tap to draw your character at 100% / 80% / 60% / 45% (remembered). Party mode follows it too.
- Leg guard: with the phone too high (feet cut off at the bottom, or knees/feet blurry), your character's legs stand straight under the hips instead of tangling; step back / prop the phone lower and they pick up your legs again after a moment (no flicker). Same for camera dance in the jam room.

## v1.82.805 — Motion capture: every hero's real weapon
- Motion capture → the weapon list now has every hero with a weapon (18), each drawn the way Beat Battle draws it:
  - Bass drummer: his big drum carried at the waist, with mallets (was an old gold cymbal disc).
  - Bassist (bass guitar), Fairy (harp) and Shane (guitar) are in the list now, with their own art.
  - The rest (Bard's axe-lute, Punk, Resonator, Raver, Pyro tech, Lighting tech, Drummer's sticks, Blade dancer's twin daggers, DJ, Keytar, Singer, Roadie, Pit boss, Conductor) unchanged.

## v1.82.804 — Blade dancer holds twin blades
- Motion capture → Blade dancer's weapon: a dagger in each hand. The one in your object's hand turns with your object; the other points along that forearm (down by your side, out, overhead).
- Beat Battle as the Blade dancer: two daggers too (one per hand), matching her "Twin blades" attack.

## v1.82.803 — Knees bend when you squat facing the camera
- Motion capture / Party / camera dance: face the camera and bend your knees or squat: your character's knees bow outwards (more the lower you go) instead of the legs just getting shorter and straight.
- Side on, knees still bend forward the way yours do (unchanged). Heroes with legs do the same; robes stay robes.

## v1.82.802 — Turning the phone never stretches the picture
- Motion capture / Party: turn the phone sideways and back (rotation lock off): the room and characters keep their shape both ways (they came out stretched wide, then stretched tall).
- Every page: turn the phone while in the jam room, an instrument, a minigame, the story, a shop: the picture re-fits within a second, never stretched or squashed.

## v1.82.801 — Party turns sideways even with rotation lock on
- iPhone with rotation lock on: Motion capture → 👥 Party (allow "Motion & Orientation" if asked), then turn the phone on its side either way: the room, the buttons and the camera picture turn to stand upright, and the body tracker reads the turned picture, so people standing up are tracked properly (no more phantom extra person).
- Turn it back upright: the page goes back to normal.
- With rotation lock off the phone turns the page itself, as before.
- The 👥 Party button stays on screen even with the long camera name in the button row.

## v1.82.800 — Party mode sideways
- Motion capture → 👥 Party with the phone on its side: the title bar hides, the camera picture is small and landscape-shaped in the corner, one row of buttons (Camera, Flip, 0.5×, Party), and the dance floor fills the rest. Characters are sized to the floor, feet never under the buttons.
- Upright still works (small camera picture, bigger floor than before).
- Normal motion capture on a phone on its side: the camera picture is landscape-shaped too.

## v1.82.799 — Motion capture: 👥 Party
- Motion capture page → 👥 Party (turns the camera on if it's off). Get 2–4 people in view, feet too: each gets a random character that copies their moves.
- Walk around: your character moves left / right where you walk, and gets bigger / lower as you come towards the camera, smaller / higher as you step back. Further people are drawn behind nearer ones.
- Someone leaves the picture: their character goes after a second; a new person gets a new random character.
- Recording, props, Moves and the timer are hidden in Party; tap 👥 Party again to go back to normal.

## v1.82.798 — Back on the floor after Beat Battle
- Finish a Beat Battle (or any minigame) near the top or edge of its map: back in the jam room you land on the dance floor, not up on the stage wall (same for everyone else in the room).

## v1.82.797 — Performer, garage and story saves follow your account
- Signed in: level up as a performer / buy something in the Stage shop / change your kart rims on one device, then open the game signed in on another: it's all there (performer level, golden / pink / blue notes, owned instruments, shop and garage buys, kart kit, story progress, stage name and performer look).
- Each device reloads once after this update while it merges with the account (no progress lost: the higher level and everything bought on either device are kept).

## v1.82.796 — One walking pace and personal space on every screen
- Walk the venue floor on a PC and on a phone (landscape and portrait): you cover the same distance for your character's size, about 67 of their pixels a second (test: 135 character pixels in 2 s on 1440×800, 844×390 and 390×844). Phones no longer walk slower.
- Personal space is about a body's width on every screen.
- Neither changes with NEAR / WIDE or pinch zoom. Tune → Walk speed still works (0.14 = the old PC pace).

## v1.82.795 — Kart rims sit inside the wheels
- Put rims on in the Garage and drive round / watch the kart on the lift: each rim is a hub inside the side of its tyre, with a little centre cap, and it turns with the kart.
- A rim only shows on a wheel whose outside you can see (the far-side wheels show none). Head-on and from behind, none show.
- Neon rims pulse brighter / dimmer instead of glowing outside the wheel.

## v1.82.794 — Bag: your character fits its box
- Open the Bag / Inventory: the character in the top-left box shows head to feet (the feet used to be cut off), hats and crowns too.

## v1.82.793 — Handheld console: smaller, turned round
- Play any Chiptune instrument on stage / in the venue: the handheld is about hand-sized (the shirt shows around it) and the crowd sees its back (grey shell, cartridge on top, battery cover), since the screen faces the player.
- While notes play the top edge glows green and the cartridge label lights, and the thumbs pump.

## v1.82.792 — Couch players leave with Start
- Practice Beat Battle with a 2nd controller joined: on P2's pad press Start → their panel shows RESUME / LEAVE GAME (up/down or stick, A picks, B or Start closes). The game ignores their buttons while it's open.
- LEAVE GAME: back to one screen, "P2 LEFT · A BOT TAKES OVER", and a bot (BOT P2) carries on with P2's fighter from where they stood, same team, so the teams stay even.
- The join box says "START: LEAVE" (holding View no longer does anything).

## v1.82.791 — Four note colours + the Stage shop
- Menu → Shop: the top line shows golden / pink / blue / purple notes. Four shops: Instrument shop, **Stage shop** (new), Arcade, Garage.
- **Golden** (performer levels, music only): instruments + the Stage shop. Each level now just pays golden notes (2 on "extra" levels); the level-up card says LEVEL N! + the notes.
- **Stage shop**: walk to Effects / Powers / Stage looks. Prices 1–3 golden notes. "Coming soon" items say Soon. Buying Fog etc. unlocks it on the instrument page's show panel (locked ones show their price, and tapping says buy it in the Stage shop).
- An older save keeps every effect / power it had already reached by level. Golden notes spent at the prize counter / garage before today come back, and those items stay yours.
- **Pink** (rhythm + dance rounds: win = 1 note, otherwise 1 every 3 rounds): Arcade prize counter, now 1–4 pink notes, no level locks. The capsule machine has every prize from the start.
- **Blue** (Mars Rally, kart flag, kart soccer, same rule): Garage.
- **Purple**: one per Beat Battle main level. Shown, nothing to buy with it yet.
- Owner account: everything still free.

## v1.82.790 — Free dance: same size in NEAR, L1 / R1 on a controller
- Free dance, NEAR: you're the same size as the other dancers (you used to be drawn bigger on top of the zoom).
- Controller in free dance: L1 / LB = next dance style, R1 / RB = next move (Basic / Clap / Point...). No turn buttons: the L stick faces you every way. Y and B do nothing in free dance now.

## v1.82.789 — Practice game length: standard 4 min
- Practice panel → Game length shows 3 min / 4 min (default) / 5 min / the whole song. No more 60 s / 90 s.
- Pick 5 min, close and reopen practice (or reload): still 5 min.
- A song shorter than the length plays whole. "Try a game" from the event center is still a short 60 s taste.

## v1.82.788 — Space no longer drops while holding Space+D
- Phone, hold Space and D with one hand and play arrows with the other for a whole song, wiggling the held fingers a bit: it stays Space+D the whole time (Space used to drop out on its own).
- Lift D: back to Space. Lift both: back to root.

## v1.82.787 — No standing on people, karts bump
- Jam floor: walk straight into someone → you stop at their shoulder and slide round them; can't stand on top of anyone. Two people landing on the same spot ease apart on their own.
- Kart race: drive into another kart → you bounce off with a spark and a buzz, no driving through.
- Kart soccer / kart flag: ram another kart → you bounce off and lose speed (never pushed into a wall).

## v1.82.786 · Phone instrument: Space + D holds
- Holding Space and D together no longer drops D on its own: on a touch screen the zones follow the fingers actually on the column (the touch list), so a stray cancel / lost-capture from iOS can't lift a finger that's still down.
- Check on iPhone: hold Space, add D, keep both down for a few seconds while playing the arrows: stays Space+D.

## v1.82.785 · Phone instrument: 3 and 4 fingers (no option)
- No Slide / Count button; the zones look and work as before. New: 3 fingers anywhere on the left column = Space+E, 4 fingers = Space+3. 1 and 2 fingers unchanged (D + Space = Space+D).

## v1.82.784 · Phone instrument: count fingers
- ⋯ row → "☝ Slide" / "✋ Count" (remembered). Count: the number of fingers on the left column picks the notes: 1 = the zone it's on (Space or D), 2 = Space+D, 3 = Space+E, 4 = Space+3. E and 3 hide; D and Space fill the column. Slide works as before.

## v1.82.783 · Picker keeps its place
- Instrument picker: tapping a version (or a sound, or a filter on the same list) keeps you where you were scrolled instead of jumping to the top. Prev / Next and going into another instrument still start at the top.

## v1.82.782 · Dulcimer split into 7 instruments; picker "All families"
- The Dulcimer was 7 instruments in one. Now: Dulcimer, Sitar, Banjo, Shamisen, Koto, Dan Tranh, Strumstick, each its own instrument (and anyone who bought the Dulcimer still has all of them). New art: koto (long pale board, white bridges), dan tranh (slim red lacquer), strumstick (narrow box body, 3 strings); the dulcimer is now a trapezoid.
- Instrument picker: a family row first (All families, Woodwinds, Strings...), so "All families · All collections · All types" really is every instrument (before, it stayed inside the family you came from without saying so).
- 53 instruments, no two drawn the same.

## v1.82.781 · Every instrument its own art (no doubles)
- 15 new instrument drawings, so no two instruments look the same: oboe (slim black, cane reed), recorder (ivory, beak), shanai (dark wood, brass bell), shakuhachi (bamboo), viola (bigger, darker), string ensemble (violin + a cello and music stands behind), brass section (trumpet + horns on stands), xylophone (pale bars, X frame), marimba (dark bars, long resonators), vibraphone (silver bars, gold resonators with spinning fans, pedal), harmonium (bellows), clavinet (red top, X stand), celesta (gold-trim cabinet), orchestra hit (80s sampler with a green-screen monitor), FX sounds (an effects rack, knobs and lights).
- Check: pick each one in the picker / jump on stage with it.

## v1.82.780 · Shanai is its own instrument
- Shanai / MK Shanai are no longer versions of the Oboe: their own instrument (Shanai, 2 versions). English horn stays with the oboe (it's the alto oboe). Oboe: 5 versions.
- Anyone who bought the Oboe still has the Shanai.
- The instrument page's subtitle names the instrument (Oboe - Woodwinds), not the art it's drawn with (it said Clarinet).

## v1.82.779 · Phone instrument: Space + D with two fingers
- The S+D zone is gone. Hold D and SPACE at the same time (thumb + finger) for the Space+D notes; both light up. Lift one and it's that one alone.
- D and SPACE are the big zones now (about 1.8× the height of E and 3).
- Any number of fingers on the zones work; otherwise the zone touched last wins.

## v1.82.778 · Bag instruments + owner unlock
- Bag → Instruments: "All" (opens the picker of every instrument on the phone instrument) then each instrument you have, named. Each one: "Play it on stage" (jumps on stage with it) and "Quick slot" (the quick slot button plays it on stage).
- Owner unlock: signed in (not as a guest) to the account the art studio lists as owner, everything's unlocked for testing on that device: top performer level, free golden-note buys (garage, arcade, shop), every hero at the top of its rewards track, Beat Battle level 50, every bag item (stackables ×9), every instrument. Read-only: nothing is written into the save, so it never syncs into real progress. Signing out (or a guest) turns it off.
- Check: sign in on the venue with your account, open the bag: 48 instruments + All, gear, dances, everything.

## v1.82.777 · Menu: Dance
- Free dance, Camera dance and Motion capture are now one 💃 Dance button with three cards. While free dancing, its own controls show as before.
- Menu: Jump on stage, Dance, Rewards, Inventory, Shop, Start game, Leave practice, Close.

## v1.82.776 · Music guard: never two songs at once
- music-guard.js (venue, instrument page, charts): watches every song player (audio / video elements and Web Audio songs 25 s or longer, in the page and in game pages framed inside it). If two play at once it stops one: the higher priority wins (menu music lowest, a round's song highest), between equals the newest. A small toast says what it stopped; UKMUSIC.log / UKMUSIC.list() in the console for details.
- The menu music doesn't come back while another song plays.
- Sound effects, notes and voice chat never count.
- Check: start a practice song with the menu music playing → only the song. Start a second song somewhere → the first stops, with a toast.

## v1.82.775 · Mocap: Detect prop, View, melee attacks are swings
- 🎯 Detect prop (was Pick prop colour): a 5 s countdown with a yellow box in the middle of the camera; hold your object in it; it locks onto the most common bright colour there (skin left out). The button gets a stripe of that colour. Tapping the object in the camera view still works.
- ▶ View (was Use/Throw) next to the prop: plays the game's own animation of that move in the window top-left (tap again to hide).
- Melee attacks (Bard's Axe-lute etc.) are now "(swing)": the weapon in her hand, you swing it, instead of a "use" burst.

## v1.82.774 · Phone instrument: key signature picker
- Phone instrument: tap ⋯ then the key button (e.g. "C Maj"): pick any of the 12 roots and any scale (Major, minors, modes, blues, pentatonics, whole tone, chromatic). Same setting as the desktop Key / Scale menus; saved; the arrows re-map at once.
- The button follows the key when a song sets it.

## v1.82.773 · Mocap: moves to copy, legs fixed, laptop / PC cameras
- 📖 Moves: every hero's stance, attack, abilities and super played by the game itself (Animation lab, embedded top-left, slow / half / full speed). ▶ Watch, then ● Record mine: countdown, record, the cut is named after the move and tagged (target "lute.atk"); recorded ones get a ✓.
- Legs the camera can't see (feet off the bottom) stand straight under the hips at full length instead of going short and tangled; the message says to step back or use 0.5×.
- Laptops / PCs: the built-in camera works; with more than one (USB webcam) a camera picker appears and Flip cycles cameras (remembered). Camera dance too.
- Animation lab: &embed&lc=<fighter>&ls=<move>&lsp=<speed>&lz=<zoom> shows just the fighter on a loop.

## v1.82.772 · Mocap: your object becomes the weapon / shield
- Pick prop colour, tap your stick (or book) in the camera view: it's locked. The tracker now reads which way the object points (its long axis), so the held weapon swings exactly like your stick, in the hand that's holding it.
- Prop list: the hero's own gear (hg) follows your object; new "Any hero's weapon" group (every weapon, on any character, You included); new "Shield": in the hand holding your object, lifted to guard when it goes above your shoulders.
- The object's angle is saved in takes (26th number, propAngle).
- Needs Render redeploy (art.js).

## v1.82.771 · Mocap: hips sway / torso lean
- Motion capture + Camera dance: the upper body now shifts over the hips (up to 4 px each way) when your shoulders move over your hips, the legs stay planted: hip sways, leans, body rolls show. Not in side-on views.
- Saved in takes (25th number, "lean") and sent in Camera dance (19 numbers; old 18 still accepted).
- Needs Render redeploy (server accepts the 19-number pose).

## v1.82.770 · Art studio: draw / edit every asset (full screen too)
- Every asset in the art studio now has DRAW / EDIT under its reference (before, only the hair strips did): the base body, clothes, heroes, kart, tiles, items...
- Starts from your draft, else the latest submission, else what the game draws today. Pencil, fill (stays inside its frame), pick colour, any colour, eraser (or right-click); the art's own colours as a palette plus magenta team shades; undo; guide = the template underneath.
- ⛶ Full screen: each frame as a big panel (tabs 1..N / All; on a phone one at a time). Save draft (this device), Download PNG, Submit for approval, Edit in WonderPixel (accepts the full strip or N frames).

## v1.82.769 · Menu consolidated
- In-game menu: 🏆 Rewards (Hero rewards, Performer rewards, Kart rewards = garage, Prizes = arcade) replaces Heroes + Performer.
- Bag + Gear → Inventory (the bag; Gear tab's button says "Put it on" / "✓ On: take it off").
- Watch bots moved to the main menu (goes into practice and opens the watch settings).
- Menu is now: Free dance, Jump on stage, Rewards, Inventory, Camera dance, Motion capture, Shop, Start game, Leave practice, Close.

## v1.82.768 · Beat Battle map editor in Creator tools
- Main menu → Creator tools → Beat Battle map editor (bbmap.html). Before, only the host panel linked to it.

## v1.82.767 · CTF arena designer: taps land on the right row
- The map area changed height when the toolbar or the notes under it wrapped to more/fewer lines (no window resize), so the drawing got stretched and taps landed rows off (worse near the bottom). It now redraws at its real size.
- Check: paint along the bottom rows, the tile appears exactly under your finger.

## v1.82.766 · Walk speed default 0.14
- Default walk speed is now 0.14 room/s (was 0.33), Brian's tuned value. Tuning panel shows "Default 0.14".

## v1.82.765 · Mocap: hero moves as props, hero knees, 0.5x camera
- Motion capture: pick a hero, and the prop list shows her moves: her gear (held), and each ability. DJ: Records (throw), Turntable (drop), Sound shield / Bass drop (use). No coloured object needed; it sits in her right hand.
- Flick that hand hard to throw (records bounce twice), or tap the new Throw button. Throws are saved in the take and play back in the cut; the export carries them ("ev").
- Hero legs now bend at the knee (front view): knee lifts, squats, kicks.
- 0.5x button (mocap and Camera dance): zooms out when the camera has it. iPhone: only the back camera has 0.5x (Flip). Android: lowest zoom.
- Held weapons follow bent elbows (in Beat Battle too).

## v1.82.764 · Camera dance (live motion capture in the jam room)
- Menu → 📷 Camera dance → Turn the camera on. Prop the phone up, screen facing you, step back 2–3 m until your whole body fits.
- Your character copies your body live (arms with elbows, knees, head, turning all 8 ways); the view zooms in on you. A small camera box (top-left) shows your skeleton; ↻ flips the camera, ⇱ makes the box bigger, ■ Stop ends it.
- Everyone in the room (other phones, TV, performer) sees you dance (pose sent ~12/s). Only between games.
- Check: two phones in one room, one camera dancing: the other sees the same moves within a beat. Stop → the character goes back to normal for everyone.
- Needs Render redeploy (server relays "mc").

## v1.82.763 · Jam room gear
- Menu → ✨ Gear (or Bag → Gear tab → Use): wear one piece while hanging out in the jam room or free dancing. Everyone sees it (live, and anyone who joins later). Hidden during minigames.
- Laser hands (beams from your hands, arms up when idle, follow your dance), Glow sticks (one per hand, light trails), Roller blades (wheel sparks), Skateboard (ride it, stand on it while moving), Disco ring (neon ring at the waist), Boombox (held over your head), Spark trail, Note halo.
- Get them at the Arcade: capsule machine (laser hands, disco ring, note halo, spark trail) and prize counter (roller blades, skateboard for 1 golden note). Glow sticks and boombox you already own count.
- Also fixed: kart looks (Garage) now show for players who join after you.
- Needs Render redeploy (server sends gear + kit in the viewer list).

## v1.82.762 · Shop: can't get stuck off-screen
- Walkable rooms (instrument shop, arcade, garage, story rooms) now stay pinned to the visible screen even if the phone zoomed in or the page scrolled; the page behind can't scroll.
- Check on iPhone: open the instrument shop, double-tap / pinch around: the top bar (◀ Venue, Bag) stays visible.

## v1.82.761 · Shops: Arcade + Garage
- Menu → Shop opens a picker: Instrument shop / Arcade / Garage.
- **Arcade** (walk around): Capsule machine (1 prize token → crank turns, a ball rolls out and pops open with a random prize item; more prizes unlock with performer level). Prize counter sells the dance unlocks (lighter, fedora, zombie mask, light-up shoes) for 1 golden note each.
- **Garage**: Paint booth / Rim rack / Exhaust bench. 1 golden note per look, then swap freely. Your kart sits on the lift showing what's on. Others see your rims, trail and paint in Mars Rally (team games keep team paint).
- Check: no tokens → crank disabled. Buying spends a note (count drops). Kit shows on other players' karts (needs Render redeploy).

## v1.82.760
- Raver's **Glow ring** is now a neon disco ring spinning round the ringed player's waist: rainbow segments chasing round it, a white flash running round the front, the back of it dimmer, sparkles flung off. It replaces the small glow sticks, so it's obvious who it's on. The tether back to the Raver is unchanged.

## v1.82.759
- Motion capture: a **who copies you** menu (bottom bar): You, or any Beat Battle hero (by name, A–Z). It remembers your last pick, and saved moves record who was used.
- Heroes' arms now bend at the elbow too (drawHero), so mocap and dances can bend them. Heroes' legs still bend the old way (no knee placement on the hero rig yet).
- Tested with fake poses on the Bassist: flex, hands on hips, arms out.

## v1.82.758
- **Bots for the three newest heroes actually fight now.** Resonator and Raver bots had no moves at all (they walked around doing nothing), so a team with them felt like 1v1. Bot runs on a dummy: before → after.
  - **Resonator:** the 2-swipe loop up close, Tune up when someone's right there, Synth dash to close a gap, Resonance when 2+ are near. 0 → 19 swings.
  - **Raver:** keeps the Glow ring on the most hurt teammate in reach (or the tank), tosses glow sticks at hurt teammates (heal) or enemies (damage), Light trail when the team pushes in, Rave when it's busy or someone's low. 0 → 25 tosses, plus ring swaps.
  - Punk already had a bot (it fights once it reaches you).
- Every other hero's bot was checked the same way: all attack and use spells.

## v1.82.757
- **Beat Battle map editor (bbmap.html).** Linked from the host panel's Beat Battle page.
  - Tiles: wall, floor, red / blue base, red / blue spawns. Drag to paint.
  - Track: tap to add points (RED's end first), drag to move, double-tap to delete. **↻ Mirror track** keeps RED's half and adds BLUE's turned round. The track's lane is cleared of walls automatically.
  - Height: paint low / middle / high ground and mark ramps, then **⛰ Build cliffs** walls off every edge between heights except the ramps and the track.
  - Items: health packs, each team's swap pad (it picks one if you don't). Scenery: lamps (Mine look), kelp and bubble vents (Underwater look).
  - Look: Arena, Mine or Underwater. Size 16–90 × 12–70, Resize keeps what fits.
  - **Mirror ON** (default): everything you paint or place is copied to the other half turned round, with the team colours swapped, so the map is fair.
  - Undo (Ctrl+Z), zoom. **✓ Check** lists what's missing (bases, spawns, a track of 12+ tiles starting at RED's end, BLUE reachable from RED, every track point reachable) and shows the push time.
  - **Open:** the 3 built-in maps (as a copy to change), yours, and everyone's published ones.
  - **Save** keeps it on this device. **▶ Play it** opens a practice Beat Battle whose vote offers your map in Tug of war and Escort. **🌐 Publish** puts it in everyone's map vote, automatically. Run **supabase/push_maps.sql** once in Supabase first.
- The match vote's 3 cards now come from the built-in maps plus up to 10 custom ones: the host's own saved maps and the 20 newest published. The server checks every custom map before it's used (PUSH.clean).
- Tested: the editor (new map, painting, opening Sunken Reef, the height tools, the checks), and Play it → the vote showed the test map → an Escort game on it. Publishing and the online vote with custom maps are not tested (they need the SQL and the redeploy).

## v1.82.756
- **Beat Battle length is set by the clock, not the song:** Tug of war 4:00, Escort 5:00 (two halves of 2:15 + the 30 s sudden death). In a match, the host's 3 / 4 / 5 min sets the Tug of war length and Escort gets a minute more.
  - Match music: the queued songs play back to back, then random songs from the site's library when the queue runs out (or if there's none). At the final whistle the song fades out over 2 s. Host panel: "Play these, then random songs" / "Random songs from the library" / "No music".
  - The finale fireworks come in the clock's last 30 s, whatever song is on. The other song effects (chorus, drop) still follow the music.
  - Practice: the game runs 4 or 5 min and the song loops under it.
- **Every map plays both modes, chosen by vote.** Before each game of a match (and before a practice Beat Battle), a **VOTE: NEXT GAME** screen shows 3 cards for 12 s: a map preview, its name, TUG OF WAR or ESCORT with a one-line how-to, and the votes so far. Most votes wins; a tie or no votes picks among the leaders at random. It ends early once every player has voted. Right now the 3 cards are the 3 maps, each with a random mode.
- Tested in practice: the vote screen, picking Escort, and the escort game starting on the voted map with a 5-minute clock. The online vote (server) is not tested yet. **Needs the Render redeploy.**

## v1.82.755
- Motion capture: your character **turns all 8 ways** as you turn: front, front-left/right, side, back-left/right and back. It reads how your shoulders turn in depth, and uses your nose to tell front from back. It's sticky near the edges between two ways so it doesn't flicker. With your back to the camera, your arms and legs land on the right sides. Saved moves record the facing too.
- Tested with a fake 3D body turned through all 8 angles: each landed on the right way, and a raised arm stayed on the correct side of the screen. Side-on, the far arm hides behind the body. Not tested with a real camera.

## v1.82.754
- **New Beat Battle map: Sunken Reef** (underwater, 60 × 44, on the diagonal). RED's dome is top-left, BLUE's bottom-right.
  - Elevation: each base sits on a high terrace, and the reef steps down two rock cliffs to the deep trench in the middle (a wreck lies there). The sand gets darker the deeper it goes. Cliffs are solid with a face that drops to the level below; ramps have steps cut in. Each side has the track's lane plus four more ramps.
  - Coral heads for cover, kelp swaying, bubbles from vents, light rippling through the water.
  - Maps take turns in a match (Quarry Run → Deep Shaft → Sunken Reef). In practice, `?pmap=reef` picks it.
  - Diagonal track: the rails and sleepers draw along any angle now. Before, a slanted leg drew as a big grey box.
- **Escort rules (Sunken Reef): a true push map, not a tug of war.**
  - Half 1: RED attacks and pushes the amp from its own end all the way down the line; BLUE defends. Defenders on the amp only stop it (HELD), they can't push it back. Then everyone respawns fresh and they swap: BLUE attacks from its end.
  - Each half's clock is (game length − 35 s) ÷ 2, between 45 s and 2:30. 4-minute game: about 1:42 each. Past the clock the attackers keep it going while they're on the amp (3 s to get back on, up to 60 s more).
  - Both delivered it: **SUDDEN DEATH**. Everyone fresh, 30 s of tug of war, with the amp starting 75% of the way into the slower team's half (the faster team's head start; a dead heat starts in the middle). Push it into their end to win, or have it on their side when the 30 s run out.
  - Only one delivered it: they win. Neither: whoever got it further wins (equal: sudden death from the middle).
  - HUD: who's attacking, PUSH IT / DEFEND, the half's clock, the score to beat in half 2 (their time, or how far they got, marked on the bar). Banners for delivered, stopped, switch and sudden death. The rails light up behind the amp in the attackers' colour.
  - The song ending doesn't end an escort game: its own clocks do.
- **Swap zone bigger:** you can switch fighter anywhere in your base within 2.2 tiles of the pad (was 1 tile), shown as the base's floor lit in your team colour. It stops at the base's walls.
- Tested: rules simulated (both deliver → sudden death; one delivers → they win; neither → further wins), and a practice game on the reef with bots. **Needs the Render redeploy** (art.js + server).

## v1.82.753
- Motion capture: **elbows and knees bend.**
  - Arms follow your upper arm and forearm separately (flexing, hands on hips, arms bent up), and look shorter when pointed at the camera. They use the elbow bend the game already had (armL + bendL).
  - Legs: your knees are placed where yours are, so squats, knee lifts and kicks bend at the knee.
  - New in art.js: `st.kneeL` / `st.kneeR` = [x, y], the knee's spot from the hip in art pixels. The leg is drawn as thigh + shin to that knee, with the foot where legL / legLenL put it. Front and three-quarter views; mirrored for the left-facing ones. Free dances can use it too.
  - Saved moves now include the elbows and knees. Older moves play as before.
- Tested with fake positions: flex, hands on hips, knee up, deep squat, T-pose, arms up, jump, side-on. Not tested with a real camera.

## v1.82.752
- Motion capture tracks your **head**: nodding or headbanging bows your character's head (the same head drop and hair the Headbang free dance uses), with the mouth open at the bottom of a bang. Throwing it back tips it back (shows side-on). It learns your upright head in the first second or so. It's recorded in moves (older saved moves play with the head still).
- Tested with fake positions: upright 0.00, bowed 0.84, thrown back −0.36. Not tested with a real camera.

## v1.82.751
- Motion capture:
  - **Get-into-position timer** before recording: 3, 5, 10 (default) or 15 s. Your character keeps copying you live the whole time, so you can line up. It beeps on the last 3 seconds and when recording starts. Tap again to cancel.
  - **Cutter:** after a take (or ▶ on a saved move), a timeline shows where the movement is. Drag **Play** to scrub, **Start** and **End** to pick the part you want, or tap **[ Start here** / **End here ]** at the play point. **Play cut** loops just that part. **Save cut** stores it as a named move, and you can save several cuts from one take.
  - **⬆ Share** on a saved move opens the phone's share sheet, so you can send the .ukmove.json straight to Claude (or download it on a computer).
- Tested with fake body positions: countdown, record, cut 0.5–2.0 s, save (31 frames). Not tested with a real camera yet.

## v1.82.750
- **Motion capture (mocap.html, Menu → 🎥 Motion capture; opens in its own tab).**
  - Camera on: your phone camera watches you, and your character copies you live like a mirror (arms, legs, squats, jumps, stepping side to side, turning side-on or your back). A small camera view in the corner shows the tracked skeleton.
  - The body tracker is MediaPipe Pose (Google, free), loaded from a CDN the first time you turn the camera on.
  - **Record:** 3-2-1 countdown, up to 20 s. **Play take** loops it on your character. **Save** keeps it on this device under a name, and each saved move can be played, renamed, exported (.ukmove.json) or deleted.
  - **Props:** hold something brightly coloured (a neon ball, a coloured stick), tap **Pick prop colour**, then tap it in the camera view. It's tracked by colour and drawn as a sword, orb, glow stick or mic from your nearest hand. The prop is recorded too.
  - Flip switches to the back camera (someone else films you).
- Tested here with fake body positions fed in (standing, T-pose, arms up, one arm up with a sword, squat, jump, kick, side-on): the character matched each. **Not tested with a real camera.** The tracker can't load in this test setup, so the first real check is on your phone.
- Saved moves aren't used in the game yet (next: play them in free dance and the Animation lab).

## v1.82.749
- **Nightly sweep (tools/sweep/).** One command plays every mini game with bots on a desktop and a phone screen, checks the performer's view online for every game, runs the hero balance sim and bot matches, and writes a report with contact sheets. See tools/sweep/README.md.
- tools/dps-sim.js no longer crashes on the newer heroes (Punk, Resonator, Raver): it assumes a 450 ms attack and marks them as guessed.
- Found by the first sweep: the Big Sweep winner screen stayed over the next game if a new round started within 13 s. It now closes when any other game starts.

## v1.82.748
- **Every mini game ends with a leaderboard, and your row is marked.** The result box shows the top 5, then a ⋯ and your own row wherever you finished. Your row is gold, outlined, says YOU, and has a bouncing ◀ arrow. If you didn't score, you're still listed at the bottom as "no score". The performer and TVs don't get a YOU row.
  - Team games (CTF, Kart flag, Soccer Kart) now list every player's own points from the match under the team result.
  - The server sends every player's place (up to 40, was 10), so you show even in big rooms. Needs the Render redeploy.
- Tested in practice: a dance round, Roller rink and Soccer Kart.

## v1.82.747
- In any game (Key Quest mini games, show rounds, practice), the menu's buttons (Stage, Bag, Heroes, Performer, Shop) no longer show at the bottom. Games like the Roller rink aren't counted as "gaming" by the old rule, so "Stage closed (game on)" and "Bag" were showing there. Tested skate, step and mosh on a phone-sized screen: all hidden.

## v1.82.746
- Beat Battle: the amp cart's ring is twice as large (CART_R 2.5 → 5 tiles). Pushing, contesting, the push points and the overtime check all use it, so you can push or contest from twice as far. Bots use it too. Needs the Render redeploy (art.js).

## v1.82.745
- **Live board on the performer's game view and TVs** (every scored round; not free dance, CTF / kart games or Beat Battle). A slim strip on the right edge:
  - **Top 3:** each one's character dancing, name and live score. In Step dance and the 4-key highway, four little arrows light up in the colour of each hit (PERFECT / GREAT / GOOD / MISS) with their combo. Only the current top 3 send their hits, and only TVs and the performer get them. Bots don't send hits, so a bot's arrows light at random when its score goes up.
  - **Full standings** under it, scores counting up live; rows slide when places change, and a row flashes green when it moves up.
  - **Passes:** a green line pops up at the top, e.g. "▲ Sable passes Nyx · 1st".
  - The old top-left mini board is hidden in these views.
- Tested online against a local server: performer on stage, Step dance, two scripted players trading the lead; board, hits and pass lines showed. Needs the Render redeploy (the server relays the hits).

## v1.82.744
- **Performer ON (on stage in the venue): you now see every game.** Before, the host's own venue page stayed on the jam room during games (v1.82.658 kept you out of the game but showed nothing). Now the room's game view (the same view a TV gets) fills the screen behind your stage bar for every game round, and goes away when the round ends. Beat Battle keeps its own amp-cart ride (v1.82.742).
  - Tested online against a local server, performer host on stage, all 25 modes: step, aim, keys, keys4, mosh, skate, keepy, kart, walk, pipe, ski, ctf, kflag, fish, pond, dungeon, sweep, boats, swim, run, ball, dragon (game view shown), push (amp ride).
- **Stage bar on a computer:** with the controls shut it's a small box in the bottom-right corner (ON STAGE · Controls · Leave stage). Controls opens it as before.

## v1.82.743
- Host panel (Beat Battle match setup and the other game pages): the top bar with "← Games" and ✕ stays pinned while you scroll, so you can always get back to the game list. Switching games starts the panel at the top.

## v1.82.742
- Performer mode + Beat Battle: you ride the amp cart. The camera follows the cart with you drawn on top, no fighter controls, and your instrument bar stays up so you keep playing. The server no longer gives the performing host a fighter on a team (Render redeploy needed).
- Controller on stage during Beat Battle: the face buttons stay notes (Y no longer sends the ultimate / fullscreen key).

## v1.82.741
- After Soccer Kart / Capture the flag, the round result shows the final score and who won ("Red wins · Red 3 – 1 Blue", "Your team won!") instead of "Nobody danced this round." Other non-dance games with no scores say "Nobody scored this round."

## v1.82.740
- Controller on stage with an instrument: Y no longer blacks the screen out (it went fullscreen inside the stage frame). On stage A, B, X and Y now play the four arrow notes (Y = up), the same as the instrument page.

## v1.82.739
- Menu: when it's open it's solid (no see-through buttons, no fading with the rest of the controls).
- Free dance with a controller: the Back / Select button stops dancing. While you're on a controller the Stop button reads "STOP · BACK". B and Y still change the moves.

## v1.82.738
Beat Battle overtime fixed in practice.
- Before, the match ended the moment the song's audio finished, even with the losing team on the amp. Now the round waits while overtime is on (up to 2 min).
- Overtime bar (near the top): full while anyone from the losing team is on the amp. If they all die or step off, it drains to zero in 3 s (was 4 s), then the team ahead wins.
- Pushing the amp over the middle in overtime still wins it for the comeback team.
- Shows (rooms): the wait for overtime now also lasts up to 2 min (was 1 min). **Render redeploy needed** (art.js changed).

## v1.82.737
Road Warrior changes (Brian's notes):
- Stop sign: one tap and it's up straight away for 3 s, aimed where you aim, then it drops by itself (8 s cooldown). No holding.
  - It gives a small shield (60) for the same 3 s.
  - Hits from the front land on the sign and half the damage goes back to whoever hit him.
  - Shots (bolts, records, glow sticks and so on) bounce straight back at the shooter.
- Stage dive: a long run (1.5 s) the way you aim, faster than walking and slower than the old charge, lance out in front. You can steer a little. Everyone he runs into takes 28 and gets knocked aside (once each).
  - Press attack mid-run for a big thrust: 44, long reach.
- Mic-stand thrust: the stand now shoves out forward on every poke, further on the lunge.
- The carried sign (when it's not up) sits on his arm at his side.

## v1.82.736
Bag: your character and a quick slot. **Render redeploy needed** (server.js: the new "item" message, so others in the room see your trampoline).
- The bag now opens with your character at the top and an "Edit character" button. In a room it opens the character editor over the floor; Back or Save returns you straight to the floor.
- Quick slot: pick a usable item and tap "Quick slot". It shows in the dashed box at the top; "Take out" empties it.
- Jam floor: a yellow button with the quick-slot item sits above Menu. Tap it to use the item.
- Trampoline on the jam floor: it lands under you and lasts 20 s, blinking before it goes. Anyone standing on it bounces, and others in the room see it (after the Render redeploy). It's used up.
- Other items in the quick slot still work only where you can walk about (event center); on the jam floor the button says so.

## v1.82.735
The menu folds away.
- In practice and at shows, the right-hand button stack is now one "Menu" button at the bottom right.
- Tap it and the list (Free dance, Jump on stage, Heroes, Performer, Bag, Shop, Start game, Watch bots, Leave practice) pops open above it. The button becomes "Close".
- The menu folds away again when you pick something, tap anywhere else, or press Esc.
- During free dance the Dance/Stop button stays out. In games, the games' own controls show as before.

## v1.82.734
New healer for testing: Pulse (Raver), plus role names for all three.
- Role names: Road Warrior is the Punk, Pulse the Raver, Bassline the Resonator.
- Pulse is the fastest hero, on rollerblades: she eases into turns and glides on a little after you let go.
- Glow toss: heals the first teammate it hits (24) or hurts an enemy (14), and bounces off one wall.
- Light trail: 3 s of extra speed and a glowing trail behind her. Teammates on the trail heal and speed up.
- Glow ring: tap, aim at a teammate, let go (nobody there means it goes on her). It gives a slow constant heal (6 a second). A dotted tether runs back to Pulse and goes red near 7 tiles; past that the ring breaks. It can be moved again after 8 s.
- Rave (super): a 6 s flashing strobe floor round her. Teammates heal and speed up; enemies are slowed.

## v1.82.733
New damage hero for testing: Bassline (the Synth Fork).
- Resonant swing: hold attack for constant swipes, alternating over one shoulder and down, then back the other way. Every swipe rings pink or cyan. Swinging on the beat crits.
- Tune up: one huge swing with a big ring and knockback. On the beat it crits.
- Frequency dash: tap, aim, let go. He dashes up to 4 tiles and hits everyone he passes.
- Resonance (super): 5 shockwaves grow out from where he stood. The last one stuns.
- Damage numbers to tune: swipe 22 (every 0.3 s), Tune up 70, dash 40, Resonance 30 x 5.

## v1.82.732
New tank for testing: Road Warrior. (Bassline and Pulse are coming next.)
- Pick him in Beat Battle. He's a punk with a cyan mohawk and a studded denim vest; he holds a mic stand like a lance and carries a chrome stop sign.
- Kit (the Obsidian lancer's, reskinned):
  - Mic-stand thrust: poke, poke, lunge.
  - Stop sign: hold it up and it blocks the front.
  - Stage dive: charge where you aim.
  - Feedback (super): a line of pink and cyan blasts; the first one hit is stunned.
- Bots can play him too.

## v1.82.731
The Unholy five are no longer heroes: Cinder tortoise, Obsidian lancer, Ashcaller, Ashmender, Kilncaller.
- Gone from Your heroes, the Beat Battle hero pick, bots' picks, the rewards screen and the lab. The "Unholy heroes (test)" checkboxes are gone too (show setup, practice, watch).
- Kept as single-player elites and enemies: ART.PUSH.ELITES has their kits, and unholy.js still has their sprites.
- Art studio › Beat Battle: they're in their own group, "Elites & enemies (single player)", now drawn with their real sprites. Same keys, so any art status carries over.

## v1.82.730
WonderPixel in the art studio.
- Hair editor: new purple "Edit in WonderPixel" button.
- Until WonderPixel is built into the wonderpixel/ folder, the button says it isn't installed yet. Build steps are in tools/wonderpixel-bridge/README.md.
- Once it's there, the strip opens full screen in WonderPixel. Export › Send to Unholy Keys brings it back as one 160×22 picture or 8 frames of 20×22. It lands as a change you can undo and is saved as a draft; then Submit for approval as usual. Close leaves without changing anything.
- Tested with a stand-in editor that speaks the same messages; the real WonderPixel build hasn't been tested yet.

## v1.82.729
Prize tokens: 1 for getting to the end of a Minigame Music Show or Key Quest game, 1 more for winning it.

## v1.82.728
Prize tokens from shows and Key Quest.
- Minigame Music Show: when a show of 2+ songs finishes, you get 1 token for getting to the end and 1 more for winning, with a toast. It needs 2+ players in the standings. Not tested end to end (needs a real show).
- Key Quest: the end screen shows "+N prize tokens". 1 for getting to the end, 1 more for winning (practice against bots too). Paid once per game.
- Token and prize counter text now say where tokens come from.

## v1.82.727
Prize previews.
- Prize counter: every prize has a looping preview of your own character using it: the headset turning you into a hero and back, bouncing on the trampoline with an arcade-goer, the boombox, rope tricks, glow sticks, the toy car and helicopter going round you, the three of you on the couch. Dance unlocks play the real dance, cycling its moves with the name over the top.
- Prizes not in stock yet show their name, description and preview, greyed out, with "In stock at performer level N".
- Bag: picking a prize shows the same preview instead of the still icon.

## v1.82.726
More prizes, and free dances to win.
- Toy car (level 2): Drive. The controls move the car while you stand with the remote, and the camera follows it. It bumps into things and can't go more than about 170 px from you. E picks it up.
- Toy helicopter (level 6): Fly. It goes over everything, with a shadow on the floor and the rotor spinning. E lands it.
- Portable couch (level 4): Put down. You sit in the middle, your partner on the left, and the nearest arcade-goer walks over for the right seat. Walk to get up; E next to it sits you back down. Use it again to pack it up. (Walkable places only for now, not the show floor.)
- Free dances to win, in a new Dances tab in the bag: Lighter → Lighters up (level 0), Fedora → MJ (level 4), Zombie mask → Thriller (level 7), Light-up shoes → Shuffle (level 10). Until you own the item, the dance button is greyed with a lock and tapping it says where to win it. The game's random dance picks skip locked ones. Players with everything open (free) keep them all.
- Prize counter: in stock first, then "coming soon" in level order.

## v1.82.725
The prize counter (event center lobby, top right) and five prizes. Each costs 1 prize token; use them from the Bag while walking about.
- VR headset (stock from the start): Put on. You turn into a random Beat Battle hero for 10 seconds, with a poof at the start and the end. Reusable.
- Trampoline (from the start): Throw down. It lands under you, and anyone standing on it bounces for 20 seconds. Nearby arcade-goers run over and jump too, then go back to pacing. It blinks before it vanishes, and is used up.
- Boombox (level 3): held over your head, you rock out at 120 bpm. The speakers thump and notes fly out. Use it again to put it down.
- Jump rope (level 5): a skipping routine (skip, criss-cross, double under, side swing, run and skip). The rope goes over your head and under your feet; you can walk while skipping.
- Glow sticks (level 8): a rave routine (windmill, butterfly, figure eight, tracers, fan) with light trails.
- Holding one of the boombox, rope or glow sticks puts the others away.
- Prizes above your level show as "Coming soon · in stock at level N".
- Desk Items tab: each prize's token cost and stock level, plus the counter's three lines.

## v1.82.724
The bag (inventory), new inv.js.
- Event center, instrument shop, anywhere you walk about: a Bag button top right, or I. Esc / I / B closes it; you can't walk while it's open.
- Venue menu: new Bag button next to Shop.
- Tabs: Instruments (what you bought at the shop), Clothes, Fishing, Lumber, Mining, Tools, Items, Tokens & keys. Tap a slot for its picture and description; counts show on stacks.
- The event center prize (shirt + prize token) now goes in the bag. Anything from the old v723 save moves over by itself.
- Clothes: Wear / Take off (only marked for now, not drawn on your character yet).
- Fishing, lumber and mining items are in the catalog ready for those parts of the game. Test: UKINV.add('fish_bass',3) in the console.
- The bag syncs with your account. Fixed: signing in on a new device was also losing the higher main-level XP and the merged hero unlocks.
- Desk: new Items tab to rename items and edit their descriptions.

## v1.82.723
Story desk revision 1.
- Subway: the new longer talk (excited partner, the arcade that syncs to your music, bring your songs).
- The plaza: up to the doors, title card, the doors open and you walk in yourself.
- Lobby: a host in the middle ("!" over them). First talk: the raceway / arcade / VR line with the shirt + prize token, then "Alright, where to first?" and "Whatever you think." Talking again gives a short reminder.
- Arcade-goers pace about the lobby, arcade, raceway and VR room; walk up and Talk for a line (chat1..chat8, editable on the desk).
- Beat all three zones: toast for the Event Center shirt + 1 prize token (kept in uk_items).
- Desk: revision 1 shows as built; ticked-off lines show the game's text. New event center lines are on the Event center tab.
- Art studio: no more "permission denied for table studio_items" toast. Run supabase/studio.sql again in Supabase to fix the tracker itself.

## v1.82.722: Story & rewards desk (art studio tab 7); character no longer changes during the story
- New art studio tab: 7 · Story & rewards desk. It reads the words and numbers live from the game and lets you edit any of them:
  - Storyline: every spoken line and title card, scene by scene (subway, gig offer, turning it down, lounge, cabin talk).
  - Event center: the partner's and hosts' lines, each zone's welcome, each section's intro, every game's how-to (★ marks the tour games).
  - Rewards track: XP to reach each of the 30 levels, what each unlocks, its kind, the Applause-o-meter payouts, and tour XP per game.
  - A notes box per part, plus general notes, for new scenes and ideas.
- Edits are kept on your device. Changed fields show yellow with "was: …" and an undo.
- "Send revision N to Claude" copies a numbered WAS / NOW list plus your notes to the clipboard and saves it as unholy-keys-desk-rev-N.md. Paste or attach it in the chat.
- Progress: once the game's text matches an edit, it's ticked "✓ in the game". The Revisions tab lists each revision sent, with its status (sent / x of y in the game / built into vX). desk-log.json in the repo records which revision went into which version.
- The event center's spoken lines now come from one list in hub.js (HUB.LINES), so desk edits drop straight in.
- Story fix: the character maker stopped listening once the story starts. Space, Q and the arrows used during cutscenes were secretly restyling or re-rolling your character, which is why you turned into someone else by the cabin. A character already changed needs re-making once in New story.
- Check: art-studio.html#desk → edit a line → Send revision 1 → the text is on your clipboard and a .md file downloads.

## v1.82.721: Gig ends on its own at 2:00
- When the two minutes are up, the song stops, you come off the stage (no more playing), and "Take a bow ▶" counts down 4…1 and carries on with the story by itself. Tapping it still goes straight away.
- Check: let the gig run out. It should end and move on with no tap needed.

## v1.82.720: Gig fixes: one song, your instrument, no flashes
- Lounge gig: only your song plays. The menu music is off on the gig page, and the song can't start twice.
- You're on stage with the instrument you picked backstage (trumpet, bassoon or guitar), not whatever you used last.
- No flashes into or out of the gig talk: the venue goes black before leaving for the story, and the story page stays black until the cutscene is up (?gig / ?cabin / ?hub).
- Plaza scenes (gig offer, turning it down, the cabin talk): you two stand clear of the lamp post and above the black bar.
- Check: finish the tour, and the gig talk should come in cleanly. Pick Trumpet; you should be on stage holding the trumpet with just one song playing.

## v1.82.719: Big Sweep: slower walking
- In the Big Sweep you walk (and push the cart) at 60% of normal speed, so it's easier to line up with a shelf in the close-up shop. "Grab cart" auto-walk is slowed to match.
- Check: Big Sweep on PC and phone. Movement should feel controlled; tell me if it wants to be faster or slower.

## v1.82.718: Roller rink: steering can't trip you
- Tricks now come only from the trick controls: the trick wheel (touch), a controller's right stick, or the arrow keys. The move stick, WASD and the on-screen joystick only steer, so steering in the air never counts as a trick and never makes you bail.
- You bail only if you're still holding a trick when you land. An arrow you were already holding to steer as you took off doesn't count until you let go of it.
- The air hint says which controls do tricks, and the controller help says "R stick tricks in the air".
- Check on PC: jump holding D or the joystick and land, and you should land clean. Jump, hold ↑ (SUPERMAN), let go before landing for a combo. Hold it through the landing and you bail.

## v1.82.717: Free dance on the tour: you get the spotlight, second
- On the event center tour's 60 s free dance, the spotlight circle forms early. The first turn is at about 18 s, and you're always second, at about 37–52 s, so you get your 15 s in the middle. Normal practice and rooms are unchanged (random order, circle at about 30 s).
- Check: tour → Free dance. One bot goes first, then the spotlight should be on you with time to spare.

## v1.82.716: Event center: "double experience" intro, XP from every tour game
- First time in the lobby, your partner says: "This is that new arcade I told you about! They're giving double experience during opening weekend, let's go check it out!" Then she points out the three doors.
- Every new game you play on the tour gives 150 XP, doubled to 300 while it's opening weekend (until all three zones are done). It goes on the same level track as performing, so you unlock things as you go: level 1 Spotlight and Party lights, the extra golden notes, the Solo button at 4, and so on.
- Back in the room after a game: a "+300 XP (2× opening weekend)" toast, then "LEVEL n! Unlocked: …" for each level you went up. The tour panel shows your level, XP and the 2× XP badge.
- Check: new story → lobby (the line plays) → play Mars Rally → back at the raceway you should get +300 XP and "LEVEL 1! Unlocked: Spotlight and Party lights".

## v1.82.715: No flashing between the story cutscene and the event center
- When the opening cutscene ends, the screen goes black straight away and stays black while the next page loads. The venue page stays black (no main menu or practice floor showing through) until the event center is drawn, then shows it. The same for the lounge gig: black until you're on stage.
- Check: play the opening through to the end. It should be one cut from the cutscene to the event center, with no flashes.

## v1.82.714: Free dance on PC: sticks off your dancer, snappier WASD
- With a mouse, the two dance sticks sit out at the sides (just inside the move and dance lists) instead of in the middle over your dancer. They're smaller and see-through until you hover or use one. The hand rings sit above each stick, and the move name sits under them.
- WASD / arrows: a tap still sways you, but holding a key reaches the edge in about a quarter of a second (it was about 1.2 s), so walking starts almost straight away.
- Check: free dance on PC in Near view. Your dancer should be clear, and holding D should walk you right almost at once.

## v1.82.713: Hair editor full screen works on iPhone and iPad
- On a touch device: Save draft › Submit for approval and Done are on their own row at the top. The colours and tools are one slim row underneath that you swipe sideways (colour swatches only, no labels).
- New pair tabs: Front ↔ / Side ↔ / Back ↔ / Front · Back / All 8. On a phone it opens on one mirror pair at a time, as big as the screen allows: stacked upright, side by side when sideways. A tablet or computer opens on All 8.
- Each panel is sized to fill its box, keeping the 20 × 22 shape, and resizes when you rotate. Drawing doesn't scroll the page.
- Check: iPhone → art studio → a hair → Full screen. You should get big panels you can paint with a finger. Try the tabs and rotating, and the same on an iPad.

## v1.82.712: Hair editor: mirror pairs, paired layout, Save draft › Submit for approval
- Full screen lays the 8 frames out in mirror pairs: each column is a facing over its mirror (front-right over front-left, right over left, back-right over back-left), with front over back at the end. On a narrow screen the pairs sit side by side in rows.
- Mirror pairs (on by default): paint or erase a pixel in one facing and its pair gets the same pixel, flipped. "Copy right → left" and "Copy left → right" make a whole side an exact flipped copy of the other.
- 💾 Save draft › Submit for approval sits at the top, both in the drawer and in full screen. Drafts are saved on this device and come back the next time you open that hair. "Start over from the file" throws the draft away. Submit saves a draft first, then sends it for review (signed-in team only).
- Check: Spiky → Full screen. Paint on Right and Left should get it flipped. Save draft, reload, open Spiky, and your draft should be there.

## v1.82.711: Art studio AI reference as 8 panels matching the drawn strip
- The AI reference on each 8-frame hair page is now the same 160 × 22 strip as the drawn file above it: eight 20 × 22 panels (front, front-right, right, back-right, back, back-left, left, front-left), at the same scale, lined up panel for panel. The left-facing panels are mirrored. Download AI reference PNG gives the 160 × 22 file.
- Check: art-studio.html → Mohawk or Long. The two strips should line up column for column.

## v1.82.710: Art studio: AI reference on the 8-way hair pages too
- Each 8-frame hair (Short, Spiky, Long…) now also shows "AI REFERENCE · THE GAME'S CODE-DRAWN VERSION": the hair the game draws today, on the body from front, three-quarter, side and back. It's between the 8 frames and Touch up, with a Download AI reference PNG button.
- Check: art-studio.html → Spiky. The AI picture should sit under the 8 frames.

## v1.82.709: Jumbotron controls on stage; key panel never behind the big screen
- Stage controls (PC bar; ⋯ More on a phone) have two new menus:
  - Screen: colour wash / starfield / dark / off (raised).
  - Effects: Rings + EQ / Rings / Equaliser / Notes only.
  - Your notes always show. In a room everyone sees your choice (server message stage-jt, needs the Render redeploy). It's remembered for next time.
- The key panel (SPACE D E 3 + arrows) is placed from where the big screen actually is on the page, so it sits beside it, never behind it.
- Check: on stage → Controls → Screen: starfield, Effects: Rings, then play. In a room, a second browser should see the same.

## v1.82.708: Jumbotron shows your notes and its own effects when you're on stage
- Anyone on stage (you, or other players who jumped up) now drives the Jumbotron. It comes down (unless it's set to Up) and shows the note roll of what's being played. Before, it only did that for the room's performer.
- With no video on it, the Jumbotron has its own show behind the notes: a slow colour wash in the colour of the latest note, rings out from each new note, twinkles, and an equaliser along the bottom that jumps with the notes.
- Check: practice or a room → Jump on stage → play. The big screen should light up with your notes and the effects.

## v1.82.707: One button to switch Arrows / White keys / All keys
- On stage, one button cycles how you play: ⬆ Arrows → ♫ White keys (in your key) → 🎹 All keys (piano) → back to Arrows. It's the Arrows button in the controls bar, then the same button on the keys strip.
- All keys on a computer keyboard: the black keys are on the row above (S D, G H J, L ; and 2, 4 5 6, 8 9).
- Check: on stage → Controls, press the button three times and you should go through all three and back.

## v1.82.706: Stage keys on PC: bigger, and your computer keyboard plays them
- On a PC, the stage Keys strip is tall (about 230 px instead of a thin bar) and shows 19 keys.
- No MIDI keyboard needed: Z X C V B N M , . then Q W E R T Y U I O P play the strip left to right. In key goes up the scale; Piano plays the white keys. Each key shows its letter. Chords work, the keys light up, and - / = move the octave. While the strip is up those letters play notes instead of the game's own keys (E, etc.).
- Check: practice → Jump on stage → Controls → Keys. Press Z and Q together and you should get two lit keys and two notes.

## v1.82.705: Practice stage: you're centre stage, with the key panel on the wall
- Practice, on stage: the stand-in performer at the piano is gone. You stand centre stage at full size, holding your instrument.
- The key panel (SPACE / D / E / 3 + arrows) shows on the back wall while you're on stage in practice, and lights up with the keys you're playing, the same as for a live performer.
- Check: practice → Jump on stage. You should be in the middle. Play and the wall panel should light the keys.

## v1.82.704: Studio Vocal is the default sound, every time
- Every time you open the game (jam, studio, the phone instrument, on stage), Studio Vocal is switched on for every instrument. Pick another preset if you like; next visit starts on Studio Vocal again.
- On stage, the sound list starts with Studio Vocal (selected), then Dry, then the presets for that instrument. The instrument picker's preset row starts with "Studio Vocal" and "Dry" (it used to say "Studio" for the dry one).
- Check: open jam and Performance presets should show Studio Vocal lit. Jump on stage and the sound menu should read Studio Vocal.

## v1.82.703: Jumbotron back in the menu and jam background
- Venue (menu, practice floor, between games): on Auto the Jumbotron is down, showing the UNHOLY KEYS logo. Before, it only came down for a video, visuals or a live performer. During games and on stage it behaves as before.
- Jam: "Up" (hidden) no longer sticks between visits. It goes back to Auto (shown) each time you open the game.
- Check: open the venue and you should see the big screen with the logo over the stage. Open jam and the Jumbotron should be down even if you'd set Up last time.

## v1.82.702: No "Render server" badges; quiet Shift when Alt is off
- The server badge is gone from the menu, the live panel, the venue and the version line. It only shows up as "Server not reachable" / "Server waking up…" when there's a problem.
- Pressing Shift with Alt off no longer pops "Alt key is off: tick Alt to use it". It just does nothing.
- Check: the main menu sidebar has no Render line, and the version line reads "Unholy Keys v1.82.702 · server v…".

## v1.82.701: Lounge gig: a 2-minute song, auto-tuned, with a crowd; bassoon up an octave and louder
- The gig is now one 2-minute song. A backing track from the library plays, starting about 20 s in on long songs and fading out at 2:00. The bar shows the song's name and a countdown. If the browser held the sound back, a "Start your song" tap starts it.
- Auto-tune: the stage instrument is set to the song's key from its analysis and follows its key changes, so every note fits.
- Crowd: 12 fans in two rows in front of the stage. They sway, throw their arms up while you're playing, and cheer now and then (woo!, 🔥, ♪).
- Bassoon: starts an octave higher (octave 4) and plays about 8 dB louder. The contrabassoon is unchanged.
- The story lines now say "two minutes" / "one song".
- Check: play the lounge gig on a phone. You should hear the song, your notes should fit its key, the crowd should get going when you play, and it should end at 2:00.

## v1.82.700: No playing-style step; sustain is the default for every instrument
- Lounge gig: just "Pick your instrument", then you're on. Your partner's line no longer mentions picking a sound.
- Guitars, banjo and shamisen no longer auto-switch you to Impact. Every instrument plays in your mode, sustain by default. You can still change mode yourself.
- Check: in the lounge gig, pick an instrument and it should go straight to performing. Pick a guitar in jam and the mode should stay Sustain.

## v1.82.699: Big Sweep: clear cart button, auto-walk to your cart, grab straight from pushing
- The cart button is bigger and says what it does: GRAB CART (blue) or RELEASE CART (orange, while you're pushing).
- GRAB CART from across the shop walks you to your cart and takes hold. Any stick input takes over, and it gives up after 6 s if a shelf is in the way.
- Pushing the cart and pressing GRAB next to food lets go of the cart and starts grabbing straight away, into the cart. Before, the first press only parked it.
- Check: let go of the cart, walk away, and tap GRAB CART; you should walk back and start pushing. Push up to a shelf and tap GRAB; the item should go straight in.

## v1.82.698: Roller rink: let go of the trick wheel and you land clean
- On touch, only the trick wheel does tricks in the air. Let go of it and you're back in the landing pose and land properly. Before, the move stick you were still holding counted as a trick, so you bailed.
- Check on a phone: jump, hold SUPERMAN, let go, and you should land with "LANDED" or a combo. Keep holding the wheel as you land and you still bail.

## v1.82.697: Dungeon bow fires only on a swipe
- Touch attack stick: pull back to draw (you aim the opposite way), then swipe forward through the middle to fire. Letting go no longer fires: it puts the arrow away.
- Mouse and keys are unchanged: hold attack to draw, release to fire.
- Check: pull back, let go, and nothing should fire. Pull back and swipe right, and the arrow should fly right.

## v1.82.696: Host farewell at the end of each zone tour
- When a zone is done, the host signs off: "Nice job, you've finished the raceway tour! Go check out the arcade or Beat Battle VR next!" It names whichever zones are left.
- After the last zone, the host says your partner wants a word. You fade to the middle of the lobby, your partner brings up the music show, and it moves on to the gig offer.
- Check: finish one zone and read the farewell. Finish all three and you should end up in the lobby with your partner, then the gig scene.

## v1.82.695: Beat Battle tutorial text out of the way
- Each step's how-to shows in a smaller, see-through box for 6 s (3.5 s during the 2 v 2 and 5 v 5 fights). Then it shrinks to a slim one-line strip: step, title, time left.
- The timer reads 1:28, not "0:88".
- Check: play the tutorial on a phone. You should be able to see the amp and heroes while fighting.

## v1.82.694: Guided tours: the host walks you over, explains, and launches the game
- Talk to the attendant, marshal or VR guide once. They walk you to the next section, explain it (for example "Dance is all about moving and grooving"), and launch that section's game.
- After each game you land back in the room and go straight to the next explainer, until the zone is done. The raceway runs Mars Rally → Kart flag → Kart soccer.
- Arcade picks, one per section: Rhythm: Step dance, Dance: Free dance, Ride: Roller rink, Water: Coin dive, Party: The Big Sweep, Team: Capture the flag (6 games, was 5 with no Team).
- Progress fix: tapping "Back" after more than 35 s of a game still counts it. Backing out sooner stops the chain, so you aren't looped back into the same game, and the host waits for you to talk again.
- No Lobby button inside the zones. Walk off the edge instead: left edge anywhere (raceway), right edge (VR), bottom edge (arcade). In the lobby, the left and right edges go to VR and the raceway.
- Check: talk to the marshal and play all 3 back to back without touching a menu. Walk off the left edge of the raceway.

## v1.82.693: Story cutscenes: big Skip button, landscape only on phones
- Skip is now a real button (thumb-sized, below the notch) instead of faint text in the corner. Esc and pad Start still skip.
- On a phone held upright, the cutscene pauses behind a "Turn your phone sideways" card. Turn it and the scene picks up where it was. Skip still works on that card. Android also tries to lock to landscape.
- Check: start a new story upright. You should get the card. Rotate and it should play. Tap Skip.

## v1.82.692: Never stuck on the phone instrument
- The ✕ is always on screen now, even on small phones (320 wide). In v690 it ran off the right edge when the phone was upright, so you couldn't get out.
- ✕ on the phone instrument takes you back to the page you came from (practice floor or main menu), not always the main menu.
- On stage, which way up the phone is now comes from the phone, not the stage frame. Before, a short frame on an upright small phone got the sideways layout and overflowed.
- Check: open the instrument upright and sideways, tap ✕, and you should land back where you started. Jump on stage, then ✕ or Leave stage.

## v1.82.691: Phone instrument fits both ways up; swap, VOL and POW buttons; see-through on stage
- Upright: the top bar has bank 1/2/3, Oct − / +, ⋯ (more) and ✕. Nothing runs off the edge now. The bottom row has ⇄ Swap instrument, VOL − / +, and POW − / +. The arrow keys are taller.
- Sideways: the pitch stack (SPACE / D / S+D / E / 3) is back on the left edge, the stage is in the middle and the keys are on the right. Swap / VOL / POW join the top bar.
- ⋯ shows the rest: Keys mode, Clip and Fullscreen. On stage it also shows key, scale, play mode, sound preset and Stage FX.
- VOL and POW go up and down in steps of 10% and show a toast. Keyboard changes show up too.
- On stage on a phone, the instrument is see-through, so the game shows behind it. Sideways it fills the screen with the game in the middle (the venue's menu key stays reachable at the top left). Upright it's the bottom half.
- Checked: all 20 zone + arrow combos play the right note in both orientations.

## v1.82.690 — Sky Chasm in 3D, pick the pitch in practice, random ball spot
- Practice → Kart soccer: new pitch picker (take turns / Disco Pitch / Reef Arena / Sky Chasm). It remembers your pick.
- Sky Chasm: the ramps are raised wedges now (lighter as they rise, a side face, hazard stripes on the lip, moving arrows). Karts and the ball ride up the slope. The chasm darkens toward its middle.
- Ramps stop 4 tiles short of the top and bottom walls. Going round them means you need to hop the gap yourself.
- Kick-off and pit respawn: the ball floats at one of 5 random spots along the middle line, not always dead centre.
- Check: drive up a ramp at speed and launch off the lip. Score a few goals and watch the ball's spot change.

## v1.82.689
**Kart soccer: a third pitch, Sky Chasm** (art.js + server: redeploy Render)
- A bottomless pit across the middle (yellow-black hazard lips, sky and stars far below) with a ramp up to it on each side (lighter toward the drop, arrows pointing over).
- Hit a ramp toward the pit with speed and it throws you over (the faster you go, the flatter the jump). Too slow, or touch down in the pit: "INTO THE CHASM!" and you're back at your spawn. Hop and boost-lift work over it too.
- The ball floats over the pit at kick-off (and after every goal) until someone jumps up and hits it. If it drops into the pit: "THE BALL FELL! BACK TO THE MIDDLE" and it floats again.
- Bots use the same ramps and fall in the same way. Pitches take turns: Disco, Reef, Sky (practice: venue.html?practice&socv=2).

## v1.82.688
**Kart soccer: a second pitch, Reef Arena** (art.js + server: redeploy Render)
- Big curved corners like a stadium's: the ball runs round the curve (reflected off it, not stuck in a square corner) and rides up the bank a little; the karts meet the curve too.
- Underwater skin: deep blue-green floor with light rippling across it, bubbles rising, kelp by the boards, coral on the walls, a smooth glowing edge round each curve.
- Pitches take turns: in a room they alternate match by match (Disco Pitch, Reef Arena); in practice too (or venue.html?practice&socv=1 for the Reef).

## v1.82.687
- Beat Battle tutorial is one experience now (no separate match after it): Fairy lessons → swap to the tank → 2 v 2 on the amp for 30 s → it fills out to 5 v 5 (your waiting teammate joins, new bots walk in on both sides, balanced heroes) for 90 s → "Beat Battle complete!" and back to the VR room. The clock in the box counts each part down.

## v1.82.686
**Pool fishing: the Pond King**
- About 4 s before the song's big moment (the drop; or its first chorus / finale if it has no drop), "THE POND KING RISES!": a huge purple fish thrashes in the middle of the pool with pink ripples, and it takes everyone's line at once, whatever you were doing (unless you're holding up a catch).
- The fight: the reel box says "Legendary pond king". It's long (progress fills slower) but it shakes you off slower too. Land it, then net it (3 tries, a slower net). Worth 2,500. Banner "YOU LANDED THE POND KING!" or "The Pond King broke free!".
- Bots fight it too: about half of them land it (+2,500, a pop says who).
- It's timed off the song, so everyone in a room sees it rise together.

## v1.82.685
**Beat Battle tutorial, redone** (VR guide → Start the tutorial, or the TUTORIAL pod)
- Straight in (no countdown card), and the lessons only start once the gates are open, so you can always move when it asks. No hero picker or swap pads in the way.
- 1. You're the Fairy: walk.  2. Heal your tank (a teammate Bassist, hurt): phone: green harp stick at them; keyboard: Q for heal notes, aim, J.  3. Hit the enemy (red harp stick / Q again, J).  4. Swap into the tank: it swaps you to the Bassist.  5. 2 v 2 on the amp for 60 s: your tank and two enemies play for real (the other teammate waits back at base); the clock's in the box.
- Then "Tutorial complete!" and straight on to a real Beat Battle match (the VR tour is now Tutorial → real match). The match runs its full length (no 60 s clock, no time limit).
- Phone wording fixed: the attack is the BASS stick, skills are "tap it to ready, then tap the BASS stick".

## v1.82.684
**Beat Battle tutorial** (event center → Beat Battle VR → the guide's tour, or the TUTORIAL pod)
- Runs in the training area with the bots standing about as dummies. You're the Bassist (no hero picker, no swap pads). A box at the top walks you through 6 steps, each ticking off when you do it:
  1. Move (stick / WASD)  2. Bass hammer: 3 hits (J / click / attack button)  3. Cab slam: Q then J (touch: hold, aim, let go)  4. Sub drop: E then J  5. The Drop: super charged for you, R  6. Push the amp: the dummies wander off, stand by the amp and push it 4 steps their way.
- Then "Tutorial complete!" and back to the VR room after 5 s (counts the VR zone). No 60 s clock and no time limit on the tutorial.
- VR pods: TUTORIAL (top left), BEAT BATTLE (top right), TRAINING (bottom two).

## v1.82.683
**Event center tours (autopilot)**
- Each zone has one start: talk to the host, tap "Start the tour" (or "Continue (n left)"). It plays through the zone's games back to back: a 30 s how-to page, then 60 s of play, then straight into the next, and back to the host when they're all done.
- Arcade tour: Step dance, Free dance, Roller rink, Coin dive, The Big Sweep. Raceway: Mars Rally, Kart flag, Kart soccer. VR: Beat Battle.
- The zone's box, the host's list and the lobby counts track the tour games. Any machine still plays on its own (counts if it's on the tour).

## v1.82.682
**Clip recording** (instrument)
- ⏺ Clip button: in the phone instrument's top bar, and top right of the jam stage on a computer. Tap to record, tap ■ Stop (or it stops at 60 s).
- The video is vertical 720x1280: UNHOLY KEYS at the top, your character playing on stage, the instrument's name, the note you're on, and the game's address at the bottom. Sound is the instrument straight from the game (no microphone).
- When it stops: "Clip ready · Share / Save" opens the phone's share sheet (Save Video, Instagram, TikTok...); on a computer it downloads (.mp4 where the browser can, otherwise .webm).

## v1.82.681
- Event center games show a 60-second clock at the top centre, from when the song starts: green, yellow under 20 s, red under 10 s.

## v1.82.680
- Beat Battle VR: each pod is labelled underneath (BEAT BATTLE top two, TRAINING bottom two; the label turns green once played), pods spaced out so the labels fit.
- A gold star bobs over every machine, kart and pod you've played (arcade, raceway and VR).

## v1.82.679
- No more "Tap to start": the event center now runs on the venue page (venue.html?practice&hub=1), so tapping Play on a machine starts the game right there, inside that tap, and the music plays straight away. When the 60 s are up (or you tap "Back to the arcade") the event center comes back at that room, no page loads.
- (Why there was a tap: phones only let a page start sound from a tap on that same page. The old Play opened a new page, so the tap didn't count.)
- New game → after the subway the story goes to the venue's event center; when every zone is done it comes back for the lounge gig (story.html?gig). Old story.html?hub links forward to the new place.

## v1.82.678
- Event center games are a hard 60 s: the show cut could stretch a window to the song's real ending (up to ~90 s, with a quiet tail where nothing happens). Now the song, notes and round all stop at 60 s.

## v1.82.677
- Event center games: a safety net. If the round hasn't ended 100 s after starting (60 s game + countdown + margin), it counts as played and takes you back to the room anyway. (The stall you saw was the silent-audio problem: with the sound blocked the song clock never ran, so the 60 s never passed. Tap to start in 676 fixes the cause.)

## v1.82.676
- Playing a machine from the event center on a phone: a big "Tap to start" first (phones only start sound from a tap; the round was starting silently). On a computer where sound is already allowed it still starts straight away.

## v1.82.675
- Playing a machine from the event center: just the game. No jam-mode buttons (Talk, Dance, Jump on stage, Heroes, Performer, Shop, Start game). The how-to card shows for 7 s then the song starts (Skip timer still there). Exit reads "Back to the arcade / raceway / VR room" and takes you back to that room.

## v1.82.674
- Event center: you play at the machines now. Arcade: a cabinet for every game, in rows under their group's sign. Raceway: a parked kart per kart game ("Pick a kart"). VR: pods (top two Beat Battle, bottom two Training). Walk up: its name shows, Use/A/E opens how it plays and Play (60 s).
- The host is tracking only: each group ticked or not, the games in it (a tick on ones you've played).
- Tracking on screen: in a zone the objective box shows "Arcade 2/6", a progress bar and a chip per group that turns green; the group signs over the machines go green with a ticked box; each machine's light goes green once played. In the lobby: a chip per zone with its count.

## v1.82.673
**world.js: one foundation for every walkable place** (event center and shop now; the city, towns and cabin later)
- Same everywhere: sharp pixels sized to the screen, arrows/WASD, controller stick/D-pad (A use, B back), the stick + a big Use/Talk/Look button on touch screens, tap to walk (tap a thing to walk up and use it), the same top bar (title, info chip, Back), speech box, toasts and panels.
- Event center: a lobby with three doors (Beat Battle VR left, Arcade ahead, Raceway right). Each is its own room with its host; walk through a door to go in, the Lobby door/button to go back.
- Shop: walk up to an instrument and Look: Hear it, **Play it here** (the real phone instrument opens with it loaded; close it to come back), Buy, or Make it my instrument (was the confusing "Play it / Playing it").
- iPhone/iPad in a browser: a one-time tip to Add to Home Screen, which is the only way to lose the browser's own buttons; the game now has a manifest and icon so it opens full screen from there.

## v1.82.672
- Event center "Try it": starts the game straight away (60 s, Normal, a random song, no menus). When it ends you're back at that zone's host, and the group counts as played.
- A zone is finished when you've played one game from each of its groups (no more "Got it" buttons). Practice has a new "Game length: 60 s".

## v1.82.671
- Links to the new game, the event center and the shop carry the version, so a phone can't open an old cached copy (the event center was showing the old stretched screen).
- Event center and shop: touch screens are detected more ways (any touch support), so the stick always shows on a phone.

## v1.82.670
- Your name: also kept in a year-long cookie and restored from it if storage was cleared. The instrument's stage name and the new game's "You" start from your menu name.

## v1.82.669
- Instrument shop on a phone: the venue's stick bottom left to walk (the panel sits above it).
- Shop "Hear it" plays again (it was stopped because the picker wasn't open). Sampled sounds show the name while loading, play once loaded, then switch back to your own instrument.

## v1.82.668
- Event center (story.html?hub): now drawn like the venue: sharp pixels at the screen's own resolution and the right shape on a phone (was a stretched 320x180 picture). On phones: the venue's stick bottom left and a Talk button bottom right (lights up next to a host).

## v1.82.667
- New game: the "press X / Enter when done" line is now a big yellow DONE button (tap it, or X / Enter). Once ready it turns green: "READY, tap to change".

## v1.82.666
**Story opening: subway, event center, lounge gig** (story.html: make both characters, Start)
- Subway: the two of you seated, sharing earbuds, notes floating. The train brakes, the music cuts, your partner grabs you, out the doors, up the platform stairs.
- Event center plaza: Beat Battle VR left, Arcade ahead, Raceway right. Then you walk it (arrows/WASD/stick, tap to walk, E/A to talk). Your partner follows.
- Each zone's host (yellow !) opens its games with how to play. "Got it" on every card finishes the zone (HUD top left). "Try it" opens that game in practice; "Back to the event center" returns (story.html?hub).
- After all three: your partner got you a 5-minute spot at the lounge. Let's do it → lounge → pick instrument (bassoon/trumpet/guitar) → playing style (sustain/legato/staccato/impact) → venue practice, on stage, 5:00 timer, "Finish my set" → the cabin talk. Not for me → "Are you sure?" → "any time you want to play a set, just let me know" → the cabin talk.
- Then the train, the storm, the boat, the cabin as before.
- A new story player gets a fresh performer track (no grandfathering).

## v1.82.665
**Instrument picker groups versions**
- Lists show one tile per instrument (e.g. "Cello · 6 versions · MK Cello") instead of every GM/MK/FB/Tron copy.
- Open one: a VERSIONS row lists every version with its collection. Tap to hear and switch. "Make this my favourite Cello" stars it; the tile then plays that version. Prev/Next step between instruments, not versions.
- Search and collection filters still work (a group shows if any version matches).

## v1.82.664
**Golden notes and the instrument shop**
- Every track level gives a golden note (the old instrument rows are now "Extra golden note"). Performer screen shows how many you have and an **Instrument shop** button; there's also a **Shop** button in the venue's action buttons.
- Shop (index.html?shop): walk the aisles (8 sections, 48 stands). Near a stand: Hear it / Buy · 1 note / Play it.
- **One note buys every version**: buy Cello and GM Cello, MK Cello, Tron Cello, Chamberlin Cello all unlock. Bassoon includes Rage Bassoon. Starters: bassoon, trumpet, electric guitar (all versions).
- Locked instruments in the picker say "Shop · 1 golden note". Level-ups on the YOUR SET card show "+1 golden note".
- To test: Performer > Testing > turn locks on, set a level, open the shop, buy, check the picker.

**Controller for the instrument**
- Right stick and face buttons = arrows (Y up, A down, X left, B right). Left stick or D-pad held = Space. L1 = D. L2 = E. The modifier label should read Space+D etc. while held.

## v1.82.663
- **Perform in a room.** The join screen lists live rooms with nobody performing ("Needs a performer": host, players + bots, what's on, the code). Tap one: you join that room as its performer, straight onto the stage, and stay there through the games (no kart, dancer or team), the same as a host with Performer ON. Leaving the stage frees the room for another performer; a host turning Performer ON takes it back. Tested: the room listed, the guest claimed it, stayed on stage through a Step dance round, and the room dropped off the list. Server: perf-list, perf-claim, perf-drop, perf-listed (host can unlist; no switch in the hub yet). Redeploy Render.
- **The Jumbotron with a performer.** While someone is performing, the Jumbotron is always down, and the note roll shows on it even with no video. In a game whose own picture covers it (Dungeon, Beat Battle, ...), it moves to the top-right corner over the game. Tested: Dungeon and Beat Battle in the corner, Step dance in place.

## v1.82.662
- **Performer track, part 3: the Performer screen and the room boost.** A 🎤 Performer button next to Heroes: your level and XP bar, the 30 levels (unlocked ones lit, "coming soon" on the designed-but-not-built ones), career stats and your best song. Testing tools at the bottom: switch the locks on (a player from before the track has everything open), set your level, reset the track.
- **Room XP boost:** someone performing on stage (a note in the last 20 s) gives everyone else +10% Beat Battle hero XP, +1% for every 3 of their performer levels (+20% at most). A "🎤 Live performer +N% XP" tag shows in games while it's on. The stage list carries each performer's level (server change: redeploy Render).

## v1.82.661
- **Performer track, part 2: the Applause-o-meter.** When a song ends (played to the end or skipped after 45 s) and someone performed it (on stage, playing in at least half of its 10-second windows, 3 at least), everyone gets 6 s to applaud: a meter over the stage and a big APPLAUD button (Space / Enter on PC). Each person's taps fill their share; the meter is the average of the real people; bots clap by how much the performer played (Loud at most). The performer gets "YOUR SET": the applause level, its XP (Polite 100, Warm 200, Loud 350, Roaring 500, Standing ovation 700, ENCORE 1,000), crowd reactions (+2 each, 100 max), the level bar and any level-ups with what they unlock. Practice: on stage when a practice song ends, the practice dancers clap (Loud at most). Server: song-on now carries nat; the server runs the window (redeploy Render).

## v1.82.660
- **Performer track, part 1: levels and locks.** New perf.js (the track: 30 levels, XP saved on the device as uk_perf). A new performer starts with Bassoon, Trumpet and the clean electric guitar, and Auto / Warm / Cool lights and Confetti. Locked instruments show greyed with "Level N" in the picker (a tap plays a 3 s taste); locked Stage FX buttons show a padlock and their level and say when they unlock; the Solo button unlocks at level 4. A player who was here before keeps everything unlocked (they can switch the locks on to test, in the Performer screen, coming next).

## v1.82.659
- **Host on stage: you hear your instrument once, as you set it.** The show's engine (the hidden host page) played every stage note it got, including the host's own: so the host heard a second, plain copy of each note (no preset, its own volume, its own mode) on top of their stage instrument. That's why it sounded different and why Vol / Power on the stage bar seemed not to work. The engine now skips the host's own notes; their stage frame plays them, with their sound and volume.

## v1.82.658
- **Performer ON: the host is the performer in every game.** With Performer ON, the host's own page no longer starts the game for them (no kart, no dancer, no hero, no team): they stay on the stage playing. Tested all 24 game modes (step, aim, keys, mosh, skate, ice, keepy, kart, walk, pipe, ski, ctf, kflag, ksoc, fish, pond, dungeon, sweep, boats, swim, run, ball, dragon, push): performer stays on stage, no game started.
- **Ball run / Dragon riders as the performer from the stage.** The direction of each note you play on stage (arrow keys or the pad) now goes to the show's engine as an arrow key: it steers the ball and sends the dragon waves. (Before, only arrows pressed on the engine page itself counted.) Tested: 3 left notes rolled the ball to the left; 3 notes sent 3 dragon waves.
- **On stage: play mode picker.** The stage bar has a Sustain / Impact / Staccato / Legato picker (as on the instrument page).

## v1.82.657
- **Beat Battle overtime reworked.** When time runs out and the team behind is on the amp, overtime runs for as long as they stay on it (up to 2 min). Under OVERTIME, a 4 s bar in the leading team's colour shows how long until they win if nobody from the team behind is on the amp; it shows full and cyan ("CONTESTED · KEEP IT") while they are. If they all die or step off and the bar runs out, the team ahead wins. If they push it over the middle, they win straight away. (Was: 0.7 s grace, 45 s max, and crossing the middle just flipped who had to get on.) Server waits up to 2 min for the result.

## v1.82.656
- **Dungeon classes.** At the start of the dungeon you pick a class (tap, or 1-5): Sword (as before), Lance, Hammer, Bow, Mage. Remembered for next time. The attack stick per class:
  - Lance: up = poke (3 in a row is a combo, the 3rd lunges and hits double); down = shield, any time, held; left / right = a quick shuffle that way.
  - Hammer: up = slam, slam, BIG SLAM (shockwave, triple damage); left / right = roll that way; down = wind up, let go when it glows to spin.
  - Bow: pull the stick BACK, it draws (aimed the other way); flick forward through the middle, or let go, to loose. A full draw hits double.
  - Mage: up = magic missile (curves onto the nearest spider); left / right = teleport; down = a blast all round you.
  - Keyboard / pad: the main button is each class's main attack (bow: hold to draw), E / block = lance shield, hammer wind-up, mage blast; Q / roll = lance shuffle, mage teleport.
  Others see your class and moves (server and client now carry the move codes past 9, the class, and your facing and hearts, which were being cut). Bots stay swords.
- **Shredder is now called Shane.**

## v1.82.655
- **Coin dive water no longer follows you into the next game.** The flood drained only while the venue scene was drawn, so a game with its own floor (the dungeon) kept everyone swimming in bubbles. The water now goes when Coin dive ends.
- **Practice: 90 s games, like a show.** New practice setting "Game length: 90 s, like a show" (default) or "the whole song". With 90 s, a song over 100 s is cut to the 90 s round its drop / loudest part, faded in and out, the same cut the host makes (Key Quest's slicer); the games pace to it. Beat Battle keeps its own length.

## v1.82.654
- **Coin dive is a collecting game.** No beat timing: a steady swim (no surge on the beat), DASH is the same burst any time (no PERFECT / OFF BEAT, short cooldown), and notes are worth the same whenever you grab them (no ON BEAT double). The hint says "DASH for a burst · grab the notes!".

## v1.82.653
- **Bumper boats: bots bump each other.** Bots used to sail through each other and stack up on one spot (they only bounced off you). Now they bounce off each other too, in practice (venue.html) and in rooms (server/bots.js: redeploy Render). Test: 9 practice bots never got closer than two boats' width.

## v1.82.652
- **Hair drawn in brown.** The hair key is now four reserved browns that look like real hair: light #c68e5a, hair #8e5b32, shade #6a4021, dark #452813 (nothing else in the game uses them). The studio palette paints them, hair cards and both editors show magenta files in these browns, and tools/hair_strip.py turns either the browns or magenta shades into the player's hair colour. Magenta files still work.

## v1.82.651
- **Art studio: right-click erases.** In the hair touch-up editor and the full-screen 8-panel editor, holding the right mouse button erases (no browser menu); left paints with the picked colour.

## v1.82.650
- **Volume / Power act straight away.** Moving Vol or Power (the on-stage bar, the jam sliders, Insert / Delete / Page Up / Page Down) now changes the loudness at once, even on a note you're holding. Before, only the next note picked it up, so dragging the slider seemed to do nothing.

## v1.82.649
- **On stage: Studio is really dry.** Reverb / echo / pedal effects saved from another page used to carry over while the sound picker said Studio (and picking Studio again did nothing, as it was already "picked"). Going on stage now sets the sound to what the picker shows. The first option is now labelled "Studio (dry)".

## v1.82.648
- **Jump on stage in practice.** The 🎤 Jump on stage button now shows in practice too: up you go on your own (no room to ask), play, and Leave stage brings you down. Starting a practice game sends you back to the floor.
- **On stage: Vol / Power no longer start at 0%.** A volume or power left at 0 in the saved session (from Delete / Page Down on another page) now comes back to 50% / 60% when you go on stage.

## v1.82.647
- **Art studio: full-screen hair editor.** "Full screen" in a hair card's touch-up opens all 8 frames as big panels (4 × 2, or 2 × 4 on a phone held upright), each over a see-through copy of the game's head. A slider sets how see-through the head is; Head on/off, Undo and the palette are at the top. It paints the same drawing as the small editor (Done goes back, and the edit, preview, Download and Submit all have it). A fast drag draws a solid line.

## v1.82.646
- **Art studio: the head guide always shows under the hair.** It is built into the page now, so it no longer depends on loading Assets/Hair/_head-guide-8dir-1x.png (which could fail or arrive late and leave the hair floating with no head). If it does arrive late, the open hair card redraws.

## v1.82.645
- **Phone stick works again in Pool fishing, Fishing, Dungeon, Supermarket sweep and Boats.** Since v1.82.478 their full-screen game layer sat on top of the stick and swallowed the touches. The layer lets touches through again; its own buttons (CAST/REEL etc.) still work.

## v1.82.644
- **Travelling Camel spin.** A fifth spin (order: Sit, Biellmann, Camel, Pancake, Travelling Camel). A pink ring drifts round the rink; keep circling it with your finger (phone) or the mouse (PC) the way its arrow spins. Stray too far from the ring and it stops counting. With a pad, the left stick works as in a normal spin.

## v1.82.643
- **Ice rink spins: a direction.** Each spin is clockwise or counter-clockwise (random per spin, the same on every screen). A spinning arrow over the prompt shows which way; circling the wrong way doesn't wind you up.
- **Two new two-stick spins.** Spins now take turns: Sit, Biellmann, Camel, Pancake. Biellmann and Pancake need BOTH sticks circling at once, opposite ways (Biellmann: left clockwise, right counter; Pancake: the other way round). Pad: both sticks. PC: WASD + arrows. Phone: a thumb on each side of the screen. Two dashed rings with spinning arrows show the way; a ring lights up while that side is going. Keep both going to the end for a bonus.

## v1.82.642
- **Ice rink: even, varied parts.** Between the intro, the build + axel and the finale, the routine is cut into near-equal parts of about 16 beats (~8 s) that take turns: glide, free dance, glide, spin... No more 4-second parts. Each glide gets exactly one big move (on its loudest entrance, or in the middle), so no more big jumps back to back.

## v1.82.641
- **Target dance: no 1.0× button.** Targets don't scroll, so the speed button is hidden in Target dance. Step dance and Note highway still have it.

## v1.82.640
- **Difficulty locked once the round starts.** The Easy / Normal / Hard switch is gone from the dance game bar (step, target, note highway); the level picked at the start stays for the round. The scroll speed (1.0×) stays.

## v1.82.639
- **Dance circle zoom locked.** While the dance circle (spotlight turns) runs, the camera frames the circle at a fixed, sane zoom (watching: up to 2×, your turn: up to 2.6×) whatever WIDE / NEAR says, and the WIDE / NEAR toggle hides. It went up to 6× before, so you saw a wall of giant pixels.
- **Practice: WIDE / NEAR not under EXIT.** In practice the toggle sits just right of the EXIT button.

## v1.82.638
- **Mosh pit wall: mash button heads-up.** While everyone lines up (pick a side → count → charge) a "GET READY · to button mash: tap here!" card shows up top (PC: "press X, any key or click"), pulsing, without blocking the joystick. When the push starts it becomes the PUSH! button. The PUSH! button is smaller (phone 26% of the screen, was 38%; PC narrower).

## v1.82.637
- **Headbang panel: big and in the middle on phones.** The HEADBANG tap panel sits in the middle of the screen, about twice the size (taller lane, bigger BANG / combo text), instead of a small box in the corner. Sideways phones get a wider, centred version. PC unchanged.

## v1.82.636
- **Voice: Always on (default) or Tap to talk**, in the room menu (Esc / the key button). Always on: when you're in a room your mic opens in voice chat by itself (the phone asks once for the mic); the mic button up top mutes, and a mute sticks for that room. Tap to talk: the mic stays off until you tap the mic button, tap again to stop. Saved on the device.

## v1.82.635
- **Voice chat: a small mic, not a banner.** The big "LISTENING (NO MIC FOUND)" box at the top is gone. In voice chat you get a small 🎙 button up top: green = your mic is on, crossed out in red = listening only (mic off, no mic, or muted for the song). Tap it to talk / mute; hover/hold shows why. The side button just says Voice.

## v1.82.634
- **Game keyboard SEND on iPhone.** After SEND (or GO) closes the game keyboard, iPhone's follow-up tap could land on the chat box under your finger and reopen it / grab the text area again. The keyboard now swallows that stray tap for half a second. Check: Talk → type → SEND: the message goes out and the box stays closed and empty.

## v1.82.633
- **iPhone: taps landing below your finger.** The page could get zoomed in (iPhone zooms when a text box gets focus, e.g. typing your name or chat), so every button was hit off from where it showed. The venue and instrument pages now don't allow that zoom, and if the page is ever found zoomed it snaps back to 100%.

## v1.82.632
- **Phone: no blip when sliding both thumbs.** Going from one zone+key to another (Space+Right → D+Up) the two fingers never land together, so the note in between used to sound. A key change while a note sounds now waits up to 70 ms (longer while a zone is settling) and the zone and key change land as one note. Tested: either thumb up to ~60 ms ahead of the other → only the target note plays.

## v1.82.631 (server change: redeploy Render)
- **SOLO (any instrument).** Performer page: the 🎸 Solo button (jam view, next to Hang out, and in the Live panel) or the \ key. Everyone sees "GUITAR SOLO!", a spotlight and glow on the performer, and every note played fires a bolt of light from the guitar into the room, across by pitch (low left, high right, higher = further up), coloured by the note, with sparks where it lands. Works with arrow keys, the computer keyboard, MIDI keys, and a guitar on audio in (each pick fires on its own, even repeated on one note, before the pitch settles). Latecomers join mid-solo.
- **Solo in Dragon riders**: each note also sends a monster wave, picked by pitch (same as the arrows).

## v1.82.630
- **Volume and power on stage.** Insert / Page Up (volume) and Delete / Page Down (power) work on stage and show "Vol 40%" / "Power 70%" on the venue screen. Both are sliders in the instrument bar too (PC Controls and the phone top bar). The PC Controls bar wraps to a second line to fit everything (Vol, Power, Sound preset).

## v1.82.629
- **One UNHOLY KEYS, not three.** With the big screen down (it shows the logo), the neon wall sign behind it is off (it peeked out as "KEYS"), and the Stage FX banner only drops when it says something other than UNHOLY KEYS. Screen up: the wall sign is back.

## v1.82.628 (server change: redeploy Render)
- **Sound presets on stage**: a picker in the instrument's top bar with the presets that suit your instrument (Studio = dry, then e.g. Concert Hall, Warm Section, Cinematic Swell… for strings). It changes your sound, and **the room hears it too**: your notes play through your own reverb / chorus / distortion on everyone's venue (sampled instruments included).

## v1.82.627 (server change: redeploy Render)
- **On stage on PC, Controls = just the top bar**: presets, octave, Keys, instrument, **key pickers** and (for the host) **Stage FX**. The play pad and zone bar are gone there (you play on the keyboard).
- **Change key that works**: two pickers, root and scale. Picking one locks your key; root "Song" goes back to following the song's key. On phones too (top bar).
- **Stage FX** (host only, on stage): opens the full show-effects panel (lights, weather, fog, darkness, moments, crowd, scenes, fireworks) and runs it for the whole room.

## v1.82.626 (server change: redeploy Render)
- **No stand-in "PERFORMER" after a server restart.** When the server restarts (a Render deploy) your hosted room comes back under the same code, but it came back with a default performer called "Performer" and forgot Performer ON/OFF. The host's page now sends its name, look and "no performer" when it reclaims the room, and everyone's venue updates. Check: host, redeploy Render, wait for "Back in!": no rando on stage.

## v1.82.625
- **Zone badge follows the keyboard.** On stage from a computer, holding Space / Space+D / Space+E / Space+3 now shows on the ROOT badge and lights the matching zone (it only followed the touch zone bar, so it sat on ROOT).

## v1.82.624
- **On stage on PC: just a slim bar.** You play on the keyboard, so the big on-screen instrument is hidden: a bar above the chat says ON STAGE · play on your keyboard, with ▲ Controls (opens the instrument for sounds / octave / keys mode) and Leave stage. Phones unchanged.

## v1.82.623
- **Google Drive folders in Add a song.** Paste a link to a Drive folder shared as "Anyone with the link" → Open. Its songs (and subfolders, 3 deep) list with a search box; tap one and it comes straight from Google, then goes to the host like a file from your phone (15 MB limit). The folder is remembered on this device as a one-tap button (✕ forgets it). Not shared → a message saying how to share it. Uses the Drive API key restricted to bowegraal.github.io.

## v1.82.622
- **Jam: play a song while hanging out, no game.** Host → Host controls (start game screen) → JAM · JUST HANG WITH MUSIC: ▶ next to any song plays it now for the room; it carries on down the playlist. Next song / Stop the music while it plays. Stage stays open, everyone can dance and jump up. Starting a game stops the jam music first.

## v1.82.621
- **Zone bar: a new key press goes straight to root.** After you let go of the zone bar, the 0.5 s grace (to move your finger to another zone) now ends the moment you press a note key, so that note plays at root instead of the old zone. Still holding a zone works as before.

## v1.82.620
- **Art studio hair editor: SHIFT.** Pick a frame (or All 8) and nudge the drawing 1 px left / right / up / down to sit it exactly on the head guide. The picked frame gets a yellow box; Undo takes a nudge back.

## v1.82.619 (server + art.js change: redeploy Render)
- **Hair back to the original drawn hairs** until the corrected 8-way files come in (the 8-way set is switched off in art.js: HAIR8_ON).
- **Art studio: hair cards show the 8 frames exactly as the files are, on the game's head**, plus a **touch-up pixel editor** (outline / 4 hair shades / eraser, undo, guide on-off, start over, download, submit). Open art-studio.html → Character creator → Hair → any hair.
- **Performer ON (hosting from a phone) = you're the performer.** No DJ stand-in. In jam you're a normal player; when a game starts you go up on stage with your instrument and sit the game out (no kart / team). Others are sent back to the floor for the game.
- **Stage open in jam for everyone**, songs playing or not (it only closes while a game is on). Up to 3, the performing host doesn't count.

## v1.82.618 (art.js change: redeploy Render)
- **Back-view fill taken out**: hair shows exactly as drawn in the files again; the art gets fixed in the files instead.
- **Head guide for drawing hair**: Assets/Hair/_head-guide-8dir-1x.png is the game's own head in all 8 facings, at the exact position, in the guide colours the converter skips. Draw each hair on a copy of it (leaving the guide in is fine).

## v1.82.617 (art.js change: redeploy Render)
- **Back views no longer look like a face with no eyes.** In 13 of the new hairs the three back panels only cover the top of the head (same height as the front), so turned away you saw a big patch of bare skin under the hair. tools/hair_strip.py now fills the back of the head down to the nape with the hair's shadow shade (mohawk keeps its bare sides). Check the main-menu dancer with Spiky, Short, Quiff, Flame spikes, Swept mop as it turns away.

## v1.82.616 (art.js change: redeploy Render)
- **8-way hair lines up with the head in the 3/4 views.** The game slid hair one pixel toward the turn in front-right/front-left (meant for the old one-view hair), but the new strips are drawn against the already-turned head, so they ended up a pixel off. Per-turn art (hair and hats) no longer gets that slide. Check front-right and front-left: the hair edge sits on the head outline.

## v1.82.615 (server change: redeploy Render)
- **New 8-way hair art wired in.** Hairs 1-30 (all but 13 Curly) now use the PNG strips in Assets/ and Assets/Hair, one drawing per facing, tinted to your hair colour. Check Character → Hair and turn around in the room. (Files can move into Assets/Hair later; re-run tools/hair_strip.py.) Note: this replaces earlier pixel edits to those hairs.
- **Chords on the phone keyboard.** Every finger plays its own note, in Piano and In key modes. On stage, the room hears the chord too.

## v1.82.614
- **Phone keyboard: black keys in the right place.** On iPhone the black keys were drawn shifted left (C# over C). They're now placed from where the white keys actually are.
- **Zoom the keyboard:** 🔍− / 🔍+ next to the octave set how many white keys show (5 to 28), in both Piano and In key modes. Your choice is remembered. Labels shrink as keys get narrower.

## v1.82.613
- **Escape opens the menu on PC**, anywhere in the room (not only during a game). Press again to close it. With a panel up (Add a song, host panel, party list) Escape closes that panel first. Works while playing on stage too.

## v1.82.612
- **No more tiny dancer.** In free dance on WIDE, your character is the same size as everyone else in the room (it was a fixed small size, so on a big PC screen you were tiny). NEAR is still a bit bigger than the room.

## v1.82.611
- **Local song files now play in hosted games.** A song file sent through "Add a song" was stored without its file ending, so it never loaded and the match sat on "song 1 of 2". Try: host, Add a song → pick a file from your computer, start Soccer Kart.
- **The show never sits stuck.** A song that won't load (or a video that never starts) is skipped with a red note on the host's screen; with nothing left the game ends.
- **Soccer Kart has its own intro card** (was showing Kart flag) and its own round text.

## v1.82.610
- **No more browser pop-ups.** Every alert / confirm / prompt is now the game's own pixel dialog (new `dlg.js`, loaded on every page). Try: Main menu → Leave as host, delete a setlist in Studio, Clear on the ski editor. Enter = OK, Escape = Cancel.
- **Leaving as host really ends the party.** "End party" closes the room for everyone first; the room code then says "Room not found" and the main menu no longer offers "Back to hosting".
- Copy fallbacks (invite link, TV link, tuning values) show the text in a dialog with a Copy button.

## v1.82.609
- PC chat log: no more 200px band across the bottom. The bottom bar is always one line (Log, the box, Send). The log, open, is a see-through panel over the floor next to the action buttons; closed, new messages show there for ~6 s and fade. Phones unchanged.
- Test (PC): open Log: a small panel, nothing pushed up. Close it, have someone chat: the line shows, then fades.

## v1.82.608
- On stage with a PC keyboard: the arrow / Space / D / E / 3 keys play again. Since v1.82.593 (no more "Tap to start playing", which used to put focus in the instrument) the instrument never had focus, so keys went to the venue. Now it's focused when it opens, and a key pressed while the venue has focus (after clicking a dance move or the stage) is passed into the instrument. Typing in chat, Enter (talk), Escape and Tab stay with the venue.
- Test: host a room on PC, Jump on stage, click somewhere in the venue, play the arrows: notes. Click chat, type: text, no notes.

## v1.82.607
- Auto key: songs stay in one key unless they really change. It used to switch after 6 bars of a slightly better match in an 8-bar window, so borrowed chords, a bridge or a chorus leaning on the IV changed key mid-song. Now:
  - the song starts in its overall key (the opening only wins if it clearly isn't in it);
  - a relative major/minor (C major / A minor: the same notes) never counts as a change, and which of the two the song is in is decided by the home chord at phrase starts and the ending;
  - a change needs a 16-bar window clearly in another key for 12 bars running (a neighbour key, C→G or C→F, needs more);
  - every changed part is re-checked as a whole: under 16 bars, or the song's own key fits nearly as well, and it's dropped.
- Checked on 9 made-up songs: borrowed chords, a relative-minor bridge and an F-ish stretch in C all stay C; A minor, E minor, G major, D minor with F choruses read right; a real C→D change and a G→G# lift near the end are kept.
- Songs pick it up on their next load (the key is worked out each time).

## v1.82.606
- **Computer keyboard as a piano** (PC, Inputs → Computer keyboard), by key position so it works on any keyboard language:
  - **In key**: Z = your key's root, Z X C V B N M , . / go up the scale (white keys only); Q W E R T Y U I O P the same an octave up.
  - **Piano**: Z = C, those two rows are the white keys, black keys on the row above each: S D, G H J, L ; and 2 3, 5 6 7, 9 0.
  - - and = change octave. Chords work; the room hears every note (same path as a MIDI keyboard). Off = the game's own keys. Ignored while typing in a box; nothing sticks when you switch windows. Remembered.
- Test: Inputs → Computer keyboard → In key, G major: hold Z C B → G B D. Piano: Z S X D C → C C# D D# E.

## v1.82.605
- Phone keyboard (🎹 Keys): a **Piano** mode next to **In key**. The button in its top bar switches. Piano is a real keyboard: 10 white keys from your octave's C to the E above, with the black keys over them. Every note is as it is (C# is C#). In key stays as before: white keys only, your key and scale. Remembers which you used. Sideways, slides and the no-copy-bar touch handling as before.
- Test: 🎹 Keys → tap In key to switch to Piano; C, C#, E, F#, E5 play those notes (checked upright and sideways).

## v1.82.604
- Kart soccer bots play properly (new shared `CTF.socBotDrive` in art.js, used by the server's bots and practice):
  - **Boost**: a meter like yours (drains 0.5/s, refills slowly and on the pads); they boost charging at a lined-up ball and getting back to their spot. Other screens show a boost flame behind any boosting kart now (it was only yours).
  - **Aerials**: a ball up in the air ahead → jump, then boost up into it (LIFT); a high one gets the second jump too. Their height goes out with their position (`kz`), so the ball and everyone's screens see them in the air.
  - **Second jumps**: front flip straight through the ball, diagonal flip when it's a bit off the nose, barrel roll when it's beside them.
  - 55 s of a hard practice match: 21 jumps, 4 double jumps, 5 front flips, 2 diagonals, 2 barrel rolls, aerials up to full lift height, boosting throughout.
- Kart soccer base tuning (Brian's): ball speed 0.9×, ball gravity 7.5 (was 1× and 10). Everything else already matched. Saved tuning on your device still overrides.
- Render redeploy needed (art.js, server/bots.js).

## v1.82.603
- Lighting tech: with nobody within 5.5 tiles to jump to, the bolt does the full 22 (`LBOLT.solo`); when it chains, 18 → 14 → 12 as before. Crits scale either way.
- Render redeploy needed (art.js).

## v1.82.602
- Lighting tech's gun: real chain lightning. A hit jumps straight to the nearest enemy it hasn't hit (within 5.5 tiles), then one more: up to 2 extra enemies, 80% each jump. It used to re-aim the shot as a slow projectile, which missed moving targets. Base damage 22 → 18. Checked in the sim: 18 / 14 / 12, and no jump when the next enemy is 9 tiles away.
- The shot is drawn as a proper lightning bolt (sharp kinks, yellow with a white core and a glow, crackling), not a dash; the jump between enemies is a jagged arc.
- Melee swipes alternate sides: every swing comes from the other side to the last, slow taps or a combo (the third hit's slam stays a slam).
- Render redeploy needed (art.js).

## v1.82.601
- Phone white keys (and the arrow pad / zone bar): no more iPhone touch extras. A long press used to select the key labels and pop up the copy/paste bar. Now: no text selection, callout, magnifier, tap flash, double-tap zoom, pinch zoom or scrolling on the play surfaces; the top bar's pickers still work.
- Test (iPhone): 🎹 Keys, long-press a key and slide: it plays, no copy/paste bar.

## v1.82.600
- **White keys mode** (Inputs → MIDI): only the white keys play, mapped to your key and scale (C = the key's root, then up the scale); black keys do nothing. Key and scale pickers there are the same as Play's. A scale with fewer than 7 notes carries on into the next octave. Each held key remembers its note, so changing key mid-chord never sticks a note.
- **Phone white keys** (phone instrument and on stage: the new 🎹 Keys button): a big keyboard of 10 white keys in your key and scale, held sideways (an upright phone shows it turned sideways; Android also locks landscape where it can). Key, scale, octave and instrument in its top bar. Slide across for runs; one note at a time, like the arrow keys, so the room hears it the same way. Remembers you had it open.
- Test: MIDI keyboard, white keys mode on, G major: C D E F G A B play G A B C D E F#, C# and F# play nothing. Phone: 🎹 Keys, upright and sideways, tap and slide.

## v1.82.599
- New **Inputs** section on the performer's page (PC, side menu under Show):
  - **MIDI keyboards** (Chrome / Edge / Firefox; Safari has no Web MIDI): chords on your current instrument, a voice per key, sustain pedal (CC64), all-notes-off. The room hears every note (note messages with `poly:1`; venue `POLYIN` keeps a voice per key).
  - **MIDI drum kits**: channel 10 (or set the device to Drums) plays the new shared synth kit `kit.js` (General MIDI map: kick, snare, clap, hats, toms, crash, ride, bell). The room hears the same kit (`drum:1`), and the performer is drawn at the drum kit while drumming.
  - Each device: Auto / Keys / Drums / Off, a light that flashes on input, remembered. Reconnects by itself next time once allowed.
  - **Guitar / bass / mic** through an audio interface: pick the input, level, hear it (headphones), through your Presets & FX or straight. The room hears the real sound when you stream (Show → Stream). **Send as notes** follows the pitch (one note at a time) and plays it as your instrument for everyone, no stream needed.
- Test: plug in a MIDI keyboard, Inputs → Connect MIDI, play chords with the pedal; set a drum kit (or channel 10) and hit pads; a viewer hears both. Guitar: Start input, play; tick Send as notes and a viewer hears your instrument follow. (The guitar path wasn't testable here: no audio device.)

## v1.82.598
- Target dance (and any game without a `gaming-…` class) now also hides the room overlays: the "game on" rule keys off `data-game` too.
- Play-through, local server, party host (phone) + a joined player (PC) + 2 server bots, every hostable game (Just play list): kart, mosh, skate, ice, ski, pipe, keepy, walk, run, ball, step, aim, keys, keys4, fish, pond, boats, swim, dungeon, sweep, dragon, ctf, kflag. All 23 start on both screens, bots active, no page or server errors. Not in this run: Kart soccer and Beat Battle (tested earlier).

## v1.82.597
- A game on = just the game and the menu key (top left). Room code, viewers, Add song, Your party, Fullscreen and the party host's START GAME button hide during games. The host panel closes when a game starts.
- The menu holds what those did: a ROOM / WATCHING line, Add a song, Your party, Host controls (party host: the game, songs, END IT), Fullscreen.
- The Big Sweep with server bots: they used to stand where they spawned (no sweep brain on the server). Now they wait at the checkouts through the scrambles, then push carts up the aisles, grab, and bank full carts for points (server/bots.js `sweep`).
- Practice bots only solve a scramble with 2 s or less left. Server bots never solve them.
- Test: hosted room with bots → The Big Sweep. Bots wait, then sweep and score; nothing over the board but the menu key. Render redeploy needed.

## v1.82.596
- Instruments feel instant: the audio library scheduled every note 0.1 s ahead by default; now 0.02 s (index.html and venue.html `initAudio`).
- Game keyboard everywhere it fits on a phone (new shared `osk.js`): chat (SEND, EMOJI), your name, room codes (capitals only, GO), the instrument search (stage and phone instrument), stage name. Paste fields (YouTube links) and email keep the phone keyboard.
- On stage: opening the instrument menu grows the instrument panel so only the performer shows at the top; closing shrinks it back.
- Free dance on a phone (upright): Stop is red at the top of the left list (it was under the counter badge). Dance lists start below the stage and stop above the pads; the hand sticks sit beside the pads; the style tabs sit above the chat bar.
- Test: jump on stage, open the instrument list, search with the game keyboard. Dance on a phone: nothing overlaps.

## v1.82.595
- Phone zone bar: after you let go it waits 0.5 s before going back to root, so you can move your finger to another zone without root sneaking in. Tunable: `MB_RELEASE`.

## v1.82.594
- Phone zone bar: a sliding finger only switches zone once it settles on one (~0.1 s), so zones crossed on the way never play. First touch still switches at once. Tunable: `MB_SETTLE` in index.html.

## v1.82.593
- Jump on stage (phone): no "Tap to start playing" screen. The instrument opens straight away and the sound wakes on your first touch.
- Phone instrument zone bar: no ROOT button. A zone (SPACE, D, S+D, E, 3) only plays while you hold it; let go and it's back to root. It used to stay on between presses.
- Test: jump on stage on a phone. Instrument shows at once; first note makes sound. Hold E and play, let go: root again.

## v1.82.592
- Party Just play / Soccer Kart: the game starts with the song. Countdown (how-to card, 3-2-1) with the song paused at 0:00, then the song plays from the start with the game, which ends when the song does. Before, the song started first and the game joined a few seconds in (v1.82.591) or after the intro.

## v1.82.591
- Party host → Soccer Kart: the match kicks off a few seconds into the song (like Just play) instead of waiting through the intro (up to about a minute). The wait looked like the host wasn't in the game: the countdown only showed on the hidden host engine.
- Add song from the host panel: the box's button reads "← Back to host" and reopens the host panel.
- Test: host a party from a phone → START GAME → Soccer Kart → START. You're in the match within about 7 s.

## v1.82.590
- Chat on phones: the game's own keyboard (Sweep style) opens instead of the phone's. SEND sends in one tap. Capital to start, ⇧ toggles, hold ⌫ to keep deleting. EMOJI hands over to the phone keyboard. Computers keep the real keyboard.
- Add a song: a random game song is already picked, so you can just tap Add.
- Test (phone): tap the chat bar, type, SEND: message posts and the keyboard closes.

## v1.82.589
- Add a song (phone): "or one of the game's songs" was empty ("No Options"). There was no `songs/list.json`, and the phone box had no fallback; the host panel's Add song also never loaded the list. Added the GitHub folder lookup the host page uses (no list file to keep up), and the list loads on every opening.
- Bots no longer type in chat (`BOT_CHAT=false` in server/bots.js). Render redeploy needed.

## v1.82.588
- **Server crash in Dragon riders fixed.** The bots' Dragon riders brain used an undefined `boss` (since v1.82.86), so the first bot tick in a Dragon riders round threw and took the whole relay down. Every room dropped; a phone party host got "Room not found" and the join screen. Boss now = the song's last 90 s, same as the players see.
- A bot error is now caught and logged (once a minute) instead of crashing the server.
- Dropped mid-room with no warning (server fell over and restarted): the venue keeps retrying quietly for a minute while the host brings the room back, instead of kicking you to the join screen.
- Party host: "Back to hosting your room" (and the join-your-own-room prompt) walks you back into your party room on the phone, or resumes it after a reload. It no longer opens the PC studio page.
- Join screen hides leftover host/game buttons (START GAME / game name, host panel, Dragon FIRE).
- Test: phone party host → Just play → Dragon riders, bots in. Server stays up. Kill and restart the server mid-game: you stay in the room. Render redeploy needed.

## v1.82.587 — The Unholy heroes are hidden unless turned on
- Off by default: the Cinder tortoise, Obsidian lancer, Ashcaller, Ashmender and Kilncaller don't show in the hero picker and bots don't pick them. A saved pick of one of them falls back to the Shredder.
- Turn them on (saved on the device):
  - Practice: pick Beat Battle → tick **Unholy heroes (test)** next to the map choice.
  - Watch bots: tick **Unholy heroes in Beat Battle (test)** in the setup.
  - Hosting a room (the host page's game options): tick **Unholy heroes in Beat Battle (test)**. It applies to everyone in that game (rounds and best-of-3 matches).
- Also: the Ashmender now sits in the HEALERS row of the picker, the Kilncaller in UTILITY.

## v1.82.586 — Controller button names: pick the style
- Menu (blue key / Start) → **Button names: Auto / Xbox / PlayStation / Nintendo**. Auto shows what was detected. All on-screen hints (Beat Battle buttons, menus, tips) switch to the names you pick; saved on this device.
- Why: some pads pretend to be another kind (an 8BitDo SN30 Pro in its Mac mode shows up as a PlayStation pad, so the game showed ✕ ○ □ △). Pick Nintendo for it.
- 8BitDo pads that say they're 8BitDo now default to Nintendo names. Buttons still work by position: bottom = jump, R1/R = fire, L1/L = spell 1, L2/ZL = spell 2, top = ultimate.

## v1.82.585 — 8BitDo controllers: buttons in the right places
- Soccer Kart on a controller: **B (bottom) = jump, Y (left) = boost, L shoulder = boost** (by position, so it's the same on Xbox / PlayStation / Switch-style pads).
- 8BitDo pads in D-input mode (they report their buttons in a different order) are now put back into the standard positions, everywhere in the game (menus, Beat Battle, couch players too).

## v1.82.584 — Shots leave the weapon: sweep
- Checked every shooter in 5 aim directions with the shot-origin marker (Keytar, Lighting tech, Pyro tech, DJ, Drummer, Singer, Conductor, Roadie, Shredder, Fairy, Ashcaller, Ashmender, Kilncaller): the human heroes all fire from the weapon's tip.
- Fixed: the new Unholy heroes had no weapon point (their sprite skips the person rig), so their shots came from the middle of the body. Now: the Ashcaller's and Ashmender's staff orb, the Kilncaller's censer, the Lancer's lance tip, the tortoise's core.
- Note: aiming away from the camera (up), the keytar is hidden behind the body, so the shot starts up by the head/shoulder where the hidden keytar is.
- Debug: `window.__muzDbg=1` in the console draws a magenta dot where shots leave.

## v1.82.583 — Keytar: straight aim dots, 20% less damage
- Holding the keytar's attack (stick on phone, or charging with the mouse) shows a straight line of dots out from where the shot leaves, 6 tiles long (white when fully charged). No more curvy long guide.
- Keytar damage -20%: tap shot 34 → 27, full charge 140 → 112, Arpeggio bolts 20 → 16.

## v1.82.582 — Four hooded Unholy heroes (in the pool)
All four use one shared hooded sprite in 8 directions ("neon + white": the robe is the lava colour, white-hot trim, black gear, an empty black face with glowing eyes). Blue lava standard; the 5th skin ("Elite ★ legendary") or PREVIEW ELITE in the picker = purple. They're in the normal pool (bots and watch bots can pick them).
- **Obsidian lancer (TANK, 560 HP):** Lance thrust (poke, poke, lunge) · Rock shield (hold Q: blocks the front like the Drum tech's drum, breaks if it takes too much) · Lance charge (E, aim) · **Impale** (super, aim: a line of lava spikes, stuns the first).
- **Ashcaller (DAMAGE, 300 HP):** Ember bolt (tap) / hold to charge a Magma spear that pierces · Blink (Q, aim: a burst where you leave AND where you land) · Flame wall (E, aim: 4 s, burns) · Cataclysm (super, aim: meteor after a 1 s warning circle).
- **Ashmender (HEALER, 330 HP):** Kindling tether (heals the teammate you point at, burns enemies) · Cauterize (Q, aim: heal over 3 s + clears slows; burns enemies) · Obsidian skin (E: 120 shield on the teammate nearest your aim, bursts and knocks back) · Blood of the mountain (super: 6 s, your team's hits heal them, red ring at their feet).
- **Kilncaller (UTILITY, 320 HP):** Soul spark (marks who you hit: companions chase them) · Slaglings (Q: 2 lava blobs, up to 4, burst after a few bites or 8 s) · Lava hound (E: leaps, pins 0.6 s, keeps biting, 10 s) · Call the behemoth (super: 8 s, slams nearby enemies).
- Known for now: companions can't be hit yet (they time out); the Lancer's shield uses the drum's numbers.

## v1.82.581 — Bigger amp circle, Pyro direct hits
- Beat Battle: the amp's control circle is bigger (radius 2.5 tiles, was 2.1). Pushing, contesting and the last stand all use it.
- Pyro tech Roman candle: a ball that hits an enemy dead on in flight (within ~0.6 tiles, after the first bit of the arc) stops there, lands on them and burns on that spot, no bounce. Misses still land, bounce and burn as before.

## v1.82.580 — Kart soccer: cleaner turning, flips
- On the ground the turn eases in and out and slows as the kart lines up with your stick, so it doesn't snap or wobble. Top turn speed is a bit lower at low speed (TUNE › Turning still scales it).
- After a jump the kart doesn't turn for 0.5 s, so a side flip / barrel roll or back flip goes the way you push instead of the car spinning to face it. Air turning works as before after that.

## v1.82.579 — Beat Battle: final countdown, overtime, last stand · Elite tortoise skin
- **Countdown:** the last 10 seconds show a big number at the top (red for 3-2-1).
- **Overtime:** when time runs out, if the team that's behind is on the amp, the game keeps going (OVERTIME on the clock and screen). It ends 0.7 s after they step off, or after 45 s. Push it past the middle and the other team has to get on it to keep it going. Works online (results wait for it) and in practice/watch bots.
- **Last stand:** the amp can't reach a team's end while one of them is alive in the amp's circle at that end. It stops just short ("HOLDS THE LINE!").
- **Cinder tortoise Elite:** blue lava is the standard; the legendary skin (5th skin, "Elite ★ legendary", hero level 9) has purple lava that everyone sees. PREVIEW ELITE in the picker shows it on you only, on this device.

## v1.82.578 — New hero: Cinder tortoise (the Unholy) · quieter AoE circles
- Beat Battle picker → TANK row → **Cinder tortoise** (620 HP, slow). Volcanic rock shell, neon lava cracks, a glowing core. Drawn 8 ways with its own walk, punch, stomp, shell and eruption poses.
  - Fist (combo): punch, punch, two-fisted slam (knockback).
  - Shell up (Q / spell 1): 2.5 s, takes 75% less, slow, can't punch. Tap again to come out early.
  - Fissure (E / spell 2): aim, let go: a lava crack 6 tiles long (40 dmg, slows 40% for 2 s).
  - Eruption (super): 3 blasts round him, 0.7 s apart (45 each, knockback), the first stuns.
  - Bots can pick and play him too (watch bots will deal him).
- **Lava colour test:** in the picker with the tortoise selected, LAVA (TEST): Neon blue / Purple. This device only.
- **AoE circles:** the filled "where it reached" circle now shows only for your own skills, and it's much fainter and shorter.

## v1.82.577 — PC: only no-aim skills fire on press
- Keyboard + mouse: Drum Roll (E), Pit Gong (E) and Shredder Feedback beam (E, held) go off the moment you press.
- Everything with a range, target or landing spot is back to press, aim, click: Fill, Cab slam, Sub drop, Slide, throws, placements, lock-ons, aimed supers.

## v1.82.576 — PC: aimed skills fire on press
- Keyboard + mouse: Q / E / right click / the super key fire aimed skills at the cursor the moment you press. No more arm-then-click-and-release step. Covers every queued skill: drum Roll and Fill, Cab slam, Sub drop, Slide, the alt skills, aimed supers, throws.
- Held skills (Shredder's Feedback beam) start on press and stop when you let go of the key.
- Controllers and phones are unchanged: tap, aim with the stick/drag, let go.

## v1.82.575 — Kart soccer tuning: ball speed
- TUNE has Ball speed (0.3x–1.6x: how fast the ball travels) and Ball top speed (the cap on hard hits, default 22). Practice and Watch bots only.
- Watch bots on phones: the walk stick is hidden and the bar at the bottom fits the screen (long text trims with …, Stop stays visible).

## v1.82.574 — Kart soccer tuning: more sliders, works in Watch bots
- TUNE (top left in Soccer Kart) now also shows while watching bots.
- New sliders: Game speed (slow-mo/fast, practice and watch only), Bot speed, Acceleration, Turning. Kart speed and the ball/jump sliders were already there.
- Settings save on this device and apply right away. "Copy values" copies the changed numbers to send over; "Reset all" goes back to defaults.

## v1.82.573 — Beat Battle: slower running feet
- Heroes' legs step about 5 times a second at full speed (was about 11). They step once per ~0.9 tile covered, so the feet match the ground better.
- Slow moves (slowed, whirlwind) step slower too. Standing still stops the feet as before.

## v1.82.572 — Watch bots: Soccer Kart + menu music
- Practice → Watch bots → Game: pick **Soccer Kart 5v5**. Ten bots play; you're not on the pitch, the camera follows the ball.
- Goal banners name the scorer. The bar shows SOCCER · MATCH n · RED/BLUE wins. Next match starts ~5 s after the clock hits 0.
- The summary lists each score, wins/draws, goals per match and top scorers. Copy works.
- The chill menu songs play under Watch bots matches (both games). They stop when you stop watching.
- Beat Battle watch still works the same.

## v1.82.571
- New on the practice floor: Watch bots (eye button). Ten bots play Beat Battle 5v5 on a loop while you watch. You aren't in the match.
  - Setup: bot difficulty (Easy / Normal / Hard / Expert), how long to run (5 min to 2 hours, or until you stop it), and match length (2–5 min).
  - Every match deals new heroes (each team gets a tank, two supports and two damage).
  - When a match ends the scoreboard shows for about 9 s, then the next match starts.
  - The bar at the bottom shows the match number, difficulty, Red / Blue / draw wins and time left, plus a Stop button. Esc also stops.
  - When time's up (or you stop), a results table shows each hero's games, win %, damage and healing per game, KOs and deaths. "Copy as text" copies it so you can paste it here; "Watch again" repeats the same settings.

## v1.82.570
- Bard: the combo finisher's ring of notes (Chord, Power chord, Cleave) bursts out at the top of the big third swing, about a third of a second in. It used to burst out the moment the swing started.

## v1.82.569 (needs a Render redeploy for online games)
- Bard: the combo finishers no longer heal the whole team at full strength. The Chord (three green swings) and Power chord (mixed) now share a pool of twice their heal across everyone they reach. Chord: one or two teammates get the full 38; three get 25 each; four get 19 each. The Bard's own self-heal is unchanged.
- Bard team healing per second: 1 teammate 68 (unchanged), 2 teammates 93, 3 teammates 92 (was 117), 4 teammates 93 (was 142). The Singer stays the group healer.
- Try it: swing green through a crowd of teammates. Each should get noticeably less than a lone teammate does.

## v1.82.568
- Placed counters: Roadie's and Pyro tech's spell buttons show how many you have out. Roadie: Speaker stack and Cable trap. Pyro tech: Pyro cannon and Flame jet.
- The badge reads e.g. "1/2". It's grey at 0, blue when some are out, and orange when all are out, meaning the next one replaces your oldest.
- On PC and TV the skill bar label reads e.g. "STACK 2/2".

## v1.82.567
- Super counters: the super button shows a ×N badge with how many the super would catch right now. It's grey at ×0 and glows green at 1 or more:
  - Fairy, Dance party: enemies in range
  - DJ, Bass drop: enemies in range
  - Bassist, The Drop: enemies in range
  - Bard, Last verse: teammates in range
  - Blade dancer, Last waltz: enemies in its aim cone
  - Singer, Encore: teammates who are down
- The ranges match the area circles. On PC and TV the skill bar label reads e.g. "DANCE PARTY ×3". Other heroes show no badge.

## v1.82.566
- Singer's Song looks like a heal now: green and mint rings, all three notes are green heal notes, and little + sparkles drift up off the wave. It still shows gold on a beat crit. Enemies it hits still show red damage numbers.
- Singer's Encore button shows how many teammates it would bring back right now: a "×2" badge in the corner. It's grey at ×0 and glows green when someone's down. On PC and TV the skill bar label reads "ENCORE ×2".

## v1.82.565: role balance pass (needs a Render redeploy for online games)
- Tanks hit less, so their value is HP and control:
  - Bass drummer cymbal 50 → 30
  - Bassist maul 29/29/56 → 22/22/42
  - Bouncer shoves 30/30/38 → 25/25/32
  - Pit boss pellets 7 → 8
- Damage hits more:
  - Shredder bolt 20 → 22, Power slide 20 → 35
  - Drummer sticks 16 → 19, Fill 25 → 40, Drum solo hits about 35% softer (680 → about 440 total)
  - Blade dancer Pirouette 32 → 50
  - Keytar shot 24–100 → 34–140
- Utility:
  - DJ records 20 → 23
  - Pit boss Hook 25 → 35
  - Lighting tech Spotlight 15 → 30
  - Pyro cannon bursts 24 → 20
- Healers:
  - Fairy damage notes 24 → 17 (heal notes unchanged)
  - Conductor baton heal 24 → 26
  - Bard lute heal 22 → 33
  - Singer Song 22 dmg / 22 heal → 27 / 38
  - Singer Backup dancers' kick 6 → 10
- Expected per second, one target, no crits (from tools/dps-sim.js):
  - Tanks 56–77 with spells
  - Damage 78–111
  - Utility 73–93
  - Healers 49–64 damage, 59–93 healing
- Play-test: tanks should feel tanky but not the top damage. The Keytar's full charge should nearly two-shot a damage hero. The Singer should feel like a real healer. The Fairy should have to choose between hurting and healing.

## v1.82.564
- Bard's Last verse description says 5 s again. Supers get a ×1.25 boost when the game loads, so it really lasts 5 s and heals 150. The 4 s text in 558 was wrong.

## v1.82.563
- Fairy on a phone gets two sticks like the Bard. The red HARP stick always sends damage notes. The green HEAL stick sends healing notes to a teammate. The heal switch button is gone in this layout, and the controller and PC controls are unchanged.
- Fairy's harp:
  - Facing you, she holds it in front of her chest, below her face, with one hand on the pillar and one in the strings. It used to stick out to her right with an arm stretched across.
  - Facing down-left or down-right, it's held in close and low, so it no longer covers her face.

## v1.82.562
- Singer: every Song attack goes through now. The attack button repeated every 0.52 s but the server only takes one every 0.65 s, so about half were thrown away. Real Song damage and healing go from about 21 to 34 per second.
- New: tools/dps-sim.js runs every hero through art.js (the same rules as the server) and measures weapon, spell and super damage and healing. Run it with: node tools/dps-sim.js > dps.json

## v1.82.561
- Phone in landscape, practice floor: you can walk all the way down to the bottom. It used to stop about halfway, because the hidden chat bar still kept 160px free.
- Practice: the "Instrument / Mode / Tempo" text no longer sits under the Leave practice button.

## v1.82.560
- New game (story.html) character maker: the preview no longer spins on its own. It stands facing you.
- Under each preview: SPIN turns spinning on or off. Stopping goes back to facing you. ↺ / ↻ turn one step and hold that side. Your choice is remembered.
- Controller: □ / X toggles spin. Keyboard: V.

## v1.82.559
- Beat Battle: every area buff or debuff now flashes its exact area as a filled circle when it goes off:
  - Fairy: Tempo (cyan), Dance party (pink)
  - Drummer: Fill landing stun (gold)
  - DJ: Sound shield (cyan), Bass drop (pink)
  - Pit boss: Gong (orange)
  - Bass drummer: Thunder roll (gold)
  - Bassist: The Drop (gold)
  - Conductor: Tuba (green)
- Placed zones (DJ Turntable, Lighting tech Strobe, Smoke) flash at their real size when they land. They used to flash a small fixed ring.
- Area circles stay up 0.9 s (was 0.6 s).
- Unchanged:
  - Hype, Whirlwind, Last verse and the alt skills already had circles.
  - Cone moves (Lullaby, Spotlight, Drum roll, Follow spot) show cones.
  - Encore and Blackout are map-wide.

## v1.82.558
- Bard: Last verse is easy to see now, even in the middle of Whirlwind. A big gold "LAST VERSE!" pops above the Bard and a gold circle shows its reach. Everyone covered gets a thick gold ring with a seconds-left counter. The Bard's banner says how many are covered.
- Bard: tested Whirlwind, then Last verse. Both go off, the team can't drop below 1 HP for 4 s, then the heal lands. (It already worked; it was just hard to see.)
- Bard's Last verse text now says 4 s (it said 5 s, but it has always lasted 4).

## v1.82.557
- PC main menu fills the screen. On a big monitor the logo, your character and the buttons scale up together (about 1.4× at 1920×850, 2.2× at 2560×1300), with no scrollbar. Resize the window and it re-fits. Phones and small windows are unchanged.

## v1.82.556
- Supabase is switched on (supabase-config.js has the project URL and publishable key). Accounts and cloud saves are now live for everyone.
- Main menu: play as normal. In Supabase > Authentication > Users, an anonymous user appears for you (the silent guest account).
- Art studio (https://bowegraal.github.io/Unholy-Keys/art-studio.html): Sign in with bribowe@gmail.com, open the emailed link, and the top right shows "You're the reviewer (Brian)". Team: add Ygor.

## v1.82.555
- New page: art-studio.html, the art studio in the repo (it replaces the Claude artifact). It needs the one-time Supabase setup, then supabase/studio.sql run once with your email in the last line.
- Not set up yet: the page opens in preview. All 251 assets show with live references and templates, but there's no signing in.
- Owner (you): sign in with your email link or Google. Your name shows top right, with Review queue, ZIP and Team buttons. Team: add Ygor's name and email as an Artist.
- Artist (Ygor): sign in with the email you added. Open an asset, drop a PNG, add a note, and submit. It turns yellow (Submitted) for everyone within a few seconds. He sees no Approve buttons.
- Review: Approve turns it green. "Send back for changes" needs a note and turns it red, with the note on the asset.
- Someone signed in but not on the team sees "not on the art team yet" and can't submit.
- ZIP: approved art downloads laid out for the repo (Assets/slots/*.png + manifest.json, art/<section>/*.png).

## v1.82.554
- Hero picker is full screen, both in a Beat Battle game (PICK YOUR FIGHTER / SWITCH FIGHTER) and on the HEROES screen. Heroes are on the left, grouped Tank / Healers / Utility / DPS. The hero you're on is on the right, with its kit, rewards track and loadout.
- Controller: the D-pad moves over the heroes, and the right side shows each hero as you land on it. A picks. In the game, A plays that hero. On HEROES, A makes them your next game's hero.
- Controller: D-pad right goes into the loadout (hat, skin, weapon, skill 2, kit, trail). It only stops on things you've unlocked, and A equips them. The highlight stays where it was after each pick.
- Controller: B closes the picker. Start no longer opens the game menu on top of it.
- Phone: the details show under the list, and tapping a hero on HEROES scrolls down to them.

## v1.82.553
- Controller: press Start in a game, and the game menu opens with Resume picked. The D-pad moves, A picks, B closes it.
- Controller on the practice floor: the D-pad's yellow box now shows on the bottom-right buttons (Free dance, Heroes, Start game, Leave practice). Up and down move between them, and A presses.
- Free dance with a controller: the sub-move buttons now show above the button strip at the bottom. B steps through them.

## v1.82.552
Practice Beat Battle after a win:
- [ ] Push the amp all the way (or win any other way before the song ends) → the replay and scoreboard play, then the round ends about 13 s later and you're back in practice (it used to sit there until the song ran out)
- [ ] Training mode is unchanged (no winner, keeps going)

## v1.82.551
Phantom second player from the mouse:
- [ ] Clicking with a gaming mouse / wireless receiver no longer adds a P2 (devices that only pretend to be controllers are ignored)
- [ ] A real second controller still joins with A / Start
- [ ] Button hints don't flip to controller names when you click the mouse

## v1.82.550
Jam host keeps the controls; room players sized for big screens:
- [ ] Host a jam on PC, reload the page (or an update lands) → within ~90 s it goes straight back into hosting the SAME room, START GAME back, no duplicate "you" in the party list
- [ ] Come back later (up to 10 min): the main menu offers "BACK TO HOSTING <room>"; if the room has closed you get a fresh one
- [ ] Main menu from the game menu while hosting asks "Leave and end your party?" and doesn't offer to come back
- [ ] On a big / wide PC window the people in the jam room are as chunky as the room (they were tiny); phones look the same as before

## v1.82.549
World mockup tools (town.html):
- [ ] Edit (top bar): 1 Ground paints tiles (drag; right click = grass), 2 Dock / overlay, 3 Can't walk (red; right click opens), 4 Props & buildings (click to place, click + drag to move, right click / Delete removes)
- [ ] Selected prop: name, what it says when you look at it, colour (for colour slots), solid on/off
- [ ] WASD pans, + / − zoom, Ctrl+Z undo; edits are still there after a reload; Export / Import JSON; Reset scene
- [ ] Cut tiles: open a tileset sheet, set tile size / offset / gap, drag over tiles, pick a slot (same-size slots listed first), Use → it's in the world at once
- [ ] A multi-tile selection works for buildings and animation frames side by side
- [ ] Tried art (cut or dropped PNGs) is kept after a reload; ⬇ downloads the slot PNG, ✕ goes back to the placeholder

## v1.82.548
World mockup (town.html, also linked from the Art slots page):
- [ ] Lake cabin: the storm-wrecked cabin, broken dock out to the little motor boat (gaps and one missing plank you can't walk on), wrecked shed, debris, fallen pine, reeds and lily pads
- [ ] Your own character (your saved look) walks with WASD / arrows / stick / touch; your partner follows a few steps behind
- [ ] The trail sign or the west path goes to Game Central; the avenue's west end goes back to the lake
- [ ] Game Central: GAME CENTRAL neon arch, plaza and fountain, the arcade, the race zone (track, curbs, start gantry, karts, grandstand), the event center; evening light with glowing signs and lamps
- [ ] The arcade: a cabinet for all 26 games (names over the one you're next to, N / Y shows all), 4 Beat Battle VR pods, the Key Quest table, the prize counter, the exit
- [ ] E / Space / A looks at things and goes through doors
- [ ] Drop PNGs named like a slot (e.g. tile_grass.png) → they show in the world at once; Art slots button lists every slot in the scene with its size and status

## v1.82.547
Couch co-op in hosted rooms (same one-game system as practice):
- [ ] Host a jam on the PC by the TV, start Beat Battle; press A on a second controller → P2 joins the room on its own connection (the server balances teams)
- [ ] P2–P4 move, attack, use skills and pick fighters (on the swap pad mid-game); damage counts on the server
- [ ] Shared / split panes, colour markers and the skill bar work like in practice; chat is hidden while several play
- [ ] Next game of the match: the extra players are still in and pick again
- [ ] Leaving the room (main menu) removes the extra players from the room too

## v1.82.546
Couch co-op in ONE game (practice Beat Battle, no server needed):
- [ ] Practice → Team → Beat Battle with a controller as P1 (or keyboard/mouse); press A on another controller → P2 joins on your team (up to P4)
- [ ] Each player picks their fighter in their own pane (◀ ▶ / LB RB change, A pick; P1 on keyboard: ← → and Enter)
- [ ] Together on one team and close: one shared screen framing everyone; walk apart: it splits (2 side by side, 3–4 in a 2×2)
- [ ] Every hero's full moveset works for P2–P4 (attacks, both spells, aimed skills on the right stick, ultimate, jump)
- [ ] Knockback, dashes and banners hit the right player; each pane shows its own players' banners
- [ ] Bottom bar: colour, hero, health, the four moves with cooldowns; knocked out / picking messages
- [ ] Hold View/Share 2 s: that player leaves; next practice round: everyone's still in and picks again

## v1.82.545
Couch co-op on the TV (open the room's TV link on the computer plugged into the TV, controllers plugged into it):
- [ ] Press A (or Start) on a controller → it joins as P1 (yellow), then P2 (green), P3 (pink), P4 (white)
- [ ] Each player gets their own pane in the room and any game; menus and the fighter picker work with that controller only
- [ ] Beat Battle: players close together share ONE full screen framed on all of them; walk apart → it splits (2 = side by side, 3-4 = 2×2)
- [ ] Coloured ring at each couch player's feet and a P1/P2 tag by their health bar, on every pane
- [ ] Bottom bar: each player's colour, hero, health, and the four moves (RB / LB / LT / Y) with cooldowns and ultimate charge
- [ ] Knocked out shows "back in Ns"; picking shows "Picking a fighter…"
- [ ] Hold View/Share for 2 s → that player leaves; unplugging for 8 s leaves too

## v1.82.544
Soccer Kart — real 3D flips (needs a Render redeploy for other players' sides):
- [ ] Barrel rolls turn the kart over sideways in 3D (no flat squash)
- [ ] Diagonal and back-diagonal flips tumble at the angle, back flip tumbles backward
- [ ] Other players' flips animate the whole way (were a frozen frame) and roll to the right side

## v1.82.543
Beat Battle bots — getting stuck on walls (needs a Render redeploy):
- [ ] Bots (healers following teammates especially) don't stay snagged on wall corners: after ~1 s they step around and re-path
- [ ] A bot knocked into a wall pops back out
- [ ] Bots still wait in their room until the gates open

## v1.82.542
Beat Battle match — Skip timer (needs a Render redeploy):
- [ ] Hosted Beat Battle match: every player presses Skip timer → the game starts right away (was stuck on "Waiting · 2/2 ready")
- [ ] Games 2 and 3 of the match skip too

## v1.82.541
Jam session host — Just play any game:
- [ ] Host a jam on PC → START GAME → JUST PLAY grid lists every game
- [ ] Pick one (e.g. Mars Rally) with no songs added → a built-in song starts and the game begins within ~10 s; the host plays too
- [ ] Friends in the room play it too
- [ ] After it ends: PLAY AGAIN or pick another from the panel; ← Games goes back to the full list

## v1.82.540
Beat Battle online — stuck as Shredder / not shooting (needs a Render redeploy):
- [ ] Hosted game with 2+ players: pick a different hero before the gates open → you really become that hero, and it attacks
- [ ] After the gates open, picking off the swap pad says GO TO YOUR SWAP PAD and you stay your current hero (no mismatch)
- [ ] On the swap pad mid-game, swapping still works

## v1.82.539
Soccer Kart — the second jump press now reads the stick against the way the car faces (needs a Render redeploy):
- [ ] Stick in the middle → a second hop: higher, no spin, no launch
- [ ] Up → front flip, launches forward
- [ ] Left / Right → barrel roll, launches sideways (the car keeps facing forward)
- [ ] Up-left / Up-right → diagonal flip, launches diagonally forward
- [ ] Down → back flip: slows the car, no backward launch; a ball it hits pops UP
- [ ] Down-left / Down-right → back diagonal rolling the opposite way: slows, no launch
- [ ] The second press only works within ~1.3 s of the first jump
- [ ] Other players see the right flip in online play

## v1.82.538
- Bass drummer drum has depth: on the diagonals (three-quarter) the drum is drawn as a cylinder — the near head, then the shell running back to the far hoop with tension rods and shading underneath. Straight side on only a sliver of shell shows behind the head.

## v1.82.537
- Bass drummer side on and three-quarter (both ways, mirrored): both arms now reach to the drum, each hand holding a mallet — the near one low on the near head, the far one on the back rim (no more arm hanging empty by his side).

## v1.82.536
- Bass drummer from behind: the drum is the same width as from the front (it was much wider), so only the two head rims show at his sides.

## v1.82.535
- Bass drummer is now the DRUMLINE CAPTAIN: standard build, marching jacket with gold braid, white shako with a team-colour plume, drum harness.
- The carried drum: wider shell, sits at chest-to-thigh height on the harness. Front / back: the shell across his front (heads at both sides, wider than his body). Side and three-quarter: the drum hangs OUT in front of him, its shell against his belly with the harness strap from his shoulder (it no longer cuts through his body). Checked all 8 facings, the planted Drum shield poses and the portrait.
- Check: Bass drummer, walk a full circle.

## v1.82.534
- Hero parts for the Bass drummer redesign options (not used by any hero yet): shako hat, ear defenders, handlebar moustache, drum harness, marching-jacket braid, fur collar.

## v1.82.533
- Instrument picker: CHIPTUNE now has its own tile on the picker's home page (all the chip.js instruments: leads, arps, bass & waves, FM / SID / noise, drum kit, sound FX). They were filed under Synths → 8-bit, so they were hard to find.

## v1.82.532
- Bass drummer portrait (Heroes page, hero picker, rewards): turned three-quarters with the drum carried at his waist the way he holds it in a game — his face is clear (the drum used to sit over his head).

## v1.82.531
- Renamed Push the Beat / Push it → BEAT BATTLE everywhere players see it: game titles, the START GAME picker, the Jam session playlist, practice, the team pick, the match card (BEAT BATTLE · BEST OF 3), the round title (server: "BEAT BATTLE · Game n"), the Heroes page and Rewards (Beat Battle rewards). The in-match HUD still says "PUSH IT →" as the instruction (push the amp).
- Check: START GAME list, practice game list, rewards menu.

## v1.82.530
- Game menu (blue key / Esc / Start): new REWARDS button → Hero rewards (each hero's track: skins, hats, weapons, skills — the Heroes page) or Push the Beat rewards (your main level, its XP bar and every unlock by level, ticked once you have it; scrolls to your next one).
- Check: key → Rewards → both pages; Back returns to Rewards.

## v1.82.529
- SKILL SKINS (placeholder recolours) on the main level: Ember (4), Frost (15), Venom (25), Royal (37), Blood moon (48). Pick one in the hero picker's SKILL SKIN row; your skills' effects (rings, cones, beams, sparks, the Spotlight beam) take its colour. Damage numbers and weapon swing trails stay the same. Others see it (server rules: Render redeploy).
- Check: hero picker SKILL SKIN row (needs level 4); use a skill.

## v1.82.528
- HERO HATS: every hero has 3 hats, unlocked at that hero's level 1, 4 and 8 (the crown is usually the level 8 one). Pick it in the hero picker's HAT row (Original = their own look). Other players see it (server rules: Render redeploy).
- Your main character can wear a hero's hat once you've unlocked it on any hero: 8 new character hats (Cap, Beanie, Headphones, Bandana, Tiara, Visor, Horns, Flower crown) only show in the character maker once unlocked; Crown, Beret, Feathered cap, Hood and Goggles were already free.
- Check: hero picker HAT row; Character > Hat after unlocking a hat.

## v1.82.527
- Alpha: no hero tokens. Every hero is open; no locks in the picker. The main level, stage effects and weapon skins still unlock as before. (Turn tokens on later: ALPHA=false in PLEVEL.)

## v1.82.526
- Push the Beat MAIN LEVEL (1-50): every game's XP (the same XP your heroes get) also fills your main level. Shown in the hero picker (level, bar, tokens) and on the end screen (MAIN LEVEL · +XP · LEVEL UP · what unlocked).
  - Curve: 900 XP for level 2, +90 per level after (~125 games to 50). Your past hero XP counts toward it.
- HERO TOKENS at levels 3, 6, 10, 14, 18, 22, 26, 30, 35, 40, 45, 50 (12 = every locked hero). Free: Bassist, Fairy, DJ, Shredder. Heroes you'd already played (any XP) stay unlocked.
  - Locked heroes are greyed with 🔒 in the picker; tap one with a token to unlock it (asks first). Training: every hero open.
  - A locked hero saved as your last pick starts you on a free one instead.
- STAGE EFFECTS unlock on the main level (the song effects you see): beat glow (1), light beams (5), drop flash (12), finale confetti (20), breakdown spotlight (28). A TV screen shows them all.
- WEAPON SKINS (placeholder recolours) at levels 8 Gold, 16 Neon, 24 Chrome, 33 Galaxy, 42 Inferno: pick one in the hero picker (WEAPON SKIN row); it applies to every hero's weapon and others see it (server rules: Render redeploy).
- Main level, unlocked heroes and weapon skin follow your account once accounts are on.
- Check: hero picker shows LEVEL + tokens; finish a game — the end screen shows main level XP.

## v1.82.525
- Lighting tech Spotlight: puts a stage light on a stand in front of you, angled the way you aimed, and its beam flashes over the blinded cone for the whole blind (2.5 s), then it's gone.
- Anyone BLIND (Spotlight or Blackout) has a flashing shut-eye marker over their head, above their health bar — enemies included.
- Check: Lighting tech, SPOT at the training dummies.

## v1.82.524
- Accounts (Supabase), switched OFF until supabase-config.js has the project URL + anon key:
  - Everyone gets a silent guest account on first play; progress (name, look, heroes, hero XP/unlocks, loadouts, favourites) saves to the cloud.
  - Main menu "Sign in": Google / Discord / Apple / email link. A guest signing in keeps the same account (progress kept).
  - On a new device, signing in brings your progress over (hero XP: best of both; the rest from the account) and reloads once.
  - supabase/schema.sql: the profiles + friends tables with row-level security (run once in Supabase).
- Check (after setup): play as a guest on the phone, Sign in with Google, then sign in on PC — same heroes and XP.

## v1.82.523
- Game menu: a spinning blue key in the top left whenever you're in a room or a game (phone and PC), Esc on a computer, Start on a controller. Inside: ZOOM - / % / + for whatever you're playing (tap the % to reset; saved per game, the room has its own), Resume, Fullscreen, Leave this game, Main menu. The old fullscreen button moved into it.
- Esc in a game now opens the menu instead of quitting straight away (Leave this game is in the menu).
- Roadie trap, second drop: aiming the other end now shows a solid beam from the end you put down to where the cable will land, with a white ring at the landing spot (it was a faint dotted line).
- Check: phone — tap the key, zoom in/out in Push; PC — Esc; controller — Start. Roadie: drop one trap end, then aim the second.

## v1.82.522
- Training: 2 of the dummies are now YOUR teammates, standing a little behind the middle on your side. They slowly lose health (2.5% a second, down to 20%) so healers can practise. The rest are enemy dummies as before.
- Check: training as a healer (Singer, Conductor, Lute) — heal the two teammates.

## v1.82.521
- Free dance WIDE (the default) is the normal room view again: you're drawn the same size as everyone else. NEAR zooms in and makes you bigger (what WIDE was wrongly showing on phones).
- Push the Beat: the hero picker stays up until the gates open (not just until GO!), and walking round the start room doesn't close it; it closes when the gates open. READY still closes it.
- Check: free dance on a phone (WIDE vs NEAR); start a Push match and wait — picker stays until the gates open.

## v1.82.520
- Party menu: the INVITE button top right is now a party button (👥 + how many people). Tap it: the room code, everyone in your room (not bots), and INVITE FRIENDS (share / copy the link).
- Check: host a room, join from a second phone, tap the party button on both.

## v1.82.519
- Main menu: Key Quest button removed (phone and TV menus) — pick Key Quest from the Jam session playlist. TV menu is now Jam session on top, Character + Practice below.

## v1.82.518
- TV mode main menu (TV / computer, never on phones): just Practice, Jam session, Key Quest, Character as big 2×2 tiles. Turns on with ?tv, when a controller connects, or the "TV MODE MENU" toggle under the buttons ("FULL MENU" switches back; remembered).
- Jam session EXTRAS (optional, both OFF by default — you're just hosting a party): TV Connect (sets the room up for a TV and shows how to cast / mirror) and Performer ON (a performer on stage). Hosting from the TV menu turns TV on automatically.
- In the room, START GAME has an optional TV Connect + Copy TV link (cast, mirror, or open on a laptop / smart TV) — phones work without it.
- Check: PC main menu with a controller plugged in; Jam session extras; START GAME TV Connect.

## v1.82.517
- Jam session is now simple: type a code + JOIN, or HOST A ROOM. The TV / computer / performer choices are gone from it (hosting = just phones, no performer).
- Optional PARTY SIZE (Any / 2 / 4 / 6 / 8): the room turns away people past that number ("That party is full") — bots don't count. Server change.
- PLAYLIST (Any / Music Show / Push the Beat / Soccer Kart / Key Quest — "playlist" is the name for the list of big games): hosting goes straight into that game's setup (Key Quest opens its own room, Push the Beat opens the match room). Any = the START GAME picker as before.
- Both choices are remembered for next time.
- Check: host with party size 2 and have a third phone try to join; host with each playlist pick.

## v1.82.516
- Main menu: the Jam session (and other icon) buttons leave room for the play icon on both sides, so it no longer sits on the subtitle; subtitle shortened to "play with friends · join or start a room".
- Check: main menu on phone and PC.

## v1.82.515
- Bassist facing away: the bass on his back now steps round evenly through left → up-left → up → up-right → right (up-left and up used to look the same).
- Bass drummer: with DRUM UP and the drum held away from us (aiming up-ish), it's drawn behind his body.
- DJ Deck (turntable zone): 14 → 30 damage a second (about 150 to anyone who stays in it the full 5 s, was ~70).
- Training: no clock and it never ends — when a song finishes another game song (random, not the same one) starts straight away.
- Check: Bassist turn a circle facing up; Bass drummer DRUM UP aiming up; DJ DECK on a dummy; leave training running past a song.

## v1.82.514
- End screen: MATCH MVP (big gold star, the MVP card, the Play of the Game) is now the top scorer on the WINNING team only (a draw: top overall). The losing team's top scorer gets a smaller blue star (team MVP) over their pose, and a blue name. Scoreboard rows show a gold / small blue star beside those two names.
- Drummer: base attack is drumsticks again — boomerang throws, hit going and coming back, the hand is empty while its stick is out. The swinging mallets are only the level 7 Big mallets weapon (when switched on). Bots throw from range again. Button reads STICKS.
- Check: finish a match where the other team's player outscores you; Drummer tap attack (sticks fly), then with Big mallets on (swings).

## v1.82.513
- Bard: Taunt / Tavern brawl is now called **Whirlwind** (button, kit text, banner).
- Whirlwind damage 9 → 22 per tick (every 0.3 s for 3 s): about 220 to anyone who stays in it, vs ~90 for a full 3-hit axe combo. Taunt pull, damage cut and cooldown unchanged.
- Check: Bard, tap WHIRLWIND next to a bot — ticks show 22.

## v1.82.512
- Capture the flag: a carried flag rides on the carrier's back — pole behind their shoulders, cloth trailing behind them — and turns with them all 8 ways (behind them facing us / side on, on top facing away).
- Shredder shooting straight up: the mirror of straight down — the guitar held up in front of him with the neck standing straight up over his head (shots from the headstock).
- Bassist: with Cab slam lined up on the stick he takes the cab off his back and holds it out in front with both arms (the bass goes away until he charges).
- Check: carry a flag and walk a circle; Shredder aim straight up; Bassist tap CAB SLAM.

## v1.82.511
- Bassist: Sub drop no longer knocks back — the first enemy it hits takes its damage and is SLOWED to half speed for 2 s (blue ring + "SLOWED" for them). Tested: 70 damage, speed 4.6 → 2.3.
- Bassist: Cab charge is now called CAB SLAM (button, hero page, tips).
- Needs the Render redeploy (art.js rules).

## v1.82.510
- Shots leave from the weapon itself, for every hero: your game sends where your weapon's tip is with each attack/skill, and any projectile it makes (bolts, keytar shots, discs, sticks, mics, candles…) starts there instead of the middle of the player (never through a wall; max 1.4 tiles out). Verified: Shredder shooting up, the bolt starts 0.57 tiles left (at the neck); DJ discs from the hand.
- Shredder facing away (up, up-left, up-right), resting or shooting: both hands are hidden on the guitar in front of him (like the front view from behind), held at his chest with the neck up past his shoulder — no more hands dangling at his sides or the neck sticking out of his hip.
- Needs the Render redeploy (server passes the weapon tip; the rule is in art.js).

## v1.82.509
- Conductor's Orchestra: while it stands, it blows a wave every 0.8 s — red notes rush in on enemies boxed inside (15 damage each wave), green notes ride out to teammates just outside the ring (15 heal). Tested: an enemy inside dropped 340 → 265.
- Conductor's Cue: only goes off on a teammate it will actually reach — no target, no cast and no cooldown spent (it used to land on you).
- Every hero's weapon now has 16 held positions while you aim (the body still turns 8 ways; just walking, it holds the facing's own position). Checked keytar and drumsticks round all 16.
- Shredder facing away: shooting straight up the neck goes up beside his head (not behind it), and on the back diagonals with the neck up the guitar is in front of him (hidden) with just the neck past his shoulder — it no longer looks strapped across his back.
- Needs the Render redeploy (Orchestra waves, Cue rule).

## v1.82.508
- Shredder guitar: 16 held positions tied to the 16 aim directions — the body still turns 8 ways, and within each facing the guitar has its own position plus the half step. From behind, the neck always clears his head (straight up goes past his left shoulder, the half steps further out either side). Checked all 16 close up.

## v1.82.507
- Shredder facing away and shooting up: the guitar neck now points up past his left shoulder and the bolts come off its tip (straight up, it hid behind his head and the shots came out of his hair).

## v1.82.506
- Bouncer: holding someone over his head he's rooted in place (was 80% speed); aim and throw as before.
- Every hero's ult: x1.25 damage / healing / duration (Brawl's first-punch stun +15% too), and ult charge takes 50% longer (charge from damage/healing 1300 → 1950 per full bar, passive charge /1.5). Ult descriptions updated with the new times (e.g. Brawl 3 s, Guitar solo 6 s, Blackout 6 s).
- Needs the Render redeploy (art.js rules).
- Check: Bouncer pick-up (can't walk while holding); ults feel bigger and come less often.

## v1.82.505
- Test: aiming with the touch stick or a controller now snaps to 16 directions (each of the 8 facings plus the halfway between), so shots and skills click round instead of sliding. The mouse on PC stays free aim. Verified: a drag at -18° fires at -22.5°, one at 99° fires straight down.
- Check: aim slowly round with the right stick — it should step, not slide.

## v1.82.504
- Party teams (Push matches and Soccer Kart from START GAME): everyone in the host's room plays on the SAME team, bots fill the rest of both sides. If there are more people than one team holds (e.g. no bots, or 3 people in a 2v2), a PICK YOUR TEAM screen comes up first: RED / BLUE with who's on each, a full side can't be picked, 15 s (or as soon as everyone has picked); anyone who didn't pick goes on the smaller side. The TV shows it without buttons. Tested: 2 players + bots ended up together; with no bots, 3 players got the pick screen, the full side locked, teams came out as picked.
- Shredder: facing down, the guitar points straight down (and straight up facing up) instead of stopping at a diagonal.
- Bass drummer: a bigger drum (chin to thighs), and from behind you now see its ends sticking out either side of him (his mallets are hidden in front of him).
- Needs the Render redeploy (party teams / team pick are server rules).

## v1.82.503
- Main menu: the "Render server" badge is gone, and the music toggle is a small ♫ button in the top-right corner (a red slash through it when muted; "♫ TAP" while the phone is holding the music). The menu moves up with the space saved.
- Check: main menu on a phone — tap ♫ to mute and unmute.

## v1.82.502
- Push updates from the server ~14 a second (was ~7): smoother amp, health bars and projectiles for everyone.
- LAN links: a linked player's shot (bolts, keytar shots, discs…) flies on your screen the moment they fire — worked out on a scratch copy of the game here; the server's real shot replaces it on the next update. Tested with 3 local players: 8 shots shown straight away, no errors.
- Needs the Render redeploy (server update rate).

## v1.82.501
- LAN links, Push: a linked player's attack (swing / shot animation) also goes straight to the others, so you see their swing the moment they make it; the server's copy of the same swing is skipped (no double swing), and hits / damage still come from the server.
- Tested: 3 local players in a real Push match through the local server — links up, direct messages flowing during the match, no errors.

## v1.82.500
- LAN links: a player who reloads and links again is read from the start (their message count restarts); ukLan() also shows where everyone is (dev check). Verified: with 3 local players, one walking, the others see the exact same position as the walker's own.

## v1.82.499
- LAN links: players on the same WiFi now also send each other their position and pose directly (WebRTC data channels, ~30 a second), as well as through the server. Other players' movement shows up within a few ms instead of a round trip to the cloud, in every mode (walking, Push, Soccer Kart, free dance, minigames). The server is still in charge of the game (hits, scores, the amp); it only introduces players to each other.
- Falls back by itself: if a direct link can't be made (router blocks it, different networks) that pair just keeps using the server. No STUN, so it only links devices on the same network. ?nolan turns it off. No on-screen tag (per Brian).
- Tested with 3 local players: full mesh linked, ~29 position updates/s arriving directly, no errors.
- Needs the Render redeploy (the server relays the link setup). Until then nothing changes.
- Check: 2+ phones on the same WiFi in a room — other players should move noticeably smoother. (Dev check in the console: ukLan() shows links and messages received.)

## v1.82.498
- Every held weapon now locks to the 8 facings (one drawn hold per direction, snapping as you turn), like the Bassist: Shredder guitar, keytar, drumsticks, ninja blade, mic, wrench, hook gun, baton, lute, candle, flashlight, harp, the Bass drummer's drum. Attacks, shots and skills still fire exactly where you aim. Checked all 15 heroes in all 8 directions close up.
- Training: the swap pads sit behind you, out against the walls on your side of the dummies (they were in among the dummies by the track).
- Training: a hooked (or shoved) dummy stays where you pulled it for 3 s, then walks back to its spot (it slid straight back).
- Check: walk/aim a slow 360 with a few heroes; in training, hook a dummy.

## v1.82.497
- Roadie cable trap: the second drop now runs the cable FROM the end you put down, the way you aim the stick, and the stick's push sets how long (up to 5 tiles; mouse: to the cursor). The aim preview shows the cable from the first end. Bots unchanged.
- Needs the Render redeploy (art.js rule + server passes the new "leg" flag).
- Check: Roadie, tap TRAP, aim, let go (first end); tap TRAP again, aim from that end, let go.

## v1.82.496
- All heroes (touch): aiming a skill with the attack stick no longer auto-attacks while you aim. Tap a skill, drag the stick to aim, let go to fire; no swings/shots in between. (Confirmed: old build attacked, new build doesn't; the plain attack stick still attacks.)
- Bassist: the resting bass is locked to his 8 facings and is the same hold on his body seen from each way round: in his right hand, head up and back over his right side. Walking a full circle steps it round him (front: up by his right side; side on: trailing up behind him; from behind: up past his right shoulder). Attacks unchanged.
- Check: Bassist walk a slow 360; any hero, tap a skill and aim with the stick for a few seconds before letting go.

## v1.82.495
- Keytar: the keytar now points exactly where you aim, overhead and straight down included (it used to tilt at most ~30°, so aiming up held it out sideways). On touch, a charged shot also keeps the stick's last aim when you let go.
- Drummer: the standard weapon is now plain drumsticks; the big felt mallets only show with the level 7 "Big mallets" weapon (the standard sticks were drawn as mallets all along).
- Hero picker during a match (phone): the panel starts below the Exit button, and "Back to the fight" / "Ready" is a full-width bar pinned at the top — the cards scroll under it instead of sliding past and through the buttons.
- Check: Keytar aim up/down with the right stick; Drummer below level 7 holds sticks; open the hero picker mid-match on a phone and scroll.

## v1.82.494
- Bassist facing away (up, up-left, up-right): the bass floated by his head/shoulder, pointing up from a hand that was down at his hip. Now he carries it low by the neck in his right hand, the heavy end out beside his leg (never between his legs). Other facings unchanged.
- Check: Bassist walking up and aiming up/up-left/up-right with the right stick.

## v1.82.493
- Close-up 8-facing check of all 15 heroes. Fixed:
  - Big Lou (Bouncer) and Strobe (Lighting tech): the hi-vis vest vanished side on; it now wraps round.
  - Blaze (Pyro): the hem flames show side on; Lyric (Bard): belt and pouch show side on.
  - Fairy: facing down-left / down-right the harp sat over her face; it's now out to the side and lower.
  - Bass drummer: the harness strap ran across his face side on; it now comes off his shoulders (front view too).
- Check: those heroes walking left/right and on the front diagonals.

## v1.82.492
- Bass drummer drum, fixing v1.82.491: side on, the drum was too big (covered him to the knees, cymbal over his face) and on the back diagonals it was drawn over his body even though he faces away. Now: a smaller drum (chin to belt) in front of his belly; it narrows to an oval on the three-quarter views; facing away on a diagonal it sits behind him and peeks out past his front; the cymbal sits on the front of the top rim at shoulder height.
- Check: Bass drummer walking all 8 ways, especially up-left / up-right and left / right.

## v1.82.491
- Bass drummer carries the drum like a real marching bass drum (Brian's photo ref): on a harness in front of his chest, chin to belt, heads facing out to his left and right. Facing us: the shell stands on his torso with a head edge-on each side and a mallet in each hand. Side on: the round head faces us in front of his chest. From behind: just the drum's ends either side of him. Same size as v1.82.464, no longer out at the hip.
- The crash cymbal sits off the side / top rim (no longer over his face) and its extra mallet only appears during a crash.
- Check: Bass drummer walking in all 8 directions; Cymbal crash.

## v1.82.490
- Pyro Roman candle damage for players: on touch / controller the lob distance came from how far you pushed the stick (a centre tap always threw ~5 tiles), so candles sailed over close fights and did almost nothing. Now if an enemy is roughly where you aim (within ~23°), the candle drops on them. No enemy in line: stick push still sets the distance. Mouse unchanged.
- Candle rules: minimum lob 2 → 0.8 tiles (close fights), splash 0.9 → 1.1 tiles. Bots already aimed perfectly; balance sim with bots: Pyro 59–60% (was 57–58%), top damage.
- Needs the Render redeploy (art.js rules).
- Check: Pyro on phone, attack an enemy 1–3 tiles away — the candle lands on them.

## v1.82.489
- Fix (v485/486 regression): turning while walking (no aim) made the Shredder's guitar sweep all the way round through his body when the facing crossed sides, even on a small turn. Now only aiming with the right stick / controller eases the weapon round; a walking turn that flips the guitar to the other side just switches it straight over. Same rule for every hero's held weapon.
- Check: as Shredder on touch, walk and turn slowly from right to up (no right stick) — no sweep. Then circle the right stick — it still swings.

## v1.82.488
- Mohawk from the side (Maw the Pit boss, and any hero with a mohawk): the crest now runs front to back along the top of the head as a row of spikes with the shaved scalp showing, instead of a thin stripe. Front and back views unchanged; it still leans back when running.
- Check: Pit boss walking left/right and on the diagonals.

## v1.82.487
- Push scoreboard on phones: DMG / HEAL / PTS no longer overlap. Narrower player column, slim K/A/D columns, smaller headers, and numbers shorten to 1.7k from 1,000 up on phones (PC still shows full numbers up to 10k).
- Check: finish a Push match on a phone — every column readable, headers not run together.

## v1.82.486
- Every hero: the right stick (or mouse) now turns your held weapon even while you walk another way (on touch it used to only follow your walking direction), and the weapon eases after the aim so circling the stick swings it round instead of snapping between 8 directions. Attacks still fire straight where you aim.
- Shredder fix: with a controller the guitar didn't follow the aim at all (the controller turns your facing to the aim, which the check mistook for "not aiming"). It does now.
- Checked all 15 heroes in a 12-step aim circle, both facing still (touch) and facing the aim (controller).
- Check: each hero, circle the right stick slowly and fast while standing and while walking.

## v1.82.485
- Shredder: the right stick swings the guitar. The neck follows your aim all the way round and eases after the stick, so circling it swings the guitar with you (the beam comes off the neck the way you aim, including down-left). It never jabs straight down into the floor or straight up over his face: aimed low it drops to the hips, aimed high it slides out to that side. Let go and it settles back to the normal hold for your facing. Other players see it follow their beam.
- Check: as Shredder, circle the right stick slowly and fast, with and without the beam; aim down-left (the reported case).

## v1.82.484
- Kart soccer zoom starts at 130% on PC (phones stay 80%). A zoom you've set yourself still wins.
- Floatier ball for more aerials: ball gravity 15 → 10 (the slider default too), driving hits lift it (about 2 tiles at normal speed, 5 boosted, was 1 / 3.5), a ground flip kick pops it about 1.8 tiles (was 0.7). Aerial touches still drive it on a flat line.
- Note from v1.82.483: NEAR in free dance lasts until the page reloads (not until you re-enter free dance).
- Check: practice kart soccer — drive into the ball and it should arc up; a boosted hit should go well up for aerial follow-ups. Needs the Render redeploy online (the server runs the ball).

## v1.82.483
- Free dance always starts in WIDE (whole room). Tapping NEAR still zooms in on you, but the next free dance opens WIDE again.
- Check: switch to NEAR, leave and re-enter free dance (or reload) — it should open WIDE.

## v1.82.482
- Shredder guitar at the upper angles: facing up-right now holds the guitar like the back view (neck to his left, screen-left), so right → up-right → up → up-left turns smoothly instead of flipping the neck at the back. Back-diagonals keep the guitar out where you can see it (only straight-on from behind tucks it in front of him).
- Check: as Shredder, walk a full circle with the left stick and watch the guitar neck through the top half.

## v1.82.481
- Push the beat scoreboard: DMG (red) and HEAL (green) columns per player, from the same totals as the end-screen awards. Over 10,000 shows as 12.3k.

## v1.82.480
Controller menu navigation fixes
- Left/right on the controller no longer changes a dropdown when there's nothing further that way. It used to flip the practice settings (Maps take turns, bots…) instead of moving, so you seemed stuck. A still cycles a dropdown.
- Greyed-out buttons can be landed on (Start round while the song is still loading). They just do nothing when pressed, so the cursor isn't stranded.
- Left/right stays on the same row when there's anything on it, and up/down stays in the same column, before jumping elsewhere.
- Checked in the practice panel at a small window size: 18 s → Normal → Song effects → bots along one row; Maps take turns → Start round → Chart along the next.

## v1.82.479
- Music run moved to the Ride & race category, in practice and in the host's game picker (was Party).

## v1.82.478
New minigame: Music run
- An auto-runner race on a course built from the song (ART.RUN.build in art.js, the same on every screen from the chart and the round).
- One floor tile per beat, and the obstacles sit on beats, so running in time you meet each one right on the beat:
  - Amp stacks: jump over.
  - Pits: jump across.
  - Lighting trusses: slide under.
  - Notes to grab.
  - Busier in the chorus, solo and finale (obstacles can come every beat), calm in the intro and breakdown.
- Hitting an obstacle stumbles you back 1.4 beats (2 for a pit). Running clean you catch up at 9% faster than the beat.
- Scoring: 20 per obstacle cleared, more with a combo; notes 5; a finish bonus of 150.
- Everyone races at once:
  - The others run alongside as ghosts with their names.
  - Your place ("2nd of 5") is by who's least behind the beat.
  - A track bar shows everyone's position.
  - State goes out in the pose: sk.cx = how far behind, cy = height, t = run/jump/slide/stumble.
- Controls: the JUMP / SLIDE buttons, or tap the right / left half of the screen, or Space/Up and Down/S.
- Where it's available:
  - Practice (Party > Music run).
  - The show's game list and crowd vote (Party category, lsGames button).
  - The server's allowed modes.
  - Server bots stumble now and then and catch up.
  - Practice bots miss the odd obstacle.
- Tested in a phone landscape practice: the course scrolls, obstacles and notes draw, ghosts race, auto-jumping cleared obstacles, and doing nothing dropped me to 4th.
- index.html, server/server.js, server/bots.js and art.js changed: Render redeploy.

## v1.82.477
- Heroes page: a hero's detail page has a TRY IN TRAINING button. It opens the training area as that hero.
  - In practice it starts straight away.
  - From the menu or a room it reloads into practice (venue.html?practice&train=1), and asks first if you're in a room.
  - It waits up to 3 s for a practice song to load, then trains without music if there's none.
- Tested: venue.html?practice&train=1 opened the training area (the push game on, the dummies placed).

## v1.82.476
Singer backup dancers, training area, alt weapons at level 7, melee swing trails
- Singer: Mic swing is replaced by BACKUP DANCERS (tap, no aim).
  - Two dancers in your team colour step out beside her for 6 s.
  - Each rushes the nearest enemy it can see (6 tiles) and kicks every 0.8 s for 6. Hits are credited to the Singer.
  - They have 40 HP: enemy swings and shots knock them out, like turrets. Cooldown 16 s.
- Singer Song: the wave rolls out faster (8 → 8.5 tiles/s), so moving targets get caught more reliably. Damage and heal are both 22.
- Singer balance (2 x 220 random Hard games each):
  - Old Singer: 55%.
  - First rework (26/26, self-heal, wider arc): 71–72%. Without dancers it was still 71%, so the Song changes did it, mostly the self-heal.
  - Shipped values: 61% in both runs.
  - The dancers also pull bot attention (bots go for enemy props), which helps her in the sim.
- Training (practice > Team > Training):
  - The Push map with at least 4 dummies on the other team. They stand at spots round the middle, drift back after a knock, never attack, and return 1.5 s after a KO.
  - Three extra swap stations (gold SWAP pads) round the map open the fighter picker.
  - The amp stays put, there's no winner, and the song ending doesn't end the round.
- Rewards track: the alt weapon moved to level 7 and the Spell 2 upgrade to level 3 (loadClean, the track list and the lock in the rewards page).
- Alt weapon art: when the alt weapon is equipped, the held weapon draws 1.5x bigger with a gold glint, in game (for everyone) and on the rewards page picture, which now changes as you switch weapons.
- Melee swings (Bassist, Drummer, Roadie, Bass drummer, Bouncer, Blade dancer): the filled cone is replaced by a swing trail like the Bard's that sweeps the area the hit covers.
- Shared art.js changed: Render redeploy.

## v1.82.475
- Removed the copyrighted song from songs/. It had been blanked to a 2-byte file but not deleted, so the practice list still showed it, picked it at random and failed with "decoding failed".
- The practice song list now skips any file under 20 KB, so a blanked-out song never shows up.

## v1.82.474
- INVITE button on the room screen: under START GAME for the host, under ADD SONG for everyone else. Anyone in a room can text friends the link: the phone's share sheet, or it copies "Come play Unholy Keys with me! Room CODE: link" (the button shows LINK COPIED).
- Tested against a local server: the host's room showed INVITE under START GAME, and the copied text had the room's code and link.

## v1.82.473
Invite friends button
- The host's START GAME picker and the Push the beat / Soccer Kart setup panels have an "Invite friends · text them the link" button.
- On a phone it opens the share sheet (Messages etc.) with "Come play Unholy Keys with me! Room CODE" and the link venue.html?room=CODE. Where there's no share sheet it copies the message and link instead.
- The link opens the join screen with the code filled in.
- Tested against a local server: the copied text had the room code and link.

## v1.82.472
Host jumping on stage gets the instrument
- When the host of a phone room jumped on stage, the bottom half showed the full host page (LIVE, SETUP...) instead of the instrument pad. The stage instrument (index.html?guest) found the host's saved room in this browser and "resumed hosting" it, which could also fight the real host engine for the room.
- index.html: guest mode never resumes or saves hosting.
- Test: host a phone room, jump on stage. The bottom half shows "Tap to start playing", then the instrument. The room keeps running.

## v1.82.471
Bard balance, finisher centre, character menu, bot counts
- Bard balance (2 x 220 random Hard 5v5 games): it was at 56% in both runs. Whirlwind hit 11 → 9, Shred 32 → 28. Re-run: 53% and 50%. (The Fairy is 43–50%, within noise of before.)
- Bard finisher centre moved out to 2.6 tiles in front (was 1.5), at the end of the swing where the reference shows it. The Bard's own heal from Chord and Power chord now always reaches him, even when he's outside the ring. Against a wall, the centre steps back toward him until it's clear.
- Character maker: Back and Save changes are now also at the top of the menu (they act the same as the bottom pair and both light up when there are changes).
- Bots:
  - Practice offers any number of practice dancers, 0–9.
  - Team games (Capture the flag, Kart flag, Kart soccer, Push the beat) list only even-team counts: Just me, 1 v 1, 2 v 2, 3 v 3, 4 v 4, 5 v 5.
  - Room hosts can fill to 1 v 1 … 5 v 5 (server MAX_FILL 8 → 10).
- Shared art.js and server/bots.js changed: Render redeploy.

## v1.82.470
Song effects are optional (off by default)
- The Push the beat and Soccer Kart setup panels (START GAME) have a SONG EFFECTS Off / On switch. It starts Off every time you pick a game.
- The host's switch goes to the server (new "vibe" message, room.vibe) and on to everyone. It's also in room-state for people who join late.
- When it's off, the server ignores song parts for the Push rules (no faster amp, drop or fireworks) and nobody gets the light show. Turning it off mid-game clears the current part.
- Practice: a "Song effects" checkbox next to the practice settings (off by default, remembered in this browser).
- Tested against a local server: switched On in Soccer Kart (the client saw it), then picked Push the beat and it was Off again.
- server/server.js, index.html and venue.html changed: Render redeploy.

## v1.82.469
The song drives the map (Push the beat + Soccer Kart)
- The part of the song that's playing (intro, verse, chorus, solo, bridge, breakdown, finale, outro) now changes the game.
  - Online, the room's music already sends song-part; the server passes it to the Push rules (PUSH.setPart).
  - In practice, it's read from the song's chart.
- Push the beat gameplay (art.js, PUSH.VIBE):
  - Chorus: the amp rolls 30% faster.
  - The drop (a breakdown going into a chorus, or the finale starting): a shockwave from the amp knocks back everyone within 3.6 tiles, does 12 damage and a short stun.
  - Finale: fireworks rain round the amp every 1.3 s. A warning ring shows for 1.1 s, then a bang does 24 to anyone in it, either team.
  - The stage never KOs anyone (it leaves you at 1 HP at worst).
- Visuals on both maps (VIBEGFX):
  - A floor pulse on the beat, stronger in the chorus and finale (pink/cyan in the chorus, gold in the finale).
  - Sweeping light beams in the chorus and finale, confetti in the finale.
  - The screen darkens round you in the breakdown.
  - A white flash on the drop.
  - Push also shows banners (CHORUS · THE AMP ROLLS FASTER, BREAKDOWN · THE DROP IS COMING, FINALE · FIREWORKS!, THE DROP!), a screen shake, the falling shells and their bursts.
- Headless check: in the chorus the amp went 2.73 tiles in 2 s (1.37/s). The drop hit both players and knocked them back. 6 s of finale gave 4 bangs.
- Test hooks: ukVibeTest("chorus") in a Push practice, window.__vibeForce="finale" for Soccer Kart.
- Shared art.js and server/server.js changed: Render redeploy.

## v1.82.468
- Bard finishers: the SHRED / CHORD / POWER CHORD text is gone. The ring of red / green notes shows which one it was.

## v1.82.467
Jam session box in the Key Quest style
- The Jam session box (and the host picker) use the Key Quest menu look: neon grid backdrop, glowing cyan title, pink-to-purple gradient buttons for starting a room, and dark buttons for Join, Performer and Cancel. Text is centred.
- Shorter button descriptions so the whole box fits on a phone.

## v1.82.466
Character favourites
- The character maker has a FAVOURITES box above Save changes. "+ Save this look" stores the current look (up to 12, newest first, no duplicates). Tap a thumbnail to switch to it (gold outline = the look on screen), then Save changes to wear it. The x forgets one.
- Stored in this browser (localStorage uk_favs), not on the server.
- Tested on an iPhone viewport: saved 3, switched to one, removed one.

## v1.82.465
Main menu: one Jam session button, START GAME in the room
- Main menu: Join game, Host and Push It are now one button, "Jam session". It opens a box with a room-code field (Join) and the ways to start a room (Just phones / Phones + a TV / From a computer, plus the Performer switch). Practice stays offline.
- In a room you host, the corner button is START GAME. It asks what to play:
  - Minigame Music Show: the playlist show, with crowd-voted minigames.
  - Push the Beat: the best-of-3 match panel.
  - Soccer Kart: one kart soccer match per song. Pick 1/3/5 songs and bots. Uses the new ukParty.play(mode,n) in index.html: a show with no game vote, the same game on every song.
  - Key Quest: it runs in its own room, so after a confirm it closes this one and starts a Key Quest room (friends rejoin with the new code).
- "← Games" goes back to the picker (not while a game is running).
- Tested against a local server on an iPhone viewport: menu, Jam session box, start a phones room, START GAME picker, Soccer Kart panel, back, Push the Beat panel.
- Test: main menu > Jam session > Just phones. START GAME > each option. A friend joins with the code from Jam session.
- index.html (party engine) changed; the server is unchanged.

## v1.82.464
Bass drummer carry, results screen fit
- Bass drummer: one carry in all 8 directions. A round drum (head to the camera) slung at waist height beside him, about the size of the reference screenshot: radius 0.6 tile, 1.15 tiles out to the side, a sling from the shoulder. It sits in front on side views, at his right hip from the front and back (drawn under him from behind). With the shield up, the shield drum shows as before.
- End-of-match results: the panel now fits the visible screen on phones, kept clear of the notch and the home bar (safe-area insets, 100dvh), so the title and DONE button aren't hidden under the status bar.
- Test: Push the beat as the Bass drummer, walk all 8 ways. Finish a match on a phone and check RED/BLUE WINS and DONE are fully visible.
- art.js drawing changed only (no rule change).

## v1.82.463
Bard Tavern brawl: taunt + whirlwind
- Tavern brawl keeps its 2 s taunt and damage cut, and the Bard now also spins a whirlwind for 3 s. Every 0.3 s it hits every enemy within 2.2 tiles for 11 (about 110 if they stay in it). Taunted enemies walk straight into it.
- While spinning, the Bard moves at 85% speed and can't use normal swings. The body spins round, with a red/green trail.
- Cooldown is 16 s (was 9 s).
- Headless: 10 whirl hits, 110 to an enemy next to him, 0 to one 4 tiles away. Balance (120 random Hard games): Bard 52%.
- Shared art.js changed (new "whirl" state): Render redeploy.
- Test: Push the beat as the Bard, press TAUNT near enemies. They come at you, you spin and hit them for 3 s, and TAUNT then waits 16 s.

## v1.82.462
Bard self heal only on the third hit
- Green hits 1 and 2 heal only the nearest teammate in the cone. With nobody there, they heal no one, so the Bard no longer heals himself.
- The Bard's own heal comes only from the third-hit finisher (Chord heals him 20, Power chord 12).
- Headless: green alone heals nobody; with a teammate in the cone, the teammate gets 22.
- Shared art.js changed: Render redeploy.

## v1.82.461
Bard finisher centred in front
- Chord / Shred / Power chord are now centred 1.5 tiles out in front of the Bard, halfway along the swing (LUTE.fin), not on the Bard. Both the hits and the note ring use that centre. If the spot is inside a wall, the finisher falls back to the Bard.
- Headless: red x3 now hits the enemy in front (32) and not the one behind.
- Shared art.js changed: Render redeploy.

## v1.82.460
Bard finisher: ring of music notes
- The Chord / Shred / Power chord finishers now burst a ring of 14 music notes out to the edge of the song's reach instead of a filled circle. Green notes for Chord, red for Shred, alternating red and green for Power chord. About 1 s, fading at the end.
- drawNote (art.js) now keeps any fade the caller set. Drawing only, no rule change.
- Test: Push the beat as the Bard, finish green x3, red x3 and a mix.

## v1.82.459
Bard green stick fix
- Holding the green LUTE stick pushed over kept swinging the red axe: the held-stick repeat ignored which stick it was, so green-green-green came out as SHRED. It now repeats heal swings.
- Checked on a phone: held green stick sent 8 swings, all heal (n 1-2-3 looping), so the finisher is Chord.
- Page-only change.

## v1.82.458
Tap the attack stick to swing where you face
- A tap anywhere in the inner part of the attack stick (up to 70% of its radius, no drag) swings the way you're facing. Before, a slightly off-centre tap aimed in that random direction.
- Dragging more than 12 px, or pressing out at the edge, aims as before. The same applies to queued skills on release and to the Bard's twin sticks.
- Checked on a phone (landscape): centre, 8 px off and half-radius taps all swung the way the player faced; an edge tap aimed.
- Page-only change.

## v1.82.457
Bard combo fix, no attack aim cone
- Bard green swing always heals: the nearest teammate in a wider cone (3.0 tiles, was 2.2 with a narrow arc). With nobody there, it heals the Bard at full strength (it used to heal only 35% for himself, which looked like a miss).
- Three reds is now SHRED, an AOE damage song: 32 to every enemy within 3.2 tiles (the same ring as Chord). It replaces the one-arc Cleave.
- Three greens = Chord (AOE heal) and a mix = Power chord (half damage, half heal) are unchanged.
- Each swing's colour is stored by its combo position, so a dropped swing can't shift the finisher. A missing swing counts as the finisher's colour.
- The swing cooldown on the server has 25% slack, so swings that arrive bunched over the network aren't dropped (the client swings every 320 ms; the server limit was 300 ms).
- Removed the faint swing-area cone shown while aiming a plain attack (mouse and attack stick). Skill previews still show. Flag: SHOW_REACH in venue.html.
- Headless check: RRR = SHRED hits enemies on both sides; GGG = Chord; RGR = Power; RRR at 100 ms and 200 ms gaps is still SHRED. A green swing alone heals the Bard 22; with a teammate in the cone, the teammate gets 22. Balance (120 random Hard games): Bard 50%.
- Test: Push the beat as the Bard. Swing red x3 into a group, green x3 near teammates, green with nobody near (you heal). Aim attacks: no cone.
- Shared art.js changed: Render redeploy.

## v1.82.456
Worm facing, unused controls hidden
- Worm: the forward surge now goes the way the worm faces (it used to surge right even when facing left, so it looked like it was going backwards). It also keeps facing the side you last wriggled to when you let go.
- Free dance hides controls that do nothing in the current dance:
  - The right stick is hidden for Robot Wave/Pop, all of MJ, Carlton Variation/Jump on it. This is worked out automatically by checking whether the stick changes the dance at all.
  - The hand controls are hidden for the Worm.
- Test: free dance > The worm, wriggle left then let go (stays facing left, head leads). Pick MJ: no right stick. Pick Headbang: both sticks and hands.
- Shared art.js changed (worm surge): Render redeploy.

## v1.82.455
Shake it facing restored
- Shake it ignores the sticky left-stick facing again. It stays facing away, as it did before v454 (walking at the stick's edge and the angled lean still work like before).
- Test: free dance > Shake it, push the left stick every way and let go. The dancer stays facing away.

## v1.82.454
Free dance: left stick sets your facing
- The turn arrow buttons are gone.
- Push the left stick any of 8 ways and you turn to face that way. You keep facing it after you let go.
- The Worm and the Shuffle still face the way they travel.
- Other players see your facing (sent as fd.f).
- Test: free dance, push the left stick right, up, left, diagonals, then let go each time. Check the dancer stays facing that way.

## v1.82.453
Headbang: right stick takes over
- Hair windmill: push the right stick out and the hair points where the stick points. Circle the stick to windmill. Let go and the beat loop comes back.
- Headbang: push the right stick up or down and your head follows it (up = flung back, down = hair over the face). Flick it to bang. Sideways still does Bang right / Bang left.
- The move name reads "Windmill!" / "Bang!" while you're in control. The help line explains it for those two styles.
- The WIDE/NEAR switch also moves clear of the fullscreen button (desktop/Android).
- Test: free dance > Headbang > Hair windmill, circle the right stick (arrow keys on PC). Then Headbang, flick up and down.
- Shared art.js changed: Render redeploy so other players see your windmill.

## v1.82.452
Free dance view toggle
- The WIDE/NEAR button is now a two-part switch: the lit half is the view you are in (it used to show the view you would switch to, so it read backwards).
- WIDE never zooms past normal and NEAR is always in close, even on tall phones.
- Moved to the top-left corner (portrait) or just right of the dance list (landscape), clear of the style tabs and lists.
- Test: free dance on a phone, tap the switch both ways in portrait and landscape. WIDE shows the whole room.

## v1.82.451
- Free dance: dances no longer reset or skip. The tempo detector re-anchors its beat grid every half second, which sent the dance's beat count back to 0 (or ahead) each time, so moves built on bars and phrases kept restarting. The count now runs on continuously, following the beat's phase without jumping whole beats, so every dance plays its full loop.

## v1.82.450
- Visual sweep fixes:
  - Fairy: the harp is held lower and out to her side, off her face.
  - Bard (Lyric): the lute shows from behind (on top, over his shoulder) instead of vanishing under the cape; the hat has a band and a plume swept back (it read as a horn).
  - Keytar: played across the body; it tilts with the aim but never points straight up or down (shots still go where you aim).
  - Bassist: from behind, the bass rests up over his shoulder instead of pointing at his feet.
  - Bass drummer: from behind, the drum's two ends and mallets show either side of him.
  - Pyro tech: the chest flames no longer show on the back of his coat.
  - Bouncer: bare fists (the brass-knuckle sprite read as a ring on his chest).

## v1.82.449
- Ultimate button: when it's ready it's bright yellow with black text again (the new gold box colour was covering it). While charging, the fill is a soft gold.

## v1.82.448
- Pyro tech Roman candle: lobbed in an arc to where you aim (PC: cursor distance; phone/controller: how far you push the stick; a tap lobs ~5 tiles), lands (10), bounces once, then burns on the ground for 3 s (10/s to enemies in it) and fizzles out. Fires every 0.7 s. Sims: Pyro 58%.
- Back-diagonal views (every hero): the head no longer splits into a light and dark half; it reads as the head turned, with the cheek and ear showing at the near edge.
- Bouncer bots no longer freeze while carrying someone (their nearest enemy was the person over their head, so they stood still).

## v1.82.447
- Push picker on small teams: on a team of 2 or 3 you can now switch to any role (the keep-a-tank-and-healer rule only applies to teams of 4+). Before, a 2-player team (you + a bot) left the Utility and DPS cards doing nothing ("swap requested").
- Pyro tech's face side on: the headphone cup sat over his eye; now the band goes over the top and the cup sits over the ear (also fixes the Shredder's side view).
- Fairy: the gold cape is gone (it covered her whole back like a yellow box); wings only.

## v1.82.446
- Practice, game after game: when a round finishes, the next game song is lined up automatically (a different one each time). Only when you're on the game's own songs: your own file, Backing Track or a YouTube pick stays put. You can still pick a different song before starting.
- Music quieter in sound-effect games: Push the beat and kart soccer play the song at about half volume (practice and live shows), ready for the new SFX. Every other game is unchanged. (YouTube songs aren't turned down yet.)

## v1.82.445
- Conductor baton: healing comes first. A hurt teammate where you aim always gets the heal, even with an enemy right there; a teammate at full health doesn't count, so the baton zaps the enemy instead. If nobody's hurt along your aim and there's no enemy there either, it heals any hurt teammate in reach within a wide cone. The target marker shows the same pick.

## v1.82.444
- Phones, every hero: while a skill is queued on the stick, the other buttons hide (other skills, ultimate, jump, the Bard's second stick). Only the stick (in the skill's colour) and that skill's own button stay; tap the button again to cancel. They come back once it's fired.

## v1.82.443
- Move & resize buttons: sideways and upright layouts are now saved separately for every game (moving a button sideways no longer moves it upright). Your current layouts were set up sideways, so they're kept as your sideways layouts; upright starts from the defaults. The editor says which one you're editing.
- Push hint "Push the amp into Blue's end · undefined" fixed: the new heroes have their tips (Bouncer, Bard, Pyro tech, Lighting tech).

## v1.82.442
- Bass drummer's drum redone like a marching bass drum (Brian's ref), heads facing out to his left and right:
  - Side on: the drum sits in front of his chest and you see the round drum head straight on (team-colour hoop, claws, band mark), on a carrier hook over his shoulder; his near hand works a mallet on the head.
  - Facing you: the drum runs across his belly (shell side on, a head edge-on at each end), straps over both shoulders, a mallet held up by each head. Arms hang down by the ends (no more crossed arms).
  - Facing away: the drum's on his far side, only its ends and the mallet heads show past him.
  - He always holds both mallets. The attack is a mallet strike on the drum head (pull back, snap in, sound rings), not the drum thrust.
- Button labels: "tap" now only on buttons that go off at once; skills that queue onto the stick say "aim" (e.g. Lullaby: aim, Taunt: tap). The attack stick says "aim".

## v1.82.441
- Bouncer: Pick up and throw. Tap the skill: a blue ring shows he's ready (3 s). Walk into an enemy and he picks them up over his head (they're stunned and go where he goes; he walks a bit slower). The throw is then queued on the stick: aim and let go (PC: aim with the mouse and click, or press Q again). Into a wall = stun; into another enemy = both hurt. Held 2.5 s without throwing = thrown the way he's aiming. Bots do it too (they throw you at the nearest wall).
- Bard bots heal properly: they now heal a hurt teammate next to them even when no enemy is near (they only swung when an enemy was close), and walk over to the most hurt teammate within 9 tiles.

## v1.82.440
- Bard swings (Brian's reference: big sweeping swings): hit 1 sweeps across one way, hit 2 sweeps back, hit 3 crouches, spins the axe-lute all the way round and settles it on the shoulder. Each swing leaves a fiery crescent trail that follows the weapon (red axe, green lute, gold power chord).
- Bard has a deep crimson cape (streams back when running).

## v1.82.439
- Bard's axe-lute redrawn from Brian's reference: bent-back pegbox with brass pegs, long fretted neck (team-coloured grip wrap), pear-shaped lute bowl with a rosette hole, and a crescent axe blade hugging the lower edge of the bowl.

## v1.82.438
- Pyro tech: the attack is a Roman candle now: fireworks balls (12 each, range 7.5, colours take turns), hold to keep firing. The Sparkler moved to the alt weapon. Sims on Hard bots: Pyro wins 58% (watch it); HP 320 to 300. Lighting tech bolt 24 to 26.
- Stick colours, every hero (phones): the stick knob is red for attack, green for heal mode. Each skill box has its own hue: spell 1 blue, spell 2 purple, ultimate gold. Queue a skill and the knob turns that skill's colour (the aim preview too). Cooldown shading on the boxes is dark now so the hue shows.
- Bard on a phone: two smaller sticks side by side, AXE (red) and LUTE (green), both aim. Queue a skill (e.g. Lullaby) and they swap to the one big stick in that skill's colour until you fire it.
- Play of the game: the ground no longer flashes around. The replay camera now follows the player smoothly and holds its spot when a snapshot misses them (it was jumping to your own live position for those frames); live screen shake no longer leaks in.
- Pyro flame jet now shows when it's re-arming (the dim nozzle), and the Sparkler's sparks show for other players (wrong event name before).

## v1.82.437
- Bouncer: the attack is a real punch now: jab, jab, then a wind-up haymaker (knockback). Brawl is a run of big haymakers: wind up, lunge forward a step with the arm all the way out, pull back; 6 punches over 2.5 s (37 each, first stuns), steer with your aim.
- Lock-on targeting (new, shared): skills that land on one person now show who while you aim: a dashed line and a ring + arrow on them, green for a teammate, red for an enemy. Moving the aim (stick, mouse or joystick drag) picks between targets, and letting go fires on exactly that person. Used by: Bouncer Bodyguard (now aimed, was instant), Bouncer Grab and throw, Conductor Cue, Lighting tech Follow spot (alt skill). Hooks (Pit boss, Singer) stay skill shots.
- Bard on a phone: no right aim stick. AXE (red) and LUTE (green, heal) buttons swing the way you're facing; hold to keep swinging. Lullaby fires the way you face too. PC and controller unchanged (fire / alt fire).

## v1.82.436
- Phones: the network readout (ping / updates / fps / low detail, bottom left) no longer gets stuck on. A quick three-finger touch used to switch it on and it stayed on for good across visits. Now it takes holding three fingers for 1.5 s, only lasts for that visit, and phones that had it stuck on are cleared on load. PC: F3 or ` still toggles it and remembers.

## v1.82.435
- The game is now called Push the beat (menus, picker, practice, titles). In-game hints that say "push the amp into the other end" still say amp, because the cart is an amp.
- Bug fix: the 3rd hit of the Bassist and Blade dancer combos (and the new Bouncer and Bard) threw an error and never went out (missing combo breather since v1.82.410). Check the 3rd swing lands.
- Balance pass (1,800 simulated 5v5 games on Hard bots, random legal comps). Every hero's win rate went from 35-69% to 43-56%:
  - Nerfs: Pyro tech (Sparkler 9 to 7 damage, reach 2.5 to 2.2; cannon 30 to 24 damage, fires every 1.8 s instead of 1.5 s; flame jet 45 to 36), Pit boss (HP 480 to 450, Amp blast pellets 9 to 7, Gong shield 30 to 22 per hit), Drummer (mallets 25 to 23), Bard (axe 28 to 25, lute heal 24 to 22, Cleave 46 to 40, Chord 46 to 38, Power chord 28 to 24, Tavern brawl takes 70% damage instead of 60%), Roadie (speaker turret 12 to 10).
  - Buffs: Bouncer (HP 500 to 560, shoves 26/26/32 to 30/30/38, Brawl punches 24 to 28, grab reach 1.9 to 2.1, grab damage 40 to 44, grab cooldown 8 s to 7 s), Lighting tech (HP 300 to 320, bolt 18 to 24, Spotlight cooldown 9 s to 8 s, Strobe slows 45% instead of 40%), Blade dancer (HP 330 to 350), Keytar (HP 240 to 260, shot 20-90 to 24-100), Bass drummer (HP 520 to 600, bash 40 to 50, charge 30 to 36), Fairy (HP 320 to 340, heal notes 26 to 30), Conductor (baton heal 20 to 24).

## v1.82.434
- Push: four new heroes, all playable with bots.
  - Bouncer (tank, Big Lou): Shove 3-hit combo (3rd pushes further); Grab and throw (Q, aim: wall = stun, into an enemy = both hurt); Bodyguard (E, aim at a teammate: half their damage comes to you, dash to them); Brawl ultimate (punches, first one stuns, keep aiming to steer, slow while punching). Alt skill: Velvet rope (enemies can't cross, your team can).
  - Bard (healer, Lyric, axe-lute): fire = axe swing, alt fire (right click / R2) = lute swing that heals; 3rd hit: all axe = Cleave, all lute = Chord (big heal ring), mixed = Power chord (heals + hurts). On a phone the lute side is picked for you when a hurt teammate is in the swing. Q Tavern brawl (taunt: enemies forced toward you 2 s, you take less), E Lullaby (cone sleep 2 s, a hit wakes), ultimate Last verse (team can't drop below 1 for 4 s, then a big heal). Alt skill: Charge in.
  - Pyro tech (utility, Blaze): Sparkler cone (hold), Q Pyro cannon turrets (up to 2, 10 s), E Flame jet (aim at a wall: fires across the lane when an enemy passes), ultimate Finale (aimed fireworks area, last shell stuns). Alt skill: Smoke machine (team inside hidden).
  - Lighting tech (utility, Strobe): Light bolt, Q Spotlight (cone blind 2.5 s: your screen goes dark except close round you), E Strobe zone (slow), ultimate Blackout (every enemy blind 5 s). Alt skill: Follow spot (marked enemy takes +25%).
- Check: picker rows (Bard under healers, Pyro/Lighting under utility), each move's visuals, taunt forcing your walk, sleep Zz and waking on a hit, blind dark screen, rope blocking only the enemy team. Numbers aren't tuned yet: balance pass next.

## v1.82.433
- Push: Willow is now the Fairy (the class was Bard; a new lute Bard is coming). Short like Static, clear fairy wings (behind her side on, on her back from behind), and she floats a little off the floor with a gentle bob. Floating: floor traps (cable trap), slow zones and the Wall of death fire trail miss her, same as a jump.

## v1.82.432
- Hero rig: new parts for the upcoming heroes (fairy wings, flames hem, lanyard pass, belt pouch, cable coil, star, head lamp, earpiece, floppy feathered hat, welding mask, flower crown). Nothing in the game uses them yet; they're on the hero look picker page.

## v1.82.431
- Controller typing: pressing A on a text box (your name, room code, chat) opens an on-screen keyboard: D-pad + A to type, X deletes, Y space, Start/DONE finishes, B cancels.
- Menus with a controller: the first press lands on the big button nearest the middle (not the fullscreen icon in the corner); B presses the screen's own Back / Close button when it has one (so the character creator asks to save), else Esc.
- Checked with a simulated controller: main menu, character creator, Key Quest setup + a minigame, join, every practice game.

## v1.82.430
- Button hints follow the device you're using right now: keyboard/mouse, touch, or a controller (Xbox, PlayStation or Switch names, detected from the pad). Pick up a controller and on-screen hints rewrite as you watch ("Space" -> A / ✕, "(Esc)" -> B, Shift -> LT, WASD/arrows -> left stick, "Q spin" -> X, PlayStation names -> your pad's); touch the keyboard and they switch back. Push hints and tips follow too.
- Controller strip at the bottom: in menus "A Select · B Back · Menu Skip/start"; on the dance floor "L Walk · A Dance · X B Y Moves · D-pad Buttons"; in a game, a legend of that game's buttons (every game, in your pad's names).
- Controller support everywhere in the game (not the PC studio page):
  - Dance floor / jam room: left stick walks (it used to move a menu highlight), A dances, X/B/Y moves, D-pad picks an on-screen button and A presses it.
  - Target dance: any face button hits the next target; hold to ride a swoop. Note highway (7 keys): LT LB D-pad left, D-pad down/A, X/D-pad right, RB/Y, RT/B, key caps show the buttons. 4 keys: D-pad or X A Y B.
  - Walk race: the left stick is your cursor, trace each dance with it.
  - Push hero picker, Sweep word quiz, scoreboard and Play of the game work like menus (D-pad + A); B never quits a game from them; B skips Play of the game.
- Tested every practice game with a simulated controller (stick, A/B/X/Y, triggers): no errors.

## v1.82.429
- Drummer: now a mid-range melee hero. Mallets swing (2.6 tiles, wide arc, hands take turns, 25 dmg / 0.4 s; Big mallets variant 34 dmg / 0.58 s, 3.0 reach) instead of thrown boomerang sticks. Drum solo still throws sticks. Bots fight close. The sticks are drawn as real bass mallets (light wooden handle, big round felt head).
- End screen: VICTORY / DEFEAT strip with every player posed (winners cheering and bouncing with arms up, losers slumped and dimmed with a sweat drop), a gold star over the MVP. Awards row: Most damage, Most healing, Most KOs, On the amp, Most assists (new per-player stats tracked by the rules).
- TUNE button sits below the mini leaderboard instead of on top of it.

## v1.82.428
- Push: Play of the game. The client keeps a rolling 12 s replay buffer (20 snapshots/s) and each player's best stretch (KOs, especially multi-KOs; saves, pulls, heals, blocks and hits count a little). At the end, the MVP's clip plays full screen through the normal renderer with the camera on them ("PLAY OF THE GAME", name + hero, SKIP), then the scoreboard.
- Scoreboard: a MATCH MVP card with their hero, KOs, assists and points, and a PLAY OF THE GAME button to watch it again.
- Songs: the starting song is now random from the game's songs (was always Dip).

## v1.82.427
- Push hero picker (phone): the TUNE button no longer shows over the picker or scoreboards (only while playing); the title sits below the EXIT button; long names (Conductor) fit their cards; the team line shows the role lock (TANK x/1 · HEALER x/2 · DPS x/2); the Bass drummer's card shows him with his drum on the harness instead of the old cymbal.

## v1.82.426
- Phone instrument, upright: the pitch bar now stands up the left side (ROOT at the bottom, highest at the top) for the left thumb; the stage sits top right and the arrow keys sit low on the right for the right thumb. Slide or tap up/down the bar to change pitch. Sideways layout unchanged.

## v1.82.425
- Kart soccer fix: the ball could get pinned inside the boards (a kart pushing it into a corner wall, usually behind the goal line) and stay there forever; the unstick couldn't move it out. Now a ball inside a wall is put back on the nearest open spot, moving away from the wall. Sims (6 bots, 20-min games): before, 5 of 7 games ended with the ball jammed in a wall; after, 0 of 7.
- Button layout editor: TUNE > MOVE & RESIZE BUTTONS. Drag any on-screen button (and the stick) to move it; tap one and use SIZE (50-200%). Reset button / Reset all / Done. Saved per game on this device. Kart soccer has it in its TUNE panel; every other game with on-screen buttons gets a small TUNE button (top left).

## v1.82.424
- Kart soccer aerials: a touch in the air sends the ball where you hit it on a flat line (low catch = up a little, top of the ball = down) instead of straight up; an aerial flip drives it flatter. Goal is taller (2.6, was 2.2) but you can still chip over. Sims: aerial-touch goals 0% -> ~20%, aerial-flip goals 18% -> ~50%, balls over the bar cut by ~2/3.
- Kart soccer boards: bounce 0.7 (was 0.88), so fewer random board goals (~20% fewer in sims). Tune panel default updated.
- Push role lock: 1 tank, 2 healers on teams of 4+, the rest DPS (5v5 = 1-2-2, 4v4 = 1-1-2). Full roles show FULL in the picker ("HEALERS FULL" / "DPS FULL" banners); a bot in a full role moves to the role with the most room so you can still take it. Bots fill to the lock.

## v1.82.423
- Push: Blade dancer walk speed 5.2 (was 5.6). Chase sims: at 35% HP with a 3-tile start he now gets away ~60% of the time (was ~65%); long-range heroes still catch him.

## v1.82.422
- Bass drummer: the drum is held out in front at chest height on a harness (J-hook over the shoulder, bar out to the rim, lower brace), head facing away from him like a marching bass drum. Front view keeps it across his belly; facing away it's behind.
- Fix: ending up inside a wall (after a warp, shove, charge or lag) pops you out to the nearest open spot instead of leaving you stuck. Applies to players and bots in every mode.

## v1.82.421
- Bass drummer: the carried drum is now one fixed three-quarter view of a marching bass drum (white head with a black hoop and claws, team-colour shell running back with tension rods and lugs, back hoop edge), flipped left/right with him. It no longer squashes or changes shape with direction. Cymbal sits on the shell; the mallet still crashes it.

## v1.82.420
- Bass drummer: the drum is carried horizontally, strapped across the front like a marching bass drum. Side-on you see the round head; from the front the long shell runs across his belly. The Drum shield still stands it up on its rim.

## v1.82.419
- Push: Drum tech is now the **Bass drummer** (tank). He always carries his bass drum at the waist (no cymbal in hand); the attack (Drum bash) thrusts the drum out the way he swings; Drum shield plants it as before.
- A crash cymbal sits on top of the drum with a mallet in his hand. His utility **Cymbal crash** (was Rimshot, same AOE knockback) swings the mallet down on it: the cymbal wobbles and shimmers, gold ring.
- Check: facing up, the drum goes behind him; facing down/sideways it's in front.

## v1.82.418
- Turned (three-quarter) views: the far arm no longer vanishes behind wide bodies (Maw, Ironside); facing away while the hand reaches down across the body, that arm now draws over the body.
- Push: Wall of death charges 10 tiles (was 6); the aim line and trail match.

## v1.82.417 (shared rules: needs the Render redeploy)
- Kart soccer ball can't get stuck:
  - If it hasn't really moved for 3 s while wedged against the boards, sitting up on something, or jammed between karts, it pops out toward the middle of the pitch.
  - A ball on the hood of a slow or parked kart rolls off (the hood is curved), so a stopped bot can't hold it forever.

## v1.82.416
- Kart soccer: hold R1 (or E / Ctrl on a keyboard) to ease off and turn sharper. Top speed drops to about 72% and turning is nearly twice as quick while you hold it. Good for lining up shots and getting round the ball.
- Goal top brought forward halfway, so the lean-back depth is subtler.

## v1.82.415
- Kart soccer goals: the top of the goal (roof and crossbar) is set back toward the wall, so the posts lean back and the side nets show as slanted panels. The goal reads as a 3D box with depth, not a flat rectangle.

## v1.82.414 (shared rules: needs the Render redeploy)
- Kart soccer bots rotate instead of ball-chasing. Each bot ranks its whole team (players too) the same way:
  - the one best placed (closest to the spot behind the ball, on the right side of it) attacks;
  - the next supports, hanging back toward their own goal and out wide for passes and rebounds;
  - the rest keep goal, sitting on the line between the ball and their goal a few tiles out, and clearing it when it comes close.
  Jobs swap as play moves. On a team of 2, the second plays keeper when the ball is in their half. In a 3 v 3 bot test, the average gap between teammates went from 8.8 to 13.9 tiles (no more bunching).

## v1.82.413 (shared rules: needs the Render redeploy)
- Kart soccer goals have depth and a crossbar. Each goal is drawn as a box: the floor net, a roof up at crossbar height, the side and back nets, and a team-coloured frame (two posts, the crossbar, and top bars running back). It's all see-through so you see the ball and karts inside.
- A ball higher than the crossbar (2.2, about a held jump plus a bit) can't go in. It bounces off the top of the goal and back into play. A ball that gets inside can't fly up through the roof.
- Tested: a high shot bounced back out, a low shot scored.

## v1.82.412 (shared rules: needs the Render redeploy)
- Kart soccer: the sticky dribble is gone. A ball on top of your kart just sits on the hood with grip. Drive straight and it travels with you. Turn and the kart slides out from under it, so it rolls off the side (a gentle turn keeps it under a second, a sharp turn drops it in about a quarter second). Hop with it on the hood to pop it up. Enemies knock it off by hitting it like any ball.

## v1.82.411
- Real 8-way facing everywhere:
  - The Push it heroes only had front, side and back pictures, so the diagonals showed the straight front or back (it looked like 4 directions). They now have proper three-quarter turns. Front-diagonal: the body turned with the far side narrowed and in shadow, the head in profile looking the way they're facing, the far arm tucked behind. Back-diagonal: the body turned away with the far side shaded and a sliver of cheek/ear. The left diagonals are mirrored.
  - The player characters (everyone's own avatar) had three-quarter turns that were too subtle to read. They're stronger now: the face turns 2 px, the far side of the body is in shadow, and the far arm and far leg tuck behind. From behind, more of the cheek shows.

## v1.82.410 (shared rules: needs the Render redeploy)
- Bassist The Drop is dramatic now. Ironside leaps high into the air, hangs, then slams down hard (0.65 s). A red ring on the floor shows exactly where it'll hit and fills in as he comes down (cyan for an on-beat BIG DROP). Damage and stun land on the slam, round where he comes down.
- 3-hit combos (Bassist, Blade dancer): holding attack now takes a short breather (0.38 s) after the 3rd hit before the combo starts again.
- Every hero's move descriptions rewritten short and to the point (kit cards, alt weapons, alt skills, Support DJ). Examples: "3-hit combo · last hit knocks back · beat = CRIT", "AOE shield (100) for your team", "Leap up, slam down · AOE damage + STUN".

## v1.82.409
- Rewards loadout (Heroes screen and the fighter picker): locked choices show a small gold pixel padlock before the name. The emoji lock didn't show in the pixel font on some devices.

## v1.82.408
- Blade dancer Vanish: while cloaked there's no team-coloured circle under them and no signature trail, so nothing gives them away. Enemies still only see the faint shimmer up close. You see yourself faded as before.

## v1.82.407
- Jam room Heroes screen: the list is now just the heroes. Tapping one opens that hero's own page: big portrait, name, role, HP, level, "Your pick for the next game", their kit, the rewards track and the loadout choices. "← ALL HEROES" (or Esc) goes back to the list, and DONE closes. No more scrolling past the whole list to reach the track.

## v1.82.406
- Practice menu: the "Normal round / Battle (1 v 1s)" picker is gone. Practice rounds are always normal rounds (saved settings that had Battle are ignored).

## v1.82.405
- Kart soccer air boost glitch fixed: boosting in the air drew a frame from the flip animation (no driver, and it jittered). Now it's your normal kart with you in it, plus the boost flame. The front flip still uses the flip frames.

## v1.82.404
- Kart soccer hop: a quick tap of jump (X / Space / left click / JUMP) is now a low hop. Hold it for the full height. Letting go while you're still rising cuts the climb, so how long you hold sets how high you go (a tap peaks about half as high as a held jump). The second press is still the front flip.

## v1.82.403 (server: needs the Render redeploy)
- Host a room: new "Performer: ON / OFF" switch at the top (tap to flip; it's remembered).
  - OFF: no performer at all. No DJ on the stage, no performer walking the floor or talking. You're just a player with your friends, and the music and games run by themselves. Works for Just phones, Phones + a TV, and From a computer (the room is made without a performer character).
  - ON: as before, a performer (the DJ, or you live from a computer) is on the stage.

## v1.82.402
- Pit boss Gong mallet reworked:
  - Aiming shows the gong on the floor in front of you and the ring it'll hit.
  - Maw winds the mallet up over her head, then slams it down onto a gong that stands on the floor (it lights up and shudders). The BONNNG ring goes out from the gong.
  - Everyone inside the ring (1.9 tiles round the gong) takes 55, is knocked away from the gong, and gets FEEDBACK.
  - Every enemy hit gives Maw 30 shield for 4 s (up to 120 for 4+), shown as "+60 SHIELD".

## v1.82.401
- Fighter picker: bots no longer block heroes. A hero a bot teammate is playing shows a yellow "BOT NAME · SWAP" tag and can be picked. You swap: you get that hero and the bot takes the one you had ("SWAPPED: JUNO (BOT) TAKES DRUM TECH"). Being the only tank or healer still works, since the bot takes over your role. Heroes held by human teammates stay greyed out with their name.
- The team tabs at the top mark bots with a BOT tag.
- The referee does the same swap (if a pick is refused, e.g. tanks full, the bot keeps its hero).

## v1.82.400
- Drum roll: after tapping ROLL, the roll starts the moment you push the right stick (touch stick or controller), in that direction. You no longer wait to let go. Keep holding the stick to sweep it round. Mouse/keyboard still aims and clicks as before.

## v1.82.399 (server: needs the Render redeploy)
- Server updates no longer strand people. When Render swaps in a new server it now tells every room first ("Server updating: reconnecting you in a moment…"). The host's room comes back under the same code, and players rejoin it automatically ("Back in!"). The game in progress restarts, but nobody has to find the room again.
- Network readout: F3 or ` on a keyboard, three fingers on a phone screen, or ?net in the address. It shows ping, how often game updates arrive (and the worst gap), fps, compression, and low detail. Tap it to turn low detail on/off.
- Low detail mode draws at 1x instead of 2x (4 times fewer pixels a frame). It turns itself on if a game stays under ~38 fps for 6 seconds (unless you've chosen yourself).
- Fair hits in Push it: the server keeps the last second of everyone's positions. Swings, cones, beams and stuns are checked against where targets were on the attacker's screen (half their ping plus 60 ms, at most 200 ms). Projectiles are unchanged.
- Speed check in Push it: a move faster than the hero can go (allowing for knockbacks, dashes, respawns and lag bursts) is cut short on the server.
- Kart soccer ball: 30 updates a second (was 20).
- Game errors on players' devices are sent to the server (8 per page at most). /health shows clientErrors, the last 5, movesCapped, and timer lag.
- Load test: 10 soccer rooms x 6 players at 30 Hz, about a third of one CPU core, timer lag p99 3.3 ms. Restart test: SIGTERM, everyone told, host room restored, players rejoined.

## v1.82.398 (server: needs the Render redeploy)
- Live server networking for real-time play:
  - Compression (permessage-deflate) on every game connection. Browsers handle it automatically. In a load test, kart soccer traffic went from 8 KB/s to 1.7 KB/s per player (about 4.5-6.7x smaller). The live audio/visual stream is sent uncompressed as before (it's already compact).
  - Player positions are gathered and sent as one "batch" every 33 ms instead of relaying every single position to every player (about 16 ms added on average, smoothed by the game's interpolation). The performer and TV screens still get each position straight away.
  - A connection that's backed up (bad signal) skips stale snapshots (positions, Push state, soccer ball) instead of queueing seconds of them, so it snaps back to the present when the line clears. Snapshots carrying hits/KOs always go through.
  - /health now shows game messages sent, snapshots skipped, and timer lag (loopLagMs; p99 under ~20 ms is smooth).
- Load test: 10 kart soccer rooms x 6 players, everyone sending 20 positions a second: the server used about a third of one CPU core, timer lag p99 3.6 ms, nothing skipped.
- Set WS_DEFLATE=0 on Render to switch compression off if ever needed.

## v1.82.397
- Practice difficulty now works for Push it and kart soccer bots (Easy / Normal / Hard / Expert in the practice menu; it starts on Normal). Changing it takes effect straight away, even mid-game.
  - Expert = the bots exactly as they are now.
  - Hard, Normal and Easy step down: slower to attack, use spells less often (and sometimes skip one), aim with more wobble, and move slower (Easy about 75% speed). Kart soccer bots drive slower and play less sharply on the lower levels.
  - In a 40-game test, a team of Easy bots, or of Normal bots, lost all 40 to Expert (Easy got under half the kills).
- Online fill bots are unchanged.

## v1.82.396
- Story opening (story.html):
  - The "Tutorial goes here" card now comes first, right after the Crescendo City title, before the two of you are standing at the arcade chatting.
  - "Train out of the city, first thing in the morning." (was "Trail").
  - The walk along the trail is replaced by a train ride: a morning countryside with the city skyline falling behind, telegraph poles and the railway. A blue passenger car pulled by a red steam engine (turning wheels, puffing smoke) rolls in with the two of you sitting inside, one in each window. It slows for the "How far is this place?" chat with a gentle rumble, then pulls off to the right. Then the storm flashback and the boat ride as before.
  - New art slots for the art lab: bg_countryside, prop_train, prop_train_in.

## v1.82.395
- The Drummer (Rimshot) now looks like Brian's own character: spiky teal hair, pink headband, lilac skull band tee with short sleeves, brown jeans, boots, light skin. Skins recolour from that look.
- Characters standing side-on: the shoe sits one pixel lower, on the floor, so the toe isn't sticking out above it. The far foot stands right behind the near one, so you see one shoe instead of a heel poking out. Walking side-on still shows both legs. The height is the same as before.

## v1.82.394
- Push it start: character select is 20 s every game (was 12 s for the first game, 8 s after; practice too). Then everyone, players and bots, stays inside their own start room until 10 s into the game, 30 s from when picking opens in all. The doorways show a shimmering force field in the team colour, with "GATES OPEN IN n" over yours. You can move around inside the room, and dashes and charges stop at the gate too.
- Jam room Heroes screen: back to the same rows as the fighter picker: Tank, Healers, Utility (DJ, Roadie), DPS. The DJ and Roadie had dropped into Damage.

## v1.82.393
- Rewards loadout (picker and jam room Heroes screen): the line under WEAPON / SKILL 2 / KIT now describes whichever option is selected, with its name in front. With Standard picked you see the normal weapon (e.g. "Charged shot: hold the stick to charge…"); with the alternative picked you see that one ("Arpeggiator: no charging…"). Before, it always showed the alternative's text, even on Standard.

## v1.82.392
- One of each hero per team. In the fighter picker, heroes your teammates are playing are greyed out with that teammate's name on them and can't be picked (tapping says who's playing it). Picking for one of your bots works the same way (your own hero counts as taken). The picker redraws if a teammate changes hero while it's open.
- The rule is enforced by the referee too: picking a hero a teammate already has is refused. If a bot on your team has it, the bot moves to another hero of the same role that nobody has, and you get it.

## v1.82.391
- Phone sideways (Push it): the fire stick and its button cluster sit about 70 px further right, out into the corner (they no longer leave the notch-side safe margin empty). Never closer than 6 px to the edge.

## v1.82.390
- Every aimed ability is now queued (tap, see a preview of exactly where it'll go, aim with the right stick / mouse, let go / click). Newly queued:
  - Keytar Glissando (super): the beam's path and width.
  - Pit boss Wall of death (super): the charge lane. Gong mallet (spell 2): the swing's cone.
  - Roadie Stage dive (super): where you land and the landing ring.
  - Blade dancer Last waltz (super): its reach and cone.
  - Aimed alternate skills (dashes and stuns in front: Mosh charge, Shadow step, Scratch slide, Crash!, Lullaby, High note).
- Still instant, because they don't aim (they happen round you): Vanish, Hype, the self-centred supers (Drop, Drum solo, Solo, Dance party, Thunder roll, Encore, the quake) and the alt skills that go off round you.

## v1.82.389
- Drummer's Drum roll is now queued like the other aimed spells: tap it (L2 / ○ / E), you see ROLL READY and a dotted cone showing exactly where it'll hit, then aim with the right stick (or the mouse) and let go / click to start it.
- While it's rolling: the damage area is lit pink in front of the drummer, flashing white on every hit, with pips above for the hits left. It follows your aim, so you can sweep it round. It vanishes the moment it's over. Everyone sees other drummers' rolls too.
- Now 8 hits of 10 over about 0.9 s (was 6 of 12 over 0.6 s); the last one still knocks back.

## v1.82.388
- Kart soccer on phones starts zoomed out to 80% (the TUNE zoom slider shows 80% too; your own saved zoom still wins).
- BOOST button brightens with your boost: dim and greyed when empty, full colour as it fills (the fill rises with it), glowing when it's at 100%. It used to get stuck dark (a leftover "cooling down" look from kart racing).
- SLIDE button shows its cooldown after a slide: dimmed, with the seconds left (e.g. 3.7s) and a fill that climbs back up; while you hold it, it shows the charge %.

## v1.82.387
- Jam room HEROES button (in the button stack, next to Dance / Start game; hidden during games). It opens a screen with every hero, grouped Tanks / Support / Damage, each showing their level (LV n). Tap a hero to see their kit and full rewards track (XP bar, the 10 levels, what's unlocked) and choose their loadout: skin, weapon, skill 2, kit (variant) and trail. Locked options say "play this hero to unlock it". The hero you leave selected becomes your pick for the next Push it game, and each hero keeps its own loadout. Esc or DONE closes it.

## v1.82.386
- Pit boss Wall of death: the charge now leaves a burning trail on the ground along the whole path (glowing orange band, scorch marks, embers) for 3.5 s. Enemies standing in it take 11 every half second (jumping over it dodges). Maw and every teammate she charges past get a 90-point shield for 3.5 s ("SHIELDED"). The hit, FEEDBACK and half-healing on whoever she rams are unchanged.

## v1.82.385
- End-of-game XP tracker: under the "+XP · hero · Level" line there's now a bar for your current level. It fills from where you were to where you are (the part you already had is darker, this game's XP slides in bright green; after a level up it fills from empty). Above it: LEVEL n · XP into this level / XP the level needs · LEVEL n+1. Below it: how much XP is left, what the next level unlocks, and about how many more games like this one that is. At level 10 it shows TRACK COMPLETE.

## v1.82.384
- Conductor heal (and every held attack) dropping out: your game and the server both used the exact same cooldown, so whenever a press reached the server even a few ms early (normal network jitter) it was thrown away silently. In a test with ordinary jitter, 1 in 3 of the Conductor's heals went missing, and a lag spike could drop several in a row. Now an attack up to 70 ms early still counts: 200 of 200 heals land in the same test.
- Holding R2 / right click (heal) during the countdown or while knocked out now starts healing the moment you can, instead of doing nothing (or switching to the normal baton) until you let go and press again.
- Alternate skills (rewards tier 6) did nothing online: the server didn't accept that move at all. Fixed (worked in practice only before).

## v1.82.383
- Kart soccer: after a goal the whole field resets for the kick-off. The ball goes back to the middle, every kart (players and bots) snaps to its kick-off spot facing the other goal and waits there for the countdown, all four boost pick-ups come back, and your boost refills. Jumps, flips and slides in progress are cancelled. Bots used to drive slowly back to their spots instead.

## v1.82.382
- Kart soccer: the goal nets are drawn over karts and the ball, so anything in the goal pocket looks inside the net (seen through it) instead of sitting on top of it.
- Controller fix (kart soccer and kart racing): with a controller, a resting left stick now means stop. Before, if the mouse had ever moved, the game fell back to "drive toward the mouse" whenever the stick was centred, so the kart kept going. Speed follows how far you push the stick, and small pushes still turn you left/right. The mouse only takes over again once you actually move it.

## v1.82.381
- Kart soccer boost pick-ups: one in each corner of the pitch (a gold pad with a bobbing lightning bolt). Drive over a lit one (on the ground or a low hop) to fill your boost to 100% ("BOOST FULL!"). It goes dark and a gold ring fills back up round it; it's back 10 s later. The referee (server) decides who got it, so everyone sees the same pads.

## v1.82.380
- Kart soccer LIFT + BOOST: jump, then hold Square / L1 / Q / right click. You climb at the same steady rate every time (it doesn't matter whether you were rising or falling when you pressed it) up to a ceiling a bit higher than before, hold there while the boost lasts, and speed up the way you point. Turning in the air is quicker, and while boosting you go straight where the nose points (no sliding sideways). Let go and you drop as normal. A front flip still cancels the lift.
- TUNE menu: "Air boost lift" is now the climb speed, plus a new "Air turning" slider.

## v1.82.379
- Kart soccer flip kick: a front flip that touches the ball now sends it straight the way you flipped (your kart's own speed barely bends it) and pops it up a little. A flipping kart reaches a bit further and all the way down to the floor, so flipping from a jump still catches a ball on the ground. Online, your screen shows the kick straight away instead of waiting for the server.

## v1.82.378
- Rewards tracks are a slower grind: about 33 games (5 min each) to finish one hero. Each tier costs roughly 0.5, 1, 1.5, 2, 2.5, 3, 4, 5, 6 and 8 games. Total XP for tiers 1-10: 600 · 1,800 · 3,600 · 6,000 · 9,000 · 12,600 · 17,400 · 23,400 · 30,600 · 40,200. XP already earned is kept (so levels may drop to match the new costs).

## v1.82.377
- Kart soccer **TUNE** menu (button top left, in game): sliders for zoom, kart speed, boost power, jump height, air boost lift, kart gravity, ball gravity, ball bounce, wall bounce, ball rolling drag, hit pop and flip kick power, plus Reset all. Saved on this device. In practice everything applies; online the server runs the ball, so only your kart and the zoom change.
- Kick-off: everyone is lined up on their kick-off spot (facing the other goal) until GO and again for each kick-off after a goal, and a big bouncing **YOU** arrow sits over your kart at the start and every kick-off.

## v1.82.376
- Kart soccer: a big yellow **ring on the floor under the ball** (grows the higher it goes, ticks spin round it) plus a dotted line up to the ball, so you can always tell where it'll land.
- **The walls are proper boards** now: padded tops, a visible face, and a neon strip along every edge facing the pitch. The ball comes off them bouncier (like handball) and kicks up a little; a cyan flash where it banks.
- The phone SLIDE button is a proper button (it was showing half-hidden).

## v1.82.375
- Kart soccer front flip: no more paper squash. The kart is drawn from its 3D model tipped end over end: 12 roll frames for each of the 16 headings (nose dips, underside shows, back round), built when first needed. Leaning back on an air boost tips the nose up for real too.

## v1.82.374
- Kart soccer: **the slide from Mars Rally / Kart flag**, exactly: hold SLIDE (L2/R2 on a controller, Shift or C, or the SLIDE button on a phone): a little hop, then you slide and slow while you aim with the stick and the charge builds (the aim arrow turns orange when full). **Let go: you hop up and launch off together**, higher and faster the longer you charged.
  - Controls now: Jump = X / Space / left click · Boost = Square or L1 / Q / right click · Slide = L2 or R2 / Shift / SLIDE button.

## v1.82.373
- Rewards tracks: titles are gone; every hero gets an **alternate skill** that replaces spell 2 (switch it in the picker, SKILL 2 row). New order: 1 Encore skin · 2 Signature trail · 3 Alt weapon · 4 Midnight skin · 5 Spell 1 upgrade · **6 Alt skill** · 7 Spell 2 upgrade · 8 Gold record skin · 9 Platinum skin (DJ: Support DJ) · 10 Super upgrade (DJ: + Platinum).
  - Alt skills (all a tap, aimed where you point): Shredder Amp burst (knock-away blast) · Keytar Sustain pedal (90 self-shield) · Drummer Crash! (stun cone) · Bassist Low-end rumble (knock-away) · Pit boss Mosh charge (4-tile ram) · Blade dancer Shadow step (5-tile slicing step) · Bard Lullaby (sleep cone) · Conductor Crescendo (team heal 40) · DJ Scratch slide (dash) · Roadie Duct tape (heal nearby 35) · Drum tech Rimshot (knock-away) · Singer High note (stun cone).
  - Spell 2's button relabels to the alt skill and the kit card in the picker shows it.

## v1.82.372
- Kart soccer controls and feel:
  - **Jump and boost are separate.** Jump: X (Cross) on a controller, Space, left click, or the JUMP button. Boost: Square or L1 (also L2/R2), Shift or Q, right click, or the BOOST button (shows the meter).
  - Jump, then jump again in the air: a **front flip** (the kart tips end over end the way you're pointing) that kicks the ball hard.
  - Jump and *don't* flip, then hold boost: you lean back and **fly** on the boost (slowly rising, up to about 2.4 tiles) until you let go or the meter runs out; then you drop. Real kart height is sent to the server, so aerial hits count.
  - **The ball pops more**: lower gravity, bouncier floor, a hop hit sends it way up, fast hits lift it, flip kicks loft it.

## v1.82.371
- **Hero rewards tracks** (Push): every hero has a 10-level track. Playing a hero earns it XP (time played + your points + a win bonus, saved on this device; practice counts). It's in the fighter picker under the hero's kit: XP bar, the 10 rewards (got / next / locked) and your loadout switches.
  1. Encore skin · 2. Title "Opening act" · 3. **Alternate weapon** · 4. Midnight skin · 5. Spell 1 upgrade (-15% cooldown) · 6. Signature trail (DJ: **Support DJ**) · 7. Spell 2 upgrade · 8. Gold record skin · 9. Title "Headliner" · 10. Super upgrade (charges 20% faster) + Platinum skin.
  - Alt weapons: Shredder Power chord (3-bolt fan) · Keytar Arpeggiator (no charge, rapid zaps) · Drummer Mallets (slow, heavy) · Bassist Slap bass (faster, lighter combo) · Pit boss Feedback slug (one long heavy shot) · Blade dancer Ribbon whip (long reach) · Bard Lute volley (3 notes) · Conductor Snap baton (quick, small) · DJ Scratch (small fast records) · Roadie Sledgehammer · Drum tech China cymbal (very wide) · Singer Belt it out (long narrow wave).
  - Support DJ: records heal teammates they fly through (18), 60% damage, and count as your team's healer.
  - Skins show to everyone in game and on the leaderboard; titles show on the leaderboard. End of game shows your XP, level-ups and unlocks.
  - XP needed: 500 for level 1 up to 14,000 for level 10 (roughly 12-15 games).

## v1.82.370
- Push leaderboard: much bigger and easier to read (larger text, wider, columns line up across both teams), and each player's hero portrait sits next to their name with the hero and class under it.

## v1.82.369
- **New game: Kart soccer** (Team category, practice menu, performer game list and the crowd vote). The Kart flag karts on a big dance-floor pitch (panels light up in patterns on the beat), a goal at each end, and the ball is a disco ball. Red defends the left goal, blue the right; score shows at the top.
  - **Hop**: Space / left click / the HOP button. Touch the ball while hopping and it pops up.
  - **Flip kick**: press again while in the air: a dive the way you point; hitting the ball with it blasts it.
  - **Boost**: hop, angle the kart, keep holding: boost (the HOP button's fill is your boost; it refills slowly and fully after a goal).
  - **Dribble**: drive under a dropping ball and it sits on your hood; it rolls off if you go flat out or swerve hard, an enemy knocks it off, or you hop (pops it up) / flip (kicks it).
  - After a goal everyone resets for a kick-off. Bots play it (get behind the ball, push it goalward, hop and flip when lined up; one in three hangs back on defence).
  - Online: the server runs the ball 20 times a second; your own hits show instantly and get corrected by the server.

## v1.82.368
- Push: holding fire (R1 on a controller, or holding the attack stick on a phone) no longer pops up the weapon's help box. Holding a spell or super button still shows its help.
- (Groundwork for Kart soccer in the shared rules; not playable yet.)

## v1.82.367
- Push: pick your bots' heroes. The fighter picker has tabs along the top (YOU, then each bot on your team); pick a tab, then a hero. Same team rules as people (tank cap, keep a tank and a healer: moving your only healer bot off healer hands the job to another bot, or is refused if there isn't one).
  - Before the start it's instant. Mid-fight (on your swap pad) the bot switches the next time it's down or back in your room; its tab shows "Keytar → Drummer" until then.
  - A bot you picked for keeps that hero (the auto-balancer leaves it alone).
  - So a 1 v 1 with bots is a full team game: each player sets up their own team.

## v1.82.366
- Push team roles:
  - Every team needs at least 1 tank and 1 healer (Bard, Conductor, Singer); bots fill them first. Tanks are capped at 1, or 2 on a team of 5+.
  - Picking a tank when the cap's full: if a bot is one of the tanks, the bot switches to DPS and you get it; if they're all people, the tank cards show FULL.
  - Leaving the only healer / tank spot: a DPS bot on your team takes it over and you switch straight away. No bot to take it: your swap is requested (banner + "SWAP REQUESTED" in the picker) and goes through automatically the moment a teammate picks that role.
  - The picker shows your team's line-up: TANK x/max · HEALER n.
  - New players start as Shredder (DPS) instead of Bassist, so nobody's a tank by accident.

## v1.82.365
- Push, even bot games:
  - **Quarry Run was lopsided**: its track and rocks favoured BLUE (68% blue wins with identical teams). It's now point-symmetric (turned half round it's the same for both teams); the track's middle bend sits dead centre. Identical-team bot games now split 79–71.
  - Ranged bots (Keytar, Shredder, DJ, Conductor) shoot from the back edge of the amp instead of hanging far behind it, and only back off when someone's right on top of them. They were spending 1–3% of the game on the amp and losing (30–33% win rate); now ~33% on the amp and 43–51%.
- Random 5v5 bot games: blue wins 51%, every hero 43–58%.

## v1.82.364
- Push balance pass (from 240 bot-vs-bot games per round of changes, random 5v5 comps, both maps):
  - Bassist maul 40/40/75 → 29/29/56 · Pit boss amp pellets 13 → 9 (tanks were out-damaging the DPS)
  - Shredder bolts 16 → 20 · Keytar 16–70 → 20–90 · Blade dancer HP 280 → 330 (died the most of anyone)
  - Drum tech cymbal 34 → 40 · Roadie wrench 36 → 31
  - Bard heal notes 20 → 26, healing chord 65 → 75 · Singer song heal 16 → 20
  - Bots: Singer sings at hurt teammates and uses her full song range.
- Fix: a bot path search could loop forever if a bot ended up off the map (server crash risk). Searches are now clamped to the map and capped. Someone caught on the orchestra ring as it goes up walks free without passing through real walls.

## v1.82.363
- Push, Drum tech: the drum shield is an on/off switch. Tap DRUM (Q / right click / the button) to stand it up, tap again to put it down; it turns to wherever you aim while it's up.
- The drum is drawn as a full-size bass drum: big front head with lugs and the team logo, the shell and spurs showing when side-on.

## v1.82.362
- Push, Singer is now a healer (Healers row, 340 HP).
  - **Song** replaces Shout: she brings the mic up to her mouth in both hands and sings; a wave of music rolls out in a fan (3.6 tiles, about half a second to get there). It hurts each enemy it reaches (22) and heals each teammate it reaches (16), once each · on the beat = CRIT.
  - **Hype**: the full 5-tile circle shows instantly on cast (filled, then fades), so you can see who got the damage cut.
  - Bots playing Singer sing at hurt teammates to heal them.

## v1.82.361
- Push, Conductor:
  - **Tuba player** replaces Tempo shift: tap, aim, let go. A tuba player pops up there for 5 s and alternates notes: red ones at the nearest enemy (16 each), green ones healing the most-hurt teammate (18 each), within 6 tiles. 110 HP: enemies can knock him out. Cooldown 10 s.
  - **Orchestra** replaces Fermata (ult): tap, aim, let go. Musicians sit down in a ring (radius 2.6) where you aim; for 3.5 s nobody walks in or out (both teams) and shots don't get through. Anyone standing right on the line as it goes up can walk free.
- Check: trap enemies inside with you outside; trap your team inside to protect them.

## v1.82.360
- Push, Shredder: the guitar is slung low at the hip with the neck angled down; one hand is on the frets, the other picks at the body (idle strum on the beat, a fast strum on each shot). Facing away, it's behind him as before.
- Guitar solo (ult): neck thrown up high, the fretting hand runs up and down the neck, tremolo picking, headbanging, sparks flying off the neck, and the strings flash.

## v1.82.359
- Push, Drummer: the Kick drum is now a **Drum roll**: tap (no aiming) for six quick hits 0.1 s apart on anyone right in front of you (1.9 tiles), 12 each (72 total), the last one knocks back. Cooldown 4 s (was 6.5 s).

## v1.82.358
- Push: second map, **Deep Shaft** (mine). Tall and narrow (32 x 50): RED's lift room at the top, BLUE's at the bottom, the track switchbacks down the shaft. Dirt floors, rock walls with glinting ore, timber props, flickering lanterns. Same track length as Quarry Run and point-symmetric, so neither side has the easier push.
- Maps take turns: online, game 1 of a match is Quarry Run, game 2 Deep Shaft, and so on. In practice, pick the map in the practice panel (shows when the game is Push), or leave it on "Maps take turns". `?pmap=shaft` forces it too.
- Check: phone upright shows a lot more of the shaft; bots find their way round the switchbacks.

## v1.82.357
- Push now tracks kills, assists and deaths for everyone (bots too).
  - Assist: you hurt the fallen enemy in the last 10 s, or you healed the killer in the last 10 s.
  - Your K / A / D sits under the tug bar.
  - PC: hold Tab for the live scoreboard.
  - End of game: leaderboard pops up ~2 s after the win (winning team first, MVP = most points), stays up until DONE, even after the round closes.

## v1.82.356
- Push fighter picker: the confirm button (READY / BACK TO THE FIGHT) is now top right, green, and stays pinned there while you scroll the list.

## v1.82.355
- Push, DJ Bass drop: the pull now happens the moment you fire it. Everyone within 5 tiles is yanked in to about a tile from you and held there through the build, then the boom lands (85 damage + 0.7 s stun).
- Check: fire it with enemies 3-5 tiles away; they should slide in straight away, stay put, then take the hit ~1.5 s later.

## v1.82.354
- New game screen: no 1 player / 2 players picker. You make both characters; a second player joins whenever they're there: press ✕ on a second controller, or tap "+ Player 2 join" on the partner's panel (keyboard player 2 then uses arrows + Enter). "Leave" hands the partner back to you.

## v1.82.353
New game screen fixes.
- Fixed: v1.82.352 broke the page (both panels empty) because of a quoting slip in the gender symbol's font. It loads again.
- No more accidental zooming on phones: pinch and double-tap zoom are off, and tapping the name box doesn't zoom in. Same for the hero looks and art slots pages.
- No strength or bonus pickers. Each character has their own strengths: YOU are Handy (grew up round Grandpa's tools: Strength 4, Carpentry 4, Fishing 2, Smithing 2, Music 1). YOUR PARTNER is Angler and musician (Strength 2, Carpentry 1, Fishing 4, Smithing 2, Music 4). Rows are now Name, Gender, then the look.

## v1.82.352
- New game screen: pronouns replaced by a simple Gender row: ♂, ♀ or ⚲ (neither), shown as a symbol. Older saved choices carry over.

## v1.82.351
- Push: the fire stick's knob swells very slightly (up to 6%, about 2 px) on each beat. It's biggest inside the crit window and normal between beats, so you can time a crit. It still moves with your thumb as before.

## v1.82.350
- Push, phone sideways: the controls are smaller and scale with the screen height. Sticks are 27% of the height (92–118 px), skill buttons about 12% (42–54 px), with tighter gaps. Spell 1 / Solo / Jump stack beside the fire stick and spell 2 sits above it.

## v1.82.349
- Bard: the harp is held properly. One hand holds the harp's pillar (the harp sits in that hand) and the other hand is in the strings. When she plays (attacks or heals), the plucking hand flicks quickly across the strings; idle, it rests and sways a little. Facing left, everything mirrors. Facing away, the harp is in front of her, out of sight.
- New drawing option for characters: put each hand at a point and the arm angle and length follow (works for avatars and heroes). Used for the harp now; it can be used for any two-handed prop later.

## v1.82.348
- DJ Bass drop: the pull now works reliably. Everyone caught (within 5 tiles) is stunned for 0.7 s so they can't walk against it, and is pulled to about a tile from the DJ wherever they started (before it was a small tug you could walk out of). Still 85 damage. Server rules changed: redeploy Render.

## v1.82.347
- DJ Sound shield: now blocks 100 damage (was 60), still for 4 seconds; same 11 s cooldown. Server rules changed: redeploy Render.

## v1.82.346
Push: aim-and-drop for almost every ability, and stick distance sets range. Server rules changed: redeploy Render.
- Now tap, aim, let go: DJ Sound shield (dropped where you aim; radius 3), Roadie Speaker stack (placed where you aim, up to 5 tiles), Keytar Synth pad (the wall goes up where you aim, up to 5), Keytar Arpeggio, Conductor Cue, Shredder Power slide, Drummer Fill, Blade dancer Pirouette. Each shows a preview while queued: drop ring, dash line or the wall itself.
- Still instant: Pit boss Gong mallet (melee), Blade Vanish, Bard Tempo and Heal mode, Singer Hype (buffs on you or your team around you). Drum tech's shield is still hold to use.
- Distance: on a phone, how far you push the attack stick sets how far a drop lands (right out = full range, eased toward the middle = closer). The controller's right stick works the same. On PC it's still the cursor. Applies to every drop: Turntable, Sound shield, Tempo shift, Speaker, Cable trap, Synth pad.
- Bots still cast these on themselves or straight ahead, as before.

## v1.82.345
- Main menu order: Join game, Character, Practice, then Push It, Key Quest, TV practice, New game, Host. On PC the grid has Join across the top, then Character and Practice side by side.

## v1.82.344
Free dance with a controller: L2 / R2 grab the hands.
- Hold L2: the left stick moves just the left hand, the same as holding the little hand ring. R2 does the same for the right hand with the right stick. The ring lights up and its dot follows the stick.
- While a trigger is held, that stick doesn't steer the dance or walk you. Let go and the hand goes back to the dance.
- L2/R2 no longer send Shift in free dance.

## v1.82.343
- Hair, three-quarter view turned LEFT: the tuft by the eye is gone there too (it was only fixed for turned right). The ear-side tuft now shows on the correct side. Short, Spiky, Long, Ponytail and the styles sharing that cap.
- Check: the character maker preview turning round. Both three-quarter front views should match as mirror images (Short hair is now pixel-identical when mirrored).

## v1.82.342
Studio sidebar condensed: the top row is just Jam ▾ and Live.
- Jam ▾ opens a small menu: Jam (your instrument, fullscreen), Dance (the dance games to a backing track) and Play round (greyed until you're live). Click outside or press Esc to close it.
- The Mobile button is hidden on PC (it still shows on touch screens).

## v1.82.341
PC opens on the main menu.
- Opening the site on a PC (the address with nothing after it, or with ?ws=…) lands on the main menu, the same as a phone. Your custom server (?ws=) carries over.
- On a PC screen the menu is wide: your character and name on the left; Join game across the top, then the modes in two columns on the right. No scrolling.
- A new Studio button (PC only; it replaces the phone Instrument button there) opens the instrument page: instruments, live show, recording and the creator tools. Address: index.html?studio.
- The Studio has a ◀ Main menu link at the top of its sidebar. Hosting (?host) and the phone instrument (?instrument) still open directly.
- Studio → Instruments: the classic list is open from the start.

## v1.82.340
Conductor's baton aims with a crosshair, not a cone. Server rules changed: redeploy Render.
- PC: it hits whoever's closest to the point under the cursor (within 1.5 tiles of it, up to 7 tiles away). Phone or controller: whoever's closest to the aim line.
- Healing comes first: a hurt teammate near the crosshair is healed even if an enemy is a little closer. It only zaps when an enemy is clearly the target, or nobody nearby needs healing. Right click still heals only.
- The cone outline is gone. Corner brackets mark whoever the baton will hit (green: heal, red: zap) with a faint line to them, under the PC crosshair and while holding the phone attack stick. The crosshair dims past the baton's range.

## v1.82.339
Turrets, bots and the live cable. Server rules changed: redeploy Render.
- Roadie's speaker turrets have 160 health and can be destroyed. Every enemy shot (records, sticks, bolts, notes, amp pellets, keytar shots, rocks) and melee swing (bass, wrench, blades, gong, mic…) hurts them. A damaged turret shows a health bar; hits and the kill puff dust.
- Bots attack enemy turrets: ranged bots shoot them, melee bots walk up and smash them. Near the amp, every bot type tested destroyed a turret in 1.5–7 s.
- Bots put the push first: they only chase someone who's within 3.5 tiles of them or within 7 tiles of the amp. Anyone further away they still shoot if in range, but they stay with the amp instead of following.
- Cable trap: after it trips someone, the cable stays down and goes live until it runs out (20 s from laying). Current runs along it and the enemy team can now see it. Enemies standing on it move at 55% speed; your team on it moves at 130%. Jumping over it is still safe.

## v1.82.338
Roadie's cable trap is now a two-step tripwire. Server rules changed: redeploy Render.
- First drop plants one end (a coil that blinks, with the banner "ONE END DOWN · DROP AGAIN"). There's no cooldown yet.
- Second drop runs an audio cable from it to the new spot (up to 5 tiles; the aim preview shows the cable as a dashed line from the loose end), and the cooldown starts. Banner: "CABLE LAID".
- The first enemy to walk across the cable trips: 30 damage and a 1.5 s stun, and the cable is used up. Jumping over it is safe.
- A loose end left for 8 s is picked back up. Up to 2 cables at once; a third replaces the oldest. The enemy team can't see your cables.

## v1.82.337
New game screen (main menu → New game, or story.html): a mock-up of a real game start.
- Two characters side by side: YOU and YOUR PARTNER ♥. The partner panel and the middle column say plainly that your best friend becomes your romantic partner during the story, and that you make them whoever you'd like.
- Each character has: name, pronouns (they/she/he), strength (Handy, Angler, Brawny, Musician, Outdoorsy), a bonus point, and every look option (skin, hair, colours, face, clothes, shoes, hat, extra). The preview turns slowly.
- Stats: Strength, Carpentry, Fishing, Smithing, Music as pips, with the bonus point in green. TOGETHER shows both characters combined (pink you, blue partner).
- 1 player: you make both (Tab or L1/R1 switches character). 2 players: each edits their own panel at once. P1 uses WASD + E (Q random), P2 arrows + Enter (Shift random). Controller 1 and 2 use stick or d-pad, ✕ ready, △ random. Pressing ✕ on a second controller switches to 2 players.
- When both are ready, Start the summer plays the opening with your names and looks. Choices are remembered on this device.

## v1.82.336
Push fighter picker (Pick your fighter / Switch fighter).
- The cards show each class's hero in your team colour holding their weapon, with the hero's name under the class name.
- Support is split into two rows: HEALERS (Bard, Conductor) and UTILITY (DJ, Singer, Roadie). Rows: Tank, Healers, Utility, DPS.
- Only the menu changes; the game rules and roles are the same.

## v1.82.335
Hero polish: secondary motion on the walk.
- Hair swings with the step and its ends lag behind the bob: long hair (Willow, Moog, Moose, Diva, Maestro), braids, dreads, Kage's ponytail and Neon's pigtails (each tail bounces on its own side's step).
- Running side-on: Kage's ponytail and Maw's mohawk lean back, and Willow's cape and Maestro's coat tails stream behind.
- Seen from behind, Willow's cape hem swings side to side.

## v1.82.334
Hero walk cycles (Push).
- Side-on: each leg has a thigh and shin with a knee. The lifting foot bends the knee and trails back, the planted foot stays flat, and the stride follows the game's walk timing (wider when running). The far leg is darker.
- Toward or away from you: feet lift in turn, the lifted shin reads shorter and shaded, and the body bobs.
- Robes and long coats sway with the stride (Willow, Moog).
- Check: walk each hero left/right and up/down; feet should plant and not slide.

## v1.82.333
Minigame categories reorganised, the same in dance practice and the live room picker. Six groups of about four:
- Rhythm: Step dance, Target dance, Note highway, Highway 4 keys
- Dance: Free dance, Mosh pit, Dance walk race, Keepy uppy
- Ride & race: Mars Rally, Roller rink, Ice rink, Half pipe, Ski
- Water (new): Fishing, Pool fishing, Bumper boats, Coin dive
- Team: Capture the flag, Push the amp, Kart flag, Dungeon
- Party: Key Quest (practice only), The Big Sweep, Ball run, Dragon riders
Check: each tab shows only its own games, and picking a tab selects its first game.

## v1.82.332
Push heroes are in the game. Everyone in Push now plays their class's hero instead of their own avatar:
Bassist Ironside, Bard Willow, Shredder Static, Drummer Rimshot, Blade dancer Kage, DJ Neon, Keytar Moog, Singer Diva, Roadie Moose, Pit boss Maw, Drum tech Grease, Conductor Maestro.
- Each hero has front, side and back views with walking legs. Arms are drawn to the hero's own shoulders and reach to the same hand points the weapons use, so aiming, swings, shields, the Drummer's juggling and shot origins all line up with the new bodies.
- Health bars sit just above each hero's head, including hats and hair.
- Bots are heroes too. The jam room and other games still use your own avatar.

## v1.82.331
Push heroes: unique characters with their own art, not built from the character creator.
- hero.js: a new hero rig with real body types (Standard, Broad, Heavy, Slim and tall, Small have different shoulders, waist, belly, leg length and head size), its own parts library (helmets, horns, top hats, hoods, armour pads, spikes, capes, coats, robes, hi-vis, aprons, masks, war paint…), a team-colour panel on each outfit, and an automatic outline.
- push-looks.html now shows 48 named heroes (4 per class, each with a different body type), holding their weapon. Tap to pick, then Copy picks. Red/Blue changes the team colour.

## v1.82.330
- Free dance on a phone: tapping in the gaps between the dance buttons (left and right columns, and the variant row at the bottom) no longer walks you to that spot. Tapping the open floor still walks.

## v1.82.329
Push character looks: pick one look per class.
- Open push-looks.html. There are 12 classes with 4 looks each, shown front-on and side-on holding their weapon, each with a body type (Standard, Broad, Heavy, Slim and tall, Small) and a one-line idea.
- Tap a card to pick it (green). Picks are remembered on this device. Copy picks puts a line on the clipboard to paste back to Claude.
- Red/Blue switches the team colour on the weapons.
- Body types are a mock-up: the body is stretched below the neck. Real body types get built once picked.

## v1.82.328
Drummer juggles; phone landscape controls fixed. Server rules changed: redeploy Render.
- Drummer: one stick in each hand. Throws alternate right, left, right… and each stick comes back to the hand that threw it. Hold fire standing still: both sticks stay in the air in a steady loop, and you see a hand go empty while its stick is out and the stick fly back into it. Backing away fast can cost a beat. If both sticks are out, fire waits.
- Phone sideways (Push): the move stick no longer fades out (a jam room rule was dimming it when your hangout spot was behind it; now it never dims during a game). The move and fire sticks are the same size (150px) in the bottom corners; skill buttons are smaller and grouped beside the fire stick; the health bar is narrower so nothing overlaps.

## v1.82.327
Story preview: the cutscene player and a first draft of the opening.
- Main menu: new Story preview button (or open story.html). Name yourself and your friend, reroll the friend's look, then Play the opening.
- Tap, click, Space, Enter or ✕ advances dialogue (the first tap finishes the line). Esc, Start or the top-right Skip ends it.
- Scenes: the arcade (title card, dialogue, emotes, walk-off) → "Tutorial goes here" card → the trail (camera follows) → Last spring (storm, rain, lightning, shake, the cabin wrecked) → the boat ride at dusk (boat moves with both of you on it) → arriving at the ruined cabin → Day 1.
- Portraits use your hair colour and your friend's. The dialogue box moves to the top when it would cover someone.
- Every picture is an art slot, so Ygor's PNGs show up here automatically. All dialogue is placeholder (edit story-opening.js).

## v1.82.326
Art slots: real art can replace the drawn placeholders one file at a time.
- Open assets.html: every slot is listed with its size, frame count, notes and a placeholder preview. 35 slots so far: the 10 Push held-gear sprites plus 25 story placeholders (tiles, props, items, cabin ruined/fixed, three portraits, two cutscene backdrops).
- Drag a PNG onto a card: it shows in place (this page only). A wrong size gives a warning.
- Template downloads the placeholder at 1x to draw over. Download checklist gives a markdown table.
- Team colour preview: magenta parts show in four team colours.
- To ship art: put Assets/slots/<id>.png in, run node tools/slots_manifest.js, commit. Held gear PNGs show in Push straight away (magenta follows the team colour). Story slots aren't used in a game yet.
- No PNGs yet, so the game looks the same as before.

## v1.82.325 — Chiptune instrument collection
- Instrument picker → collection **Chiptune** (or search "chip"): 41 new instruments built like the real sound chips (chip.js), plus the old 8-bit five.
  - **Chip Leads (13):** Pulse 12.5% / 25% / Square 50%, Duty Cycle (steps through the widths), PWM (sweeping width, SID style), Vibrato (fades in on held notes), Slide (slides up into notes), Echo (the old fake-echo trick), Pluck, Staccato Blip, Handheld Lead (Game Boy wave), Octave Lead, Detuned Duo.
  - **Chip Chords & Arps (8):** Major, Minor, Seventh, Sus, Power, Octave arps (one key = a fast 60 Hz arpeggio chord), Trill, Slow Arp Up.
  - **Chip Bass & Waves (9):** NES stepped Triangle Bass, Triangle Kick Bass, Pulse Bass, Handheld Bass, SID Saw Bass (filter sweep), FM Bass, Wave Organ, Wave Vox, Wave Saw.
  - **FM, SID & Noise (7):** SID Filter Lead, FM Brass, FM E-Piano, FM Bell, FM Lead, Pitched Noise (NES long mode), Metallic Noise (NES short mode).
  - **Chip Drums & FX (2 kits):** Drum kit: C kick · C# rim · D snare · D# clap · E/F/G toms · F# closed hat · G# pedal hat · A# open hat · A crash · B cowbell (any octave). Sound FX: C coin · C# jump · D laser · D# power-up · E 1-up · F hit · F# explosion · G select · G# warp · A falling bomb · A# chime · B rumble.
- Check: each plays, holds and stops cleanly; arps/vibrato/slides move while you hold; drums and FX play out fully on a tap; levels feel even between instruments.
- Viewers hear the same chip sound when their stream falls back to local notes.

## v1.82.324 — Bots stay out of your base
- Push the amp: bots no longer chase or shoot at a player who's inside their own team's room (your base). Step out and they come for you again. An enemy who walks into your base still gets chased by your bots.
- **Shared rules changed: redeploy on Render.**

## v1.82.323 — Health packs
- 4 health packs on the Push the amp map: two contested in the middle (top and bottom edges), one in each team's half. A white case with a red cross, bobbing.
- Walk over one when you're hurt: +120 health (half under Wall of death), a green ring and "+120". Full health walks past it. It comes back after 18 s (a faint outline while it's gone).
- Hurt bots (under ~35%) head for a nearby pack.
- **Shared rules changed: redeploy on Render.**

## v1.82.322 — Weapons in the hand
- Every Push the amp weapon (keytar, amp blaster, cymbal, wrench, sticks, DJ disc, mic, blade, baton) is now drawn gripped in the character's right hand, and the arms reach the way you're aiming, so nothing floats in front of the body any more. Facing away, it's behind them.
- Shots still leave from the weapon's tip (it follows the hand now).
- Check all 8 aim directions for each class; the Bassist, Shredder (guitar) and Bard (harp) are unchanged.

## v1.82.321 — Hold a controller button: what the move does
- With a controller in Push the amp, hold a move's button for a second (R1 weapon, L1 / □ spell 1, L2 / ○ spell 2, △ super): the same explainer as a phone's long press pops up top. Let go and it closes. The move still happens as normal.
- For aimed spells the explainer says "Press it, aim with the right stick, then R1" on a controller.

## v1.82.320 — No more hit wedges: the swing shows its reach
- The big filled wedges and charge strips are gone (everyone saw them on every hit).
- Swings now leave a thin **swoosh** along the very edge of their reach, sweeping end to end across exactly the arc that hits (cymbal, wrench, blade, gong, the Bassist's hits, the drummer's kick). Gold on a crit.
- The Singer's shout is 3 sound waves rolling out to its reach, across its width.
- The Amp blast shows just its waves; charges just their dust.
- **Only you** see a faint outline of your own swing area: on PC under the mouse (lighter than before), on a phone while you hold the attack stick.

## v1.82.319 — Controller: aimed skills fire with R1
- With a controller: press a skill that aims (e.g. Pit boss L1 HOOK, Roadie L2 trap, DJ table, Keytar pad…), aim with the right stick (the preview follows), then **R1** fires it. Hold-type skills (beam) hold while R1 is held and stop on release. Before, R1 just attacked and the skill stayed queued forever.
- Same on keyboard with J.

## v1.82.318 — PS4 button hints when a controller is in
- Plug in a controller during Push the amp: the button badges switch from Q / E / R / LMB to **R1** (attack), **L1** (spell 1), **L2** (spell 2), **△** (ultimate), **✕** (jump), and the hint line under the game lists the PS layout with your class's move names (R2 alt fire shown for Bard, Conductor, Shredder, Drum tech). Unplug it and the keyboard hints come back.
- Layout (PS names): ✕ jump · □ or L1 spell 1 · ○ or L2 spell 2 · △ ultimate · R1 fire · R2 alt fire · R stick aim. (✕ was attack in v316; it's jump now, matching "X = jump".)

## v1.82.317 — Jump button on phones
- Push the amp on a phone: a **JUMP** button above spell 2 (top of the right-hand buttons). Tap it to hop (clears traps and slow zones, same as Space / X).
- Check it doesn't overlap anything on a small phone, in portrait and landscape.

## v1.82.316 — Controller aiming, R1/R2 fire, jump
- **Controller in Push the amp:** the right stick aims (holds the aim for a moment after you let go; the character faces it). R1 (or A) = primary fire, R2 = alt fire (Bard heal notes, Conductor heal, Shredder beam, Drum tech shield; classes without an alt fire just attack). L1 = spell 1, L2 = spell 2, B = spell 2, Y = ultimate, **X = jump**.
- **Jump (everyone):** Space on PC, X on a controller. A short hop (about half a second, the shadow stays on the floor): while you're up you clear the Roadie's traps and slow zones. Shows for everyone.
- On PC, Space used to be attack (keyboard-only); attack is left click or J now. The move hint lists right click alt fire and Space jump.
- **Server change (new jump action): redeploy on Render.**

## v1.82.315 — Pit boss: tighter, harder Amp blast
- Spread is about half as wide, so all 6 waves land up to ~3 tiles away (was ~1.5). Damage per wave 11 → 13 (78 if all land), reach 4.4 → 5 tiles, waves a bit faster.
- The flash wedge shows the narrower spread.
- **Shared rules changed: redeploy on Render.**

## v1.82.314 — Shots leave the gun
- Every projectile in Push the amp is drawn leaving its weapon's muzzle (amp horn, keytar, guitar head, disc, sticks, mic, hook…) and eases onto its real path within a couple of tiles. Check all 8 aim directions: no more shots popping out of the body.
- The aim dots under your stick start at the muzzle too, and the Amp blast flash comes out of the horn.
- **Running and shooting**: online, shots now start from where you are on your own screen (the server used your last position update, so running away left shots trailing from behind you).
- Fix: online, the Keytar's charged shot always did minimum damage, and PC zone placement (DJ, Conductor, Roadie) landed almost on top of you: the server was cutting the charge/distance value to 3. Now it goes through.
- **Server change: redeploy on Render.**

## v1.82.313 — PUSH IT as its own game (host / join, best of 3)
- Main menu → **⚔ Push It** → **Host a match** or **Join a match**.
- Host: your room is made and you land in the jam room with the **⚔ MATCH** panel open: room code, bots (No bots / 2v2 / 3v3 / 4v4, default 4v4), game length (3/4/5 min), optional music (+ Add songs; friends' songs go on the list too), **START THE MATCH · BEST OF 3**.
- Everyone hangs out in the jam room until you start. Start: teams are made even (people split first, then bots) and stay the same all match.
- Each game: countdown, then play until the amp reaches an end or time's up (whoever has it on the other side wins; dead centre is a draw and doesn't count). The game HUD shows "G2 1–0"; cards between games ("RED TAKES GAME 1", "GAME 3 · DECIDER"), then "BLUE WINS THE MATCH!" and everyone's back in the jam room.
- Classes carry over between games. Songs on the list play back to back as background music during the match (no games of their own); no songs = no music, the match still runs.
- **Join mid-match**: a bot steps aside and you take it over (its team, class, health and spot): "YOU TOOK OVER RUNE".
- The host can end the match early from the MATCH panel.
- **Walking feet match the movement**: in Push the amp, steps now follow the ground you actually cover. Tilt the stick a little (or move while attacking/slowed) and the feet step slowly; full speed looks like before. Same for everyone else on screen.
- **Server change: redeploy on Render.**

## v1.82.312 — Pit boss (new tank)
- Pick **Pit boss** under TANK (480 HP).
- **Amp blast** (attack): shotgun spread of 6 sound waves. All 6 land up close (~66 dmg), only a couple at range.
- **Get the hook** (spell 1): tap, aim, let go. The stage hook flies out on a rope; whoever it catches gets dragged right up to you ("GOT THE HOOK!").
- **Gong mallet** (spell 2): the mallet comes off her back for one huge, wide swing ("BONNNG"). Everyone hit gets **FEEDBACK** (orange crackle over them): damage over time for 3 s.
- **Wall of death** (super): charge forward through the crowd; everyone hit gets FEEDBACK and only gets half healing for 4 s.
- **Crowd energy** (passive): FEEDBACK damage heals her. Shows as PASSIVE in the picker.
- Bots play it (hook from mid range, gong up close, Wall of death into groups).
- No server change needed (uses the existing atk/sp1/sp2/sup actions), but art.js rules changed: **redeploy on Render** so online games know the class.

## v1.82.311 — Every attack shows where it hits
- Melee swings flash a wedge the exact reach and width of the hit (bright edge + filled area): Drum tech cymbal, Bassist (each of the 3 hits, the slam is bigger), Roadie wrench, Blade (per hit), Singer shout, Drummer kick. Gold on a crit.
- Charges show the strip they hit: Drum tech's drum charge and the Bassist's CAB charge draw both edges of the path.
- Projectile attacks (sticks, discs, bolts, notes, rocks, turret shots) were already visible and are unchanged.

## v1.82.310 — "Play the game" no longer doubles the music
- Go live, start a song, then hit "Play the game" on the stage page. You should hear the music once (your own page's sound), not a second, late copy from the game view.
- A YouTube video on the Jumbotron inside the game view stays muted too.
- Viewers should no longer hear an echo while you're in the game view (the doubled sound was getting captured into your stream).

## v1.82.309 — Chat bubbles keep lowercase
- Say something in hang out / venue chat ("we can try a minigame"): the bubble shows it as typed, lower and upper case, in a matching pixel font (Tiny5). The rest of the UI stays in the all-caps pixel font.
- Check it on the host screen (white bubble) and in the venue (dark bubble).

## v1.82.308 — Instrument search works mid-jam
- In a jam, open the instrument picker (any family, e.g. Woodwinds), click the search box and type: the letters show up and the list filters. Before, the jam's keyboard grabbed every key as a note.
- Esc still closes things as before.

## v1.82.307 — Drum tech (new tank)
- Pick **Drum tech** under TANK.
- **Cymbal** (attack): short, wide swing.
- **Drum shield** (spell 1): phone: tap DRUM, then hold the right stick and aim; let go to drop it. PC: hold Q or hold right click; the drum follows the mouse.
  - Shots from the front stop on the drum for everyone behind you. Hits from the front land on the drum, not you. You move slower while it's up.
  - The drum has 600 health (shown under it and on the button). When it breaks it's out for 5 s; it refills while lowered.
- **Drum charge** (spell 2): tap, aim, let go. Charges 5 tiles and shoves enemies along in front of you. Drive one into a wall: extra damage and a 1.2 s stun ("SLAMMED!").
- **Thunder roll** (super): a dome round you for 3 s; teammates inside take no damage.
- Bots play it too (shield up while closing in, charge, dome when the team's stacked).
- **Server change: redeploy on Render** (new actions sh1/sha/sh0).

## v1.82.306 — Bard Dance party brings down the disco ball
- The Bard's ultimate now drops a disco ball on its chain above the Bard. It spins (mirrored facets twinkling), throws coloured spots that swirl round the floor across the dance circle with a few light rays, and is pulled back up when the dance ends.
- Check: as the Bard, fire DANCE near enemies.

## v1.82.305 — Roadie: speakers are charges, 2 out at once (server change)
- SPEAKER works on charges: you start with 1, they refill one at a time every 12 s up to 2. Each tap uses one.
- Up to 2 speakers can be out at once (a 3rd replaces your oldest).
- The button shows the charges and the refill timer: "2/2", "1/2 · 8s", "0/2 · 5s".
- Roadie bots only build when they have a charge.
- Check: as the Roadie, place one, wait for the refill, then put two down side by side.

## v1.82.304 — Roadie: longer wrench swing (server change)
- Wrench reach 1.7 → 2.3 tiles and a wider arc; the swing animation sweeps wider and a grey arc shows its reach on each swing (gold on a CRIT). The PC swing-area indicator follows. Roadie bots swing from the new range.
- Check: as the Roadie, swing at an enemy just over 2 tiles away.

## v1.82.303 — Roadie: aimed trap, visible speaker, wrench boost (server change)
- TRAP is now a queued skill: tap it, hold the right stick and a line shows where it'll land (up to 4.5 tiles, stops at walls), let go to toss it there. On PC: press E, the coil lands where you click (up to 4.5 tiles).
- The speaker turret no longer blends in: it's outlined in your team colour, has a team ring on the floor and a blinking light on top.
- Smack your own speaker with the wrench and it fires twice as fast for 4 seconds ("FASTER!", its light blinks fast and the outline flashes yellow).
- Check: as the Roadie, drop a trap with the stick; put up the speaker and hit it with the wrench.

## v1.82.302 — DJ Sound shield (replaces Scratch); phone UI fixes (server change)
- DJ spell 2 is now **Sound shield**: you and every teammate within 4 tiles get a small shield that soaks 60 damage for 4 seconds (11 s cooldown).
  - It goes off as a little light show: coloured beams sweep round the circle, then sparkles.
  - Shielded fighters get a bubble that flickers through the light-show colours (blinks when it's about to run out) and a cyan strip on top of their health bar showing what's left. "SHIELD BROKE" when it's used up.
  - DJ bots use it in fights.
- Phone UI:
  - The move explainer (hold a button) now shows up top in the middle, above the sticks, so the joystick no longer covers it and it no longer hides the other buttons.
  - The hint line ("Push the amp into BLUE's end · …") is shorter and sits below the mini leaderboard instead of on top of it.
- Check: as the DJ, tap SHIELD near teammates; on a phone, hold a button for the explainer.

## v1.82.301 — Bassist: fast combos always land the 3rd hit (server change)
- Fixed: attacking quickly dropped the 3rd swing. Hit 2 is a short swing, so the next click came before the referee's fixed attack cooldown was over and the slam was thrown away.
- Each hit now has its own cooldown, shorter than its swing (260 / 180 / 320 ms), so mashing or holding attack runs 1 → 2 → 3 → 1 every time.
- Check: mash attack as the Bassist, or hold left click: you get the overhead, the upswing and the slam in order.

## v1.82.300 — Bassist: hit 3 range fixed, boom right in front
- Hit 3 now swings exactly your range: from straight up over his head (hands up holding it) down to level in front of him, at the floor.
- The boom (shock ring, dust, shake) lands where the bass head comes down, just in front of him.
- Chained hits (2 after 1, 3 after 2) start with the hands already on the bass instead of easing from the rest pose.
- Check: anim.html › Bassist › Weapon › Hit 3 from 0 to 1; in practice, swing three times and watch the boom spot.

## v1.82.299 — Hair: no tuft by the eye in the three-quarter view
- In the three-quarter front view (turned toward the right), the little hair tuft on the face side, right by the eye, is gone. The tuft on the ear side stays. Front, side and back views are unchanged.
- Applies to Short, Spiky, Long, Ponytail and every newer style that uses the same cap (bangs, pigtails, braid, etc.).
- Check: the character maker preview turned to three-quarter: no blue column next to the eye.

## v1.82.298 — Bassist: hit 3 is a floor slam
- The third hit winds up past straight up behind him, he rises with it, then it comes down hard (speeding up) into the floor in front of him and he drops into a crouch as it lands.
- On impact: a shock ring, dust, a yellow ring where the bass head hits, and a screen shake if you're near.
- A touch longer (420 ms) to sell the weight. Damage and knockback rules are unchanged.
- Check: in practice swing three times; anim.html › Bassist › Weapon › Hit 3.

## v1.82.297 — Bassist: rest pose restored, hands on the bass only while swinging
- Back to the original rest pose: hands down, the bass held low and trailing behind (v1.82.296 had the hands reaching back for it).
- During a swing both hands grip the bass and follow it (over the head on hit 1, up to vertical on hit 2, down on hit 3). They ease onto it in the first fifth of the swing and back to rest after, so there's no snap.
- Check: anim.html › Bassist › Stance looks like before; Weapon › Hit 1–3 keep the hands on the bass.

## v1.82.296 — Bassist: both hands stay on the bass (true overhead)
- The Bassist's arms now follow the bass. Before, the arms hung at his sides and the bass pivoted from his hip, so in the overhead the bass looked like it went behind his head. Now both hands grip it and go up over his head with it, then come down in front.
- Applies to the rest pose and all three hits. Arm tweaks from the Animation lab add on top.
- Check: anim.html › Bassist › Weapon › Hit 1 at 0.3–0.5: hands above the head.

## v1.82.295 — Push the amp: Roadie and DJ are support; Bass drop pulls in (server change)
- Roadie and DJ move to SUPPORT in the picker (Tank is now just the Bassist). Bots fill roles the same way: the support slot can now be any of Bard, Singer, Conductor, Roadie or DJ.
- DJ's Bass drop now sucks everyone near you in toward you (closer ones pulled less, so they land around you) instead of throwing them away. Rings close in when it drops.
- Check: picker shows Bassist under Tank, Roadie and DJ under Support; as the DJ, ult in a crowd and they get pulled in.

## v1.82.294 — Push the amp on PC: right click is alt fire (server change)
- Right click is now the alt fire where a class has one (hold to keep going); the ultimate is only on R.
  - Bard: left click = red attack notes, right click = green healing notes (no need to switch with Q on PC).
  - Conductor: left click = zap enemies only, right click = heal teammates only.
  - Shredder: right click held = the feedback beam, aimed at the mouse (E still works too).
  - Everyone else: right click does nothing.
- The hint line under the game names the right-click move for those classes.
- Phones are unchanged.
- Check: on a computer as the Bard, hold left (red notes) then hold right (green notes on a hurt teammate).

## v1.82.293 — Bassist: new rest pose, idle bob, new 3-hit combo
- Rest / standard position: the bass is held low by the neck, trailing behind level with the floor (was propped up behind the shoulder).
- Idle: every Push the amp fighter bobs slightly when standing still.
- Combo, aimed the way you attack (mirrors when facing left):
  1. Overhead swing: from behind, up over the head and down in front (320 ms).
  2. Upward swing: brought back up to straight up, 90° (240 ms).
  3. Down swing: straight down in front (360 ms).
- Damage, reach and timing rules are unchanged; this is the look.
- Check: anim.html › Bassist › Weapon, Hit 1 / 2 / 3, scrub; then in practice swing three times.

## v1.82.292 — Animation lab: arms and legs actually move; head / upper / lower / feet dots
- Fixed: the arm and leg sliders (and boxes) did nothing. Push the amp fighters are drawn without a "dance", and that path threw the arm/leg pose away. They're now added on top of the drawn pose, so arms, legs and the new lean show in the lab and in game.
- Dots on the fighter: purple HEAD (drag up/down to nod), orange UPPER BODY (drag left/right to lean), yellow LOWER BODY (drag to move the body), green FEET (legs), blue HANDS (arms), plus the weapon's pink (angle) and white (move) boxes.
- New "Upper body lean" slider; the body sliders are now "Lower body up / down" and "Lower body forward / back".
- Check: anim.html › Stance, drag the feet apart, raise a hand, lean the upper body; Save frame.

## v1.82.291 — Animation lab: stance + head
- New first entry in the Move list: **Stance (how they stand, always on)**. One pose per fighter (hands, legs, body position, head, weapon) that applies all the time: standing, walking, and under every move. The bottom bar says STANCE instead of a timeline.
- New **head** control everywhere: a "Head nod" slider and a purple pull box above the head (drag up/down).
- Both play in game and go in the share box (MOVES-JSON, e.g. "bass.idle").
- Check: anim.html › Bassist › Stance, drag the boxes (lower the body, nod the head), Save frame, then switch to Weapon: the stance stays under the swing.

## v1.82.290 — Animation lab: move the weapon on its own, starts frozen on frame 0
- New white pull box on the weapon: drag it to move the bass (or any fighter's gear) on its own, without moving the hands. Two new sliders go with it: "Weapon forward / back" and "Weapon up / down". The pink box still turns it.
- These play in game too (they're part of the move tweaks / MOVES-JSON).
- The lab opens paused on frame 0 instead of playing.
- Check: open anim.html, drag the white box on the bass, Save frame.

## v1.82.289 — Animation lab: mouse pointer shows again
- The game hides the system cursor over the arena on PC (it draws its own crosshair); the lab now shows the normal pointer instead.
- Over a pull box it turns into a grab hand (grabbing while you drag); over the bottom timeline it shows left/right arrows.
- Check: open anim.html, move the mouse over the fighter and the timeline.

## v1.82.288 — Animation lab: frame timeline + pull boxes
- A frame timeline along the bottom of the Animation lab: drag (or click) anywhere on it to scrub the move; tick marks every 0.1, yellow markers on saved frames, pink playhead.
- Pull boxes on the fighter: drag them to pose the moment.
  - Blue boxes: hands (arm angles). Green: feet (legs). Yellow: body (drag to move up/down and forward/back). Pink: the weapon/gear (turns it, including the Bassist's hammer).
  - The sliders follow as you drag; Save frame stores it.
- The game crosshair, swing arc and skill preview no longer show in the lab.
- Check: open anim.html, scrub with the bottom timeline, drag the pink box to swing the hammer further, Save frame.

## v1.82.287 — Animation lab (its own page, the real game renderer)
- New **Animation lab**: anim.html (also in the host menu under Creator tools, and a link at the top of the Graphics lab). Game moves moved out of the Graphics lab into it.
- It runs the actual game drawing, so you see each move exactly as in a match: the Bassist's hammer swing (pick combo Hit 1 / 2 / 3), the cab charge, guitars, harp, every class's gear.
- Panel: Fighter (all 10, with role), Move (Weapon / Spell 1 Q / Spell 2 E / Super R), facing (right / down / left / up), Play / Pause, scrub the moment, playback speed, zoom, "showing original / with tweaks".
- Nudge sliders: left/right arm, left/right leg, body up/down, body forward/back, weapon/gear angle (this one turns the Bassist's hammer too). The fighter updates live as you drag. Save frame adds to any frame already at that moment; Remove frame; Clear this move.
- Share box with Copy / Apply pasted (MOVES-JSON, same format as before).
- Check: open anim.html, Bassist › Weapon, play: the hammer swings. Scrub to 0.5, drag "Weapon / gear angle", Save frame.

## v1.82.286 — Graphics lab: Game moves (every Push the amp attack, spell and super)
- Graphics lab › Animations › Animate: **Game moves (Push the amp)**. Pick a Fighter (all 10) and a Move (Weapon, Spell 1, Spell 2, Super): 40 moves.
- Each move now has a short body animation in game (arms, legs, bounce, shift forward/back, and the angle of the gear they hold), from simple shared templates: swing, throw, strum, cast, slam, dash, kick, point, big jump.
- Editing works like dance tweaks: scrub the moment (0 to 1), nudge with the sliders, Save frame. Left = as shipped, middle = with your nudge, right = with your saved frames; a timeline marks saved frames. Saved frames play in game on this device right away.
- Share box: "[Game move tweaks]" lines plus MOVES-JSON, so you can send them to me to bake in. Apply pasted loads them; Reset everything clears them.
- The server now tags each move with its slot so everyone sees the animation (server change).
- Check: Graphics lab › Animations › Game moves, pick Drummer › Spell 2: Kick drum, play it, nudge and save a frame, then use KICK in practice.

## v1.82.285 — Push the amp: see-through preview of a queued skill (server change: zones/dive land at the cursor)
- Once a skill is queued (E for the Shredder's beam, Q for the Bassist's CAB, etc.) a see-through preview shows exactly where it will go, following the cursor (or the stick on a phone), stopping at walls:
  - BEAM: the beam itself, faded. CAB: the charge path. SUB / MIC: the line and where it ends. KICK: the cone. DECK / SHIFT: the zone circle where it'll land.
- On PC, the DJ's DECK, the Conductor's SHIFT and the Roadie's STAGE DIVE now land under the cursor (up to their max range) instead of always at max range.
- Dashes (SLIDE, FILL, SPIN, CAB) go toward the cursor. If they didn't for you, it was the frozen-mouse bug fixed in v1.82.284: after holding the button the game still had the old cursor spot.
- Check: on a computer, press E as the Shredder, move the mouse, see the faded beam, then click and hold.

## v1.82.284 — Push the amp on PC: aimed spells arm, then click; crosshair no longer freezes
- Aimed spells now work on PC like on the phone: press the key (Q or E) and the spell is readied (the stick shows "X READY", the crosshair takes its colour). Then left click does it where you point.
  - Shredder E (BEAM): press E, then click and hold. The beam follows the mouse while you hold and stops when you let go.
  - Same for Bassist CAB / SUB, Drummer KICK, DJ DECK, Singer MIC, Conductor SHIFT.
  - Instant spells (SLIDE, FILL, VANISH, etc.) still fire on the key press.
- Fixed: holding the mouse button froze the crosshair (and aim) until you let go. It now follows the mouse while held, so you can sweep hold-attacks and the beam.
- Check: on a computer as the Shredder, press E, then click-hold and sweep the beam around.

## v1.82.283 — Host page: bottom bar buttons fixed
- TV mode, My bot, Play the game and Cast to TV had no style of their own, so they showed as plain white browser buttons with the text spilling out. They now match Stage & FX (dark purple, pixel border); My bot glows green when on, Play the game / Cast to TV pink when active.
- Bar buttons no longer wrap or clip their text.
- The "Check for update" item at the bottom of the main menu was a white button too; it now matches the menu.
- Check: host stage at full width, the bottom bar reads cleanly.

## v1.82.282 — Push the amp on PC: crosshair, melee area, exact aim
- The mouse cursor over the arena is now a pixel crosshair (the system cursor hides). It dims when you point past your weapon's range (Bard, Drummer, DJ, Keytar), and takes the skill's colour while one is queued.
- Melee classes (Bassist, Blade dancer, Roadie, Singer, and the Conductor's baton cone) also show their swing area in front of them, toward the cursor, as a dotted arc in the team colour.
- Exact aim: aim is now measured from your hands (half a tile up, where shots are drawn) instead of your feet, so a shot's path on screen goes straight through where you clicked.
- Check: on a computer, click right on an enemy's body and the shot should go through it; hover with a melee class and you see your swing area.

## v1.82.281 — Push the amp on PC: hold to attack, Q / E / R
- Hold left click (or Space) to keep attacking: every class auto-attacks while held. Keytar charges while held and fires when you let go.
- Q = spell 1, E = spell 2, R = ultimate (right click still works for the ultimate too). Keyboard spells fire straight at the mouse, no queueing.
- On PC the buttons show yellow key badges (LMB, Q, E, R), and the hint line under the game names your class's moves: "hold left click: STICKS · Q: FILL · E: KICK · R: SOLO (ultimate)".
- Check: on a computer, hold left click on the arena and you keep attacking; tap Q, E, R.

## v1.82.280 — Push the amp: hold a move to see what it does
- Hold your finger on any move button (the attack stick, both spells, the super) for a second and an explainer pops up above it: the move's name, what it does, whether it queues on the stick, and its cooldown / super charge. Let go and it disappears.
- Dragging the attack stick doesn't trigger it (only holding still).
- The move still fires on the press as before, so holding a spell also uses it.
- Check: hold each of the four buttons for a second on a phone.

## v1.82.279 — Push the amp is now tug of war (server change)
- The amp starts in the middle of the track. Teams are RED and BLUE (no more attack/defend).
- It rolls toward BLUE's end while only RED is next to it, toward RED's end while only BLUE is, and stops when both (CONTESTED) or nobody are there. No roll-back, no checkpoints.
- Push it all the way into the other team's end to win on the spot. When the song ends, whoever has it on the other team's side wins; dead centre is a draw.
- Track: the rails light up from the middle to the amp in the leading team's colour. Checkered flags at each end in the colour of the team pushing toward it, a white flag in the middle.
- HUD: "RED · PUSH IT →" / "BLUE · ← PUSH IT", a bar filled from the middle in the leading colour, and RED PUSHING / BLUE PUSHING / CONTESTED. A banner when the amp crosses the middle.
- Bots on both teams go to their own side of the amp to push.
- Check: start a round, the amp sits mid-track; stand by it alone and it rolls toward the other team's base.

## v1.82.278 — Push the amp: slimmer team-coloured health bars
- Health bars are red for ATTACK and blue for DEFEND, about half as tall and a bit narrower, slightly see-through, sitting just above the head.
- Damage just taken still shows as a white chunk; when someone is under 35% the thin frame blinks white.
- Healer markers (green + on hurt teammates, edge markers off screen) now show for every support class (Bard, Singer, Conductor), not just the Bard.
- Check: bars are easy to tell apart by team and don't cover the fight.

## v1.82.277 — Push the amp: picker by role, swap pads (server change)
- The fighter picker is split into TANK (Bassist, Roadie), SUPPORT (Bard, Singer, Conductor) and DPS (Shredder, Drummer, Blade dancer, DJ, Keytar).
- Each team's room has a SWAP pad in the corner away from where you spawn. Step on it mid-round and the picker opens as "SWITCH FIGHTER". Pick a card to switch on the spot, or walk off / tap BACK TO THE FIGHT to keep yours.
- You can only switch on your pad (or while knocked out); the server checks. Switching gives you the new fighter's full health and ends any beam, solo or vanish you had going. Supers keep their charge.
- The move stick and mini leaderboard hide while the picker is open, so they don't cover the cards.
- Check: mid-round, walk back to your room, step on the SWAP pad, switch to another class, and walk off.

## v1.82.276 — Push the amp: 7 new classes (server change)
All 10 classes are in the picker now. Aimed skills marked "queue" are tap, aim with the right stick, let go. Everything else is instant.
- **Drummer** (Damage, 300): boomerang drumsticks (hit going out and coming back) · FILL roll + cymbal crash stun · KICK queue: cone blast-back · DRUM SOLO: rings of sticks every beat for 4 s.
- **Blade dancer** (Damage, 280): fast 3-hit dagger combo · SPIN dash that cuts · VANISH 3 s invisible to enemies, next hit double · LAST WALTZ: aim at an enemy, 3 big hits and land behind them.
- **DJ** (Control, 300): records that bounce off walls twice · DECK queue: turntable zone that slows and hurts · SCRATCH: rewind 2 s (place + health) · BASS DROP: 1.5 s build ring, then a big blast.
- **Keytar** (Sniper, 240): hold the stick to charge, let go to fire (ring shows charge, 1 shot a second) · ARP: 3 quick shots · PAD: a wall that stops enemy shots · GLISSANDO: beam across the map through walls.
- **Singer** (Frontman, 380): shout cone that pushes back · MIC queue: lasso pulls the first enemy to you · HYPE: team nearby takes a third less damage · ENCORE: knocked-out teammates come back next to you.
- **Roadie** (Builder, 360): wrench · SPEAKER turret shoots for 12 s · TRAP: hidden cable coil, trips + stuns (2 max) · STAGE DIVE: leap, slam, barricade.
- **Conductor** (Support, 300): baton heals the teammate you point at, zaps an enemy otherwise · SHIFT queue: slow zone · CUE: a teammate does double damage 4 s · FERMATA: freeze enemies near you 2 s.
- Bots fill by role now: a healer (Bard/Conductor/Singer) and a tank (Bassist/Roadie) per 4 players, the rest damage, mixed up.
- The picker is a grid of cards.
- Numbers were tuned with a 12-game bot sim. Keytar and Drummer were cut down, Blade dancer and Singer were buffed. All rough; easy to reshape or cut.
- Check: try each class in practice; queue skills (KICK, DECK, MIC, SHIFT) light up the stick.

## v1.82.275 — Push the amp: CAB charge, SLIDE instant again (server change)
- Shredder SLIDE is an instant press again: slides the way you're aiming/facing.
- Bassist CAB is now a charge: tap CAB (it queues on the right stick), aim, let go. He barrels 5 tiles behind his raised cab.
  - Anyone in the way takes 30 and gets shoved on.
  - If there's a wall right behind them they're SLAMMED into it: 70 damage and stunned for 1.6 s.
- Bassist bots charge too. The old hold-to-wall is gone from the Bassist's buttons.
- Desktop: E charges at the mouse.
- Check: as the Bassist, catch a bot with its back to a wall and charge into it. You should see "SLAMMED!" and stun stars.

## v1.82.274 — Push the amp: skills queue onto the right stick, slower supers (server change)
- Aimed skills are now tap-to-queue: tap the skill button and it flashes, and the right stick shows a coloured "SKILL READY" chip. The stick then does the skill the way you aim instead of attacking.
  - Bassist: CAB (hold the stick = wall up and aimed, let go = slam), SUB (aim, let go to throw).
  - Shredder: SLIDE (aim, let go to slide that way), BEAM (hold the stick to beam and aim, let go to stop). BEAM is a normal button again (no second stick).
  - Tap the flashing button again to cancel. Getting knocked out clears it.
  - Instant skills stay instant: Bard HEAL switch, TEMPO, and all supers.
- Supers charge half as fast (damage, healing and the passive trickle all count half).
- Keyboard keys still fire skills straight away, aimed with the mouse.
- Check: on a phone, tap SLIDE, drag the stick, let go, and you slide that way. Tap BEAM, hold the stick, sweep it around.

## v1.82.273 — Push the amp: bots fill what the team needs (server change)
- Bots no longer all end up as the Bassist. Each team gets a healer (Bard) and a tank (Bassist), 1 of each per 4 players, and the rest are Shredders. Your own pick counts.
- If you switch class and leave a gap (say you go Bard), a bot on your team swaps to cover it the next time it's knocked out.
- Works in practice (local bots) and on the server.
- Check: start Push the amp with 8 bots, and each team should show a Bard, a Bassist and Shredders.

## v1.82.272 — Push the amp: health bars you can actually read
- Bars over heads are bigger and drawn on top of everything, so swings, notes and beams no longer hide them.
- The fill is coloured by health: green (over 60%), yellow (30–60%), red (under 30%). Under 35% the frame flashes red.
- A white chunk shows damage just taken, then shrinks away. A notch marks every 100 health.
- Teammates get a light frame, enemies a dim one.
- As the Bard: hurt teammates get a green + next to their bar, and a hurt teammate off screen (under 70%) gets a green + marker at the screen edge pointing at them.
- Check: play the Bard with bots, let teammates take hits, and see you can tell who needs healing at a glance.

## v1.82.271 — 8-bit sweep part 3: the editor pages
- Note editor, Flag arena designer, Ski designer, Track builder and Graphics lab now load the same pixel layer as the game (pixel font, square corners, blocky lines and circles), so what you design looks like what plays.
- Check: open each tool from the host page; drawing, dragging and saving still work.

## v1.82.270 — 8-bit sweep part 2: pixel clips + speed
- Curved clip areas (round portraits, masks) are now cut on the pixel grid, no smooth edges.
- Pixel layer is faster: solid lines and fills draw as runs of blocks. Pipe 31→46 fps, boats 28→52, push/kart 60 on the test phone profile.
- Check: half pipe, boats, push, dungeon look the same as v269 and run smoother. `?pxpath=0` still turns the pixel paths off.

## v1.82.269: 8-bit sweep, part 1: shapes, gradients, sliders everywhere

Every page (phone, TV, host). Add ?pxpath=0 to the address to see the old smooth shapes for comparison.

1. Play a few games (dungeon, dragon, boats, ball run, pipe, push).
   - [ ] Rings, circles, arcs, curved lines, polygons and beams are made of chunky game-sized pixels, not smooth lines.
   - [ ] Boxes drawn tilted (glowsticks, tilted bits) have stepped pixel edges.
   - [ ] The game still runs smoothly (no drop in frame rate).
2. Menus and the host page.
   - [ ] Smooth colour fades on buttons and panels are now a few flat bands.
   - [ ] Sliders have a square pink knob on a pixel track; tick boxes are pixel squares (pink when on).
   - [ ] Scrollbars are square.

## v1.82.268: Shredder: shredder stance, endless bolts, beam stick

1. Push the amp as the Shredder.
   - [ ] The guitar is held across the body, neck angled up toward the fretting hand, the other hand strumming (it flicks with each shot); it stays that way whichever way you aim.
   - [ ] Walking, a little bounce on every beat.
   - [ ] Bolts fly until they hit a wall (no range limit); the aim line is long.
   - [ ] BEAM is now a stick: grab it to start the beam, drag to aim it anywhere (you turn to face it), let go to stop.

## v1.82.267: Push the amp: 8-bit pass

1. Push the amp, each class.
   - [ ] Bassist: the bass is chunky pixel art at every angle of the swing (no smooth edges); the purple sound arc is made of pixel steps.
   - [ ] Shredder: the V guitar is a pixel sprite (two swept-back prongs, neck, headstock); the feedback beam is a zigzag of pixels.
   - [ ] The off-screen AMP marker is a pixel circle and arrow.
   - [ ] Picker card descriptions use the pixel font.

## v1.82.266: Bassist: two-handed swings, cab on his back

1. Push the amp as the Bassist.
   - [ ] Both hands are on the bass for every swing.
   - [ ] The speaker cab is slung on his back (a box behind him; from behind, the back panel with straps and a handle).
   - [ ] Hold CAB: it comes off his back and up in front as the shield; let go and it goes back.
   - [ ] The picker card shows him the same way.

## v1.82.265: Push the amp: twin-stick aiming, Bard heal mode, home healing, zoom

1. Phone, any class: the attack button is now a right stick.
   - [ ] Push it any way: you face that way, a dotted aim line shows, and you keep attacking (Bard notes, Shredder bolts, Bassist combo) until you let go. A quick tap attacks the way you face.
   - [ ] The left stick still moves you without turning you while the right stick aims.
2. Bard: HEAL switches modes.
   - [ ] "HEAL MODE": the stick label turns green, the HEAL button now reads ATTACK, and the stick sends green notes to the teammate you aim at (or the most hurt one near).
   - [ ] Press ATTACK to go back to red notes.
3. Walk into your team's room hurt: green pluses float up and your health fills fast.
4. Sideways phone: the camera is further out (more of the map). Upright: a little closer than before.
5. Upright: the health bar sits top right, not under the buttons; the Exit button no longer covers ATTACK / DEFEND.

## v1.82.264: Push the amp: the Shredder (ranged damage)

1. Practice → Team → Push the amp → pick the **Shredder** (280 HP, a pointed V guitar in your team colour).
   - [ ] Buttons read BOLT / SLIDE / BEAM / SOLO.
2. In the game:
   - [ ] BOLT: tap or hold to fire bolts of sound where you aim (pink); on the beat they come out twice as fast and gold (CRIT).
   - [ ] SLIDE: a quick knee slide the way you aim, sparks behind; anyone in the way takes a hit.
   - [ ] BEAM (hold): a jagged pink feedback beam that thickens and hurts more the longer you hold (you slow down); stops at walls; lets go by itself after 3 s.
   - [ ] SOLO: a flickering aura for 5 s; bolts fly faster, white-hot, and pass through enemies.
3. PC: hold left click to keep firing; Q held = beam; E = slide; right click = solo.
4. Practice dancers and live bots now spread over Bassist, Bard and Shredder.

## v1.82.263: Push the amp: the Bard (harp support)

1. Practice → Team → Push the amp → pick the **Bard** card (320 HP, holding a gold harp).
   - [ ] Buttons read HARP / HEAL / TEMPO / DANCE.
2. In the game:
   - [ ] HARP: each tap sends a red note floating to the nearest enemy you're aiming at (gold and bigger on the beat).
   - [ ] HEAL: green notes float to up to 3 hurt teammates nearby and heal them (+65 in green); you get a little too.
   - [ ] TEMPO: a cyan ring; you and teammates near you get speed streaks and move faster for 4 s.
   - [ ] DANCE: confetti ring; enemies near you spin and dance with notes over their heads for 2.5 s and can't move or fight.
3. Practice dancers: about one in three plays the Bard (heals, speeds up, plinks notes from behind).
4. Live (after the Render redeploy): about a third of the bots pick the Bard.

## v1.82.262: Push the amp: the Rock tank is now the Bassist

1. Practice → Team → Push the amp.
   - [ ] The picker shows the **Bassist** (Tank, 500 HP) holding a giant bass in your team colour, with a speaker cab; moves: Bass hammer, Cab wall, Sub drop, The Drop.
2. In the game:
   - [ ] Standing still, the bass rests on your shoulder; the cab is slung on your back.
   - [ ] BASS: three swings with a purple sound arc; the 3rd lifts the bass high and smashes it down (knockback).
   - [ ] CAB (hold): the speaker cab comes up in front; let go for the slam.
   - [ ] SUB: a rolling ring of sound travels along the floor.
   - [ ] DROP: rings of sound burst out and the screen shakes; fired right on the first beat of a bar it says BIG DROP and covers more ground.
   - [ ] Checkpoints show as numbered flags on poles; health bars sit above heads.

## v1.82.261: New game: Push the amp (payload)

Needs the server redeployed on Render.

1. Practice: Dance → Team → Push the amp, any song, a few practice dancers.
   - [ ] PICK YOUR FIGHTER opens with your team (ATTACK or DEFEND), the Rock tank card and two "coming soon" cards, and the four moves.
   - [ ] READY closes it; it also closes by itself on GO.
2. Play on a phone (the stick moves; buttons on the right).
   - [ ] MAUL: tapping in a rhythm runs the 3-hit combo (the button says "combo 2 / 3"); the 3rd is bigger and knocks back. On the beat the numbers are gold (CRIT).
   - [ ] WALL: hold to raise the stone shield (you slow down, hits from the front do much less); let go after half a second for the SLAM lunge.
   - [ ] ROCK: a boulder rolls the way you face and knocks over the first enemy.
   - [ ] SUPER fills from damage dealt; at READY it slams the ground (ring of rocks, nearby enemies stunned with stars).
3. The amp.
   - [ ] The cart only moves while an attacker is next to it and no defender; "CONTESTED" when both are; it rolls back after a few seconds alone, never past a checkpoint.
   - [ ] The bar at the top fills red; checkpoints flash a banner. The performer stands on top of the amp.
   - [ ] Reaching the end: "THE AMP MADE IT! ATTACK WINS". Song over first: "HELD! DEFEND WINS".
4. KOs: at 0 health you fade out with a countdown and come back at your team's room 4 s later.
5. PC: WASD moves, the mouse aims, left click MAUL, hold E (or Shift) WALL, Q boulder, right click SUPER.
6. Live show (after the redeploy): host → Team → Push the amp with bots on.
   - [ ] Teams come out random; bots fight and push; scores land in the results.

## v1.82.260: Phone instrument: pitch slider on top, arrow keys low

1. On a phone held sideways, open the instrument.
   - [ ] A bar across the top shows ROOT, SPACE, D, S+D, E, 3, from low to high, each with its notes. The stage sits under it and the arrow keys sit low on the right.
2. Slide a finger along the bar, or tap a notch.
   - [ ] The lit notch follows your finger and the held arrow note jumps to that level right away.
   - [ ] Let go: the bar stays on that level until you move it again.
3. Hold the phone upright.
   - [ ] Bar on top, stage in the middle, arrow keys along the bottom.
4. Jump on stage from the venue (guest instrument).
   - [ ] The bar is on top and the keys sit under it without overlapping.

## v1.82.259: Phone instrument: arrow keys instead of the circle

1. On a phone, open the instrument (Play an instrument, then Start playing).
   - [ ] The right side shows four flat arrow keys like a keyboard: ▲ on top, ◀ ▼ ▶ underneath, each with its note.
2. Rest three fingers on ◀ ▼ ▶ and press them one at a time.
   - [ ] Each key plays as soon as it's touched and lights up in the zone colour.
   - [ ] Holding ◀ then adding ▼ plays ▼; lifting ▼ goes back to ◀ (like holding arrow keys).
3. Slide a finger from ▼ up onto ▲.
   - [ ] The note switches to ▲. A finger in the gap between keys keeps its note.
4. Turn the phone sideways.
   - [ ] The keys get bigger and still fit beside the stage.

## v1.82.258: Fullscreen while sharing sound

1. On the host page, click Go Live and then Share sound, picking this tab with tab audio on.
2. Click Fullscreen.
   - [ ] The page fills the whole monitor at normal size, not a small letterboxed box with huge buttons.
3. Play a backing track.
   - [ ] The audience still hears it (sound sharing keeps going after fullscreen).

## v1.82.257: Fishing: everyone gets the same fish

- **Same sequence for everyone:** each round has its own random run of fish, and every player gets the same one, worked out from the round number, the song and its length on every phone. Your 1st bite is the same species as everyone else's 1st, and so on. Each fish's fight (which way it runs first, how hard, and how long between runs) comes from that same fish's seed, so it fights the same for everyone.
- The fish that swims up to your bobber is drawn as that species.
- **The cast no longer decides the fish:** a perfect cast is still a perfect cast (PERFECT), but it doesn't change which fish you get.
- **The sequence moves on with every bite,** whether you hook it or not. Miss your 3rd and your next bite is the 4th.
- The marlin event is unchanged.
- **Tested:** two players in the same practice round each took 8 bites and got the identical sequence.

## v1.82.256: Top colour window shows the face

- Character → Top colour (the paint button): the zoomed preview now shows the face with the whole top and waist, so you see the colour on the character. Before, it cut off at the mouth.
- The other colour windows are unchanged.

## v1.82.255: Ski jump fix: no hook after the flick, clear landings

- **Fixed:** right after the swoop's flick, the skier hooked hard left and wiped out.
  - Cause: the finger that traced the swoop was still on the screen and started steering toward the end of the swoop.
  - Now the finger that traced the swoop doesn't steer. Lift it and touch again, or use the stick or keys.
  - The skis hold their line through the trick unless you steer.
- **CLEAN LANDING +50 now actually scores.** Before, it only counted if the trick was still playing at touchdown, and it never was.
- **Every ramp has a clear landing corridor:** trees and rocks in line with a ramp, up to about 420 past it, are moved out to the side. The shorter jump was landing right in front of trees on the house mountain.
- **Tested in a phone-sized browser** with a real drag along the swoop, a flick, and the finger left down afterwards:
  - 5 of 5 jumps landed pointing downhill and rode on with no crash. Before the fix, the old version reproduced your crash: the skis swung fully sideways and wiped out.
  - A small steer during the trick landed clean (+70).
  - Leaving the swoop alone: "TOO SLOW" at 3.1 s, then a safe landing.

## v1.82.254: Ski jumps: slow-mo swoop, short trick, steer the landing

- Off a ramp, when the swoop comes up, the game drops into **slow motion**: you barely travel while it's up. A bar with a timer ("SLOW-MO · 2.4s") gives you **3 seconds** to trace it and flick.
- **Done in time:** the trick plays, and you come down as soon as it's finished. There's no extra hang time, so you shouldn't land in the next set of gates any more.
- **Out of time or off the line:** "TOO SLOW", and you drop down within half a second.
- **During the trick you can turn your skis** to line up the landing. Landing pointed down the hill, or up to 30° off, scores "CLEAN LANDING +50". Up to 60° off lands fine. Fully sideways (90°) wipes you out with "SIDEWAYS LANDING!".
- Hops and small air are unchanged.

## v1.82.253: Ski: swipe up, speed by angle, no swoop boost

- **Dance jump swoops always start at the bottom:** put your thumb on the hand at the bottom, swipe up along the line, and flick out of the top.
- **Speed:** each ski angle has its own top speed. A wide carve across the slope (60°) is fastest at about 112%. 30° is about 102%, and pointing straight down is a touch slower at 88%. Turned fully sideways or back up the hill, you slow down. Carving no longer costs speed.
- **No boost out of the flag swoops (the curves you hop into):** you get the clean exit and the points, but no burst of speed.

## v1.82.252: Holds are playable with two thumbs

- In Step dance and the 4-key highway, while an arrow is held, every other arrow goes on the other half (the left thumb has ← ↓, the right thumb ↑ →). A hold on ↑ never has a → (or another ↑) during it, and a hold on ↓ never has a ←.
- Checked on Dip, Queue Lights and Deep 808 Groove at all four levels: no arrows on the holding thumb's side during any hold.

## v1.82.251: Practice bots wait for the notes

- In practice Step dance, Target dance and both Note highways, the bots only score when there are notes to hit, timed off the chart. Before, they scored on every beat from the moment the song started, before your first arrow showed up.
- Other games are unchanged.

## v1.82.250: Performer's game view is your own, not the TV's (server change)

- The game view on the performer's page is now its own view (`venue.html?watch=CODE`), not a TV. It doesn't count as a TV in your room and has no join card.
- **Dragon riders, from your side:**
  - A line under the stage says what your playing is doing: "YOUR ARROWS SEND THE WAVES", then "YOU'RE TURNING DEMONIC" as you fly off the stage into the organ, then "YOU'RE THE DEMON ORGANIST".
  - Every arrow you play marks what it did: "YOUR WAVE" by the monsters it sent, "♪ YOU" by each flaming note from the organ. The line flashes on each one.
  - The demon's name reads "(YOU)", for example "BOWE (YOU) TURNS DEMONIC!".
- The Dungeon looks the same as before in the view.
- **Server (needs the Render redeploy):** a watcher joins like a screen but isn't counted as a TV. Before the redeploy, the old server still counts it as one TV.

## v1.82.249: Performer's game view for Dungeon and Dragon riders (server change)

- On the performer's page, go live and start a **Dungeon** or **Dragon riders** round. The game now shows over the dance floor: the dungeon room with its spiders and every player armed, with hearts and HELP!; or the burning sky with every dragon, the imps and skulls, and the notes and waves your playing sends.
  - It's your room's TV view laid over the floor. Clicks and keys go straight through, so you keep playing and the buttons still work.
  - **👁 Hide the game / Show the game** (top right) turns it off or on. The choice is remembered.
  - It goes away when the round ends.
  - It counts as one TV screen in your room while it's showing.
- **Server (needs the Render redeploy):** the "which way you face" number in a player's state now goes up to 7 instead of 0/1, and their hearts are passed on. Until the redeploy, everyone in the dungeon looks like they face front or right to everyone else, and the game view can't show hearts.

## v1.82.248: Dragon riders: clicks don't move you

- On a computer in Dragon riders, a left or right click only fires or sets off the SUPER. It no longer walks or flies you to where you clicked. Fly with WASD or the arrows.
- The on-screen FIRE button hides as soon as you first click.

## v1.82.247: Dragon riders mouse controls (PC)

- On a computer: WASD or the arrows fly, a left click breathes fire (a fuller bar makes a bigger blast), and a right click lets the SUPER go once it's charged. Right click doesn't open the browser menu during the game.
- Clicks on buttons and menus still work as normal.
- Once you've clicked with the mouse, the on-screen FIRE button tucks away. A touch brings it back.
- The hint line under the game shows the computer controls with a mouse, and the stick / FIRE controls on a phone.
- Space and E still work.

## v1.82.246: New DDR-style chart builder (step dance and the 4-key Note highway)

- **The new builder (chart2.js):** each song's analysis now carries a 16th-note drum grid of kick, snare/clap, hats and the full mix. Charts are written from that grid, so every note sits on the beat grid.
  - **Easy:** the beat, every other beat in the calm parts and on fast songs. Holds, no jumps.
  - **Normal:** every beat, plus a lone 8th where the drums hit one (beat, 8th, beat at most). The odd jump on a big downbeat.
  - **Hard:** 8ths following the drums, in runs of 3, 5 or 7 that always end on a beat. Jumps on strong accents.
  - **Expert:** 8th streams through the big parts with a breath every 4 bars, 16th gallops and bursts where the kick and snare play them (not on fast songs), and more jumps.
- **Arrows come from a foot model:** the feet alternate, the left foot plays left/down/up and the right foot right/down/up, so you face the screen. There are no doublesteps or jacks, and crossovers appear only on Expert, where they resolve straight back. Each bar picks a pattern (sides, staircase, zig-zag, candle), seeded by the part of the song, so a chorus that comes back gets the same steps.
- **Practice → 📋 Chart:** picks up the selected song, shows each level's DDR Groove Radar (stream, voltage, air, freeze, chaos), and gives the whole chart (all four levels) as a StepMania .sm file. Copy .sm puts it on the clipboard; Share sends it.
- **Measured:**
  - Dip (100 BPM): Easy 66, Normal 133, Hard 158, Expert 192 notes a minute.
  - Queue Lights (109): 82, 133, 155, 200 notes a minute, and every note is on the grid (it was 53% off before).
- **Not covered:**
  - Songs analysed before this version and saved YouTube analyses don't have the drum grid, so they keep the old charts.
  - Add `?chart=1` to the URL to force the old builder for comparison.
  - The 7-key highway and Target dance are unchanged.

## v1.82.245: Beats lock onto a steady kick

- Play Note highway (either one) on **Dip** in practice. The notes now land on the steady kick: 100 BPM, one every 0.6 s, and they stay locked for the whole song.
  - Before, the beat finder got pulled around by hats and syncopation. Beats came 450 to 670 ms apart and drifted off the song.
- How it works now: for each song, it looks for one constant tempo and phase that lines up with the kick drum across the whole song. If the song clearly has one (a drum machine or four-on-the-floor), every beat and note comes from that exact grid. Songs without a steady beat (a live drummer or a loose intro) still use the free beat finder, as before.
- This applies to both practice and the show.
- Saved YouTube analyses keep their old beats until they're analysed again.
- Checked: Queue Lights 109.1, pixels in the sky 100, Deep 808 Groove 80, Dip 100, all with even spacing.

## v1.82.244: Dungeon: the group walks through together

- Clear a room and walk into the open door. Everyone, bots included, bunches up and walks out through the door together, slightly spread so nobody stacks on top of each other.
- The screen dips to black as the group reaches the door, then everyone walks in through the next room's left door together. This takes about 1.7 s, and you can't steer during it.
- In a game with other real players, when any one of them goes through, everyone else is brought along.
- If you're downed when the group leaves, you're stood back up and taken along with 1 heart.

## v1.82.243: Dungeon room fade, hearts, downed and picked up, rising 2nd swing

- **Between rooms:** a quick fade to black replaces the slide. The new room swaps in while the screen is dark, and everyone comes in through the left door. There's no seam down the middle, and the bots no longer jitter.
- **Hearts:** small hearts sit over each player's head (yours and other real players'; bots don't get hurt, so they have none).
- **Downed:**
  - Losing your last heart sits you slumped on the floor with a blinking HELP! over you. You stay there.
  - Another player (or a bot) standing next to you for about a second picks you up. A green ring fills while they do. You come back with 2 hearts and a short moment where nothing can hurt you.
  - In practice, the nearest bot walks over to help.
  - With nobody else in the game, you're back up after 4 s.
- **Combo:** the 2nd swing is now an upward cut that ends with the blade held high. The 3rd swing comes down and round from that high hold, so the three run into each other: chop down, cut up, big sweep down.

## v1.82.242: Dungeon shield bash, shield at shoulder height

- Hold DOWN on the sword stick to block. Then:
  - Let go after about 0.45 s or more: you do a **shield bash**, a fast lunge forward (about 50 px) behind the shield. Anything it hits takes a hit, gets knocked well back, and shows "BASH!" ("CRIT BASH!" on the beat counts double).
  - A quick tap just blocks and drops the guard.
  - Pushing UP while blocking bashes straight away.
  - Holding the full 2 s bashes by itself. The guard no longer ends in a spin.
- Nothing can bite you during the bash.
- When raised, the shield sits at shoulder height instead of over the head.

## v1.82.241: Dungeon finisher after the big sweep

- After the 3rd (big) swing you stay in the stance for about 0.4 s. During it, the sword stick does this:
  - **Left / right:** a roll out to your left or right, a full roll with no slash.
  - **Down:** a roll straight back, away from the way you face. It goes at once, not after the guard's short wait.
  - **Up:** starts the combo again from swing 1.
- Holding up a little long on a swing and letting go before the spin is ready no longer drops you out of the combo; you go back to the stance.

## v1.82.240: Dungeon: single-direction slashes, no block button

- Each combo swing is now one cut in one direction:
  - **1:** a steep chop.
  - **2:** a flat, low cut across.
  - **3:** the big sweep over and round.
- After a swing, the blade stays where the cut ended until the stance ends; it no longer swings back up. The body leans into the swing and holds the lean.
- On a phone, the block button is gone; DOWN on the sword stick blocks. The roll button sits alone in the middle, between the sticks.
- Desktop still has E / BLOCK.

## v1.82.239: Dungeon guard pose, bigger room, lower sticks

- Hold the sword stick DOWN, or the shield button. The shield lifts up in front of the chest and chin, held square to the way you face, and you sink into a low braced crouch.
  - From behind, the shield shows up and off to the side.
  - Bites from the front still glance off.
- On a phone held upright, the dungeon now takes over most of the stage. Its wall starts just under the scoreboard, so the room is much taller with more space to fight. Spiders and the door use the bigger room.
- The two sticks (and the shield and roll buttons between them) sit lower, close to the bottom of the screen.

## v1.82.238: Dungeon: no accidental spins

- Swipe the sword stick up over and over, including swipes that start low on the stick. You should only get slashes, never a spin.
  - Cause: a swipe that began below the middle counted as DOWN first, which raised the guard, and the up that followed set off the guard's spin.
  - The stick now reads direction from where your thumb lands, and DOWN only guards once it's held there for about 0.16 s.
- The spin needs UP held for at least 1 s. Let go before 1 s and nothing happens; let go after and it spins. The blade glows once it's ready.
- Desktop: hold Space 1 s for the spin.

## v1.82.237: Dungeon sword stick: four directions

On a phone, the right stick now does a different move in each direction. You still face the way the left stick points.
- **Up:** the 3-hit combo, as before.
- **Left:** a quick slash while you side-step to your own left, 90° from the way you face. Facing right, that moves you up the screen. Nothing can bite you mid-dodge.
- **Right:** the same quick slash and side-step to your right.
- **Down:** guard. The shield comes up, so bites from the front glance off, and the blade charges and glows. After 2 s it lets go by itself in a spin attack. Push the stick up to let it go sooner.
- Small symbols round the stick: ⚔ « » ⛉. The one for the direction you're pushing lights up.
- The dodge shares the roll button's cooldown, so you can't chain dodges back to back.

## v1.82.236: Dungeon combo forms, curved blade, slash crescents

- Each swing of the 3-hit combo is now its own move:
  - **1:** a quick diagonal chop.
  - **2:** a wide, flatter sweep back the other way, with a bit more reach.
  - **3:** a big lunging sweep about 220° round, slower and with the most reach. The body drops low into the lunge and steps furthest.
- The sword is gently curved.
- Each slash leaves a white crescent over the arc it swept. It's pointed at both ends, fattest in the middle, and fades about 0.2 s after the swing.
- Check that the hits match the wider arcs: swing 3 should catch spiders well to the sides and slightly behind.
- Other players see the right form for each swing.

## v1.82.235: Dungeon sword stick: up slashes, the move stick aims

- On a phone in the Dungeon, only pushing the right stick UP slashes. Left, right and down on it do nothing. A small ⚔ sits over its top.
- The way you slash is the way you face, which comes from the left stick. Each swing of the combo turns to wherever the left stick points when it starts.
- For the next swing of the combo, let the right stick come back down and push it up again. Keep it pushed up after a swing to charge the spin.

## v1.82.234: Dungeon shield and roll buttons placement

- On a phone in the Dungeon, the shield and roll buttons are stacked in the middle, between the two sticks. The roll button sits level with the bottom of the sticks.
- Both have pixel icons: a round wooden shield and a curled roll arrow. Before, the roll button was blank and the shield emoji showed oddly.

## v1.82.233: Dungeon sword combo

- Flick the sword stick: you chop down, take a small step forward, and stay in an attack stance with the blade held out. You can't walk or turn for about half a second.
- Flick again during that stance (or late in the swing) and the 2nd swing follows, sweeping back the other way. A 3rd flick does a heavy chop with a longer step and double damage, then a short recovery.
- Each swing goes the way you flick. Try right, right, then down.
- You can lift your thumb between flicks, or bring it back to the middle and flick again without letting go.
- Hold the stick after a swing to charge the spin, same as before.
- Space or the SWORD button on a desktop does the same combo.
- Other players see the back swing going the other way.

## v1.82.232: Dungeon sword stick, shield and roll buttons (touch)

- On a phone, the right stick is now a sword stick. Push it any way and you face that way and swing. Keep holding it to charge, and let go for the spin attack. A quick tap swings the way you're already facing.
- While the sword stick is held, the move stick only moves you and doesn't turn you, so you can back away while swinging forward.
- Two small buttons sit to the left of the sword stick: 🛡️ block (hold) and 💨 roll (rolls the way you're moving).
- On a desktop the keyboard and buttons work as before.

## v1.82.231 — Dungeon: right action stick (touch)

- On a phone, start a Dungeon round. SWORD, BLOCK and ROLL are replaced by a right-hand stick, level with the move stick, with small symbols round it: ⚔️ up, 🛡️ left and right, 💨 down.
- Push up to swing. Keep holding up to charge, and let go for the spin attack.
- Push left or right and hold to keep the shield up.
- Push down to roll. To roll again, bring the stick back to the middle first.
- The symbol for the direction you're pushing lights up.
- On a desktop the keyboard and buttons work as before.

## v1.82.230: Sweep start timing; Coin dive notes

**The Big Sweep: the scramble wait**
- Play a Sweep. Whoever won the most scrambles starts as soon as GET READY ends, with no wait.
- Everyone else's GO IN countdown is 10 s for each scramble they're behind. For example, 3 wins against your 2 is a 10 s wait, and 3 wins against your 0 is 30 s.
- On a long song, the sweep now runs to the song's end instead of making everyone wait at the start.

**Coin dive: notes instead of coins**
- The coins are now gold ♪ music notes. During the song's big parts, gold 🎵 double notes appear and are worth double (20 instead of 10, before the on-beat ×2). The pop says "🎵 x2".
- The pink drop ring is pink notes.

## v1.82.229 — Dragon riders: bigger dragons

- Start a Dragon riders round (practice is fine). Each dragon is about 1.45× its old size next to its rider; the rider is unchanged.
- The rider still sits on the dragon's back between the neck and the wings, and stays there through the corkscrew spin (flick the stick up then down).
- Fireballs leave from the dragon's mouth, not in front of its face or behind its head.
- Catching a note works at the mouth. Getting hit counts across the whole (bigger) body. The spin shield ring goes round the whole dragon.
- On a phone in portrait, check the sky isn't too crowded with 3 to 4 dragons.

## v1.82.228 — Dragon riders: rider sits higher, between the neck and the wings

1. Dragon riders: your character sits up on the dragon's back, a little further back, between the base of the neck and the wings (feet at the belly line instead of hanging under it). Same in the corkscrew.

## v1.82.227 — Dragon art export hook

1. Tests/art only: window.ukDragonSheet(canvas, colour, frames, cellWidth, withRider) draws the riders' dragon frame by frame (a wingbeat, then jaw open) for the artists. Nothing changes in play.

## v1.82.226 — Hair art: head guide in reserved colours

1. Assets/Hair/_head-guide-8dir-1x.png: the game's head in all 8 facings (same 20x22 panels as the hair strips), in 4 reserved colours: #EBC6A5 skin, #CFA584 skin shade, #0E0A17 eyes, #160F21 outline.
2. tools/hair_strip.py skips those 4 colours, so a strip with the guide left under the hair imports exactly the same as one without it (checked on the 869 strip).

## v1.82.225 — Ice rink: the stick and its ring dead centre at the bottom (phones)

1. Ice rink on a phone: the stick and the prompt ring around it sit dead centre, right at the bottom of the screen (they were left of centre and higher up, because the hidden action buttons still took room beside the stick).

## v1.82.224 — Main menu keys: the ring rocks both ways

1. The keys' ring round your character tilts back and forth: the left side rises as the right drops, then the other way (about every 6 s), while the keys keep going round it, passing behind you and in front of you.

## v1.82.223 — Main menu keys: a round clockwise loop

1. The keys go round your character in a round loop, tipped a little: up your left side, behind you over the top, down your right side, and in front of you low across your legs.

## v1.82.222 — Main menu keys orbit on a tipped ring

1. The keys circle your character on a ring tipped on its side: up high on the right, down low on the left. They sweep behind you on the way up and cross in front of you on the way down, diagonally across your body.

## v1.82.221 — Neon keys in 8-bit

1. Main menu and the Key Quest board: the keys are hard pixels now (no blur, no soft halo). The glow is two faint blocky rings of the key's colour; the face has a bright pixel line like a neon tube; they still turn in 3D (darker sides, a thin bar edge-on).

## v1.82.220 — Key Quest live rooms (up to 8 players), neon 3D keys, Big Sweep 5 scrambles

**Needs the Render server redeployed** (Key Quest rooms, the open-games list, the board relay, bots flagged).

1. Main menu → 🗝 Key Quest: Host a public game / Host a private game / Find a game / Join with a code / Practice with bots.
2. Host (public or private): your phone makes the room and opens the Key Quest lobby (room code, PUBLIC/PRIVATE, players x/8).
3. Another phone: Key Quest → Find a game. Public rooms waiting for players are listed (host's name, players x/8) → JOIN. Private rooms don't show; join them with the code. A 9th person is told it's full; nobody can join once the game has started.
4. In the lobby everyone taps "Pick your song": from their phone (it uploads to the host), YouTube, or the game's songs. One each: a new pick replaces your old one. The list shows each player's song.
5. Host: 2 per song / Full songs, "Fill to 4 with bots" (off by default), START (needs at least one song and 2 players, bots count).
6. The board shows on every phone. On your turn your phone gets the ROLL / Main road-Short cut / BUY buttons; everyone sees the dice, hops, keys and notes. If a player doesn't answer in 20 s the game picks for them.
7. Minigames run on the host's phone: each song's best minute (chorus into the drop), seeked to and faded; a YouTube song plays whole (one game) for now. Results come back to the board, winner gets the bonus roll.
8. End screen on every phone; host's PLAY AGAIN goes back to the lobby (room opens to new players again).
9. Main menu keys: neon with a glow, on a tall tilted ring round your character, each turning in 3D (thick, darker sides, a thin bar edge-on). The board's key turns the same way.
10. The Big Sweep: at most 5 scrambles a game (show and practice).
11. Fix: a phones-only party (no TV) put its hidden music engine in TV mode, which could go full screen over the host's phone on Android.

## v1.82.219 — Key Quest on the main menu

1. Main menu: a new "🗝 Key Quest" button (neon blue, under Join game). Tap it: you land in the practice zone with the Key Quest setup open.
2. The music show (Join / Host) is unchanged: still several games per song. The 60 s chorus-into-drop parts are Key Quest only.

## v1.82.218 — Key Quest: the minute starts on a chorus and runs into the big moment

1. Key Quest, "2 per song". Each game's 60 s now starts right at the start of a chorus (or the finale), picked so the minute runs into the song's big moment (the drop) and covers as much of the loud part as it can.
2. The second game of the song takes the next best chorus that doesn't overlap the first; songs the scan finds no chorus in fall back to the big-moment placing from v1.82.216.
3. Short songs with little left over: the second game gets the whole song instead of a few seconds.
4. Fix: the song's parts (verse / chorus...) and key changes now line up inside a part of a song (they were garbled when a part didn't start at 0).

## v1.82.217 — Key Quest: every minigame is 60 s

1. Key Quest, "2 per song": every minigame plays 60 s of its song (banner says "about 60 s"), still placed round the song's big moment and phrase-aligned.
2. The Big Sweep and Free dance keep their own timing and only come up in full-song games.

## v1.82.216 — Key Quest: each minigame gets the best part of the song, sized to the game

1. Key Quest, "2 per song". Each game has a target length (45 s for the dance games, 50-60 s for most, 75 s for Mars Rally). The minigame banner shows "about N s".
2. The first game of a song is placed round the song's big moment (the drop, or else the longest loud part): it starts on a phrase a little before it, so the build-up leads in, and ends on a phrase.
3. The second game of the song takes the next big moment that doesn't overlap the first (or the bigger stretch left over).
4. If a part would start in the first phrase of the song it starts at the real beginning; if it would stop in the last phrase it plays the real ending. Otherwise the music eases in over 0.6 s and fades over the last two beats.
5. Very short songs: the second game can be shorter than its target.

## v1.82.215 — Key Quest (party board game, practice first) + neon keys on the main menu

1. Main menu: five neon Unholy Keys circle your character, passing behind and in front of you.
2. Practice → 🗝 Party → Key Quest → "Set up Key Quest". Pick songs for the playlist (tap to tick), and "2 per song" (half a song per minigame) or "Full songs". START.
3. The board: a loop of 24 spaces with two short cuts across corners (you pick Main road or Short cut at the fork). Blue +3♪, red -3♪, gold ★ +6♪, purple ? is a gamble.
4. Everyone (you + 3 practice dancers) takes 2 turns, then a minigame. Tap ROLL; the die tumbles and you hop space by space.
5. The glowing neon key sits over one space. Land on it or pass it with 20♪ and you're asked to buy it (bots always do); it then jumps somewhere new. Your keys show over your head and in the top bar.
6. Minigame roulette picks the game (The Big Sweep and Free dance only when it's full songs). Places pay 10/6/4/2♪; the winner gets a bonus roll before the next two turns.
7. After the last minigame everyone gets two last turns, then the winner (most keys, notes break a tie) and Play again / Exit. X leaves at any time.

## v1.82.214 — 8-way test hair from Assets/Hair

1. Open the character editor and pick Hair → "Test hair 8-way" (the last one). It's the touched-up Short strip from Assets/Hair (869_Sem_Titulo_20261129154001.png).
2. Walk in every direction: each of the 8 facings shows its own drawing from the strip, and it takes your hair colour.
3. For the next strips: tools/hair_strip.py turns a 160x22 strip (or a 20x22 front view) into the data art.js ships.

## v1.82.213 — Free dance circle: see the middle while planning, move on your turn, two-step from behind

1. Free dance with the circle, on a phone with NEAR/WIDE on WIDE (the phone default). While the planner is open, the camera zooms onto whoever's in the middle of the circle, in the space above the planner (before it stayed zoomed out and the circle was hidden behind the planner).
2. Your turn in the middle: push the left stick to the edge and you move around inside the circle (Running man's stick and the worm's wriggle too). You can't leave the circle, and you start back in the centre each turn. Other phones still see you in the centre for now.
3. Two-step, facing away (back, back-left, back-right): the body slides toward the leg that steps out, matching the front view, instead of sliding the opposite way.

## v1.82.212 — Dance walk race: you do the dance of the moment too

1. Practice the dance walk race. When the dance changes (Sway, Spin, Shuffle, Wave, Bounce, Box step, Worm), your character switches with the bots. On Worm you're down on the floor wriggling like everyone else, not standing and walking.
2. Before, your dance was only refreshed on a pad hit, so it stayed stuck on the first one.

## v1.82.211 — Ski dance jumps: much easier on phones

On a phone (touch screen) the dance-jump swoop is:
1. Smaller: it sits in the middle of the screen (about half the width) instead of spanning it, so your thumb travels less.
2. Wider: the line is about twice as fat and barely narrows toward the end.
3. Simpler: one fewer bend on each jump, and no loop on jumps 2 and 3.
4. Forgiving: you can stray much further before "OFF THE LINE", the hand is easier to grab, and the flick needs about 60% of the power.
Desktop is unchanged.

## v1.82.210 — Walking up-left / up-right no longer looks like walking backwards

1. Walk diagonally up-left and up-right (stick or keys). The feet sweep back under the body the way you're heading, the same as walking down-left / down-right or sideways, instead of moonwalking.
2. Arms swing with the legs the right way in those back views too. Other directions are unchanged.

## v1.82.209 — Note highway / target dance / keys: the beat carries the chart again, off-beats are seasoning

1. Practice Target dance or Note highway on Normal. Most notes land on the beat, with half-beat notes adding variety between them. Notes off the grid (syncopated) are rare, about one every couple of bars at most.
2. Every beat where the song is playing has a note on Normal and up, so the chart doesn't skip the beat to chase off-beats.
3. Hard adds quarter-beat notes; Expert has the most. Off-grid notes are capped at about 6% (Normal), 10% (Hard) and 14% (Expert) of the notes, never two within 2 beats.
4. Step dance (the arrow pattern engine) is unchanged.

## v1.82.208 — Every panel game's X always fits on phones

1. Practice on a phone, start Note highway (or any panel game). A red X sits at the right end of the game's header row, next to the speed and level buttons. Tap it: the round ends and you're back on the dance floor.
2. On phones the BPM label is hidden and a long game title shortens, so the X is never pushed off the screen.

## v1.82.207 — Note highway: the combo no longer covers the notes

1. The combo count on the note highway (and step / target boards that share it) is small and faint at the top of the board instead of a big number in the middle over the falling notes.

## v1.82.206 — Ice rink: your spin looks like everyone else's

1. Ice rink spins: while you spin your arms are straight out, the same as the bots and other players (before, yours were tucked in until you were spinning fast, so you didn't match). The leg-out position (sit spin / camel) is unchanged. You still turn by circling the stick.

## v1.82.205 — Bumper boats: knockout bonus for pushing someone off; re-lands v1.82.202–204

1. Bumper boats: if someone goes over the edge within 5 s of bumping into you — your ram **or their bump bouncing them off you** — it's your knockout: **+300**, a "💥 YOU KNOCKED OUT …!" banner, and a 🛟 save (up to 2). Before, you only got it if you were the one driving into them and they went over within 3 s.
2. This also puts back v1.82.202–204 (they were reverted on main): the left stick after a Big Sweep, the sweep ending with the song, the finale tally table, and the candy bar / coffee grinder signs.

## v1.82.204 — The Big Sweep: the candy bar and coffee grinder are labelled

1. A red sign over the **candy bar** ("CANDY BAR · FILL TO $1.00 · +$100"): it's the column of candy bins on the right side of the SNACKS aisle, facing aisle 3. A sign over the **coffee grinder** ("COFFEE GRINDER · HOLD GRAB · +$100") on the coffee aisle. Each sign turns green with "✓ DONE" once you've earned it.
2. Fix: if a song is too short for any scramble, the scramble card no longer stays up over the sweep.

## v1.82.203 — The Big Sweep: ends with the song; a tally table at the finale

1. **The sweep now finishes with the song** instead of leaving everyone stuck while it plays on. Scrambles keep coming as long as there's room; the sweep is timed so everyone's clock runs out right at the end of the song (the leader starts first, the rest 10 s behind for each word fewer, as before).
2. **The finale has a table**: one row per player with GROCERIES, COFFEE, CANDY, BONUS (the inflatable) and TOTAL. Groceries count up, then each bonus fills in, the totals count up, and the winner's row lights up gold ("1ST"). The line-up with the host and the jumping winner is above it.

## v1.82.202 — The left stick is back in fishing (and every game after a Big Sweep)

1. Bug: after a Big Sweep round, the scramble's "hide the stick" stayed on, so the next game (fishing, etc.) had no left stick. The sweep now clears it when it ends, and it only ever applies inside the sweep. Fishing has its left stick again (nudge the bobber, fight the fish).

## v1.82.201 — The Big Sweep: next word as soon as someone gets it; 200+ words

1. A scramble ends the moment someone gets it right: the answer and who got the +10 s show for 2.6 s, then the next word comes. If nobody gets it in 10 s, the answer shows and the next word comes. Words keep coming while there's room in the song for the sweep plus all the time won so far, then "GET READY" for 3 s and the sweep. (The card just says SCRAMBLE 1, 2, 3… since the count depends on how fast people are.)
2. **207 grocery words** across produce, dairy, deli, meat, seafood, bakery, breakfast, snacks, grocery, baking, frozen, drinks, paper goods, cleaning, baby and pet. Different words every round and every day; practice is fully random every time.

## v1.82.200 — The Big Sweep: stand still for the scramble; bonus time goes first

1. During the scramble you can't move: everyone stands at the start line (arrow keys / dragging do nothing).
2. After the scramble, **whoever won the most bonus time goes first**; everyone else waits at the start line, stuck, with "GO IN 20" counting down ("⏱ BONUS TIME GOES FIRST"), and goes ("🛒 GO!") when their turn comes, 10 s behind for every scramble they won fewer. **Everyone finishes at the same moment.** Practice bots wait their turn too.

## v1.82.199 — The Big Sweep: 90 s for everyone, +10 s per scramble won

1. Everyone's sweep is **90 s**, plus **10 s for each scramble you win** (win 3 → 2:00). Your clock shows your own total.
2. The scramble leaves room for someone winning every word, so the sweep always finishes inside the song: about 3 words on a 3-minute song, 6 on 4 minutes, up to 20. Short songs (under ~1:40) skip the scramble and sweep for the length of the song.

## v1.82.198 — The Big Sweep: the scramble card updates live

1. The scramble card (timer, bar, the next word, who got it, the answer reveal) updates on its own every frame, not only when you type.

## v1.82.197 — The Big Sweep: the first scramble shows

1. Before the song starts (the count-in), the card no longer sits blank on "SCRAMBLE 0/9": it says "THE SCRAMBLE · 9 WORDS · FIRST RIGHT GETS +10 s", GET READY and "FIRST WORD IN 3, 2, 1". Then word 1 comes up with its 10 s timer.

## v1.82.196 — The Big Sweep: a 10 s timer on every scramble

1. Each scramble gives you **10 seconds**: a big countdown number in the corner of the card and a bar that runs down (both go red for the last 3 s). Then 2.6 s showing the answer and who got the time, then the next word.
2. As many 10 s scrambles as fit before the sweep has to start (up to 20); any few seconds left over show "GET READY · THE SWEEP STARTS IN …".

## v1.82.195 — Free dance: the Carlton; the sprinkler redone

1. New free dance style **Carlton** (under MJ):
   - **Classic**: two beats each way, stepping and swaying side to side, both arms swinging across in front together with the elbows bent, head going with it.
   - **Variation**: a little crouch, knees bouncing on the beat, fists pumping down in front in turn.
   - **Jump on it**: a sweatband appears round your head; hands on hips, six hops on the beat turning round in a circle, then two steps and a spin, and round again.
   - Right stick up: a bigger swing. Left stick: move around.
2. Silly → **Sprinkler** redone to match the move: one hand behind the head with the elbow up and out, the other arm straight out at the shoulder, ticking round to the front in six sharp steps (a knee dip and the body turning with it), then rattling back out in quick ticks.
3. Server: free dance styles past Puppet (MJ and the Carlton) now reach other players (needs the server redeploy).

## v1.82.194 — Free dance: NEAR / WIDE works on phones, bottom left corner

1. The NEAR / WIDE button now does something on a phone: NEAR zooms in close and follows you, WIDE shows the whole room. (Before, phones were always at the whole-room view, so it did nothing.) Phones start on WIDE; it remembers your choice.
2. It sits in the bottom left corner, on the same row as the style tabs (the tabs start just to its right).

## v1.82.193 — Free dance two-step: arms swing in front

1. Two-step (Basic): each arm swings forward across the front of the body as the other side steps, instead of swinging out to the side. Right stick left/right still makes the swing bigger or smaller, up still raises the arms.

## v1.82.192 — Dragon: riders sit up on the dragon's back

1. Dragon: every rider sits higher, up on the dragon's back (head and body above it), instead of sunk down into it.

## v1.82.191 — Ice rink: the stick bottom middle with the arrow on it; dragon spin shield

1. Ice rink (phone): the stick sits at the bottom middle of the screen, and the move indicator (the arrow to copy, the rings closing in on the beat) sits right on top of the stick, with the move name just above it. It no longer sits over the performer, and the extra label tag beside the stick is gone.
2. Dragon: the spin (flick the stick up then down) now puts up a **shield** round your dragon for about 2.6 s: a glowing bubble with the ring of fire. Nothing hurts you while it's up (fire notes, imps, skulls); fire notes that touch it burn up and imps/skulls take a hit. It flickers as it runs out. You can spin again about 1 s after it's gone. Others see your shield for the whole time too.

## v1.82.190 — The Big Sweep: the scramble round first, then up to 90 s of sweep

1. A Big Sweep song now starts with **the scramble**: a grocery word with its letters mixed up (and a hint, e.g. "HINT: PRODUCE"). Type it on the in-game keyboard (just A–Z and ⌫; it checks itself when every box is filled; on a computer just type, Backspace, Enter). A wrong answer shakes and clears so you can try again.
2. **The first one to get it right gets +10 s** of sweep time ("FIRST! +10 s"; others who get it after see who was first). At the end of each word it shows the answer and who got the time.
3. As many scrambles as fit (about one per 16 s) before the sweep has to start so it ends with the song. Everyone sees the same words.
4. **The sweep is at most 90 s.** Everyone starts with 60 s (less on a short song) plus 10 s per scramble won, up to 90. Your clock counts down under your score (red under 10 s). Out of time: "TIME'S UP!", you stop where you are; what's in your cart still counts at the end. Practice bots play the scramble too and stop when their time's up.
5. No moving, grabbing or cart button during the scramble (the stick and buttons are hidden for the keyboard).

Other players' solves reach you with the server redeploy (until then each phone only sees its own and the bots').

## v1.82.189 — The Big Sweep: no yellow ring

1. The yellow ring around the shelf spot you're next to is gone (the label over your head still says what it is and what GRAB does).

## v1.82.188 — The Big Sweep: skinny cart bar on the right edge, a v over your parked cart

1. The cart-full bar is a skinny bar up the right edge of the screen, filling from the bottom (red when full), with "CART $…" just above it.
2. When you've let go of your cart, a little bouncing cyan v sits over it so you can find it. It goes away when you're pushing it.

## v1.82.187 — The Big Sweep: never stuck holding something the cart can't take

1. You can't pick something up into your hands if your cart couldn't take it anyway (cart full, or already 5 of that item): it tells you why instead.
2. Holding something and the cart's full (or at the limit for it): GRAB at the cart puts it back on its shelf ("CART FULL · PUT IT BACK") and your hands are free.
3. CART while holding something, anywhere: puts it back (and by the cart, takes the cart). The tip over your head says so ("WON'T FIT · GRAB TO PUT IT BACK", "CART = PUT IT BACK").
4. A put-back item goes back on its spot (the ×count goes back up).

## v1.82.186 — UAT fixes: hint overlaps, kart HUD, the carried item

1. Bumper boats and coin dive: the how-to line sits under the standings box (it was behind it and cut off) and wraps instead of being cut short.
2. Kart (phone): the score no longer overlaps "LAP 1/5", and the early "push the stick" hint sits below the stage instead of over the performer.
3. The Big Sweep: an item you carry is held just over your head in your hands (it floated well above you); others carrying something too.

## v1.82.185 — Menu music never comes back on by itself during a phone call

1. The menu / practice background music: when the phone takes the sound away (a phone call, Siri, another app playing) it stays off. It no longer restarts itself (the watchdog that "heals" stuck music is off while it's held). Tap the screen to bring it back.
2. Switching away from the game (another app, the call screen): the music pauses straight away and never starts while the game's hidden. Coming back resumes it, unless the phone took it (then tap).

## v1.82.184 — Fishing: no beat outline

1. Fishing: the coloured frame round the edge of the screen that pulsed on the beat is gone (casting, waiting and reeling).

## v1.82.183 — The Big Sweep: one bonus each, bonuses at the end, the finale; dog food

1. **One inflatable per player**: once you've grabbed one, the others are off-limits to you (HUD 🎈0/1 → 1/1).
2. The coffee grinder and candy bar are **earned** during the game ("PAID AT THE END") and added at the end with your inflatable; during the game your score is groceries only.
3. **The finale** (when the round ends): everyone lined up at podiums with the host at the end holding his cue card; each player holds their inflatable. The scoreboards count up the groceries, then add each bonus (+$100 COFFEE, +$100 CANDY, +$ BONUS) quickly; then "AND THE WINNER IS…", the winner's name and total, and the winner jumps up and down with the host, confetti. Tap to close (it closes itself after ~13 s), the round results are behind it. Other players' bonuses show too (needs the server redeploy).
4. **Dog food**: big red sacks on the top of the left wall (now PET & BABY): heavy (5 of a 24 cart each) but good value ($48).

## v1.82.182 — The Big Sweep: big inflatable bonuses, a variety; renamed

1. The supermarket game is now called **The Big Sweep** everywhere (menus, vote panels, practice, the start banner, the how-to-play card).
2. Inflatable bonuses are big: standing on the floor, more than half a player's height, swaying a little, each with a white BONUS tag. Nine kinds, four picked at random each game: a giant banana, soda bottle, turkey, cheese wedge, a shaggy grey dog, a lavender bunny, an eagle, an ice-cream bar and a chocolate bar.
3. You carry the bonus over your head (same size) while you run it to the front.

## v1.82.181 — Supermarket sweep: the hand-off animation

1. Taking something off a shelf with your cart parked by you: both arms reach out to the item, bring it in to your chest, then you turn and toss it in an arc into the basket. It lands in the cart at the end (the cart shows it then).
2. It works wherever the cart is: beside you, behind you, below you, ahead of you, diagonal. The arms and the way you face follow the item the whole way. Any item works (turkeys, cheese wheels, snacks, salami…).
3. Too far from your cart: the same reach, then the item goes up over your head to carry. Dropping a carried item in the cart: it comes down from over your head, then in.
4. Bonuses: the reach, then up over your head.
5. Hold GRAB to sweep a spot: one smooth hand-off after another. Practice bots do the same hand-off into their parked carts.

## v1.82.180 — Supermarket sweep: bonuses are run to the front by hand

1. GRAB an inflatable bonus: it always goes in your hands (even with your cart parked right there) and you carry it over your head: "🎈 GOT A BONUS → RUN IT TO THE FRONT!". Your cart stays where it is.
2. Run it to the front of the store (the checkouts or the host): it's turned in automatically, the host cheers, "🎈 BONUS TURNED IN! (REVEALED AT THE END) · BACK TO YOUR CART". Then go back to your cart.
3. You can't put a bonus in the cart; pressing GRAB anywhere else while carrying one reminds you to run it to the front.

## v1.82.179 — Fishing: power wheel instead of the BPM meter

1. Reeling a fish in: the BPM box is gone. The reel's outer ring is now a **power wheel**: it fills clockwise as you wind faster (blue, then green = full power), with a **red zone** at the top end.
2. Winding faster reels the fish in faster, up to full power. Winding into the red strains the line (tension climbs, "⚠ TOO FAST"), and staying there snaps it. Winding slowly eases the line off.
3. It no longer depends on the song's tempo. The screen-edge flash still pulses on the beat, coloured by your zone (green good, blue slow, red too fast).

## v1.82.178 — Supermarket sweep: cart swap, 5 per spot, 5 of a kind per cart

1. Every spot on the shelves (and each deli spot) holds **5** and shows "×5"; each one you take counts it down, and a spot swept clean stays empty (no restock). Holding GRAB by a parked cart sweeps the whole spot in, one after another.
2. A cart takes at most **5 of any one item**. A 6th: "5 SNACKS IS THE LIMIT · TRY ANOTHER AISLE". So a cart needs a few different aisles.
3. **Cart swap**: push your cart into the checkout and it's stored, full, in a row along the front of the store; you get an empty one ("CART SWAP!").
4. Practice bots only go for spots with stock left and take from them too.

## v1.82.177 — Supermarket sweep: hands on the handle, park to load, the host, a real-looking store

1. Pushing a cart, both hands are on the red handle bar in every direction: pushing down the bar is at your waist with the cart in front of you; side on the handle post is in your hands with the basket at hip height; pushing up the cart sticks out ahead of you. No bouncing on the beat while pushing, so your hands never slip off.
2. **You can't load a cart you're pushing.** Pushing, press GRAB: you park it ("PARKED · GRAB TO LOAD IT"). Then GRAB by a shelf with the parked cart right beside you sweeps the item into it (hold GRAB to keep sweeping). Too far from the parked cart and it goes in your hands instead. GRAB (or CART) by the cart, away from a shelf, takes it again.
3. Practice bots park beside the shelf while they grab too. Other players' parked carts now show for everyone (needs the server redeploy).
4. The host: a man in a purple sweater (teal collar, jagged pattern) by the checkouts, clapping; every cart banked (yours or anyone's) he jumps with his arms up and shouts ("WHAT A SWEEP!").
5. The store: polished pale floor with the lights shining down each aisle; shelves stocked both sides with rows of products, shelf edges and price tags, and a tall end cap showing its shelves at the front; numbered aisle signs with red-and-white diamonds; a pink back wall with department signs, diamonds and plants; a white glass deli case; white chest freezers with glass lids; a white meat case with a red kick plate.

## v1.82.176 — Supermarket sweep: life-size store, real carts held at the handle, sweatshirts

1. Supermarket sweep on a phone: the camera zooms in close and follows you; the store is life size (bigger than the screen). Aisles are about three people wide; products, carts and people are to scale. On the TV the whole store fits the screen.
2. Everyone wears a long-sleeved sweatshirt in their own shirt colour (and no instrument on their back).
3. The cart is a real cart: wire basket with mesh and a bright rim, the folded child seat, the red handle bar, frame and wheels. You hold it at the handle with both hands. Pushing up an aisle it's ahead of you; pushing down it's in front of you (over your legs, wheels showing); side on it's long with its side panel.
4. Grabbing takes a moment: you stop, turn to the shelf and sweep your arm. **Hold GRAB while pushing along a shelf** and you keep sweeping things into the cart, one after another.
5. Carts hold more (24) so they take longer to fill. Practice bots take longer per item too.
6. Labels and pop-ups are sized for the zoom.

## v1.82.175 — TV practice off the phone menu

1. Phone / tablet main menu: no TV practice button.
2. A computer (mouse or trackpad): TV practice is still there.

## v1.82.174 — Bots: wander after a game, talk less, chat stays out of the log

**Needs a Render redeploy** (bot chat flag + chat timing on the server).

1. Practice: after a game ends, the practice dancers walk around the dance floor at a walking pace (to a spot, hang there a few seconds, walk on) instead of standing where the game left them.
2. In a room with the server's bots: they talk about half as often (each one every 2–5 minutes, rarely at the start of a round).
3. A bot's chat shows as a speech bubble over them only; it doesn't go into the chat Log. Real people's chat still goes in the log.
4. Fix (from v1.82.172): every game's countdown card threw an error after Supermarket sweep was added. Rounds start normally again.

## v1.82.173 — Dungeon: sword and shield in hand the whole time

1. In the dungeon you always hold the sword (blade down, in the right hand) and the shield (on the left arm, at your side), in all 8 directions, walking or standing.
2. Hold **BLOCK** (E): the shield comes up in front. Spiders that hit you from the front glance off (CLANG!, no heart lost); from behind they still bite.
3. Swinging and the spin attack work as before (the sword leaves the rest pose for the swing). Rolling and being down hide them for a moment.

## v1.82.172 — New minigame: Supermarket sweep 🛒

**Needs a Render redeploy** (the server has to know the new game).

Practice → pick **Supermarket sweep** (Ride group), or it turns up in game votes.

1. The floor becomes a supermarket seen from above. Everyone starts at the front with a cart.
2. The store: the **deli** across the back (cheese wheels, cheese blocks, jumbo salamis hanging over the counter); the **meat case** down the far right (turkeys, beef, chicken) with the **freezer** next to it (frozen turkeys, pizza, ice cream); the **coffee** aisle next (with the red **coffee grinder**); the **snacks** aisle next (with the **candy bar** bins); grocery and health & baby (diapers, vitamins) on the left.
3. **GRAB** (button / Space): the item in front of you (it's ringed in gold with its price). With your cart right there → straight into the cart. Otherwise you pop off the cart and carry it overhead → walk back and GRAB at your cart to drop it in.
4. **CART** (button / E): let go of the cart, or take it back.
5. The cart fills by size (turkey 4, cheese wheel 5, coffee 1… holds 16). "CART FULL" → push it into the green **CHECKOUT** lanes at the front: banked, and you get a new cart.
6. **Coffee grinder**: stand at it and hold GRAB 3 s → +$100 (once).
7. **Candy bar**: hold GRAB to scoop (it pours unevenly), let go to weigh. **$0.97–$1.03** → +$100. Over → tipped out, try again. Under → keep scooping.
8. **Inflatable bonuses** (banana, bottle, turkey, cheese) float around the store: grab them like anything else; their prize ($50–$250) is only revealed at the end.
9. **The buzzer**: whatever's still in your cart counts, and the inflatables pay out.
10. Practice bots shop the aisles and bank their carts. Other players' carts show in front of them; when they're carrying something it's over their head.
11. On a phone the checkouts are in the gap between the stick and the buttons, so nothing's hidden under the controls.

## v1.82.171 — Game vote: 20 s after the first, 🎲 Random and a spinning wheel

**Needs a Render redeploy** (the server picks the random game).

1. The first game vote of a show is 25 s; every vote after that (the 2nd song on, and mid-song votes) is **20 s**.
2. Every game vote has a **🎲 Random: spin the wheel** choice (on phones under the six games; on the TV its votes show in the heading).
3. If Random wins, nobody votes, or it's a tie: **the wheel spins**. A gold frame and ▼ arrow hop along the tops of the games, fast then slowing, and land on one (about 3.5 s). A tie spins between the tied games only. On phones the list hops the same way.
4. The landed game then plays: the game waits for the wheel to land before starting.

## v1.82.170 — Party: longer game vote, two games for 2:45+ songs, bots fill to 4

1. The game vote before each song now lasts **25 s** (was 15) — six panels to look at.
2. Songs **2:45 or longer** get two games (was 3:00, so "3-minute" songs at 2:58 got one). YouTube songs whose length isn't known yet get pairs offered; if the song turns out short, just the first game of the pair plays. At a party, the pre-played YouTube copy usually knows the real length already.
3. **Bots**: a party now fills to **4 players** with bots by default (you + 3 bots); they leave as real people join. 🎉 HOST → "BOTS: FILL THE ROOM TO" → Off / 4 / 6 / 8 players (remembered on that phone).
4. The selected show length and bot setting are now highlighted in the panel.

## v1.82.169 — One Host button: just phones, phones + a TV, or a computer

**Needs a Render redeploy** (the party remembers whether there's a TV).

1. Main menu: one **🎤 Host** button (replaces "Host a party" and "Host a room"). It asks for your name first if it's empty.
2. Tap it → choose:
   - **📱 Just phones**: no TV. You land in your room as the host (playing too). Your phone plays the music, so use a speaker. YouTube videos show on everyone's phone, muted (the music comes from yours).
   - **📺 Phones + a TV**: same, and a "Put it on the TV" card pops up: Cast (Android + Chromecast), TV mode (mirror), the TV link to open on the TV's browser, or Later. Videos show on the TV only.
   - **💻 From a computer**: the full show page, as before.
3. Either phone option: tap 🎉 HOST any time to add songs, start the show, end it, or get the TV options again.

## v1.82.168 — Party: YouTube ads play out ahead of time; the host's phone has the sound

1. Host a party. A friend adds a YouTube song while you're jamming: a hidden player on the host's phone starts it straight away, muted, so any ad (even a 3-minute one) plays out by itself while everyone jams. You don't see or hear anything.
2. When that song's turn comes, the same player plays it from the start WITH sound: no new ad, the game starts with the song.
3. Sound: the host's phone plays the music (in TV mode that comes out of the TV). The TV shows the video muted. No "tap for sound" on the TV.
4. If the host's phone refuses to play sound, after ~2 s it switches: the host copy goes muted and the TV plays the sound instead.
5. If the song comes up before its ad has finished, the game holds at the start as before (Ad break), then goes.
6. Only the next YouTube song in the playlist is pre-played at a time; the one after starts its ad as soon as the first begins.

## v1.82.167 — Party: YouTube songs actually play (ads, then the game)

The hidden host copy of the game ran in a 2×2-pixel frame, so its YouTube player was ~2 px and YouTube refused to play it: no ad pre-play, the song never "started", and games waited forever (e.g. the mosh pit stuck on its first move). It now runs in an invisible 480×360 frame behind everything.

1. Host a party, put a YouTube song on, start the show.
2. If YouTube runs an ad: the game holds at the start ("Ad break · back in a moment") and the TV hides the ad, then the song and the game start together.
3. The game (mosh pit or any other) actually runs through the song.
4. Nothing new is visible on the host's phone.

## v1.82.166 — Party: End the show really ends it, background music, YouTube titles, video on the TV only

**Needs a Render redeploy** (server looks up YouTube titles).

1. Host a party, start the show, then 🎉 HOST → **End the show**, mid-song or during the game vote: the song stops, the game round ends, everyone's back to jamming at once. A song that was still in its game vote goes back to the top of the playlist.
2. Jam time (no song on): the normal background music plays from the host's phone (so out of the TV in TV mode). It fades out when a song starts and comes back after, in the breaks too.
3. Add a YouTube link from any phone: the playlist (host panel, Up next, the TV) shows the video's real title instead of "YouTube video".
4. A YouTube song at a party: the video plays on the TV only (with its sound). Phones don't show the video; the hidden host plays it muted to keep time.

## v1.82.165 — Bumper boats: the last boat floating ends the round

1. Bumper boats with 2+ players (or practice bots): knock everyone else off. As soon as only one boat is left, "🏆 <NAME> WINS THE ROUND!" (or "YOU WIN" if it's you) and about 2 seconds later the next round starts: pool refills, everyone back in their boat. No more waiting out the clock alone.
2. If it happens in the final round, the pool refills for another go (the game still ends with the song's game time).
3. The round still ends on the clock if nobody wins it first.
4. Practice bots that fall out now show as out on the bench properly.

## v1.82.164 — The performer always looks like they're playing live

1. Dragon riders, boss fight: the demon at the organ now plays it. No instrument in hand, both hands over the keys, striking on the song's eighth notes (alternating hands, both slam on the accents), head nodding, mouth on the hits.
2. Any song where the performer isn't playing live notes (a backing track, a YouTube song, a party's playlist): the performer on stage plays along on the song's own beat: a phrase walking round the chords, a held note every 4th beat, a quicker fill at the end of every 4 bars. Their band plays along too. (Practice used to be the only place this happened.)
3. When the performer IS playing live, nothing changes: you see their real notes.
4. Between songs (no song on): the performer stands idle as before.

## v1.82.163 — Fishing: the reel lights up on a nibble

1. Cast and wait. When a fish swims up and nibbles under the float, the reel's rim pulses gold with a glow.
2. When it bites (the "!"), the reel flashes red with a big glow and pops a little bigger: turn it now to hook.
3. The fish swims off / you hook it: the reel goes back to normal.

## v1.82.162 — Fishing: left stick jerks the float, the reel hooks the fish

1. Cast, then while waiting flick the left stick left or right: the float jerks a clear step that way (twice the old nudge) with a dip and a splash ring. Never says TOO EARLY, even if the flick drifts downward.
2. When the "!" shows (HOOK!): turn the reel on the right (about an eighth of a turn, either way) → HOOKED, and you're already winding. The reel stays on screen through the bite now.
3. A tiny touch of the reel (under ~45°) doesn't hook; the left stick never hooks.
4. Keyboard: S / ↓ still hooks. The how-to card and its demo now say "turn the reel".

## v1.82.161 — Pool fishing: quicker catch zone, hard fish jump less wildly

1. Hold REEL: the catch zone rises about 20% faster; let go: it sinks about 20% faster.
2. Pike and Golden koi still dart about but no longer leap most of the box or flip end to end; the biggest jump is about half the box. You should be able to stay on a koi most of the time with practice. The koi is still the hardest.
3. Minnow / Perch / Bass feel about the same, a bit easier with the quicker zone.

## v1.82.160 — Pool fishing: fish drawn to scale

1. Hook different fish in pool fishing: each is drawn on one shared ruler by its average length (Minnow 7 cm, Perch 25, Bass 40, Golden koi 55, Pike 70). The pike nearly fills the lane; the minnow is a small sliver; perch is clearly smaller than bass.
2. The catch zone circle is unchanged (same size for every fish).

## v1.82.159 — Pool fishing: the instructions stay clear of the stick

1. Pool fishing, phone upright: the instruction line ("Tap CAST…", "Hold REEL to rise…") sits just above the stick and the button, centred, never over the stick.
2. Phone sideways while reeling: the line runs along the bottom between the stick and the reel box, without touching either.
3. Rotate mid-game: it moves to the right place.

## v1.82.158 — Pool fishing gets the pixel fish, no divider line, zoom control removed

1. Pool fishing → hook a fish: the reel box shows a proper pixel-art fish for each kind (Minnow: slim, silver-blue with a dark stripe; Perch: yellow with dark bars and orange fins; Bass: green with a dark side band; Pike: long, pale spots, fangs; Golden koi: orange with white/red patches and whiskers). Same style as the sea fish in Fishing.
2. The white line down the water in the reel box is gone.
3. The "− Game 100% +" zoom box at the top no longer shows in practice (or anywhere). Every game is back at its default zoom. (For testing it still appears with ?zoom in the address.)

## v1.82.157 — Dungeon: walk the whole room in landscape, legs walk

1. Start the dungeon, then turn the phone sideways (or start it sideways): you can walk all the way down to the bottom of the room (it used to stop about halfway, at where the hidden chat bar would be).
2. Walk around: the legs stride and the body bobs, with the sword and shield still posed (no more gliding). Side-stepping with the shield up or while charging also walks. Other players and the practice dancers walk the same way.

## v1.82.156 — Dungeon: shorter downward sweep, a tiny lean, facing away chops down

1. Slash in each direction: the sweep still starts high but stops about 25° sooner at the bottom (less far down).
2. A small lean into each slash: the body tips toward the way you face and back (facing us: a small dip; away: a small rise). Watch the feet: they stay exactly where they were. Nothing moves your position.
3. Facing away (up): the slash starts high over the right shoulder and comes down and out to the left (it used to sweep up from the side).

## v1.82.155 — Version on the main menu only, UI clears the rounded bottom of the phone

1. Main menu: the version / server line shows (bottom right). Go into any room (party, join, practice) or the TV view: it's gone.
2. iPhone with a home bar (and Safari or the home-screen app): the chat bar (Log / Say something / Send) sits above the home bar and clear of the rounded corners; the stick, emotes and buttons move up with it. In games with no chat bar, the controls also stay above the home bar.
3. Landscape on a notched phone: the stick and the chat bar keep clear of the notch side.

## v1.82.154 — Party: Cast to the TV, TV mode (mirroring), no stand-in bot

1. **Android + Chromecast / Google TV** (Chrome): 🎉 HOST → **📡 Cast to the TV** → pick the TV. The TV shows the party view; your phone keeps the full player + host view. The button becomes **■ Stop casting**. (The music still plays from the phone itself.)
2. **iPhone** (or no Chromecast found): **Cast to the TV** opens a short help card: open the TV link on something at the TV (keeps your phone view), or **📺 TV mode**.
3. **TV mode**: this same tab turns into the TV view (dance floor, playlist, QR, the vote grid) with a small 🎉 HOST button in the corner. Mirror the phone (iPhone: Control Centre → Screen Mirroring; Android: Cast / Smart View) and turn it sideways. The music comes out of the TV. 🎉 HOST → **Back to the phone view** returns to dancing. The screen is kept awake.
4. Cast never opens a new tab any more (the phone paused the old tab, and the music with it).
5. The hidden DJ's stand-in bot no longer walks the dance floor at a party (the host is there as themselves).
6. TV view: the empty "Room:" label in the corner is gone (the code is in the QR box).

## v1.82.153 — Host a party (phone host + TV cast), 6-panel game vote with live previews on the TV

**Needs a Render redeploy** (server: `pl-state`, song requests can name one of the game's songs, votes take 6 options and game pairs).

Host a party:
1. On a phone open the venue → type your name → **🎉 Host a party**. After a few seconds you're in your own room with code shown, as a player (a hidden "DJ <name>" performer runs on your phone and plays the music).
2. Tap **🎉 HOST** (top right) → the party panel: room code, **Cast / open on the TV**, **Copy TV link**, the playlist (remove / move up), show length (3 / 5 / 8 / All), **START THE SHOW**, and while it runs **Skip the break** / **Stop the show**.
3. On the TV open the TV link (`venue.html?tv=CODE`): dance floor + the join QR + a **JAM TIME / UP NEXT** list that updates live.
4. Friends join with the code → **🎵 ADD SONG** → a YouTube link, one of the game's songs (new picker) or a file from their phone. It goes **straight on the playlist** (no approval); their box shows "Up next".
5. **START THE SHOW** → plays the first N songs back to back, each with its game vote, rounds and the break between games. The TV shows "THE SHOW · SONG 2 / 5" and the song now playing.
6. The break between games: everyone presses **Skip** on their phone; the TV shows **SKIP THE BREAK x / y** while it counts.
7. Only the host's phone plays sound. Players' phones and the TV are silent (the TV is pictures only).

6-panel game vote:
1. The vote before each song now has **6 panels**. A song of 3 min or more: each panel is a **pair** of games ("Mosh pit + Ice rink"); the winning pair is the song's 2 games. A short song (or a YouTube one, whose length isn't known yet): 6 single games.
2. On the **TV**: a big 3×2 grid, each tile playing the game's **live demo** (two side by side for a pair) with its vote bar; the winner grows, the rest dim.
3. On **phones**: the simple list (pairs on two lines). If the Add-song box is open when a vote starts, it closes.

## v1.82.152 — Dungeon: slashes start at the top and come down

- **Direction:** every slash now starts high and comes down.
  - Facing right: from above, down in front of you.
  - Facing left: from above-left, down.
  - The diagonals: from their upper side, down across.
  - Facing us or facing away there's no "up", so it starts from the sword hand and sweeps across.
- The hit area, the trailing tail and the practice dancers' swings follow the same direction.
- The sword stays in the right hand. Checked in all 8 directions.

1. Face right and slash: the blade starts above your head and comes down in front.
2. Face left: the same, mirrored.

## v1.82.151 — Dungeon: always right-handed (sword right, shield left) in every direction

- **Why it swapped:** the character art doesn't call the same limb "right" in every view. From the front and from behind the right hand is one limb, side on it's the other, and the left-facing views are the right-facing ones flipped, which swaps them again. So the sword changed hands depending on the way you faced.
- **The fix:** one table now says which drawn arm is the real right hand in each of the 8 views. The sword always goes in that hand and the shield in the left.
  - Facing you: the sword is on screen left.
  - From behind: on screen right.
  - Side on: in the near hand facing right, the far hand facing left.
- **The swing** now starts on the right-hand side and sweeps across the front to the left, in every direction. The hit area matches, and so do the practice dancers.
- **The shield guard** is worked out for the left hand in each view: across the chest from the front, edge on side on, peeking out at the side from behind.
- Checked frame by frame in all 8 directions (swing start, a third, two thirds, end, charge, block).

1. Dungeon: face each of the 8 ways and swing. The sword is always in the right hand and the swing always starts on the right.
2. Hold BLOCK in each direction: the shield is always on the left arm.

## v1.82.150 — Dungeon: no body shift at all in a slash

- The slash no longer shifts the body forward at all, not even as a lean. The body stays exactly where you stand for the whole swing, and the reach comes from the arm and the blade. You're still rooted until the swing ends.

1. Face right and slash: the body doesn't slide right at all. Only the arm and sword move.

## v1.82.149 — Dungeon: swings root you in place, the spin twirls your body, a longer reach

- **Rooted:** a sword swing or a spin attack holds you to the spot until it finishes, plus a short recovery (about 0.1 s). Then you walk again. Rolling still moves you.
- **Twirl:** during the spin attack your whole body turns round with the blade, through all 8 facings, with the arm following the sword.
- **Reach:** the blade is drawn further out, a bit longer in a swing and longer still in a spin, so it reaches the area it actually hits.

1. Walk and swing: you stop for the swing, then carry on walking.
2. Hold to charge, then let go: you twirl round with the sword.

## v1.82.148 — Dungeon: the shield is held in the off hand, checked in all 8 directions

- **Off hand:** the shield is drawn on the avatar's real off hand (the sword is in the other), with a guard pose that brings the arm across.
  - Front: up across the chest, face on, with its gold boss.
  - Front diagonals: a three-quarter oval out toward the way you face.
  - Side on: edge on, straight ahead.
  - From behind: held out at the shield side, peeking past the body, showing its back and strap.
- **Drawn with the body:** it moves with the body, including the lean and the roll. It's drawn behind the body when you face away.
- The old shield that floated in front of the face is gone.
- Checked in front, front-right, right, back-right, back, back-left, left and front-left.

1. Dungeon: hold BLOCK facing each way. The shield is in the off hand, never floating, and the sword arm hangs ready.

## v1.82.147 — Dungeon: shield + BLOCK, ROLL, crits on the beat, a lunge that doesn't move you

- **The lunge** is now just the body leaning out over the planted feet and back. Your position never changes.
- **BLOCK** (hold; E on a keyboard, B on a controller): raises a round wooden shield with an iron rim and a gold boss in front of you.
  - A spider biting from the front (about 70° either side) glances off it: CLANG, sparks, it gets knocked back and you lose no heart. From behind or the side it still bites.
  - While blocking you keep facing your guard, so you can side-step. From behind, the shield is drawn on your back.
- **ROLL** (Q or Shift; X on a controller): a quick tumble the way you're pushing, or facing if you aren't. The body rolls over and you can't be bitten mid-roll. It covers about an eighth of the room, with a short cooldown.
- **Crits:** a swing or spin that starts on the beat does double damage, with a pink CRIT! and a burst. An on-beat swing kills a normal spider in one hit.
- The intro card, the hint line and the controller strip list the new controls.

1. Dungeon: swing and check you don't slide forward. The body leans out and back.
2. Hold BLOCK facing a spider: it bounces off (CLANG). Turn your back and it bites.
3. ROLL through a spider: no damage.
4. Swing right on the beat: CRIT!, and a spider dies in one hit.

## v1.82.146 — Dungeon: the sword stays in the hand, a slash tail, a lunge, checked in all 8 directions

- **In the hand:** the sword is now drawn in the avatar's real right hand, the way the lighter is. The arm reaches along the blade through the whole slash, so the grip never leaves the fist.
- **Tail:** the big crescent is gone. A short tail of fading afterimages trails the blade (4 in a swing, 6 in a spin), and the spin keeps a ring of sparks.
- **Lunge:** each swing carries you a step forward in the way you face. The practice dancers lunge too.
- **All 8 directions:** every facing does the same move, turned. It starts on the sword-hand side, sweeps 140° across the front and ends on the other side, always with the same hand.
  - The views facing left are drawn as the right-facing ones flipped, so the hand and arm are worked out in the flipped view.
  - Facing away, the blade is drawn behind the body.
  - Checked frame by frame (start, a third, two thirds, end, charge, spin) in front, front-right, right, back-right, back, back-left, left and front-left.

1. Dungeon: swing facing each of the 8 ways. The blade stays in the fist, sweeps across the front with a short tail, and you lunge forward a step.
2. Face up (away): the sword passes behind your back.
3. Hold to charge: the blade points ahead and sparkles. Let go: a full spin with the sword in your hand.

## v1.82.145 — Dungeon (new game): swords, spiders and the spin attack

- **Dungeon** (new game, under Team in practice, also in the crowd vote): the dance floor becomes a stone dungeon seen from above, in the style of A Link to the Past.
  - **The room:** stone walls, torches that flare on the beat, a door on each side.
- **Spiders** (the starter mob): they hop at the nearest player on the beat. Some hop bigger. From room 4, some are big ones with 3 HP.
- **Sword:** SWORD, Space or the controller's A swings a swoopy 140° arc the way you face. You keep facing that way while the blade is out.
- **Spin attack:** keep holding after the swing and the sword charges. It sparkles at the tip when ready (about 0.65 s); let go for a full-circle spin that hits everything round you for double damage. Let go early and nothing happens, as in Zelda.
- **Hearts:** you have 3. A spider bite costs one, knocks you back and makes you blink for 1.2 s. Lose all three and you're down for 2.5 s (−50 points), then back with full hearts.
- **Rooms:** clear one (+100) and the right-hand door opens. Walk through it and the screen slides sideways into the next room, which has more spiders.
- **Points:** 25 per spider, 40 per big one.
- **Practice dancers:** they hunt spiders and swing at them.
- **Multiplayer note:** each phone runs its own spiders for now.
- **Server:** accepts the new mode (redeploy Render).

1. Practice → Team → Dungeon. Tap SWORD next to a spider to kill it in 2 hits.
2. Hold SWORD until it sparkles, then let go: you spin and hit everything round you.
3. Clear the room, walk through the right door: the screen slides into room 2.
4. Controller: A swings, hold A to charge, release for the spin.

## v1.82.144 — Controller support (first pass) + TV practice

- **Controllers:** any controller the browser sees works. Two-stick controllers get everything, and controllers that report a non-standard layout fall back to a basic one.
  - **Sticks:** the left stick is the on-screen stick (walk, steer, swim, fly). The right stick is the second stick where a game has one; in free dance that's your hands.
  - **D-pad:** the arrow keys.
  - **Buttons:** they press the keys a computer player would, so every game that plays from a keyboard plays from a controller.
    - A = Space, the main action (jump, fire, cast, boost; held: reel or sprint)
    - B = E, X = Q, Y = F
    - LB / RB turn 90° in free dance
    - LT / RT = Shift (sprint or drift)
    - Start skips the countdown timer
    - Back = Esc
  - **Step dance and the 4-key highway:** the face buttons are arrows too (X ←, A ↓, Y ↑, B →), so it plays like a dance pad.
  - **Free dance:** Y picks the next dance and B the next move.
  - **Half pipe:** the left stick leans (A / D).
- **Menus:** off the dance floor, the d-pad or left stick moves a yellow highlight between buttons, A presses it and B goes back.
- **TV practice (new main-menu button):** practice laid out for a big screen and a controller. It opens the practice menu, greys out the games that need a phone (target dance, the 7-key highway, dance walk race, ski, ocean fishing), and shows a strip along the bottom with what each button does in the current game.

1. On a computer, plug in a two-stick controller and open the main menu. A "Controller connected" note appears and the d-pad moves the highlight.
2. Go to 🎮 TV practice, pick a game and a song with the controller, then Start to skip the timer.
3. Free dance: the left stick moves your feet and walks you at the edge, the right stick moves your hands, Y gives the next dance.
4. Step dance: hit the arrows with the d-pad or X A Y B.
5. Dragon, Ball run, Keepy uppy, CTF, Kart, Boats, Pool fishing: the left stick moves you and A is the action.

## v1.82.143 — Dragon spin breathes a fire barrier

- **What it does:** the corkscrew spin now breathes a small ring of dragon fire round your dragon for 0.8 s.
  - The organ boss's flaming notes that touch it burn up (BLOCKED).
  - Imps, skulls, bats and gargoyles that fly into it take a hit and get knocked back. Ones that die give their usual points.
- **What it looks like:** the ring puffs out fast, holds, then thins away, with sparks circling.
- **Cooldown:** the gap between spins is now 1.65 s instead of 1.1 s, so the barrier can't be chained into a permanent shield.

1. Dragon riders: flick ↑ then ↓ as enemies or boss notes reach you. They burn up on the ring instead of hitting you.

## v1.82.142 — Capture the flag: team colours, a bigger team disc, no shaking when standing; Skip fallback

- **Team colours:** everyone in capture the flag now wears their team's colour (red or blue shirt), so you can tell the teams apart at a glance.
- **Team disc:** the disc under each player is bigger and brighter, with a ring in the team colour.
- **No shaking:** standing still no longer shakes. The beat bump and the dance bob are gone when you're stopped, and the running stride no longer flickers on and off at low speeds.
- **Skip timer:** a plain click on Skip now counts too. This covers a tap the phone turns into a gesture while another finger is on the stick.

1. Practice → Capture the flag: red and blue shirts, a bright team disc under everyone.
2. Stand still: your character stays still. Run: the stride starts and stops cleanly.
3. Start a second practice game and tap Skip timer while holding the stick.

## v1.82.141 — Practice from the menu is really practice (ball run had no ball)

- **Cause:** practice only counted as "on" when the page was opened with `?practice` in the address. The menu's Practice button never switched it on, so every game that asks "is this practice?" got "no" and waited for a host or server that isn't there.
- **Ball run:** this was the missing ball. With no host page to roll it, nothing rolled it, the bots stood still and only your score went up.
- **The same bug also hit:**
  - Dragon riders: no local waves or boss.
  - The difficulty you pick in the practice menu.
  - Battle votes.
  - Capture the flag, coin dive, tug of war and ski in practice.
  - Jumps and reactions, which were sent to a server that isn't there.
  - The menu music watchdog.
- **The fix:** entering practice, however you get there, now switches practice on. Leaving practice reloads the page, which switches it off.

1. Main menu → Practice → Ball run. The ball rolls after you and the bots, and flattens anyone it catches.
2. Practice → Dragon riders: waves come, then the boss.
3. Practice on Easy versus Expert: the steps really change.

## v1.82.140 — Menu: MUSIC ON button in the middle

- The ♫ MUSIC ON / OFF button moved from the top-right corner to the centre under the title, replacing the "Live Venue" line.

1. Open the main menu: the button sits centred under UNHOLY KEYS and still turns the menu music on and off.

## v1.82.139 — Pool fishing (the original fishing game, back as a second game); dragon corkscrew

- **Pool fishing** (new game, in Water next to Fishing, also in practice and the crowd vote): the original fishing game, where a round pool opens in the dance floor and everyone stands round its edge.
  - **Controls:** CAST, wait for the bite, then the Stardew-style bamboo reel box.
  - **Reeling:** the old version needed the two joined bars because one finger had to both reel and steer. Now the left stick slides your glow left and right while the other thumb holds REEL to make it rise. Let go and it sinks.
  - **Catching:** on the fish the meter fills, off it the meter drains. When it's full, tap NET when the net swings over the fish (2 tries).
  - **Fish:** minnow, perch, bass, pike, golden koi. The big ones bite in the loud parts.
  - **PC:** Space casts and nets, and held it reels (so do ↑ / W or holding the mouse). ← → or the mouse slide the glow.
  - **Host TV:** shows the pool with everyone's lines.
  - Has its own intro card with a demo.
  - **Server:** accepts the new mode (redeploy Render).
- **Dragon spin:** now a corkscrew instead of a flat flip. It rolls through 8 steps: side on, tipping, its back from above (rider on top, both wings spread), tipping over, upside down with the rider still in the saddle, tipping back, its belly from below, and side on again. The dragon spirals up and over, down and under, and two trails of air corkscrew off behind.
- **Dragon far wing:** it never drew in normal flight because of a check bug. It's back.

1. Practice → Pool fishing on a phone: CAST, then hold REEL with one thumb and slide with the stick. Net the fish.
2. Dragon riders: flick ↑ then ↓ to spin and watch it corkscrew.

## v1.82.138 — Every button works while you hold a stick

- **The rule:** any button can be tapped while another finger is on a stick, slider or pad, everywhere in the game.
- **Why some buttons went dead:** iPhones don't send a "click" for a tap made while another finger is already down. Buttons that act on the press already worked (jump, turn arrows, fishing). Buttons that act on click didn't: dance styles, moves, WIDE/NEAR and many more.
- **The fix:** one global handler. A tap on a button made while another touch is held now presses the button when you lift (if you're still on it). It works even when the phone has taken the fingers for a gesture, and it never fires twice.
- **Round card:** the "ROUND 1 · …" card at the start of a round sat on top of the left stick and swallowed touches. It now lets touches through, and only its own buttons (skip, votes, tap to close results) take taps.

1. Free dance on a phone: hold the left stick and tap a dance style, a move (Clap, Point…), WIDE/NEAR. Each one works, once per tap.
2. At the start of a round, use the left stick while the round card is showing.

## v1.82.137 — Step dance: a library of step patterns that fits the song; keepy uppy landing spots

- **Step patterns:** Step Dance no longer turns the song's hits into arrows one by one (which on Normal often came out as one arrow a beat for long stretches). It now picks a pattern from a library of 55 hand-designed one-bar patterns for every bar. Each bar takes the pattern that best lands on the song's own hits, with a little randomness. Phrases go A, B, A mirrored, then an ending fill.
  - **Easy (on the beat):** walk the stairs, ping-pong, box, zig-zag, crossover, double tap, three and rest, hold and step, two holds, hold the bar.
  - **Normal (half beats, never more than three quick ones in a row):** left right left pause right left right pause, anchor (hold ← for the bar and tap ↓ ↑ ↓ in between), gallop, tresillo (3-3-2), tresillo hold, hold and run, pairs, offbeats, jump in, echo, skip, candle, plus fills (stair run, jump finish, hold out).
  - **Hard:** staircase stream, trill and roll, anchor offbeats, jump step, gallop runs, box spin, jacks and cross, hold ladder, tresillo stream, tresillo jumps, plus fills.
  - **Expert (quarter beats):** gallop stream, anchor sixteenths, jump stream, trill burst, tresillo sixteenths, hold swap, ta-ka pairs, crossover run, sixteenth roll.
  - **Safety rules:**
    - Calm parts (intro, breakdown, the build before the drop) get calm patterns, choruses and peaks get busier ones, and a bar with no music stays empty.
    - Above Easy, a bar with one arrow per beat is a rest and never two in a row.
    - A pattern too fast for the song's tempo at that level is never picked. Above 150 BPM the patterns run at half speed.
    - The drop lands on a jump (← + →).
    - The last pass makes sure there are never more than two presses at once (a held arrow counts) and nothing on a held arrow.
  - **Unchanged:** hand-made charts, and the other games (keys, aim).
- **Keepy uppy:** a solid black circle on the floor right under the balloon, ball and feather shows where to stand and jump. When it's low enough to reach, a ring in its colour pulses round the circle.

1. Practice → Step Dance on Normal. Expect varied rhythms (gallops, 3-3-2s, held ← with taps between), not long runs of one arrow a beat. Try each level.
2. Practice → Keepy uppy. Each object has a black circle under it, ringed in its colour when it's low.

## v1.82.136 — Fishing: nudge the float with the left stick; every fish has its own shadow

- **Nudge:** while you wait for a bite, flick the left stick left or right and the float twitches one small step that way, so you can line it up with a fish. Each flick is one step, and it spooks a fish that's nosing at the float, as reeling does. The hook jerk is now a jerk **down** only, so a sideways flick never counts as an early jerk.
- **Shadows:** each kind of fish has its own pixel silhouette, nose first the way it's swimming, so a keen eye can pick the best one:
  - **Knifejaw:** short and tall, a deep disc.
  - **Salmon:** slim, with a small forked tail.
  - **Cod:** chunky, big head, rounded tail.
  - **Barracuda:** very long and thin.
  - **Kingfish:** a torpedo with a deep forked tail.
  - **Marlin:** a tall sail fin and a long bill.
  - **Tuna:** big and round, with finlets and a big forked tail.

1. Cast, then flick the left stick left or right: the float moves a little each time.
2. Look at the shadows: the shapes differ, and the far-out ones (marlin, tuna) are the big ones.
3. A jerk down still hooks on ❗; sideways flicks don't.

## v1.82.135 — No more two songs at once in practice

When you left a game early, the dance floor's menu music came back (as intended). But when you then started another game, the menu music only faded out slowly, over about 4½ seconds. On iPhones the fade did nothing at all, because Safari ignores volume changes on that kind of audio player, so the menu track played at full volume over the new game's song. Now the menu music stops the moment a game starts (and again when its song starts, in case anything brought it back), and anywhere else it fades in about half a second.

1. Practice: start a game, skip the timer, then Exit early. The menu music comes back on the dance floor.
2. Start another game: the menu music stops straight away. Only the game's song plays, on the countdown and after skipping.
3. On an iPhone especially: never two tracks at once.

## v1.82.134 — The groove (Robot "Pop" and the default dance); new MJ style; Running man "Half"

- **The groove:** from your clip, one swing every 2 beats.
  - The left arm (on screen) swings from hanging low and out, in and up across the belly, the forearm bent up to the shoulder, then back down.
  - The right arm stays out to the side at waist height, rising from about 45° to level as the other comes in, hand flapping.
  - The knees bounce on every beat with the head bobbing; the body sways a pixel toward the outstretched arm; mouth open.
  - It's the Robot's **Pop** now, and it's the **default dance**: anyone dancing without a style picked does the groove.
- **MJ:** a new style button for Michael Jackson classics:
  - **Moonwalk:** moved here from Running man, and now always seen side on.
  - **Toe stand:** three easy sways, then up onto the toes, knees together, freeze.
  - **Lean:** side on, stiff as a board, tipping forward from the heels with the feet staying put, holding, and back up.
  - **Spin kick:** a sharp kick with an arm pointing up and across, alternating, then a fast spin landing on the toes facing front.
- **Running man:** the Moonwalk slot is now **Half**, the running man at half speed (the opposite of Fast).

1. Free dance → Robot → Pop: matches the clip (the arm swing, the out-stretched arm, the bounce).
2. Dance without picking a style: you do the groove.
3. MJ: try all four moves, and turn round. The moonwalk and the lean stay side on, and the lean always tips forward.
4. Running man → Half: half as quick as Classic.

## v1.82.133 — The worm faces the way it wriggles; quicker walking at the stick's edge

- **The worm:** pushing the left stick left or right wriggles you across the floor (a slow crawl), and the worm faces the way you're going: head first to the right when you push right, to the left when you push left. Before, moving right could leave it facing left.
- **Walking:** pushing the left stick right to the edge now walks you about 15% quicker than before.

1. The worm: hold the left stick right. It crawls right, head first. Hold it left: it turns and crawls left.
2. Any other dance: push the left stick to the edge. You walk a little quicker than before.

## v1.82.132 — Turn arrows swapped sides

The turn arrows trade places: **↻ (turn right)** is now at the left edge and **↺ (turn left)** at the right edge.

1. Free dance: the left-edge arrow turns you right and the right-edge arrow turns you left. Double / triple taps still add up.

## v1.82.131 — Turn arrows work while your other thumb is on the stick

- **The tap registers:** the arrows react the moment they're touched. A normal tap doesn't register while another finger is on the screen, so holding the left stick blocked them.
- **The turn adds on:** turns go on top of whatever way the stick has you facing, angled or walking. Before, walking at the stick's edge set your facing to the walking direction and wiped the turn out. Now, walking left and tapping ↻ turns you from facing left round to the front, and the sweep is relative to where you were. Other players see the same.

1. Hold the left stick (angled or right at the edge) with one thumb and tap ↺ / ↻ with the other: you turn every time.
2. Let go of the stick: you face where the arrows left you.

## v1.82.130 — Lighter in the right hand from every angle; turn arrows moved and see-through

- **Lighters up:** the lighter, phone torch and glow stick used to float behind you (at the waist) whenever you were side on or at a mirrored angle, because their position was worked out as if you faced front, and from the wrong arm. Now they sit in your raised right hand in all 8 facings.
- **Turn arrows:** moved out to the screen edges beside the little hand controls (they fit any phone width), and now just the blue arrow shows, with no box, border or background.

1. Lighters up (every move): turn round with the arrows. The lighter stays in the raised hand, side on and from behind too.
2. The ↺ / ↻ arrows sit at the far left and right edges, level with the hand controls, as plain blue arrows.

## v1.82.129 — Turn arrows replace 90 / 180

The 90 / 180 buttons are gone. In free dance there are two turn arrows instead, above the little hand controls: **↺** (left) turns you left and **↻** (right) turns you right, a quarter turn per tap. Taps while you're still turning add on: **double tap = 180°, triple tap = 270°**, as one smooth turn. The body sweeps round through the in-between angles (front → front-right → right → back-right → back…), about a tenth of a second each, and other players see the turn sweep round too. On a computer: **,** turns left and **.** turns right. WIDE stays as a small button in the middle.

1. Free dance: tap ↻ once. You turn to face right, passing through front-right.
2. Double-tap ↻: a half turn. Triple-tap ↺: three quarters the other way, all in one move.
3. Running man after turning: side on when facing a side, from the back when facing away.
4. A second phone sees the turn sweep, not a snap.

## v1.82.128 — Running man faces the crowd

Running man (and the other side-on moves: Fast, Moonwalk, Arms pump, the Shuffle's running man) used to start side on even when you faced the crowd. Now facing the crowd it's done **from the front**: the knees drive up toward you in turn and the arms pump bent in front of the chest. Facing away, it's from the back. Facing left or right (or the diagonals) it's side on, turned to that side. The 90 / 180 buttons work the same way: front → right side → back → left side.

1. Free dance → Running man without walking first: it faces you, knees coming up, arms pumping at the chest.
2. Tap 90: side on to the right. Again: from the back. Again: side on to the left.
3. Walk left or right, then stop: side on that way.

## v1.82.127 — Shake it: Drop it holds low, Pop it brings you back

- **Drop it** now drops you down low and keeps you there: bent over, hands on the thighs, the butt still popping on the half beats and the hips tilting. It used to bob up and only drop on beat 4.
- While you're dropped, the **Drop it** button reads **Pop it**. Press it (or X on a computer) and you pop back up into **Wiggle**.

1. Shake it → Drop it: you stay low the whole time, still popping. The button now says Pop it.
2. Press Pop it: back up into Wiggle, and the button says Drop it again.

## v1.82.126 — Free dance WIDE button; Shake it "Hands up" turned round

- **WIDE / NEAR:** a small button next to 90 / 180 in free dance. WIDE zooms right out to the normal view of the whole room: it overrides the close-up camera, your turn in the middle, the dance circle, and any pinch or wheel zoom. NEAR puts the close-up back. It's remembered on this device.
- **Shake it → Hands up:** now turned round like Wiggle and Drop it, butt out and shaking to the beat, but standing taller with both hands up in the air, loose and swaying side to side.

1. Free dance: tap WIDE. The camera eases out to the whole room and the button reads NEAR. Tap again to zoom back in. Reload and it stays as you left it.
2. Shake it → Hands up: back to the crowd, butt shaking, hands up and swaying.

## v1.82.125 — Each dance jumps its own way; the left stick angles you; robot hands; 90 / 180 bar fixed

- **A flick jump for every dance, each its own way:** two-step tucks; hands on knees keeps the hands on the knees in a squat jump; shake it goes up with the hips out; running man leaps in a stride; skank kick-jumps; the **robot** jumps stiff as a board with its arms locked out; the worm pushes off the floor; **silly** does a star jump; the shuffle kicks its feet out to the sides; **thriller** does a zombie hop; street jam throws a fist up with a knee up; cyber goth reaches up with high knees; **headbang** jumps head down, knees tucked; **lighters up** keeps the lighter held high; techno march punches a fist up; the **puppet** is hauled up limp on its strings.
- **The left stick in free dance keeps you planted:** pushing it left or right angles your body three-quarters toward that side, feet on the spot, like swinging side to side. Only right at the edge of the stick do you walk (and turn to face the way you go). Everyone sees your angle. The Shuffle and the worm still use the stick their own way.
- **Robot:** the two little hand controls above the sticks now point the arms the same way the sticks do, snapped to the robot's 45° steps.
- **90 / 180 bar:** it was still sized for four buttons after Spin and Twirl went, leaving half of it empty. Now it fits the two. Both buttons work: 90 goes front, right, back, left; 180 goes back and forth.
- There are no spin, twirl or jump buttons anywhere now: spin by circling the left stick, jump by flicking it.

1. Free dance: push the left stick halfway left or right. You turn to that side without moving. Push it all the way: you walk.
2. Flick-jump in a few dances (Robot, Silly, Thriller, Headbang, Puppet): each has its own air pose.
3. Robot: drag the little hand controls. The arms snap to 45° like with the sticks.
4. The 90 / 180 bar is compact and centred.

## v1.82.124 — Flick to jump; the worm dives in and pushes off

**Jumping is a flick now.** No more jump buttons (the one between the dance sticks and the one on the reaction bar). Pull the **left stick down and flick it up**:
- **How fast** you flick sets the height: a quick snap is a big leap, a slower flick a small hop.
- **The angle** of the flick sets where you land: flick up-left and you leap left across the floor, straight up and you jump on the spot.
- It has to pass through the middle of the stick, so circling the stick to spin never counts as a jump.
- It works in free dance on the dance stick (including the Shuffle, where a flick no longer sets off the stomp) and on the main stick when you're just walking around.
- On a computer, **Space** does a middling straight jump.
- Everyone sees your jump's real height. **Needs the Render redeploy:** the server now passes the height on.

**The worm:** "Dive in" isn't a move choice any more; it's how the worm starts. Picking the worm, you jump up with your arms out and dive onto the floor, then the wave begins. A flick during the worm is a **big push**: the whole worm launches up into the air and lands back into the wave.

1. Free dance (any style): pull the left stick down and snap it up for a high jump, then flick it slowly for a small one.
2. Flick up-left or up-right: you leap that way.
3. Circle the stick: you spin, not jump.
4. Pick The worm: it dives in, then waves. Flick: it launches into the air and lands back in the wave.
5. Outside a dance, flick the main stick: same jump.
6. With two phones: the other phone sees the same height.

## v1.82.123 — Turning mid-dance carries the step straight on

Every facing already shares the dance's beat, so the step was in time. But the view or move changing used to jump to the new pose. Now:
- **Any turn or switch eases from the old pose to the new one over about a sixth of a second:** the 90 / 180 buttons, a stick spin, turning round while walking, or switching dance or move. Arms and legs carry on from where they were and swing into the new view. It only smooths the change itself; the dance's own sharp hits aren't softened.
- **Spins hold the dance where it was:** the stick steering the spin (the left one for a stick-circle spin) used to snap that part of the dance to neutral the moment you started spinning, and back when you stopped. Now it keeps its pre-spin value until the spin ends.
- A side-on move flipping sides (the moonwalk glide, for one) no longer jumps sideways.

1. Free dance, Running man: walk right, then left. The turn reads as one motion, with no pop.
2. Tap 90 and 180 mid-step: the body turns and the limbs carry on.
3. Circle the left stick to spin and let go: no jump into or out of the spin, and the dance picks straight up.
4. Switch between moves (Classic → Fast → Moonwalk): each change eases in.

## v1.82.122 — The Shuffle spins from a stick circle too

Circling the left stick now works in the Shuffle as well: a full circle (or pushing to the top edge, as before) starts the T-step stomp spin, and it spins the way you're circling: clockwise right, anticlockwise left. Keep circling to keep it going; let go to finish the turn.

1. Free dance, **Shuffle**: circle the left stick clockwise. It stomps and spins right, and keeps going while you circle.
2. Circle anticlockwise: it spins left.
3. Let go: it finishes the turn and goes back to the running man.

## v1.82.121 — Dance facings audit; spin by circling the left stick

**Audit.** I rendered every dance and every sub-move in all 8 facings at 4 points in the beat. That's 16 dances, 72 sub-moves and about 2,300 poses, drawn through the game's own character drawing. An automatic check looked for blank or cut-off sprites (none, apart from a glow stick reaching past the box, which is fine). Fixes:
- **Side-on moves when you're facing a way from walking:** Running man (Classic / Fast / Moonwalk / Arms pump), the Shuffle's running man and the side-on parts of Mix it up used to turn with your facing. So after walking right you saw them from the *back*, and after walking left from the *front*. Now they stay side on, facing your way: right for right / front-right / back-right, left for left / front-left / back-left, and the moonwalk still glides backwards. The 90 / 180 buttons still turn the move round on purpose.
- **The worm** now faces left when you face left (and Back goes the other way).
- Everything else read correctly in every facing.

**Spin / Twirl buttons removed.** Circle the **left stick** one full turn and keep going: anticlockwise **spins you left**, clockwise **twirls you right**. Keep circling to keep it going; let go and you finish the turn you're on. You don't walk while spinning. It doesn't apply to the Shuffle, which has its own stomp-spin, or the worm, which is on the floor. On a computer, T / G / V still spin.

1. Free dance, any style (not Shuffle or worm): circle the left stick half a turn and nothing happens. A full turn starts the spin, the opposite way spins the other direction, and letting go finishes it.
2. The 90 / 180 buttons are still there; Spin and Twirl are gone (from the reaction bar too).
3. Walk right, then pick Running man: it's side on, facing right. Walk left: facing left. Tap 90: it turns to face front, as before.
4. The worm faces the way you last walked.

## v1.82.120 — Headbang shows from the side; the worm loops cleanly

- **Headbang, side on:** a bowed head only used to drop 3 pixels, which you can't see from the side. Seen side on, the head now pitches forward over the chest and the shoulders lean in after it, then it snaps back on the lift. The other headbang moves (hair windmill, air guitar, rock on) get it too, and so does any move that nods. The front view is unchanged.
- **The worm loop:** it used to inch sideways for 4 beats and then jump back to its spot in a single frame. Now the body surges forward as the chest pushes up and settles back as the hips flick, so every wave ends exactly where it began. The motion also follows a smooth curve through the key poses instead of pausing at each one. In a check through the whole cycle, nothing moves more than about 0.4 px per 1/100 of a beat.

1. Free dance, **Headbang**, then walk left or right so you're side on: the head clearly whips forward and down on each beat.
2. **The worm** (Forward and Back): a steady, flowing wave with no snap back at any point.

## v1.82.119 — The worm, rebuilt as a bending body

The worm used to be the standing sprite tipped on its side, so it couldn't bend: the hips could never go up while the chest stayed down, which is the whole move. Now it's drawn as a jointed body seen side on: a torso, thigh + shin and upper arm + forearm, with your own side-view head (your hair, hat and face). The wave is keyed to three clips (a ballroom floor, a UFC celebration, a wrestling ring), one full wave every 2 beats:

1. Chest down on the floor, hands planted by the chest with the elbows up, hips high, legs kicked up behind.
2. The wave runs back: the hips come down and the legs lower.
3. Hips and legs flat, chest pushed right up on straight arms, head up.
4. The hands leave the floor and fly forward, chest up, knees bending so the feet lift.
5. The chest drops forward onto the hands as the hips flick back up, and round again.

- **Forward** goes right, **Back** goes left, **Flop** rocks between hips-up and chest-up on the beat, and **Dive in** still jumps and dives into it.
- The thumbsticks still add chest lift (left stick up) and hip kick (right stick up).

To test: free dance, pick **The worm** (key 7), and watch the moves above. Then try Back, Flop and Dive in, and check other players see it the same way.

## v1.82.118 — Walking diagonally: the feet point the right way

On the four diagonal facings, the shoes used to point outward (one each way), copied from the straight front and back views. Walking up and to the right, the near foot looked backwards. Now both toes point the way you're heading: right for front-right and back-right, left for front-left and back-left.

1. Walk diagonally up-right, up-left, down-right and down-left: both shoes point the way you're going.
2. Straight front, back and side views look the same as before.

## v1.82.117 — Dragon riders: riders sit side on in the saddle

Riders used to face the front, standing with their legs dangling below the dragon. Now they face the way the dragon flies (side on). They sit down in the saddle with their knees forward over the flank and their hands forward on the reins (raised up for SUPER), and bob with the wingbeat.

1. Dragon riders (practice is fine): your rider and the others face right and sit in the saddle, with no legs hanging below the belly.
2. Fire a SUPER: the arms go up.
3. A rider whose dragon has fallen goes back to standing on the sideline as before.

## v1.82.116 — Voice chat during songs (host option)

New host button next to **🎙 Voice**: **🎵 Voice in songs: off / ON**. It's remembered on this browser and sent each time you go live. Turned on, voice chat no longer mutes while a song, a video or a game plays: people's mics stay open. In a game, phones get a small mic button at the top centre: tap to talk, tap again to mute. Turned off, everything works as before: mics mute for the song.

**Needs the Render redeploy** (the server passes the setting on) and a refresh of the host page.

1. Host: go live and turn on **🎵 Voice in songs**.
2. Phone: join, then start a game. A small mic button shows at the top centre. Tap it: it turns green and you're talking. Talk on a second phone and check the first hears it during the game.
3. Start a video or play on the host keyboard: the phone mics stay on (the button doesn't change to "mic off for the song").
4. Host: turn it off mid-song. The phone mics mute for the song and the small button goes away.
5. Join with the setting already on: it applies straight away.
6. Note: on phones, having the mic open can make the music a bit quieter (the phone switches to call audio). That's why it's off by default.

## v1.82.115 — Fishing: the rod sits behind your head

The rod used to be drawn on top of everyone, across the face. Now it's drawn before the dancers, so your head sits over it, while the line and the float still show on top.

1. Fishing: check the rod comes up from behind your head between casts, while aiming left and right, and with the float out.
2. Check other players the same way.

## v1.82.114 — Fishing: real fish under the float, the reel replaces RECAST, a rod you can swing

- **Bites come from real fish.** The fish shadows in the water are now the actual fish. You only get a bite when one swims under your float at the float's distance, and further out means bigger fish. The number of fish grows with the number of players (6 + 3 per player, up to 28).
- **Line it up with the reel.** While you wait, the RECAST button is gone and the reel sits in its place. Spinning it (or holding ↑ / Space) pulls the float in, so you can drop it into a passing fish's path. Pull it all the way in to cast again. Moving the float spooks a fish that's nosing at it.
- **The rod.** Between casts, drag on the water (on a computer, just move the mouse) and the rod swings round with your aim. Once the float is out, the rod points at it. It now comes from your right hand and reaches up and out over the water. You can still walk along the side with the stick or the arrows between casts.

1. Cast, then don't touch anything: you only get a ❗ when a shadow is right under your float.
2. Spin the reel during the wait: the float comes in. Line it up so a shadow swims into it, and it bites.
3. Spin it all the way in: ✔ READY, then cast again.
4. Between casts, drag left and right on the water: the rod and the swoop swing round. Push the stick left or right to walk.
5. With more players in the room there are more shadows.
6. The BPM panel stays hidden while you wait, so the cast readout isn't covered.

## v1.82.113 — Fishing: RECAST reels itself in

Pressing **↺ RECAST** while you wait for a bite now pulls the line straight back in by itself, at full speed. You no longer have to spin or hold to bring it back. Spinning still makes it a bit quicker.

1. Cast, then press **↺ RECAST** while you wait.
2. Take your hands off: the line comes back in about a second and you're ready to cast again.
3. Spin the reel during it: it comes in a little faster.

## v1.82.112 — New game intros: 8-bit demos and short instructions for every game

The card that shows before each game (the last ~15 s of the countdown) is redone for all 22 games. The instructions are cut down to a goal line, 2–3 short HOW lines and 2–3 RULES, with symbols instead of sentences. Every demo is now drawn in whole pixels (no smooth circles or lines). The fishing, mosh pit and ice rink demos are rebuilt to match how those games work now, and Coin dive, Ball run and Dragon riders get a card for the first time.

1. Start practice, pick **Fishing**, and watch the card during the countdown. The demo runs through the 5 steps, with a caption for each: **1 SWOOP UP FAST** (the power bar with the fish tiers, PERFECT! MARLIN), **2 WAIT**, **3 JERK!** (❗ over the float), **4 SPIN ON THE BEAT** (the reel, the BPM, the vertical tension bar on the right, the edge pulsing on the beat, TOO FAST), **5 NET IT!** (MARLIN +1500). The text says nothing about the old box or bars.
2. **Mosh pit**: SWING ON THE BEAT → HEADBANG ON THE LINE → PICK A SIDE / CHARGE ON THE DROP.
3. **Ice rink**: COPY THE ARROWS → SPIN: CIRCLE / HOLD IT → BIG JUMP (mash bar, then the jump).
4. **Coin dive**, **Ball run** and **Dragon riders** now get a card: the dive shows dashing on the beat for coins; the ball run shows a giant ball steered by the performer squashing a runner; the dragons show the fire bar, eating notes for SUPER, then the boss organ with its HP bar and the flamethrower.
5. Spot-check the rest: every card fits on a phone without much scrolling, the text is short, and nothing looks smooth or blurry.
6. The help line in the game for Dragon riders and Fishing now matches the current controls.

## v1.82.111 — Fishing: no more snaps with the tension bar half full

A big fish (usually the marlin) used to "snap" out of nowhere: once it had pulled out all your line, the catch ended on the spot, wherever the tension bar was. Now when it runs out your line you get a warning, and the bar climbs to the top before the line goes.

1. Hook a marlin and stop reeling so it keeps running.
2. When it's nearly out of line: **⚠ LINE OUT!** pops up, the phone buzzes and the tension bar's border flashes red.
3. Keep not reeling: the tension climbs to the top (red) and only then does it **💥 SNAP**.
4. Reel hard as soon as you see the warning: the tension drops and the fish comes back in.

## v1.82.110 — Fishing: the beat pulse is on the whole time

- The screen edge pulses on every beat **for the whole fishing game**: casting, waiting, the bite, netting. It's **yellow** then, and while reeling it shows your spin (green on the BPM, blue easing off, red straining), as before.

## v1.82.109 — No ADD SONG during rounds; Skip timer says what it's doing

1. **ADD SONG is hidden during a round's countdown and the game itself.** It comes back between rounds.
2. **Skip timer in a room** now shows its state:
   - "Waiting for host…" once your press went through (it starts within a moment).
   - "Waiting · 1/3 ready" while others still need to press.
   - **"⚠ Server needs updating"** if the server never answers. That means the live server is an older build without room skips: **redeploy Render, and refresh the host page.**
3. Fishing's countdown card now explains fishing ("Swoop to cast · jerk on the ❗ · spin the reel to the ♩") instead of "Everyone gets the same steps".

## v1.82.108 — Playlist nights: the room votes the games before each song

1. **Build a playlist** (host's song menu → Playlist), add your songs, keep "Next song plays on its own" on, and start the first one.
2. When a song ends, the room votes on the next song (from the next 4, as before). Then, **before it starts, the room votes on the games** (3 choices, about 15 s on every phone).
3. **The top-voted game plays, or the top two in vote order for a song over 3 minutes** (a song under 3 minutes always gets one game). Ties are drawn at random, and if nobody votes the order is random.
4. Videos play on the TV as before. Any YouTube ad plays while the song is starting, and the games wait for the song itself (they follow the video's clock), so an ad never eats into a game.
5. The "Crowd picks the game too" switch is now "The crowd votes the games before each song".

## v1.82.107 — 8-bit graphics pass, and the host page and TV go 8-bit too

1. **New shared file `px8.js`** (loaded by the phone page / TV and the host page). It holds the pixel icons (now **190+**, every symbol on both pages, from the host menu to the faces) and the 8-bit rules below.
2. **Game graphics:**
   - Canvases are scaled up with hard pixel edges (they were softly blurred up to the phone's resolution).
   - Image smoothing is always off.
   - Canvas glows (soft blur) are switched off.
   - Smooth gradients become 4 hard colour bands between each pair of colours (the rink, the water, the skies, the glows).
3. **Page styles:**
   - Blurred shadows and glows become hard pixel ones: a glow becomes a solid ring, a soft drop shadow becomes a hard offset.
   - No backdrop blur.
   - Square corners everywhere.
4. **Host page:** the pixel font, pixel icons and hard styles too. The TV screen is the phone page, so it's covered.
5. Checked: all 20 games and the host page, with no symbol lacking a pixel version, no smooth emoji left, and no errors.

## v1.82.106 — 8-bit everywhere: pixel symbols and pixel text in every game; a pixel reel

1. **Every symbol in every game on the phone** (all 120 used, from arrows and stars to 🎣 🐉 🛹 🏆) is drawn as **pixel art**, never your phone's smooth emoji:
   - Page text (buttons, banners, hints, cards, menus) swaps them in automatically.
   - So does anything a game draws on its canvas (pop-ups, labels).
   - The skate/ski score icons and "⏸ Paused" set in the CSS get pixel icons too.
   - Typed text in boxes is left alone.
2. **One pixel font everywhere** (Silkscreen): any text that used a smooth system font (some labels, the dragon's notes, a few canvas texts) now uses it. No faux-bold smearing.
3. **The fishing reel is real pixel art:** a 40×40 sprite with a stepped rim, eight spokes that turn as you wind, the arm and a chunky knob. The rim lights cyan while you hold it and yellow on the beat.
4. Checked: all 20 games started in practice, with no symbol lacking a pixel version and no smooth emoji left in visible text.

## v1.82.105 — Fishing: the symbols are pixel art too

- Every symbol in fishing is drawn as **8-bit pixel art** instead of your phone's smooth emoji: ⭐ ✔ ✖ ⚠ ❗ ⏳ 👆 🖱 🥅 👀 👋 🐟 🐢 ⚡ ⟳ ↺ ⇗ ↔ ♩ ⬅ ➡ ↓ 🎣 💥. That covers the hint line, the first-catch coach, the button, the ⭐ ◀ ▶ adjuster, the BPM panel, the tension and reel labels, and the pop-ups over your head. The keepy uppy pop-ups get them too.
- **No soft glows:** the beat pulse on the screen edge is now hard pixel bands (colour / black / colour), the beat lights get hard rings, and the tension bar's colours are solid bands (green / yellow / red) that step as they fill.

## v1.82.104 — Fishing: fewer words, more symbols; the screen edge pulses on the beat

1. **Much less text:**
   - **Hints:** "👆 aim · ⇗ swoop fast", "⇗ stay in!", "⏳", "❗ JERK!", "⟳ to the ♩ · ↔ vs fish", "⟳ reel in", "🥅 NET!".
   - **Pop-ups:** ⭐ PERFECT · GREAT · ✔ HOOKED · ✖ TOO EARLY · ✖ TOO SLOW · ⚠ TOO FAST · 💥 SNAP · ✖ SLACK · ⏳ MARLIN · 👀 MARLIN · ✔ READY.
   - **First-catch coach:** "⟳ one turn each ♩", "🐟 ⬅ pull", "⚠ slow down", "🥅 NET!".
   - **Panels:** ⭐ ◀ 0.53s ▶ for the perfect cast; 120 ♩ / ⟳ 119 with 🐢 ✔ ⚠ on the BPM gauge; ⚡ under the tension bar; ⟳ under the reel; the button reads ↺ RECAST.
2. **The edges of the screen flash on every beat while you reel:** green when you're on the BPM, blue when you're spinning slow (easing off), red when you're straining, yellow when you're not spinning. You can keep the beat without looking at the panel.

## v1.82.103 — Fishing: no more tension spikes

- **Tension can only climb so fast:** at most about a third of the meter per second (empty to full takes about 3 s), and **half that for the first 2 s after the hook**, so it no longer shoots up right away or jumps. It can still drop faster than it rises (up to about 0.9 of the meter per second).
- Three new FEEL / Tuning-lab sliders to fine-tune it: "Tension: fastest climb", "first 2 s after the hook", "fastest drop".

## v1.82.102 — Fishing: spinning slow is a tool, not a mistake; tension meter on the right

1. **Slower than the BPM:** the reel turns slower in proportion (half the BPM = half speed) and **the tension drops**, so easing off calms a fighting fish.
   - **At the BPM:** full speed.
   - **Faster:** still full speed, but tension climbs ("TOO FAST!").
   - Measured: at the BPM, tension about 80%; at half, about 40%; at double, over the top.
2. The BPM panel's gauge now reads **EASY · ON IT · STRAIN** (blue → green → red).
3. **The vertical TENSION meter is on the right side** of the screen, above the BPM panel and the reel.
4. New FEEL/Tuning-lab slider: "Tension eased by spinning slow".

## v1.82.101 — Fishing: easier perfect cast, a PERFECT CAST adjuster, and RECAST

1. **Easier perfect cast:** you now have about **0.53 s** to get round the swoop for a top-of-the-bar cast (was about 0.35 s). The power also drains more slowly after that.
2. **PERFECT CAST ◀ ▶** in the top right while you're casting or waiting (rooms and practice): ▶ gives you more time (easier), ◀ less, in 0.05 s steps. It's saved on this device, and the same setting is in the FEEL sliders / Tuning lab ("Perfect cast: free time"). New sliders there too: cast power drain, BPM match window, tension from overspinning, recast reel-in speed.
3. **RECAST:** while you're waiting for a bite, the button reads RECAST. Tap it, then spin the reel (any speed, or tap Space) and the empty line comes in fast (about 1 s of spinning from a long cast). Then you're back to casting. Not spinning barely brings it in.

## v1.82.100 — Skip timer works in a room (not just practice)

The real cause: in a **room**, the countdown card showed Skip timer, but the button only worked in practice. In a room the host runs the countdown, so pressing it did nothing.
1. **Room:** Skip timer now asks to skip. When **every real player** in the room has pressed it (bots don't count, so if it's just you it's instant), the host starts the game right away. With more people the button shows **"Waiting · 1/3 ready"** and the others see the count on theirs.
2. **Practice:** unchanged (it already worked there).
3. **Render needs a redeploy** (server change), and the host page needs a refresh.

## v1.82.99 — Fishing: vertical tension meter

- The **TENSION meter is a tall vertical bar** up by the water, just left of the middle beside the fish. It fills from the bottom (green → yellow → red at the top), with the beat light above it and the TENSION label below.

## v1.82.98 — Fishing: overspinning strains the line; the tension meter moved to the middle

1. **Spinning faster than the BPM raises tension:** the more you overspin, the more it climbs (double speed can push it past the limit and snap the line), with a **"TOO FAST! Easy on the reel"** warning. Slow spinning just reels slowly.
2. **The TENSION meter is now in the middle of the screen, up by the water,** wider and right above where the fish is, so you can watch tension without looking away from the fish.
3. Fix: the BPM panel's needle now moves (it was stuck at the left).

## v1.82.97 — Fishing: spin the reel at the BPM (no notch)

1. **Reeling is about speed, not position:** spin the reel at the song's tempo, one full turn per beat, anywhere round and either way. Within about 15% of the BPM is full reel speed, a bit off is partial, and way off (like half or double) is slow. The notch is gone.
2. **BPM panel** above the tension bar while reeling:
   - The song's **BPM**, with a light that blinks on every beat.
   - **YOUR SPIN** (turns per minute): green when you're on it, yellow when close, red when off.
   - A gauge from SLOW to FAST, with the needle in the middle when you match.
   - The target follows the song if it speeds up or slows down.
3. **Computer:** wind with the mouse the same way, or tap Space / click once per beat (each counts as a turn).

## v1.82.96 — Keepy uppy is in the Dance section

- **Keepy uppy** moved from "Ride & race" to **Dance**, both in the host's game picker (song menu) and in the phone's practice menu.

## v1.82.95 — Fishing: real ocean fish, each with its own pixel sprite

1. **The fish, smallest/nearest to biggest/farthest:** Barred knifejaw (60) → Salmon (140) → Cod (240) → Barracuda (400) → Kingfish (650), and at the top of the power bar the **Marlin** (1,500, when he's out) or a **Bluefin tuna** (1,000, replaces 1.82.94's sea bass: tough fight, 1 s jerk window, "TUNA ON!").
2. The cast readout's tiers are the same six, spaced evenly up the bar: KNIFEJAW, SALMON, COD, BARRACUDA, KINGFISH, MARLIN / BLUEFIN TUNA. What can bite: under 25% power only knifejaw; 25%+ salmon; 45%+ cod; 65%+ barracuda; 85%+ kingfish; 95%+ the top.
3. **New sprites from reference photos**, so each one looks like itself:
   - **Knifejaw:** deep, pale body with bold black bars and a little beak.
   - **Salmon:** blue-green back, silver sides, black spots, forked tail.
   - **Cod:** olive and speckled, with a pale side line, three back fins and a chin barbel.
   - **Barracuda:** long and silver, with dark blotches and fangs.
   - **Kingfish:** blue-green back with a yellow side stripe and a yellow tail.
   - **Tuna:** navy torpedo with yellow finlets and a crescent tail.
   - **Marlin:** cobalt with pale stripes, a tall sail and a bill.

## v1.82.94 — Fishing: the cast readout with the fish on it, and the sea bass

Replaces 1.82.93's meter during the swoop:
1. **The flick sets the power:** the quicker you get from the ring to the top of the swoop, the stronger the cast. There's no meter while you swoop.
2. **Then the readout:** right after the cast a bar beside you fills up to your power, with the fish marked along it: MINNOW, BASS, PIKE, KOI, and at the very top **MARLIN** (when he's out) or **SEA BASS**. The tier you reached lights up and blinks, and the bar fades after about 2.5 s.
3. **The top of the bar** (95%+, a quick clean flick, "PERFECT CAST!"):
   - If the marlin is out, you hook him, or it holds for him until he passes or leaves.
   - Otherwise a **sea bass** bites. It's new: tough to reel in (a little easier than the marlin), worth about 3× a normal fish (1,000 base), "SEA BASS ON!", and a 1 s jerk window like the marlin.
4. Lower tiers work as before: the higher your power, the bigger the fish that can bite.

## v1.82.93 — Fishing: the swoop's speed sets the cast, with a power meter

1. **Faster swoop = farther cast:** a **POWER** meter beside you starts full when you start the swoop from the ring and drains as you go (about 1.3 s after a short head start). How full it is when you reach the top is your cast. About 0.35 s to the top is a perfect cast, about 0.9 s is about half, and dawdling gives a weak flick.
2. The meter shows green at the perfect line (the white mark, 85%+), then yellow, then red. Stop short or slip off the swoop and you only get part of it.
3. **No more fish labels** (BASS / PIKE / KOI / MARLIN) along the swoop while casting.

## v1.82.92 — Fishing: jerk to hook, and a perfect cast waits for the marlin

1. **Hooking takes a jerk:** when a fish bites, a yellow **!** pops over your bobber (the phone buzzes) and the button reads JERK!.
   - **Phone:** flick the stick hard (from resting to the edge in a flash).
   - **Keyboard:** tap S or ↓.
   - You have about 1.2 s (1 s for the marlin), or "Too slow! It got away" / "The marlin spat the hook!" and you wait for another bite.
   - Jerking before the ! shows: "Too early! Spooked it", and the bite comes later.
   - On the first-catch lesson there's no time limit, and the coach tells you to jerk.
2. **A perfect cast while the marlin is out holds for him:** "WAITING FOR THE MARLIN…". Nothing else bites until he swims past your bobber (MARLIN ON!) or leaves ("He swam off…"), and then normal bites start again.

## v1.82.91 — Step dance, 7-key highway and Target dance get the same treatment

All the rhythm games now build their notes the same way as the 4-key highway (1.82.90): **the song's own rhythm at every level**, off-beats included, spaced out more on the easier levels (Easy 1 beat apart, Normal ½ beat with at most two quick notes then a breath, Hard ⅓, Expert ¼). The level thinning no longer leaves long empty stretches. Hand-made charts are unchanged.
1. **Step dance:** the arrows come from the pattern engine: walks (← ↑ ← ↑), stairs (← ↓ ↑ →), side to side (← →), and no same arrow twice on fast runs. Jumps (two arrows) land on the big downbeats, more on higher levels.
2. **Note highway (7 keys):** its own pattern engine: scales up and down, arpeggios (A D G J G D), hand-to-hand jumps on fast runs, trills, and chords on the big downbeats. Easy stays on the middle five keys. While you hold a key, that hand rests.
3. **Target dance:** targets flow along a shape in time with the beat (a circle, a zig-zag, a figure 8, a sweep), a new shape every 2 bars, instead of popping up at random. Easy keeps the moves smaller.

## v1.82.90 — 4-key highway follows the song's own rhythm at every level

Replaces the beat-grid fill from 1.82.88 (Normal was locked to on-beat notes, which felt robotic):
1. Every level now uses **the song's own rhythm**, off-beats and syncopation included. The levels only differ in how close together notes can be. The beat notes go in first, then the song's other notes wherever they fit:
   - **Easy:** at least 1 beat apart (mostly the beat).
   - **Normal:** half a beat, but never more than two quick notes in a row, then a breath of a beat. Easier and slower, but it still grooves with the song.
   - **Hard:** a third of a beat.
   - **Expert:** a quarter of a beat (sixteenth runs where the song has them).
2. Notes on the beat are only added for a long stretch where the song is playing but no notes were found (every other beat on Easy).
3. Normal's patterns are simpler (D K, F J, staircases, D J F K) and stay longer before changing, so they're fun to settle into.
4. Holds as before: short → tap, long → cut to 2 beats (3 on Easy/Normal).

## v1.82.89 — Dragon riders: barrel roll, and the whole sky in landscape

- **The spin is a real barrel roll now:** the dragon rolls along its own length (squashes edge-on, turns belly-up with the rider hanging under it, then comes back), not a loop. Air spirals off behind it.
- On a phone turned sideways you couldn't fly lower than about halfway: the room kept for the chat box (160 px) took half of a landscape screen. In Dragon riders you can now fly down to 87% of the height in landscape (82% in portrait, where the stick and FIRE sit low).

## v1.82.88 — Note highway · 4 keys: real patterns, on the beat

1. **More notes, on the beat:** the 4-key highway fills in the beat grid wherever the song is playing. Easy: every other beat. Normal: every beat. Hard: every beat, plus half beats in the big moments. Expert: half beats all the way through, with a few rests for swing. Song breaks (8+ beats with nothing) stay quiet.
2. **Patterns that bounce:** alternating hands (D K, F J), staircases (D F J K / K J F D), zig-zags, rolls (D J F K), and hand-to-hand runs on fast stretches. The pattern changes every bar or so, never the same key three times running, and chords land on the big downbeats (more at higher levels).
3. **Holds:** short ones become taps, long ones are cut to 2 beats (3 on Easy/Normal). While you hold a key, that hand rests and the other hand plays.
4. Same song and level = the same notes on every phone. Hand-written charts are unchanged.

## v1.82.87 — Dragon riders: new dragons, real wingbeats, barrel roll

1. **New dragons:** big bony-fingered wings with a scalloped membrane, a long S-curved neck, horned head (the jaw drops open when it breathes fire), spikes down the back, a long tail that ripples as it flies, claws tucked underneath, saddle and strap.
2. **Flying:** a quick downstroke and a slower upstroke, and the body lifts a little on each beat. Wings beat faster when climbing and slower when diving. The dragon banks (tilts) as you climb or dive.
3. **Barrel roll:** flick the stick from right at the top to right at the bottom fast (or tap ↑ then ↓ quickly on a keyboard). The dragon and rider roll a full turn with a whoosh and "SPIN!". You can't be hit while rolling, so use it to dodge. Everyone else sees your roll too.

## v1.82.86 — Dragon riders: the boss is the last 90 s, much tougher, and comes back for an ENCORE

1. The demon organist now takes over for the **last 90 seconds of the song** (or the last 70% of a short song) instead of at 62%.
2. **Much more health:** 100 + 150 per rider (was 60 + 45).
3. **Beat it before the song ends:** "THE RIDERS WIN!" shows, then after about 4.5 s **"ENCORE! <name> RETURNS"**. The organ slides back in with 1.5× the health and its notes fly faster, again each time. Every kill pays +250 to the riders still flying. No more empty flying around at the end.
4. The host's switch to the church organ happens at the same new time.

## v1.82.85 — Dragon riders: health, and someone wins

1. Every rider has **5 hearts** (under your dragon, below the breath bar and super pips). A monster or a flaming note hitting your dragon's body costs one heart. Catching a note in the jaws still feeds the SUPER and doesn't hurt.
2. At 0 hearts **your dragon falls into the lava**: you're out for the rest of the round, standing at the bottom edge to watch, and the FIRE button goes away.
3. **The riders win** if they bring the organ's health to 0: "THE RIDERS WIN!", and +250 to every rider still flying.
4. **The demon (the performer) wins** if every rider who joined the round falls first: "DEMON <name> WINS!". The server referees, so every phone, the host and the TV agree. The host gets a toast either way.
5. Bots lose hearts too (more often in the boss fight). In practice, your bots count.

## v1.82.84 — Dragon riders: 8-bit, breath meter, eat the notes for a SUPER, demon performer in the organ

1. **8-bit:** the whole dragon scene (sky, dragons, monsters, fire, the organ) is drawn in chunky pixels with hard edges, in banded colours.
2. **Breath meter:** the orange bar under your dragon fills in about a second. Tap **FIRE** (bottom right; Space on a keyboard) to let it go. The fireball's size and damage match the bar (a full one does 4 damage and burns through several monsters), then the bar empties.
3. **Eat the notes:** catch the demon organ's flaming notes in your dragon's jaws (+5 each). If one hits your body instead, you're scorched. Five fills the pips under the breath bar, and a **🔥 SUPER** button appears (E or Q on a keyboard): a 3-second flamethrower that burns everything in its line and pounds the organ.
4. **The boss is the performer:** when the monster waves end, the performer on stage turns demonic (red flashes), leaves the stage and flies into the organ. The boss is the performer's own character, burned red, with horns, wings and glowing eyes: "DEMON <name>". On the host, your instrument switches to **Church Organ** for the fight and back to what you had when the round ends.
5. **Boss health fix:** your hits now take health off the boss on your phone straight away, and the server's shared number (everyone's hits) pulls it lower. Before, the bar only moved when the server answered, so on a server that hadn't been redeployed it never went down.

## v1.82.83 — Dragon riders (Hell's gig); Ball Run runs itself; Skip timer fix; star only in boats

**Dragon riders** (new game, in the song picker under Dance; in practice: Dragon riders):
1. Everyone rides a saddled dragon through a burning sky. Fly with the stick, arrows or WASD; your dragon breathes fire by itself.
2. Imps, flaming skulls, bat swarms and stone gargoyles come in from the right. Burn them for 10 / 15 / 6 / 30 points. If one hits you, you're SCORCHED and can't breathe fire for a moment.
3. Host: during the round, each arrow you play sends a wave (← imps, → skulls, ↑ bats, ↓ a gargoyle). A toast tells you when it starts.
4. About 62% of the way through, THE ORGANIST RISES: a demon on a floating cathedral organ. Now each arrow fires a flaming note out of one of its four pipes, and the notes chase the riders a little.
5. Everyone's fireballs come off one shared boss health bar (+2 per hit). Bring it down and every rider gets +250.
6. No performer pressing (practice, a bot performer, or you've stopped for 4 s): the waves and the boss's notes come from the song's own steps, the same on every phone.

**Ball Run with nobody steering:** if the host page isn't steering the ball (bot performer, no host page), the server now rolls the ball itself after the nearest player, so the ball shows and the bots run. If practice showed no ball before: that build loaded an old cached art file. 1.82.83 fixes that.

**Skip timer** on the practice countdown card now works even when something see-through is layered over the card.

**Gold star over you:** bumper boats only.

**Render needs a redeploy** (server changes).

## v1.82.82 — Ball Run minigame; soft elbows when you dance

**Ball Run** (new game, in the song picker under the dance games):
1. Host: pick Ball run for a round and go live. During play, your instrument arrow keys steer a giant ball round a circular disk (a toast tells you). Stop pressing for about 2 seconds and the ball chases the nearest player by itself.
2. Phone: run with the stick / arrows / WASD. Everyone gets 2.5 seconds to scatter at the start of each of the 3 rounds. Get rolled over and you see FLATTENED!, then sit out on the sideline with 💫 until the next round.
3. Points: +4 a second while you're alive, +100 for the last one standing in a round.
4. Practice: Ride → Ball run. The ball chases you and the practice bots; the bots dodge.
5. Render needs a redeploy for this (server and bots changed). The YouTube ad-break notice also shows in the song bar again.

**Soft elbows:** in free dance (dragging the hands) and in dances where the stick points an arm, arms now bend a little at the elbow. They curve more as they rise, and the forearm trails behind when you swing fast. The robot stays stiff, and moves with their own arm shapes are unchanged.

## v1.82.81 — No star over you in fishing

1. Play Fishing: no gold star over your head (the camera keeps you in the middle anyway).
2. Every other game still shows your star.

## v1.82.80 — Your notes make the snow; chat above the keyboard; free dance on the beat

1. **Snow from your playing:** on the ice rink and in the ski game, every note the performer plays drops a little flurry of three flakes (one with a sparkle). Low notes fall on the left, high notes on the right; the flakes drift down and melt near the bottom. The rink no longer snows by itself, so the snow is yours. The dance floor and other games are unchanged.
2. **Chat on a phone:** tap Say something. The chat bar sits right on top of the keyboard (it used to hide behind it) and gets bigger: a white box with large text, a big pink Send, and recent messages above it. It goes back to normal when the keyboard closes. iPhones won't zoom in when you tap it.
3. **Free dance in practice keeps to the song:** the menu music now goes through the same sound system the beat detector listens to, so the shuffle (and every free-dance move) follows the song's real tempo, like in the dance game. It takes a few seconds to lock on when a song starts. (Before, it ran on a fixed 120 BPM clock, so it drifted behind.)

## v1.82.79 — The performer's bot (and playing the game yourself)

Server change: redeploy Render.

1. Go live. A bot with your stage name and look joins the dance floor and dances and plays every game as you. It plays a bit better than the filler bots, and the bot fill never removes it.
2. **🤖 My bot: on / off** (host's bottom bar) switches it. The setting is remembered on this computer.
3. **🎮 Play the game** opens your player view over the host page: your bot steps aside and you're on the floor as yourself, where it was standing. Your song keeps playing on the host page (the player view is silent so there's no echo).
4. **⬅ Back to the stage** closes it and your bot takes over again. Ending the show closes it too.
5. Good for a backing track or YouTube song you aren't playing live: hop in and play the game.

## v1.82.78 — You can't be in your own room twice; come back to hosting

1. Host a room (Host a room on a phone, or the host page), go live, then leave the host page (Back, or open the phone menu).
2. The phone menu shows a gold **▶ Back to hosting your room** (with the code) instead of a Join button for it. Tap it: the host page reopens and you're LIVE in the same room again, everyone still in it. This works within about a minute of leaving; after that the room has closed.
3. Typing your own room's code into Join game asks "You're hosting room XXXX. Go back to hosting it?" and won't join you as a player.
4. End the show properly and the gold button goes away.

## v1.82.77 — Phones: the phone menu, with Host a room

1. On a phone, open the host's address (index.html). It goes straight to the phone menu (the same one players use).
2. The phone menu has a new orange **Host a room** button ("run the show from here: songs, playlists, the TV"). Tap it: the host's page opens.
3. On the host's page on a phone, the bottom buttons (Stage & FX, Start song, Hang out, TV mode, Cast to TV) wrap neatly into rows above Setup; no more squashed column with overlapping labels. The Cast to TV panel fits the screen.
4. Computers are unchanged. The phone instrument (Instrument button) still opens as before.

## v1.82.76 — Playlists, song requests from the room, crowd votes the next song

Server change: redeploy Render.

**Host: the 📜 Playlist tab** (in Start song; it opens there once you have a queue or saved playlists)
1. **Up next:** pick a song above (site song, your music, a video or YouTube) and press ＋ to queue it. Each row has ▶ play now, ▲▼ reorder, ☆ favourite and ✕ remove. Name tonight's playlist in the box.
2. **Settings** (all on by default):
   - When a song ends, go on to the next from this playlist.
   - The crowd votes on which one (from the next 4).
   - The crowd picks the game too.

   After a song, the phones get "🗳 PICK THE NEXT SONG"; 20 seconds later the winner starts, with the crowd's game vote. With the vote off (or only one song left), the next song just plays.
3. **💾 Save playlist** keeps it. Saved playlists each have Load (becomes tonight's queue), ＋ (add to the queue), ★ favourite and ✕ delete; favourites sit on top.
4. **History:** every night's played songs, with Load and 💾 save as a playlist.
5. **Favourite songs:** starred songs, with ＋ to queue.
6. **Export / Import** moves playlists between computers.
7. Everything is saved on this computer. Your own song files and ones players send are kept in the browser's storage, so saved playlists still play next time.

**Players: 🎵 ADD SONG** (top right in the room; hidden during games)
1. Paste a YouTube link and press Send, or Choose a song file (up to 15 MB; it shows Sending… %).
2. On the host, a toast appears, the Start song button glows green, and the Playlist tab shows "Songs the room sent" with ✔ add / ✕ pass. YouTube titles fill in by themselves.
3. The player is told "✔ <song> is on the playlist!" or that the host passed.

**YouTube ads:** they play in the normal player on the host and TV (YouTube's rules: never hidden or muted). The game waits while an ad plays: the phones show "📺 Ad break · back in a moment" and the host shows "Ad break: the game waits"; the game picks up when the song starts.

## v1.82.75 — Cast to a TV while you host; join rooms on your WiFi

Server change: redeploy Render.

**Cast to TV (host):**
1. Go live, then press 📡 Cast to TV (next to TV mode). A panel offers three ways:
   - **Cast** (Chrome or Edge): picks a Chromecast or cast-ready TV on your WiFi.
   - **Open a TV window:** drag it onto a TV on HDMI and double-click it for fullscreen.
   - **The link,** for a smart TV's web browser.
2. The TV shows the whole room: stage, performer, every player, games, scoreboards and round cards. There's nothing to tap on it, it doesn't zoom in, and the screen stays awake.
3. A JOIN ON YOUR PHONE card (QR plus code) sits in the TV's corner.
4. You keep playing instruments and picking songs on the computer. The TV isn't a player, isn't counted in the viewer count, and makes no sound (the sound stays on your computer; add `&sound=1` to the TV link if you want it).
5. The button shows 📺 On 1 TV while a TV is watching, and goes back when it leaves.

**Rooms on your WiFi (players):**
1. With a host live on the same WiFi, open the site on a phone. Under your name, "On your WiFi" lists ▶ Join Brian's room (with the player count and code).
2. Tap it to go straight in, no code needed. Joining with the code still works.
3. It refreshes every few seconds. On a server running on the host's own computer, every room on it shows.

## v1.82.74 — Your star, neon hands, ice routine controls, keepy uppy facing + spin bonus

1. **Your star:** in every game a small gold star bobs over your own head (nobody else's), so you can always find yourself, even in neon bumper boats or when you're out.
2. **Neon hands:** in neon bumper boats, the performer's hands are glowing outlines like the rest of them (they used to be plain skin-coloured squares).
3. **Ice routine (phone):**
   - The joystick is in the middle, bigger, and level with the TAP button.
   - Only the control you need right now shows: the stick for steps, spins and jumps; TAP for pumping and the final pose; neither while you just skate together. (Free dance still uses its pad.)
   - The move prompt (arrow plus countdown ring) is big and sits right on the performer, with rings closing in on him every beat. Its words sit just above it.
   - The free-dance buttons (with Stop) no longer show during the routine.
4. **Keepy uppy:**
   - Everyone faces the front while moving around.
   - A double jump spins you all the way round on the way up, arms out in a T, and you land facing front. SPIN and TWIRL still spin you.
   - A hit while you're in the air and spinning (SPIN, TWIRL, or the double jump's spin) shows "SPIN BONUS!" and scores ×2 (Tuning lab: "Spin-in-air bonus"), on top of the double-jump bonus.
   - The hint sits above the controls.

## v1.82.73 — Fishing feel sliders, higher sticks, swim DASH button, snorkels

1. **Fishing feel sliders:** in practice (or any room with `?fishtune` in the address), a 🎛 FEEL button sits top left, under the scoreboard, during Fishing. Tap it for sliders: reel speed, on-beat window, fish pull-out, fish strength, how often it runs, tension from reeling, tension from the fish, how much the rod helps, tension response, snap time, slack time, net time, swoop lane width, and the marlin's strength, reel speed, timing and aim reach. Changes apply instantly and stay saved on the device (the full Tuning lab shows the same values). Reset puts them back. Sliding them doesn't cast or swing the rod.
2. **Sticks higher on phones:** in every game the joystick, the right-hand stick or button, and the hints above them sit about 6% of the screen higher, where thumbs rest. Computers are unchanged.
3. **Coin dive:** the flick stick is gone, and the big DASH button is back. It dashes the way the left stick points (or the way you're facing) and glows on the beat. The hint reads "Left stick to swim · tap DASH on the beat for PERFECT".
4. **Snorkels:** everyone swimming in Coin dive wears a mask and a yellow snorkel with a red tip, from every angle.

## v1.82.72 — Fishing: the first catch is a tutorial

Shows once per device. To see it again, open the site with `?fishtut` added to the address; the first catch of that game is the tutorial.

1. Cast and hook a fish. A coach box appears mid-screen: "Fish on! Wind the reel past the notch on each beat".
2. After a calm start the fish runs one way, then the other. The coach calls it out ("It's running LEFT! Push the stick RIGHT ➡", or "Hold D ➡" on a computer), and a dashed yellow ghost knob on the joystick shows where to push. Match it and it says "Nice, hold it there!".
3. Wind straight through a run without steering and the tension climbs: "⚠ TOO TIGHT! Slow down your reeling" (red, shaking).
4. When the fish rests: "It's resting: wind on the beat!".
5. You can't lose it: the line won't snap or go slack, the fish can't run off, and the net waits as long as you need ("Got it to the edge! Tap NET").
6. Landing it shows "YOU'RE A NATURAL!". The next fish is a normal one, which you can lose.

## v1.82.71 — Fishing: nobody standing on water, no CAST button

1. Start a real Fishing round with the countdown. During the countdown it's still the normal dance floor; the wall only flies up and the floor only breaks away once the game starts. Nobody should ever be standing on the water.
2. There's no CAST button any more: you cast with the swoop. The button only comes up as NET when a fish reaches the edge.
3. The DRAG label over the swoop's ring is readable (before, it showed as a white bar).

## v1.82.70 — Fishing: aim and swoop, a real reel, the marlin

1. **Camera:** at the edge you're always in the middle of the screen, zoomed to 135%, with the edge low so it's mostly water.
2. **Aim:** tap or click the water to aim left or right; the swoop swings round to point there.
3. **Swoop:** press on the ring at your hands and drag out through the swoop lane (the two dotted edges); there's no ball to follow. Stay inside the lane: leaving it shows "Off the swoop!" and the cast stops where you got to. Letting go does the same. The further round you get, the further out it goes. The lane is marked with BASS / PIKE / KOI, the biggest fish you can reach from that point. A tiny swoop just tangles.
4. **Reel (phone and computer):** it looks like a fishing reel. Grab the handle and wind it round; the spool spins, and it spins backwards when the fish pulls line out. Each pass of the notch at the top on the beat is a full-speed wind.
5. **Rod:** on a computer, A / D swing the rod left and right (the left stick on a phone). It now comes up from behind the shoulders, over the head.
6. **Marlin:** every half minute or so, "MARLIN SPOTTED!" appears and a marlin races across the very far water, leaping. MARLIN shows on the swoop lane while he's there. A full swoop aimed where he'll be hooks him. He fights harder and takes longer to reel in, and he's worth 1,500 base points (about 4× a pike); a full-power catch is 2,250. Everyone in the room sees him at the same time.

## v1.82.69 — Fishing minigame: swoop cast, beat reel, tension

1. Once everyone's at the edge, the camera eases in a little (about 135%; the − / + box in practice still changes it).
2. **Cast:** a dotted swoop curves out from you over the water, with DRAG at its start. Touch anywhere (or press the mouse) and a ball flies along the swoop. Keep your finger on it: the ring is green while you're on it and POWER shows above you. The rod swings round with the ball. Let go early for a short cast. The CAST button / Space is a weak quick cast.
3. Power sets how far the line lands, how big a fish can bite (a full-power cast can hook a Pike or Golden koi) and the points.
4. **Reel:** the CAST button turns into a reel stick with a yellow notch at the top. The notch and the dot beside the tension bar pulse on each beat. Wind the stick round past the notch on each beat: the notch flashes green on the beat. One wind per beat on the beat is full speed; spinning faster counts for less. If the song's tempo changes, the beat changes with it.
5. **Rod:** the left stick swings the rod left and right. The fish runs left and right; pulling the opposite way to its run lowers the strain and lets you gain line.
6. **Tension bar:** too high (red, flashing) for half a second and the line snaps. Slack (empty) for a few seconds and the fish gets off. If it takes all your line out, it's gone.
7. Bring it to the edge and it thrashes there: tap NET (Space on a computer) within 4 seconds to land it.
8. Computer: click / Space on each beat to reel (holding is a slow steady reel), move the mouse or ← → to swing the rod.

## v1.82.68 — Fishing: the dance floor breaks away

1. Start Fishing. The stage wall flies up and the ocean appears behind it. The dance floor stays a dance floor, not wood.
2. The top of the floor should break away in chunks that sink, with the water revealing down the screen. Everyone runs ahead of it to the new edge, about two thirds of the way down.
3. Anglers end up in a row at the jagged, foamy edge, facing the water. Cast lines go a long way out to sea.
4. The piano slides down to the bottom middle, between the joystick and CAST, and never sits over the water.
5. The hint ("Tap CAST · stick walks the edge") sits below the scoreboard and score, not over them.

## v1.82.67 — Menu music: fail-safes so it always starts

1. iPhone with the ring/silent switch ON: open the site and tap anywhere. The menu music should play (before this, the silent switch could mute it).
2. Any phone: open the site, tap once. Music within a second or so.
3. If it ever isn't playing after you've tapped, the MUSIC button (top right) turns yellow, pulses and says TAP FOR MUSIC. Tapping it should start the music.
4. Lock the phone and unlock it, or switch apps and come back, while on the menu: the music comes back.
5. MUSIC OFF still turns it off and stays off after a reload. Going into a room or a game round still fades it out.

## v1.82.66 — Fishing: out to sea on the back of a boat

1. Start a game with Fishing (or practice → Fishing). As it opens, the stage wall should fly up and off the top of the screen, showing a night ocean behind it (moon, stars, rolling waves).
2. The dance floor should turn into the wooden back deck of a boat, with a rail along its edge. The rail slides down a little as everyone walks to it: all players and bots end up in a row along the rail, facing the water.
3. The performer's piano should move down onto the deck, behind the anglers.
4. You can't cast until everyone's at the rail (about 2.5s). Then Tap CAST / Space: the line should go well out into the ocean, not land at the rail. The stick or ← → walks you along the rail.
5. Bites, reeling and the net work as before (the minigame itself is next).

## v1.82.65 — Skip timer works on every practice countdown

What was wrong: Skip only worked on the countdown before the song, when you start a round from the practice menu. Other countdowns showed the button, but tapping did nothing. When the game explainer was showing, the floating Skip button only appeared for that first countdown too.

1. Check the version reads **v1.82.65**. In practice, start any game.
2. With the game explainer showing: the **Skip timer** button floats at the top. Tap it and the countdown goes straight to GO.
3. With the explainer closed: tap **Skip timer** on the round card. Same thing.
4. While the song is still loading, the button says **Starting…** and stays that way until the song starts.
5. Try a few different games (Fishing, Coin dive, Step dance): Skip works on all of them.

## v1.82.64 — Shuffle: a stomp and spin

1. Check the version reads **v1.82.64**. In free dance pick **Shuffle → Spin**.
2. One leg stays straight the whole time as the pivot, its heel tweaking out and back on the eighths.
3. The other knee snaps up on the "and" and stomps down on the beat (with a little dip), in the shuffle's stop-and-go timing.
4. You turn round smoothly through all 8 facings, a full 360 every bar, the facing turning on every stomp and lift, then round again.

## v1.82.63 — Thriller opens with the claw walk

1. Check the version reads **v1.82.63**. In free dance tap **Thriller**: it starts on **Claw walk** (that button is lit), not Zombie arms.
2. Pick **Mix it up**: it opens with the claw walk, then zombie arms, then the shoulder pop, round again.

## v1.82.62 — Phone light faces the right way

1. Check the version reads **v1.82.62**. In free dance pick **Lighters up → Phone light**.
2. Facing the crowd (front): you see the phone's bright screen and its glow.
3. Turn round to face the stage (180): you see the **back** of the phone (dark) with the torch glinting over the top, and the glow is fainter and higher, shining away toward the stage.
4. The glow is stepped pixel rings now, not a smooth blur.

## v1.82.61 — Skank: a real knee lift

1. Check the version reads **v1.82.61**. In free dance pick **Skank** (Classic).
2. On each beat one arm swings out, and on the other side the **knee comes right up**: the thigh rises, the knee bends, and the foot tucks in across the body. The standing leg stays straight.
3. It swaps sides each beat, with a short break between.

## v1.82.60 — No more drifting off on your own · Running man from every angle

**Drifting**
1. Check the version reads **v1.82.60**. Play a game where you use the movement stick (Coin dive, Bumper boats, Ski), and keep your thumb on the stick as the game ends.
2. Go into free dance (or just stand on the floor) without touching anything. Your character stays put and doesn't walk off toward a corner.

**Running man**
3. In free dance pick **Running man**. Facing the side, the knee comes up in front of you.
4. Press **180**: facing the other way, the knee still comes up in front (it used to come up behind).
5. Press **90** (front or back view): the legs stay under the hips and the knees lift toward you, instead of the feet kicking out sideways.

## v1.82.59 — Coin dive: left stick swims, right stick flicks the dash

1. Check the version reads **v1.82.59**. On a phone in **Coin dive** there are two sticks: the **left** one swims, and the **right** one (labelled FLICK) dashes.
2. Flick the right stick quickly from the middle out to the edge: you dash that way, turning sharply into it. A slow push on it does nothing.
3. The right stick glows gold on the beat. Dash then for **PERFECT**.
4. The left stick never dashes now, however fast you move it.
5. On a computer nothing changes: click to dash, Space to dash the way you're steering.

## v1.82.58 — Coin dive: flick or click to dash · no swimmers on a dry floor · Ski: just JUMP, wide curvy swoops

**Coin dive dash**
1. Check the version reads **v1.82.58**. The DASH button is gone.
2. **Phone:** flick the stick quickly from the middle to the edge. You dash that way, turning sharply into it. A slow push just swims as normal.
3. **Computer:** click anywhere on the water and you dash toward the click. **Space** still dashes the way you're steering.
4. A ring round your swimmer pulses on the beat and turns **gold** while a dash would be **PERFECT**.
5. Tuning lab → Coin dive → **DASH: flick speed** sets how fast a flick has to be.

**After the game**
6. When Coin dive ends, the water drains in under a second and everyone stands back up. Nobody's left lying in a swimming pose on the dry floor (on phones or the laptop).

**Ski**
7. The Swim / YMCA / Disco trick buttons are gone. On a computer, the little mouse shows just **JUMP** on the left button at the start, and hides after your first jump (or 12 s after GO) for the rest of the game. Left click jumps, and right click does nothing.
8. Dance jump swoops are now **wide, flowing S-curves** across the screen. Jumps 2 and the Super have a **loop** in them. The line you can stay on is wider and more forgiving (a wobbly drag still counts), and it still narrows toward the end.

## v1.82.57 — Coin dive: coins spread across the whole water

1. Check the version reads **v1.82.57**. Play **Coin dive** with a few people (or practice swimmers).
2. Coins now come in on **three trails at once**, one in each third of the water (left, middle, right), each sweeping around its own area. The song's notes are shared between them, so there's always something to go for away from everyone else.
3. The drop's ring is much bigger, right across the water (16 coins).
4. Practice swimmers each work their own trail, so they spread out instead of piling onto one coin.

## v1.82.56 — Coin dive on the laptop · streak effects in pixel art

**Coin dive on the stage view**
1. Check the version reads **v1.82.56**. Go live, then start **Coin dive** with a song.
2. On the laptop's stage view you now see the coins. They're the same coins in the same places as on everyone's phones, popping in on the beat (gold in the loud parts, a ring at the drop).
3. When someone grabs a coin on their phone, it disappears from the laptop too.
4. Two phones side by side show the coins in exactly the same spots, even if one has the chat bar open.

**Streak effects**
5. In a dance game, get a streak going (10+). The flame or glow behind a dancer is now made of blocky pixel cells, and the lightning at 100+ is a pixel zigzag.
6. The **"25 STREAK!"** pop-ups and the **x12** combo counters over heads are in the pixel font, with no smooth text.

## v1.82.55 — Harmony and strum start off · a two-key song ticks Alt for you

1. Check the version reads **v1.82.55**. Turn on **Harmony layer** and **Strum**, then reload the page: both are **Off** again. Your harmony interval and strum speed are kept.
2. In **Start song**, pick a song whose name has two keys (e.g. "Song - D Major - B Minor"). The key and alt key fill in, **Alt is ticked for you**, and the tip says it changes key.
3. Then pick a song with one key in its name, or none: Alt unticks again (only if it was ticked for you).

## v1.82.54 — Alt key off until you tick it · chord mode starts off

1. Check the version reads **v1.82.54**. Reload the laptop page.
2. **Start song** panel: the **Alt** key row has a checkbox, unticked, and its two dropdowns are greyed out. The same goes for **Setup → Play**: the Alt root, scale, octave and the Swap button are greyed out until you tick **Alt**.
3. Press **Shift** with Alt off: nothing swaps, and a small note says "Alt key is off: tick Alt to use it".
4. Tick **Alt** and pick a key: Shift swaps between your key and the alt key as before.
5. Untick Alt while you're on the alt key: you go back to your main key.
6. **Chord mode** is off every time the page loads, even if it was on last time. Turn it on when you want it. Picking a preset that has a chord still turns it on.

## v1.82.53 — Sound effects in pixel art

1. Check the version reads **v1.82.53**. Play a guitar, banjo, horn or anything that sends out sound waves.
2. The little sound-wave arcs coming off the instrument are now stepped pixel arcs, not smooth lines. The same goes for the puffs off wind instruments and the band drummer's sticks.

## v1.82.52 — New mini game: Coin dive (swim to the beat, grab the coins)

**Needs the Render server redeployed** (the server now relays coin grabs).

1. Check the version reads **v1.82.52**. On a phone, go into **Practice → Start game → Ride & race → Coin dive** with a song. Or on the laptop, **Start song** → the **Water** category → **Coin dive**.
2. The venue floods within a couple of seconds and everyone lies flat, swimming.
3. Push the stick (or the arrows / WASD). You glide that way, and on **every beat** you take a stroke that surges you forward. Your arms pull round in time, and a little swirl shows behind you each stroke.
4. **DASH** (the button bottom right, or Space) lights up gold on the beat. Dash right on the beat: **PERFECT**, a big kick and +5. Off the beat: a small kick and **OFF BEAT**.
5. Coins pop in on the song's beats. They follow trails made from the song's notes that sweep across the water bar by bar, so you swim along them in time. Loud parts make **gold** coins worth more, and the drop bursts a **pink ring** of coins.
6. Grab a coin while it's fresh for full points (less once it's older), and **on the beat for double**. Coins blink before they go (about 6 beats).
7. Practice swimmers chase coins too, and a coin anyone grabs disappears.
8. Live with 2 phones: a coin one person grabs disappears on the other phone too, and only the first grab counts.
9. The laptop's stage view floods as well.
10. **Sliders:** Setup → Tuning lab → Coin dive: game speed, glide, stroke surge, water drag, top speed, the DASH on-beat window, how long coins last, coin size and grab reach.

## v1.82.51 — The computer band's drummer plays a full drum kit

1. Check the version reads **v1.82.51**. Start a song with **Auto band** on, so a drummer joins.
2. The drummer sits behind a kit: kick drum in front (red shell, white head), snare and hi-hat on the left, a rack tom on the kick, a floor tom and a crash cymbal on the right.
3. On kicks the kick drum's head flashes with a ring. On snares the left stick comes down on the snare. On hi-hats the right stick (crossed over) hits the hat, which flashes. About every 4th kick, the right stick goes out to the crash.

## v1.82.50 — Ski: one dance jump per ramp (1, 2, Super across jumps), slower, speed sliders · plucked strings start in Impact

**Dance jumps across ramps**
1. Check the version reads **v1.82.50**. Each ramp jump now gets **one** swoop, never several in a row.
2. Ramp 1 is jump 1. Flick it hard enough and a pop-up says **LAND IT: NEXT RAMP = JUMP 2**. Land cleanly and the next ramp gives swoop 2. A soft flick says **FLICK HARDER FOR JUMP 2** and the next ramp is jump 1 again.
3. Complete swoop 2 and land: **NEXT RAMP = SUPER!** The Super on the following ramp needs a really hard flick. After it, you're back to jump 1.
4. Crashing, going off the line, letting go early, or landing before you finish all send you back to jump 1.
5. When a song ends, the swoop disappears instead of staying over the results.

**Slower, and sliders for it** (Setup → Tuning lab → Ski; saved on that device)
6. Ski is a bit slower by default. The new and changed sliders:
   - **Game speed:** everything on the slope, 0.85 by default; 1 was the old speed.
   - **Top speed** and **Acceleration** (defaults lowered a little).
   - **Dance jump: slow motion:** how much time slows while a swoop is up.
   - **Dance jump: flick power for jump 2** and **for the Super**.
   - **Dance jump: extra air.**

**Plucked strings start in Impact**
7. Pick any guitar, banjo or shamisen: the mode switches to **Impact** by itself. Basses aren't included.
8. Then pick a violin, piano or anything else: it goes back to the mode you had before (e.g. Sustain). If you changed the mode yourself while on the guitar, it keeps your choice.

## v1.82.49 — Ski: clean swoops after the first, tapering from wide to skinny

1. Check the version reads **v1.82.49**. HOP off a ramp: the first swoop still has the dimmed slope, the title and the **FLICK!** label, so you learn it.
2. Flick it hard enough for the 2nd: it's just the swoop and the hand. No dimming, banner, titles, FLICK! label or hint text. The same goes for the Super.
3. Every swoop starts wide at the hand and narrows toward the end, and the line you have to stay on narrows with it.

## v1.82.48 — Ski: dance jumps (drag and flick the swoop)

1. Check the version reads **v1.82.48**. Start **Ski**. The first few ramps have a sign at the lip: **HOP AT THE END! big air = dance jumps**.
2. HOP right at the end of a ramp. As you take off, time slows and a swoop pops up: a curl with a hand in its inner end, an arrow and **FLICK!** at the open end, and **DANCE JUMP 1/3** along the bottom.
3. Put your finger on the hand (or click it with the mouse), drag it along the swoop, and flick it out of the end as hard as you can. You go higher, do a dance move, and get points. The result shows your **POWER %**.
4. A hard enough flick (100% power) brings up the **2nd** swoop: a longer curl. Get it round and out and the **SUPER 3/3** swoop comes up: a long spiral, a narrower line, and it needs a really hard flick. Too soft says **NOT HARD ENOUGH (x%)**.
5. Wander off the line and it says **OFF THE LINE**. Let go before the end and it says **FLICK IT OUT THE END!** Either way, no crash: you just land normally.
6. Roll off a ramp without hopping: you get less air (the swoop still comes up, but there's little time) and a pop-up says **HOP AT THE END = MORE AIR!**
7. On a computer, the little mouse help picture hides while a swoop is up.

If the power needed feels too hard or too easy on your phone, tell me the % you're getting and I'll tune it.

## v1.82.47 — Bumper boats: tipping at the edge, knockout saves, rounds with a shrinking pool

**Tipping at the edge**
1. Check the version reads **v1.82.47**. Start **Bumper boats** (practice with a few dancers is fine).
2. Drift slowly over the edge. Your boat slides out and tips, your character leans over, a flashing **!** appears over you, and the hint says **STEER BACK IN!**
3. Steer back toward the middle: the boat comes back level and you stay in.
4. Do it again but don't steer: you tip further and go over.
5. Drive (or BOOST) straight at the edge flat out: you go straight over with **TOO FAST!**

**Knockout saves**
6. Bump someone so they go over within 3 seconds: you get **KNOCKED OFF** points plus **🛟 +1 SAVE**, and the hint shows 🛟×1. You can hold up to 2.
7. Next time you'd go over (tipping too far or too fast), a ring bursts out, it says **🛟 SAVED!**, you're pulled back in, and the save is used up.

**Rounds**
8. The score shows the round above it (R1/3; R1/2 for short songs). The pool visibly shrinks during each round, down to under half size.
9. When the next round starts, everyone who was out is back in a boat, the pool fills back up, and the banner says **ROUND 2 OF 3**. The last round says **FINAL!**
10. The last boat floating each round gets the bonus. Points carry across all the rounds.

## v1.82.46 — Free dance Shuffle matches the game version

The Shuffle in free dance now works the same way as in the games (Keepy uppy).

1. Check the version reads **v1.82.46**. In free dance, pick **Shuffle**.
2. Move the left stick a little, or partway, in any direction. You keep doing the running man while you move around the floor, the same as in Keepy uppy.
3. Push the stick right out to the side. That's the T-step, travelling that way.
4. Let go and you're back to the running man on the spot. Pushing the stick to the top edge still does the spin.

## v1.82.45 — Floss reworked

1. Check the version reads **v1.82.45**. In free dance, pick **Silly**, then **Floss**.
2. On each beat both arms swing together to one side, low and nearly straight. The far arm goes out to the side, and the other crosses the body at hip height.
3. The body leans toward the arms while the hips and feet swing the other way, then everything swaps on the next beat.
4. Left stick left and right changes how wide the swing is. Up and down changes the speed.

## v1.82.44 — Skank: the kick is on the opposite side to the arm

1. Check the version reads **v1.82.44**. In free dance, pick **Skank** (Classic).
2. On each beat one arm swings out. The knee that comes up is on the **other** side, turned in a little but still under its own hip (not crossing under the arm).
3. The next beat swaps: the other arm out, the other knee up.

## v1.82.43 — Menu music keeps playing in practice free dance

1. Open the site and check the version reads **v1.82.43**. Tap once so the menu music starts.
2. Go into **Practice**, then tap **Free dance**. The music keeps playing at the same level while you dance.
3. Start a mini game from **Start game**. The menu music fades out for the round's song, and comes back when the round ends.

## v1.82.42 — YouTube videos always play on the Jumbotron

YouTube's embed rules say the player must be visible, at least 200 px tall, never covered, never hidden, and never played muted out of sight. YouTube songs now follow those rules everywhere.

**On the laptop (performer):**
1. Start a YouTube song in jam. The screen switches to the stage view and the video plays on the Jumbotron, about 480 x 270, with nothing drawn over it (you stand beside it, not in front).
2. Press **T**: it says "YouTube videos stay on the Jumbotron" and the video doesn't hide.
3. In **Stage & FX**, raise the Jumbotron: it stays down while the YouTube video plays.
4. Start a YouTube song from **Start song**: there's no "getting the video ready" wait any more. If an ad plays, it shows on the Jumbotron and the game waits at the start of the song until the ad is over.
5. Song search without a YouTube API key now asks for a key (Search → Add key). Pasting a link still works without one. Playlists need the key.

**On a phone:**
6. While the performer plays a YouTube video, the Jumbotron comes down even if the performer raised it, sits below the fullscreen button, and the video is at least 356 x 200.
7. You can tap the video now (YouTube's controls work). If you pause your copy, it catches back up with the performer within a few seconds.

Your own music files and the site songs don't change: they still play however the show is set up.

## v1.82.41 — Main menu music starts on the first tap

The opening song wasn't starting on phones. The first touch on a phone doesn't count as permission to play sound, so the song was blocked and then never tried again. Now every tap or key retries until it's actually playing.

1. On your phone, open the site fresh (close the tab first). Check the version reads **v1.82.41**.
2. Tap anywhere on the main menu once. **After-hours Entry** should start within a second at a normal background level.
3. Try it on a laptop too: one click on the menu should start it.
4. Tap **MUSIC OFF** and then **MUSIC ON**: it should stop and come back.
5. If it's still silent on iPhone, check the ringer switch on the side isn't set to silent.

## v1.82.40 — TV mode: a laptop on the TV, everyone on their phones

**Needs a server redeploy** (clock sync, the TV's song position, the sync check).

**Set up (beta test):**
1. Plug the laptop into the TV (HDMI) and open the performer page. Tap **📺 TV mode** on the bottom bar (or open `index.html?tv`). It goes fullscreen and remembers the setting.
2. **GO LIVE.** A **join card** appears: a QR code, the room code in big letters and the web address. Between songs it sits big in the middle of the screen so the room can scan it from the couch; during a song it moves to the corner. The mouse pointer and buttons hide after 3 seconds of no movement.
3. Everyone scans the QR code (or types the code) on their phone and joins as usual. **Phones can stay quiet**: the sound comes from the TV.
4. Once people have joined, tap **🎯 Sync check** on the join card. The TV beeps 16 times and flashes; everyone taps the big button on their phone on each beep. The TV works out how late its own sound is (TVs add a delay, especially over HDMI), saves it, and shows "Synced! The TV's sound is N ms late". Do it once per TV; it's remembered on the laptop.

**How the timing works now:** every phone measures the difference between its clock and the server's (quick pings, keeping the fastest). While a song plays in TV mode, the laptop tells the room every second which point of the song is being *heard* right now, at what server time, allowing for the laptop's own audio delay. Each phone works out the song position from that, less the TV's sound delay, so **every phone plays to the TV's sound, whatever its own network lag**, and nobody is behind because of a slow connection. (Tested with a local server: phones were within 2 ms of the TV's position, and the delay was taken off exactly.)

- Check: TV mode → go live → scan the QR code with a phone → sync check (tap along) → start a step dance round: the arrows should land on the beat you hear from the TV. If they feel early or late, run the sync check again.
- To leave TV mode: ✕ on the join card, or the TV mode button.

## v1.82.39 — "Your turn plays" only in a free dance round

- The **Your turn plays: 1. … 2. … 3. …** bar is hidden when you're just dancing on the floor. It only shows during a free dance round (the mini game where your turn in the spotlight plays those dances), live or in practice.
- Check: free dance from the floor: no turn bar. Start a free dance round: it's there.

## v1.82.38 — Cyber goth: Stomp & reach

- **Cyber goth → Stomp & reach** (it was Stomp & punch), from a new clip: a **wide, low stance**; on each beat **both arms reach up** in a V tilted to one side, then **pull down hard** with the fists to the chest as that foot **stomps** and the weight drops onto it, then the other side. The reach is quick and the pull is the hit. It's also the base of Mix it up. Right stick: arm size, and up for double time. Left stick moves you.
- Check: free dance → Cyber goth: reach up to one side, pull down with a stomp, swap.

## v1.82.37 — Shuffle's Running man side-on

- **Shuffle → Running man** is now **side-on** like the Running man dance, from a new clip, but with the shuffle's sharp timing: on the "and" a knee **snaps up** in front and holds; on the beat it **stomps down** as the standing foot slides back, and the **other leg** takes the next one. Arms loose and low, bent, a hand pumping up with the knee.
- T-step and Spin are unchanged (T-step still faces front). Mix it up's running-man bars are side-on too, and 90 / 180 turn it.
- Check: free dance → Shuffle → Running man: side-on, knees alternating with a snap and a slide.

## v1.82.36 — 90 / 180 / Spin / Twirl work again in turned dances; Skank kicks across the body

- **Fixed:** the 90, 180, Spin and Twirl buttons did nothing in dances that set their own facing (Running man side-on, Shake it facing away, the moonwalk). The dance's facing is now turned by the buttons instead of replacing them: Running man faces right, 180 faces left, 90 faces the front, and spins go round.
- **Skank → Classic**, from the new photo: on each beat a snap and a hold (the stop frame): **one arm swung out to the side**, the **other fist bent across the chest**, and **the leg on the other side kicking inward across the body** with the knee up. The first stop frame is the left arm out, then it swaps sides, with a short break between.
- Check: free dance → Running man → tap 180 then 90: it turns. Skank: arm out + fist at the chest + knee across, swapping each beat.

## v1.82.35 — Running man side-on, legs taking turns

- **Running man** (Classic and Fast) now starts **side-on, facing right**, from a new clip: on each beat one knee drives up in front while the standing foot slides back into a long stride, then that knee comes down in front and **the other leg** comes up on the next beat, so the legs alternate properly. The hands are bent up at the chest, pumping down as the knee rises. Arms pump swings the arms like running. Moonwalk is unchanged.
- Check: free dance → Running man: side-on, left knee then right knee, the feet sliding back each beat.

## v1.82.34 — Puppet dance removed

- **Puppet** is gone from free dance: it's no longer in the dance buttons, the "your turn plays" random picks, or on the ' key. (Someone on an older page still dancing it shows up fine.)
- Check: free dance: the list ends at Techno march.

## v1.82.33 — Skank (Classic) from a new clip

- **Skank → Classic** now snaps on each beat: **one arm pumps up** (bent at the elbow) as **the opposite foot kicks out**, holds, eases back, then a **short break** in a bouncy bent-knee stance with the fists by the chest, before the other side: right arm + left foot, then left arm + right foot.
- Sinks into each hit with a little bounce in the break. Left stick still moves you and up kicks higher; right stick up throws the arm higher. Windmill / Pogo / Elbows / Kicks are unchanged.
- Check: free dance → Skank → Classic: arm up + opposite kick on every beat, with a clear pause between.

## v1.82.32 — Mosh pit: dedicated headbang moments; Shake it body moves with the butt

- **Headbang is its own moment now.** Each song's mosh pit gets two **🤘 HEADBANG!** moments (16 beats each, in the middle of the two mosh pit stretches). Outside them there's no headbang meter, so the screen stays clear for moshing.
  - When one starts, the banner says **HEADBANG! ON THE BEAT**, punching stops, and the aim stick is swapped for a **BANG panel** in the same bottom-right spot: a block drops onto the red line on every beat.
  - **How to score:** tap the BANG panel (or anywhere on the floor) on a phone, or press **Space** on a computer, right as the block hits the line, once a beat. PERFECT +60, GREAT +35, GOOD +15, and a streak adds up to double. The panel says all this, and the result flashes over your head ("PERFECT BANG x5").
  - Laid out for both portrait and landscape phones (a short, wide panel in landscape), clear of the movement pad.
- **Shake it (Wiggle / Fast):** the body now rides up and down with the butt: it dips on each snap, sinks when you push the butt down with the right stick and rises when you lift it. Still no side-to-side sway.
- Check: a mosh pit round: about a quarter of the way into the song the HEADBANG moment comes up; tap on the beat and watch the points. Rotate the phone: the panel still fits. Free dance → Shake it: the body bobs with the butt.

## v1.82.31 — Mosh pit aim stick, 8-bit

- The mosh pit's **AIM · SWING** stick on phones is now pixel art like the movement pad: a red ring with a red pixel knob, the ring turning yellow while you hold it (it was a smooth glowing ball).
- The mosh score no longer sits on top of the stick: it's just above it.
- Check: phone → mosh pit round: the right stick is chunky pixels, and the score is clear of it.

## v1.82.30 — Auto band: a computer band that plays along with the song

**Needs a server redeploy** (the server passes the band on to the audience).

- **🥁 Auto band** (a new tickbox in Start a song, next to Auto key / Auto stage; it's remembered): when the song starts, its analysis now listens to the music itself too, and puts a computer band on stage with you. Everyone sees it on their stage.
  - **Who's in the band** comes from the song: a **drummer** when there's a steady kick / snare on the beat, a **bassist** when there's weight in the low end, a **guitarist** (electric when it's bright and gritty, acoustic when it's not) and/or **keys** when the middle is full. An electronic track like Deep 808 Groove gets drums and bass. The other site songs get the full band.
  - **The drummer hits with the song's real drum hits**: the analysis finds the kicks, snares and hats.
  - **Slow and fast parts:** every couple of bars is marked slow, mid or fast from how loud and how busy it is. The band follows: in slow parts the bass plays every other beat, the guitar lets chords ring for a bar and the drummer just keeps time on the hat; in fast parts the bass drives short notes and the guitar strums eighths.
  - Works for your own song files and site songs. For YouTube songs that went through practice, it uses the stored analysis (drums, bass and guitar).
  - The band leaves the stage when the song ends or is paused.
- Check: Start a song → tick Auto band → pick a site song → Start: the band appears round you, the drummer hitting with the drums, and they ease off in the quiet parts. Viewers see the same band.

## v1.82.29 — Jump on stage: viewers play an instrument between songs

**Needs a server redeploy** (the server keeps the stage list and passes the notes on).

- **🎤 Jump on stage** (a new button with Talk / Voice / Dance on the venue page): up to **3 viewers** at a time get up on stage beside the performer, holding their instrument and playing it as they go. **Everyone in the room hears them**, the performer too, each on their own instrument.
- **Your instrument:** on a phone, the play pad fills the bottom half of the screen (the same D / Space / E / 3 + circle pad as the phone instrument, with S+D). On a computer it's a panel at the bottom, and the **arrows and D / Space / E / 3** play it like the jam screen (click it first). Tap "Tap to start playing" to turn the sound on. You play in the performer's key, and it follows when they change it. Instruments, octave and the 1/2/3 banks are all there.
- **A song starting sends everyone back to the floor** ("A song's starting: back to the floor!"), and the stage stays closed until the song ends. The button shows "Stage full (3/3)" or "Stage closed (song on)" when you can't get up.
- Leave any time with **▼ Leave stage** (or the ✕ on the pad). Leaving the room takes you off stage too.
- Not in practice (there's nobody to hear you there) or during games.
- Check: two phones in a live room. One taps Jump on stage, then Tap to start playing, and plays: the other phone and the performer hear it and see them on stage. Start a song: they're sent back down.

## v1.82.28 — Phone play screen: pixel-art lit slice, S+D button back

- **The lit slice of the circle** (the part that lights up while you hold a note on the phone play screen) is pixel art now: a stepped wedge with a dithered fill and a bright edge, in the note's colour (it used to be a smooth see-through shape).
- **S+D is back:** a small **S+D** button under the tall D button on the left plays the top level (Space and D together) with one thumb. Holding D and Space together still works too.
- Check: phone → play: hold the circle, and the slice is chunky pixels. Tap S+D: the bottom bar says Zone 4 · Space+D and the notes move up.

## v1.82.27 — Instrument / Fullscreen / Setup buttons 8-bit; Use this instrument in the top bar

- The **instrument** button (top left), **Fullscreen** and **Setup** on the jam screen get the 8-bit look: Silkscreen type, square chunky borders, pixel shadows. The quick instrument menu that drops from the instrument button matches.
- In the instrument browser, **Use this instrument** is now up in the top bar next to Back (top right, beside the ✕), so it's always in reach without scrolling.
- Check: jam screen: the three buttons are pixel style. Instrument button → browse → open any instrument: "✓ Use this instrument" is top right.

## v1.82.26 — Start a song panel, 8-bit and cleaned up; a 3-button bar

1. **Start a song** (performer jam screen) is restyled in the game's 8-bit look: Silkscreen type, square chunky borders, pixel shadows.
   - **The song:** the site's own songs are in a dropdown at the top. **Music / Video / YouTube** open your own songs, videos or a YouTube search underneath; click the same one again to fold it away.
   - **The games:** a clean row of categories: No game, Crowd vote, Rhythm, Dance, Ride & race, Team, Water. Click a category to see its games and pick up to 2. A category with a picked game shows a yellow count.
   - **Only blocks the screen when you're live.** When you're not live it floats on the right with no dark cover, and the stage behind it still works.
2. **The bottom bar** is down to three buttons: **Stage & FX**, **Start song**, **Hang out**. Stage & FX opens the stage effects with a **Visual FX on the Jumbotron** button at the top (that was the FX button). The ✨ / ⏭ / 🎲 / ▶ / ▶❚❚ buttons are gone, since the song panel runs the song now.
3. **Setup** keeps the full classic master control panel as a backup, unchanged.
- Check: jam screen → Start song: pick a site song from the dropdown, open Ride & race and pick two games, Start. Not live: you can still click the stage behind the panel. Stage & FX → Visual FX opens the visual picker. M still opens Setup.

## v1.82.25 — Bumper boats is neon night

- **Bumper boats always plays in neon night:** the room goes black with lasers, and everyone (and the performer) is drawn as glowing outlines.
- **The boats are glowing neon rings** in each rider's colour, as bright as that colour goes, with a white-hot core, a glow lighting the water under them, and a bigger glow while boosting.
- **The water and room:** the floor drops away to a black void with a neon grid running off into the dark and pink/cyan sparks. The pool is deep dark-blue water with glints, a pulsing cyan rim and a pink outer ring, and its underside is traced in pink. The waterfall drips are cyan and pink, splashes flash neon, and the OUT raft is a dark plank edged in neon pink.
- The performer's own boats view gets the same dark water, glowing rims and neon rings.
- Check: start a bumper boats round (practice or a show). Neon night switches on for the round and off after.

## v1.82.24 — Chill music carries on into practice; Queue Lights after After-hours Entry

- The front-page music keeps playing when you go into **Practice** and walk around the dance floor. It fades out when a practice round or game starts and comes back when it's over.
- When **After-hours Entry** finishes, it moves on to **Queue Lights**, then back again (it used to loop the one song).
- Check: click on the front page (music starts), go into Practice: it carries on. Start a round: it fades out. Finish: it comes back. Leave it running to the end of the song: Queue Lights comes on.

## v1.82.23 — Faded SPACE / D / E / 3 keys gone from the jam screen

- The row of faded SPACE, D, E, 3 key hints above the stage on the performer's PC jam screen is gone. The keys still work.
- Check: open jam mode on a PC: no faded key row.

## v1.82.22 — No Next Song popup at the end of a song

- When a song or backing track finishes on the performer page, the **Next Song** picker no longer pops up over the screen. You just get the small "Song ended" notice. The picker still opens from its button whenever you want it.
- Check: let a song play to the end on the performer page. No popup, just the notice.

## v1.82.21 — Refresh lands on the front page; menu music at a normal level

- **Refreshing goes to the front page.** The Practice button used to put `?practice` in the address, so every refresh after that jumped straight onto the dance floor. It doesn't any more, and an address left with a bare `?practice` from before is cleaned up on load and stays on the front page. Links with extra flags (tuning lab, test drives, the host's embed) still go straight in.
- **Menu music:** no more very quiet start and slow 10-second swell. It comes in at a normal background level with a 1-second fade, and still fades out when you leave the menus.
- Browsers don't allow sound until you've clicked, tapped or pressed a key on the page, so the music starts on your first click or tap on the front page.
- Check: open the venue fresh (even an old `…?practice` address): you're on the front page. Click anywhere: the music is at a comfortable level within about a second. Go into Practice, then refresh: you're back on the front page.

## v1.82.20 — Emote wheel; Shake it butt on the right stick; no dance help text

**Needs a server redeploy** (the server has to accept the new emotes).

1. **Emote wheel:** a button in the bottom-right corner (a smiley) opens a ring of 10 emotes: Hearts, Big heart, Clap, !, Confused, Happy, Excited, Wow, OMG, Surprised. Click one, or press **E** to open it and **1–0** to pick. Esc or a click outside closes it.
   - Each new emote pops a pixel icon up over your head (a face, a red "!", or a WOW / OMG speech bubble), with its own pose: Happy bounces, Excited hops with fists up and sparkles, ! jumps startled, Confused scratches the head with a "?", Wow flings the arms up, OMG puts the hands on the cheeks, Surprised jolts back. Each has a little sound.
   - The hearts / big heart / clap / whistle buttons and their keys (E R Y U) are gone from the bar; the wheel replaces them. Jump, spin and twirl stay as buttons (Q T G).
   - The performer screen shows the new emotes on people, and the crowd bots use some of them.
2. **Shake it (Wiggle / Fast):** the body stays steady (no sway, no bounce); only the butt shakes left and right to the beat. The **right stick moves the butt itself**: left, right, up, down. Let go and it shakes on its own again. Drop it no longer sways the body either, and its right stick moves the butt too.
3. **Free dance help text** under the character is gone.
- Check: press E, pick each emote and watch it on yourself and on the performer screen. Free dance → Shake it: the body holds still and the butt follows the right stick.

## v1.82.19 — Moonwalk side-on; performer screen shows turned dances

- **Moonwalk** starts side-on, facing right, and glides backwards to the left. After 4 beats it turns to face left and glides back to the right, so it's always moving backwards.
- Fixed: a leaning body facing left was drawn facing right. That affected the moonwalk and any other dance that leans while facing left.
- **Performer screen:** dances that turn you (Shake it facing away, the moonwalk side-on, the shuffle spin) now show the same way on the big screen. Before, everyone there faced front.
- Check: free dance → Running man → Moonwalk. You face right and slide left for 4 beats, then face left and slide right. Watch it on the performer screen too, along with Shake it from behind.

## v1.82.18 — Shake it: Drop it turned round, popping and dropping low

- **Drop it** now matches the reference clip: you turn your back to the crowd, stand with your feet wide, and bend over with your hands on your thighs. The butt pops down and up every half beat, the hips tilt to one side then the other each beat, and on beat 4 you drop right down low with the knees out wide, then come back up.
- Right stick: up = stand taller, down = squat lower, sideways = pop harder. It no longer triggers the named moves or throws the arms up in Drop it. Left stick: move around the floor.
- The squat comes from **bending the knees**: the feet stay at hip width and the knees push out to the sides as you sink, instead of the legs spreading apart. Wiggle and Fast squat the same way.
- **The butt shows from behind:** in Wiggle, Drop it and Fast you get two rounded cheeks in your trouser colour, wider than the hips, with a crease. They get bigger the lower you squat, and one cheek bounces up on each pop or shake. (Long dresses don't get it.)
- Hands up is unchanged.
- Check: free dance → Shake it → Drop it. You face away, pop on every half beat and drop low on the 4 with the knees bending out. Push the right stick down and you stay lower all the time. The butt is clearly visible and bouncing. Watch another player do it on the performer screen too.

## v1.82.17 — Shake it: Wiggle / Fast turned round
- Wiggle and Fast turn you round, bent forward with your hands on your knees, shaking your butt side to side on the beat. Right stick sets the butt level (up taller, down squat, sideways shake harder). Left stick moves you.

## v1.82.16 — Free dance keys
- WASD moves you straight away on a tap and eases out to the edge the longer you hold. Smaller Shuffle dead zone.

## v1.82.15 — Fishing / boats tuning sliders
- New Fishing and Bumper boats sections in the tuning panel (paddle rise, fall, drag, bounce, size, catch speed, drain, fish speed, and more). No line tension any more: the reel just spins. The catch fills quicker and you lose the fish in about 5 s if it's out of the paddle. In Shuffle, holding up or down walks you up or down.

## v1.82.14 — Hair keeps its sides through turns; rod held in both hands
- Ponytails, side tails and braids go round behind the head as you turn, instead of flipping sides. Anglers hold the rod in both hands.

## v1.82.13 — Brighter Jumbotron visuals
- The visualizer on the Jumbotron gets a brightness boost and a glow pass, so it reads from across the room.

## v1.82.12 — Performer jam screen tidied
- The faded keypad and the visualizer name are gone from the performer's jam screen.

## v1.82.11 — Fishing: mouse lined up with the box
- On PC the paddle sits exactly under your mouse inside the box. The glow goes green on any touch of the fish. The net strip sits under the box.

## v1.82.10 — Shuffle spin
- The spin is a T-step stomp in place, steered by circling the left stick. The T-step no longer slides on its own.

## v1.82.9 — Shuffle on the stick
- Stick left or right: face front and T-step that way, slower near the middle. Push to the top edge for the turnaround spin; bring the stick down again to re-arm it.

## v1.82.8 — Menu music
- "After-hours Entry" plays on the menus, starting very low, swelling to a low background level, and fading out when you leave. Toggle on the menu.

## v1.82.7 — Test hairs
- Test hairs 1-3 from Assets/Hair, recoloured to the player's hair colour.

## v1.82.6 — Fishing paddle physics; CPU karts and boost pads
- The paddle falls on its own, rises while you reel (click and hold), and bounces softly off the box sides. Phone: two-bar pad (top half reels, bottom half lets go, left/right moves the paddle). More time to catch. CPU karts route round boost pads that would push them backwards.

## v1.82.5 — Step dance Hard eased
- Hard sits between Normal and Expert again.

## v1.82.4 — Fishing reel box
- Fish swim inside the box and you keep the paddle on them. Free dance keys ease out; no stuck limbs after leaving a dance.

## v1.82.3 — Ski follow view by points
- The ski camera ranks and follows skiers by points, showing how far ahead or back they are.

## v1.82.2 — Free dance: watch the middle dancer big; 8-bit fishing & boats; boats rebalanced

**Needs a server redeploy** (the server bots follow the new bumper boats pool size).

1. **Free dance spotlight, watching:** whoever's in the middle is now shown as big as on your own turn, and the camera frames them in the space above the planner. Everyone else is right out at the edges and behind, slowly shuffling round the circle.
2. **Planner:** a new **▼ WATCH** button hides it so you can just watch. A small **▲ PLAN MOVES · your turn in 0:42** tab at the bottom brings it back. It opens again by itself after your turn. On a PC the planner is only as tall as it needs to be.
3. **PC zoom:** free dance starts at 150% on a computer, and so does the dance floor when you first load. Your own zoom choice is still remembered.
4. **WASD in free dance:** a tap just sways you a touch. Hold it and you slowly start to travel, up to half walking pace. The stick still works the old way.
5. **The leftover "CAST" tag** (from fishing) no longer hangs about after the game.
6. **8-bit pass on fishing and bumper boats:** every oval, ring, line, glow, gradient, fish, net, reel and boat is now drawn in whole pixels, on the venue and the performer screen. The CAST / NET and BOOST buttons are chunky pixel buttons, and BOOST refills from the bottom in pixel bands.
7. **Bumper boats:**
   - BOOST is gentler (about two-thirds the kick) and takes 4.5 s to refill (was 2.2 s).
   - The pool drains over the whole game: water pours off the rim in streams of drips, and it shrinks to 40% by the end (it used to stop shrinking after 80 s).
   - The last boat floating wins ("🏆 YOU WIN!") and can't go over any more, so a round can't end with everyone out.
   - Once you're out, the stick and BOOST button hide while you watch from the raft.

## v1.82.1 — Fishing: bamboo reel bar

1. **The reel panel** now looks like Stardew Valley's fishing bar turned on its side: a bamboo frame round two strips of water, a green catch box, and the fish glowing when it's in the box while you reel.
2. **Bottom bar renamed:** the top bar is "▲ REEL" and the bottom bar is "▼ SWAY · NO REEL" (it was SLACK). Same controls: up reels, down sways without reeling. Hints and the help card say the same.
3. **Catch meter and line tension:** the catch meter is a bamboo tube underneath that fills green. Line tension is the ring round the reel at its end; it flashes red with "SNAP!" when it's about to break, and the handle spins while you reel.
4. **Fish** have a dark outline so pale ones (the minnow) stand out on the water.

## v1.82.0 — 2-parters (Ice rink → Ski, Fishing → Bumper boats), and two new games

**Needs a server redeploy** (new modes, scores carry over between the two halves, server bots play the new games).

1. **2-parters in the game picker** (performer, Start a song): *Ice rink ➜ Ski* and *Fishing ➜ Bumper boats*. Each takes the whole song: part 1, then part 2 takes over around the middle (on the drop if there is one near the middle, otherwise on a bar or a part change). There's no results screen in between, and points carry on into part 2. Results come at the end.
2. **Transitions** (every player's screen): Ice ➜ Ski freezes the rink, tilts it up into a slope, snows it into a white-out, and clears when the mountain is ready. Fishing ➜ Boats breaks the dance floor into tiles that fall away into the dark, and the pool rises up floating. A small card says "Part 2 · your points carry on" with the countdown.
3. **Fishing** (also on its own in the picker, and in Practice):
   - A pool opens in the middle of the floor and everyone stands round the edge.
   - CAST (Space / tap), then wait for the bite.
   - **Reel:** the two joined bars are your stick. UP (top bar) reels in, DOWN (bottom bar) gives slack, and left/right sway the box to stay on the fish. Reeling on the fish fills the green catch meter. Reeling off the fish, or a big fish fighting, pulls the LINE meter up, and full = SNAP. Slack lets the line relax but the fish starts getting away.
   - **Net:** fill the meter and a net swings left and right over the fish. Tap NET when it's on it (two tries, the second faster; dead centre = PERFECT NET ×1.5).
   - Fish: Minnow 60, Perch 120, Bass 220, Pike 380, Golden koi 650. The big ones bite in the drop / chorus / finale.
   - You can walk round the edge with the stick while you're not fishing.
4. **Bumper boats** (also on its own, and in Practice):
   - The floor is gone and the pool floats.
   - Steer with the stick / WASD, and BOOST (Space / tap; it refills) to ram.
   - Bumps bounce both boats. Near the edge the water pushes you back, so it takes a real hit (or a boost) to go over.
   - Over the edge = out till the end of the round, sat on the raft at the bottom.
   - Points: staying afloat (8 a second), hard bumps / rams, **knocking someone off** (+300 if you hit them in the 3 s before they fell), and **LAST BOAT FLOATING** (+500).
   - The pool slowly shrinks (to just over half size by 80 s) so it always ends.
5. **Performer screen:** shows the pool with everyone's fishing lines, and for boats the void, the floating pool and a coloured bumper ring round each player.
6. **Bots:** the room-fill bots stand round the pool and fish, or drift round in boats and sometimes get knocked off. Practice dancers do the same.

To test the hand-over without a whole song: in Practice pick Fishing, then Bumper boats, to see each half. The 2-parter itself runs from the performer's game picker.

## v1.81.99 — Mosh pit: aim and swing on the beat; practice bots move again

1. **Twin-stick punching:** hold the right stick (phone) toward someone and you swing that way on every beat. A cone shows where you're aiming, and a ring closes in on each beat. Anyone inside the cone gets a PUNCH; dead centre is a SMASH (worth more). Swinging at nothing is a MISS and resets your streak, and landing swings in a row builds a multiplier. On a PC, hold the mouse button and point at someone, or aim with I J K L. Flicking and windmilling no longer score.
2. **HEADBANG box** (the BANG meter) now says what it is ("HEADBANG · tap as it hits"). It sits above the punch stick on a tall phone screen and beside it on a wide one, so it no longer covers the stick.
3. **Bots:** the practice dancers in the games menu now move and play again in the mosh pit, keepy uppy, walk race, half pipe, ski and the rink. Before, they only moved during a practice song, so they stood still.

## v1.81.98 — Ski: lower top speed, less slowdown on slants

1. **Top speed** pointing straight down is about 20% lower (185, was 230), so it stays controllable.
2. **Slants:** skiing across the slope keeps much more speed. A 45° slant now cruises at about 85% of top speed (was about 70%), and a steep 60° slant at about 70% (was under half). The extra drag from carving is also lighter. Pointing fully sideways still brings you to a stop.

## v1.81.97 — Keepy uppy buttons in the bottom-right corner

1. **Keepy uppy on a phone:** JUMP sits in the bottom-right corner, level with the stick on the left, with SPIN above TWIRL just to its left. They no longer float halfway up the right side over the dancers.
2. **On a PC** the same layout, slightly smaller (Space, Q and E still work).

## v1.81.96 — Triples, a circular hair windmill, T-step faces front

1. **Ice free dance triples:** every third double (once the cascades start) gets a third dot in the middle of its line, a beat after the first tap. The pulse runs through it: tap, tap, tap. Your skater keeps flowing through the middle.
2. **Hair windmill** (Headbang): the hair now whips right round the head in a full circle (right, down over the face, left, up) with a fainter trail behind, while the head and body circle with it. Also on the performer's view.
3. **T-step** (Shuffle, and Keepy uppy's stick-out-sideways move) always faces the crowd while it travels; it no longer turns to walk sideways. Spins and deliberate 90 / 180 turns still work.

## v1.81.95 — Ice free dance: connected doubles that pulse and cascade

1. Each double's line is drawn in its first move's colour. Once its first target's beat comes, a **pulse runs over the line** and lands on the second target right on its beat: tap the second one as the pulse arrives (no tracing).
2. The first two doubles come on their own. After that they **cascade**: a second double starts a beat after the first, so two are in flight at once. Then there's a short breather before the next pair.

## v1.81.94 — Ice jumps: crouch & jump with the stick; spins fixed

1. **No more slider.** At a big jump (or the axel), pull the stick back and your skater crouches (deeper the further you pull), then shoot it forward to jump. Keyboard: hold ↓ to crouch, tap ↑ to jump. Let go without pushing forward and you stand back up. Height = pumped speed × how deep you crouched.
2. The stick glows **↓ CROUCH**, then **↑ JUMP!**, and the prompt says NOW SHOOT IT FORWARD!
3. A jump you did early no longer shows "BIG JUMP IN 1" again afterwards.
4. **Spins and jumps** turn through the front, three-quarter and back views only. The side-on frames dropped the arms and the leg, which broke the low (sit) spin; now the leg-out position shows all the way round.

## v1.81.93 — Ice free dance: doubles only

1. The free dance pad now only has **doubles**: two targets joined by a line. Tap the first as its ring closes, then the second 2 beats later. No tracing the line. A new double comes every 4 beats.
2. Your skater strikes the first move, flows towards the second while you wait, and strikes it when you hit the second target.
3. Hit both halves of every double for FLAWLESS ROUTINE.

## v1.81.92 — Pump meter freezes when the flick ring comes up

1. Mash to pump up speed before a big jump (or in the build before the axel). The moment the pull-back ring appears, the speed meter stops draining and holds where you got it, so you can take your time pulling back and flicking without losing height.

## v1.81.91 — Big jumps: speed only, longer flick zone

1. **Big jumps don't care about the beat:** height is just how fast you pumped × how far you pulled back. The prompt says PULL BACK & FLICK, any time.
2. The ring is up much longer for a big jump: **4 beats before to 4 beats after** the moment.
3. The ring's slot is taller: you pull further down for a full-strength jump.
4. The axel on the drop still keeps its (gentle) beat timing.

## v1.81.90 — Ice jumps: more time to pull and flick, slow jumps on the beat

1. The flick ring now comes up **2.5 beats before** the jump moment and stays **2.5 beats after** (it was 1 before, 1.5 after), so there's time to pull back and let go. Timing is judged in beats: PERFECT within about a third of a beat, GREAT about two thirds, GOOD about a beat.
2. Pumping runs for the 8 beats before the ring appears.
3. The jump is much slower: you hang in the air for 3 to 4 beats (higher jumps stay up longer) and always land right on a beat. You go higher, the turns spread over the whole flight, and your arms flare out on every beat in the air. The practice skaters jump slow too.

## v1.81.89 — Ice free dance = a target routine; Target Dance Normal eased

1. **Ice free dance:** your skater stops on the spot and a target pad opens (bottom of the screen). Each target is the next move of a little ice-dance routine (ARMS UP, REACH LEFT/RIGHT, SWAN, LUNGE LEFT/RIGHT, CROSS), sitting where that move points. Tap it as its ring closes and your skater strikes the move: PERFECT is crisp, GOOD wobbles, a miss stumbles. Every few moves there's a swoop: tap, keep your finger on the ball, and the skater flows into the next move. Hit every one for **FLAWLESS ROUTINE +300**. Everyone sees the moves.
2. **Target Dance on Normal** is easier: at least a beat between targets (no more half-beat targets), a beat of breathing room after each swoop, and each target appears near the last one. Hard keeps half a beat; Expert is unchanged.

## v1.81.88 — Ice routine: pump & flick jumps, sit spin and camel spin

1. **Jumps (big moves and the axel):** in the run-up (the 6 beats before a big jump, or the whole BUILD SPEED part before the axel), **MASH** TAP / SPACE. Your click speed fills the speed meter, which drains when you stop. Then a ring appears in the middle of the screen: **pull it back and let go (flick)** to jump. On PC, hold ↓ and let go, or drag the ring with the mouse. Height = pumped speed × how far you pulled × timing. The axel becomes SINGLE / DOUBLE / TRIPLE by height (too low = fall).
2. **Biggest jump:** whoever jumps highest at that moment gets **BIGGEST JUMP +250**.
3. **Long spins:** circle the stick to wind up. Once it says **LEG OUT**, stop circling and hold the stick:
   - 1st long spin = **SIT SPIN**: hold ↓. You sink low on a bent leg with the other leg straight out.
   - 2nd long spin = **CAMEL SPIN**: hold ← or →. You lean over with your leg stretched out behind.
   Holding the position keeps you spinning and doubles the points per turn; holding it to the end scores a bonus. Everyone sees the position.

## v1.81.87 — Ice routine: every part says what to do (and it's not all tapping)

1. **Instruction cards:** about 3 beats before each part starts (and for its first couple of beats), a big card shows the part's name, one line on what to do, and an IN 3 / IN 2 / GO! countdown. A big move gets its own card 4 beats ahead.
2. **Intro = copy the moves:** an arrow shows (↑ ARMS UP, ↓ CROSS, ← ARABESQUE, → PRESENT). Flick the stick / arrow keys that way on the beat, and your skater strikes the move. The wrong way is a miss.
3. **Glide = nothing to press:** just skate together. The prompt says SKATE TOGETHER and how many beats until the next big move or part. The constant stroke-tapping is gone.
4. **Big move = HOLD:** "BIG MOVE IN 3, 2, 1", then hold TAP / SPACE as the ring closes and keep holding for the spiral (a fill bar shows it). Points come from your timing and how long you held. Big moves are marked in yellow on the timeline.
5. Spin (circle the stick), free dance (move the stick), build (press every beat), axel (JUMP IN 3, 2, 1) and finale (POSE IN 3, 2, 1) all count down too.
6. The timeline label shows what's next ("next: LONG SPIN in 6").

## v1.81.86 — Ice routine: circle to spin, and the objective always lit

1. **Long spin:** the left stick glows with a flashing **SPIN ↻** tag next to it until you start circling it (or the arrow keys). The faster you go round, the faster you spin and the more each turn is worth (FAST SPIN pops past full speed). Still spinning at the end scores a bonus by your speed. Holding Space also spins on a keyboard.
2. **The objective is always lit:** whatever scores right now glows with a tag beside it. The stick says SPIN ↻ / DANCE. The button says TAP, BIG MOVE!, FASTER!, JUMP! or POSE!, and brightens as the beat ring closes.
3. On a computer the button shows as a **SPACE** key (still clickable); on a phone it's **TAP**.

## v1.81.85 — Ice rink: a figure skating routine

The ice rink is now a routine planned from the song's analysis (the roller rink is unchanged). Everyone skates the same path round the rink in formation, in time with the music. A timeline across the top shows the parts, and a prompt at the bottom says what to do now. Space on a keyboard; the TAP button on a phone.

1. **Intro:** a preset dance on the ice (Arms up, Arabesque, Swan, Present, Cross, Reach), one move every 2 beats. Tap as the ring closes on each.
2. **Glide:** skate the path with everyone. Tap every 2 beats to stroke. On the song's big moments, **BIG MOVE!** asks for a spiral (arms out, leg up), worth more.
3. **Spin** (in a calm part like a breakdown or bridge): hold the button to spin faster and faster. Keep it held to the end for PERFECT SPIN.
4. **Free dance** (a chorus or solo): you dance the Two-step on the ice. The stick / arrows move your arms, the move changes every 8 beats, and Space on the beat twirls.
5. **Build speed** (16 beats before the drop): tap every beat to fill the speed meter (left).
6. **Axel** (on the drop): jump right on the beat. Speed decides SINGLE, DOUBLE or TRIPLE (triple needs a full meter and a GREAT or better). Miss it and you fall.
7. **Finale:** strike the final pose on the last beat. **BRAVO!**
8. Everyone sees each other's spins and jumps turning round, the free dance, and the poses. So does the performer's view.

Timing: PERFECT within 45 ms, GREAT 90, GOOD 140. A streak adds up to double points.

## v1.81.84 — Ski jump: 70s dance moves instead of tricks

1. In the air in Ski, the three trick buttons are now 70s dance moves (same keys/clicks, same points and timing):
   - **⬅ Sinking Swim**: pinch your nose, wave the other hand up, shimmy down like you're going under
   - **⬆ YMCA**: spells Y, M, C, A with your arms
   - **➡ Disco Point**: the Saturday Night Fever point, up to the side then down across, hand on hip
2. No more spinning skis or flipping. You face the crowd while you do the move, and everyone else sees your arms doing it.
3. Combos, the repeat penalty and the trick mouse guide all work the same with the new moves.

## v1.81.83 — Mosh pit: headbang

1. In the mosh pit (and the circle pit), a little BANG track sits bottom right: a white dot races up and down (with a slight sway), hitting the red line on every beat.
2. Press BANG right as it hits (Space or B on a keyboard, or tap the track). PERFECT is a tight window (40 ms by default, "Headbang perfect window" in the tuning lab), then GREAT and GOOD; too far off is a MISS and breaks your streak. One bang per beat, so mashing doesn't help.
3. A good bang plays the Headbang dance for a couple of beats, and everyone sees it. Streaks add up to double points.

## v1.81.82 — Keepy uppy: locked in a shuffle

1. Start Keepy uppy. Your dancer shuffles the whole game (running man), standing still or moving. Everyone else sees it too.
2. Push the stick all the way out to the side (or hold left/right on a keyboard): they T-step sideways that way.
3. New SPIN and TWIRL buttons above JUMP (Q and E on a keyboard) spin you round, and everyone sees it.
4. The camera shows the whole dance floor again (no 150% zoom); the calmer move speed on PC stays.

## v1.81.81 — Free dance looks the same on everyone's screen

**Needs a server redeploy on Render** (the server now passes spins along).

1. Two phones in free dance. On one, spin (the spin move, then keep swinging the right stick): the other phone sees them spin round too, through all the facings, for as long as they keep it going.
2. Turn round or quarter-turn (90/180), or hold an arm out: the other phone now shows it. These were being dropped on arrival before.
3. Wiggle the dots: on the other phone the moves glide smoothly instead of jumping about 10 times a second.

## v1.81.80 — Keepy uppy on PC: calmer speed, 150% zoom

1. Play Keepy uppy on a computer. It starts zoomed to 150% with the camera following you, and walking is about a third of the old speed on a wide screen, so it feels like the phone version.
2. Phones are unchanged (100%). The zoom +/- in practice still works and remembers your choice.

## v1.81.79 — Abs feather turns with the hat

1. Put on Abs and keep pressing rotate. The feather goes round the head like it's really attached: front right, then behind the dome (just the tip peeking over) as you turn right, across the back, round the near side, and back to the front.
2. Paint layers can now have a drawing for each of the 8 turns (hat:15|d0 to |d7), drawn exactly as it should look on screen.

## v1.81.78 — Painted hats keep their sides when you turn

1. Put on the Abs hat and turn the character with the rotate buttons. The white feather stays on the same side through front, front-left and front-right, and through back, back-left and back-right. It no longer jumps across when you turn slightly.

## v1.81.77 — Stage: 8-bit glow, lasers, banner and Go live

1. Jam in Stage view and play a note: the pink glow behind you is now stepped pixel rings, not a smooth circle.
2. Turn on Lasers (Show → Extras): the beams are runs of square pixels.
3. Lower the Banner with the screen down: the fringe along the bottom is pixel teeth, and the banner hangs below the buttons in the top-left corner and clear of the key panel. The UNHOLY KEYS wall sign no longer peeks out cut off above the screen.
4. The Go live button (top right in jam) is square and pixel-font, with a hard shadow and a pixel dot (blinking red while you're live) in place of the 🔴 emoji.

## v1.81.76 — Abs hat at every angle

1. Put on the Abs hat and turn the character all the way round in the maker. From the side the hat covers the head, brim included, with no hair poking through the top. From the back it's mirrored, with no front shine.
2. Hats can now carry their own side and back drawings (hat:15|v1 and hat:15|v2 in the shipped pixels); other hats still work them out from the front.

## v1.81.75 — Abs hat cleanup

1. Put on the Abs hat: no stray white pixel off to the left, and no dark band cutting down across the face and shoulder.

## v1.81.74 — Character maker: arrows stay put

1. Open the character maker and click through Hats, Hair, Tops etc. with the ▶ arrow. The arrow no longer moves as the names change length, so you can keep clicking in the same spot. Long names shrink a little to fit.

## v1.81.73 — New hat: "Abs" (placeholder name)

1. Open Character → Hat and go to the last one, **Abs**: your new grey-and-white hat from the graphics lab.
2. Police cap still looks like the police cap.

## v1.81.72 — Ski on PC: big mouse guide, cleaner controls

1. On a computer, once you're moving, a big pixel mouse sits above the trick buttons: the left button reads **HOP or TRICK**, the right reads **NEXT TRICK**. Nothing else around it.
2. The trick buttons show just their names (no arrows), and there's no HOP button on the right. On phones, the HOP button and arrows are unchanged.

## v1.81.71 — Ski: no more CUT +25

1. Hop and swing round to a new line: no "CUT +25" pop-up and no points. You still keep your speed through the turn.

## v1.81.70 — Ski: trick combo bonus

1. Take a ramp, do a trick, right-click to switch, do a different trick, and land clean: **TRICK COMBO! +200** (on top of each trick's own points).
2. Three different tricks in one jump: **TRIPLE COMBO! +400**. The same trick twice doesn't count, and if you're still mid-trick when you land it's a wipeout with no bonus.

## v1.81.69 — Ski: hop over trees, small boost out of a swoop

1. Hop and pass over a tree while you're properly up in the air: no crash. Clipping a tree right at take-off or just as you land still crashes you.
2. Come out of a swoop: you get a small burst of speed (a puff of snow at the exit) that carries for about a second before settling back to normal.

## v1.81.68 — Ski: "HOP IN! +300" arrows on the first two divots

1. Start a Ski round. The first two flag divots at the top each have a bouncing yellow arrow pointing into the start of the groove, with a **HOP IN! +300** label.
2. Each arrow disappears once you've passed that flag (or while you're swooping). The divots after those have no arrow.

## v1.81.67 — Ski: mouse guide on PC

1. Play Ski on a computer. Once you're moving, the line of text above the trick buttons is replaced by a pixel mouse: **left = HOP (in the air: trick)**, **right = NEXT TRICK**, with "point to steer · land in a divot to swoop" under it.
2. In the air the left label lights up yellow. On a phone you still get the old text hints.

## v1.81.66 — Pixel icons in game banners

1. Crash into a tree or rock in Ski: the banner shows a pixel-art burst next to TREE! / ROCK!, not the phone's 💥 emoji.
2. Check the other game banners too (Kart flag, Capture the flag, Dance walk race, Keepy uppy, Mosh pit, Wall of death, Circle pit, Bail/Tripped, Finished): every icon should be pixel art.

## v1.81.65 — Voice room: one mic opens voice for everyone

**Needs a server redeploy on Render** (the server now tracks who has their mic on).

1. Open the room on two or three phones/tabs. Nobody has voice yet.
2. On one phone, tap the small 🎙 Voice button. Every other phone should show a big glowing **🎙 TAP TO TALK** button at the top and start hearing that person straight away, with no tap needed.
3. Tap **TAP TO TALK** on a second phone: it turns green (**MIC ON · TAP TO MUTE**) and both talkers hear each other. Tap again to go back to listening; you keep hearing the others.
4. Up to 8 people can have their mic on at once. A 9th sees **VOICE FULL · LISTENING** for a few seconds and keeps hearing everyone.
5. Someone who joins the room after voice is open starts listening as soon as they arrive.
6. During a song the big button reads **MIC OFF FOR THE SONG**, and it is hidden during games and in practice.

## v1.81.64 — Performer listens to voice automatically; no mic = listen only

- **Performer:** going live joins voice as a **listener**: you hear anyone who joins voice, and no mic is asked for. The button reads "🎧 Listening · tap for mic". Tap it to turn your mic on; tap again to go back to listening. Also after a reconnect.
- **No mic, or mic permission refused** (anyone): you stay in voice and listen ("🎧 Listening (no mic)"), instead of being thrown out.
- Tested: a listen-only player hears a player who joins with a mic.

## v1.81.63 — CTF: smaller video on the floor

- **CTF and Kart flag:** the video on the arena floor is about half the size it was: about 4 tiles wide in CTF, 5.5 in Kart flag (was 9–12). The performer and platform stand just above it, clear of the picture.
- **Performer screen:** your copy is still enlarged so you can read the lyrics.

## v1.81.62 — Voice you can actually hear; karts on the performer's Kart flag map

- **Voice:**
  - **Relay fallback:** it now falls back to free public relay servers when two devices can't connect directly (mobile data, strict home routers). Before, it only tried a direct link, so someone could light up as talking (that signal goes through the game server) while their sound never arrived.
  - **Retries:** a failed link retries up to 3 times instead of going quiet for good.
  - **Blocked playback:** if the browser blocks the sound until you tap, it starts on your next tap or key press.
  - **Status:** hover the performer's 🎙 button to see each person: ✓ connected, … connecting, ✕ retrying.
- **Kart flag, performer screen:** everyone is drawn in their kart, in team colours, pointing the way they're going. Before, they were people walking, because the kart drawing needed a race to be running and quietly failed.
- Check: join voice from two phones on mobile data and talk between songs; play Kart flag live and look at the performer's map.

## v1.81.61 — Rhythm games: notes use the whole pad again

Measured with a chart lab on two structured test songs (100 and 128 BPM, intro/verse/chorus/breakdown/chorus/outro), every game and every level, from audio and from the stored analysis YouTube songs use (both gave the same results).

**What was wrong**
- **"Leftmost lane wins":** whenever a double or a held lane was trimmed to one arrow, the leftmost was kept. Before: arrows on Easy 67% left; 4 keys on Easy 71% left.
- **4 keys:** the lane came from the beat number (beats 1 and 3 on the left two keys, 2 and 4 on the right two), and the chart's own lanes were thrown away. Whenever beats 2 and 4 were thinned out (quiet parts on Normal, verses on Easy), every note landed on the left. This is the Dip problem.
- **Note highway:** it walks up or down the keys from the chart's lane, so the left bias dragged it left: 70–82% on the left, and the far-right key got 0–5%.
- **Long one-sided stretches:** up to 21 notes in a row on one side.
- **Normal choruses** were no busier than the verses.

**Now**
- Trimming keeps a fair, varied lane. The 4-key highway uses the chart's flowing lanes, and Normal gets at most one chord a bar.
- After 6 notes on one side, the next is mirrored to the other side (arrows and 4 keys). The Note highway heads back across after 6 on one half of the keyboard.
- Normal gets one more off-beat note per bar in the loud parts.

**After (100 / 128 BPM)**
- Arrows and 4 keys: 44–55% left at every level, the longest one-sided run is 6–7 notes, and 5–24% repeat the lane before.
- Note highway: keys used symmetrically around the middle, at every level.
- Normal at 128 BPM: chorus 1.25 notes per beat vs verse 0.81.
- Check: Dip on Normal, 4 keys and Note highway; the notes should move across the whole pad.

## v1.81.60 — Skip timer works while the song is still loading

- **Practice, Skip timer:** it now works from the moment the countdown card appears. Before, it did nothing until the song's steps had loaded, which for a YouTube song can take several seconds. If the steps are still loading it shows "Starting…" and starts the round as soon as they're ready.
- Tested: pressing Skip straight after Start (steps still loading) → "Starting…" → the round started within 2.5 s.

## v1.81.59 — Ski: repeat penalty is 10%, floor 50%

- The same trick again is worth **10%** less each time (was 25%): ×0.9, ×0.81, ×0.73…, never below **×0.5** (was ×0.2). Swapping tricks still lets the others recover.

## v1.81.58 — Ski: swoop tiers and the flag streak

- **Hop into a divot (HOP SWOOP)** is worth more than **riding into one on the snow (SWOOP)**, which is worth more than passing the flag outside its divot. Each swoop also scores the flag.
  - Hop swoop: flag + 300
  - Ski swoop: flag + 150. This is new: riding into the top of a divot without hopping now swoops you too.
  - Outside the divot: the flag only
- **Flag streak:** each flag passed on the right side adds ×0.1 to the bonus on flag and swoop points (FLAG +100, ×1.1 +110, ×1.2 +120…). A wrong-side flag or a crash ends the streak. The label shows the multiplier.
- Measured with the auto-skier: FLAG +100 → ×1.1 +110 → ×1.2 +120 → SWOOP ×1.3 +195.

## v1.81.57 — Ski: mix up your tricks

- **The same trick again is worth less:** ×0.75 each time, not below ×0.2. The points label shows it, e.g. "Backflip ×0.56 +629".
- **Doing a different trick lets the others recover** by half a step each, so swapping between 360, Backflip and Daffy keeps tricks near full points.
- It resets each round.
- Measured: repeating Backflip went ×0.75 → ×0.56 → ×0.42.

## v1.81.56 — Ski: flags side by side only judge the nearest one

- **Paired slalom flags** (two flags at about the same height, within 60): only the flag you're nearest when you pass that line counts. Before, passing one flag of a pair scored "WRONG SIDE" on the other, because you were out of its range.
- **Bot / auto line:** goes between a pair that faces each other. For a pair facing away, it goes round the flag nearer its line, and it passes every flag on its arrow side, not through the pole.
- Measured on First run with the auto-skier: 0 wrong-side misses (was several), and about double the score over the same distance.

## v1.81.55 — Ski on PC: click tricks

- **Left click:** hops on the snow; in the air it does the highlighted trick.
- **Right click:** moves the highlight to the next trick (360 → Backflip → Daffy). The highlighted button is yellow (PC only).
- The arrow keys and the trick buttons still work as before. The hint says so on a computer.

## v1.81.54 — Ski: Brian's "First run" is the house mountain (updated layout)

- **"First run"** (latest layout: 14 slalom flags, 157 trees, 10 rocks, 5 ramps, 32 moguls, 300 m then repeating) is built in. It's used for every Ski round when the performer hasn't saved their own course, live and in practice, on both screens. The Ski designer starts from it, and Reset goes back to it.
- A course saved in the designer still overrides it, as before.

## v1.81.52 — Ski designer: right click erases

- **Ski designer:** a right click (without dragging) erases whatever's under the cursor, whichever tool is picked. Right-drag still scrolls the view.

## v1.81.51 — Playtest zoom for every game

- **A − / + zoom box at the top of the screen in every game** (dance practice; or add `?zoom` to a live link). It shows the game and the zoom, e.g. "CTF 60%". Steps are 10%, from 50% to 250%. Tap the label to reset to 100%. Each game remembers its own zoom on that device.
- **Camera games** (CTF, Kart flag, Ski, Mars Rally, Half pipe): the game's own camera zooms.
- **Floor games** (Free dance, Mosh pit, rinks, Keepy uppy, Walk race, Step, Target, the highways): the whole room zooms. Zoomed in follows you; zoomed out shows the room smaller.
- To use: play each game on phone and PC, set the zoom that feels right, and send me the numbers (e.g. "CTF PC 80%, phone 110%"). I'll make those the defaults.

## v1.81.50 — Colour keys: painted and imported art follows the player's colours

- **Colour keys:** in painted or imported art, pure magenta = hair colour, cyan = top colour, yellow = bottoms colour, orange = skin. Lighter or darker shades of a key keep their shading on the player's colour. Other colours stay fixed. One PNG now works for every hair/clothes/skin colour.
- **Import PNG and the pen** turn key colours into these tokens. **Export PNG** writes anything that follows the player's colours out in key colours, ready to edit and re-import.
- New palette: **Colour keys (follow the player)**, with each key's base, light and dark shades.
- **Fix:** three hand-painted hair fixes stored fixed colours: Braid had a 70-pixel patch in palette purple, and two styles had pixels in the blue hair colour. Everyone saw those colours whatever hair colour they picked. They now follow each player's hair colour (also on devices with a saved copy).
- **Fix:** the held instrument no longer leaks into a part's picture in the pixel editor (and so into exports).
- Check: Graphics lab → Hat → Import a hat with a magenta band → change the character's hair colour → the band follows.

## v1.81.49 — Pixel editor: Import PNG (for the designer templates)

- **⬆ Import PNG:** brings in a PNG drawn on the template, at the exact canvas size or any whole-number multiple (e.g. the 8× template, 160 × 176 for head parts). It replaces the current layer, and the original art underneath is cleared, the same as Redraw. A wrong-size picture gets a message with the size it needs.
- Pixels less than half opaque are dropped; the rest become solid.
- Tested round trip: a hat drawn on `hat-BLANK-8x.png`, imported over Beret, renders pixel for pixel.

## v1.81.48 — Pixel editor: reference picture, layers, PNG export

- **🖼 Reference picture:** pick an image from your device.
  - **Behind (see-through):** fitted to the part, under your pixels; the slider sets how see-through it is.
  - **Side by side:** next to the canvas, which takes half the width.
  - **Hidden**, or **✕ Picture** to remove it.
  - The picture is kept on the device if it fits in storage.
- **Layers (up to 5):** the numbers pick which layer you paint on; 👁 shows or hides one; + adds a layer on top; 🗑 deletes the current one. The game gets them stacked into one (the top layer wins). Undo works on the layer you're on. Layers are saved per part on this device.
- **⬇ Export PNG:** saves the current part as a PNG at 8× size, with crisp pixels.
- All of these are in both the side panel and the full-screen editor's toolbar.
- Includes #218 (body around the part); merging this brings it too.
## v1.81.46 — Graphics lab: see the body around the part

- **Pixel editor, with Show character on:** the canvas zooms out to show 8 pixels of the character around the part you're editing (the torso and other arm round an arm, the hips round a leg). The surrounding body is faint, and you still only paint inside the part's box. Turn Show character off to go back to the close-up.

## v1.81.45 — Graphics lab: Part list grouped

- **Pixel editor → Part:** three groups:
  - **Body:** Head · Hair style, Head · Face, Top, Bottoms, Left/Right arm, Left/Right leg.
  - **Hats & accessories:** Hat, Extras (shades…).
  - **Props:** Instrument, Keyboard, Mic stand.

## v1.81.44 — Feet sweep: shoes on every angle, feet on the floor in every dance

- **Toes follow the leg:** the shoe sits square across the end of the leg at any angle, so lying, kicking and sideways legs (the worm, kicks, floor spin) get a proper foot, not a longer leg. Checked in all 8 facing directions.
- **Feet planted in every dance:** I measured the lowest foot pixel against the floor for every move of every dance, 16 moments each.
  - Before: squats and leans (Hands on knees, Drop it, Thriller, Strike a pose, Cyber goth, Headbang) pushed the feet 3–7 px through the floor, and some wide stances floated.
  - Now: squats bend the legs (down to 4.5 of 7 long, then the body stays up), and the lean of the body is included. Feet land within 1–2 px of the floor (pixel rounding). Hops and beat bounces still leave the floor by their own height.
- Applies on both screens (audience and performer) and in the dance walk race. The worm and floor spins are left as they are.
- Check: free dance → Hands on knees (Low), Thriller, Cyber goth (Chop), Headbang: no feet through the floor.

## v1.81.43 — Kart flag: right click for IMPACT

- **Kart flag on PC:** right click is IMPACT (no browser menu). Left click is still hold for drift and aim, let go to LAUNCH. Space still works too.

## v1.81.42 — PC mouse controls, shoes, designer fixes

- **Kart flag on PC:** point to drive (the further from your kart, the faster), hold left click to hop into a drift and aim, let go to LAUNCH (like Mars Rally). Space is still IMPACT. The hint says so on a computer.
- **CTF on foot on PC:** point to run, hold left click to sprint. Zoomed out on big screens (tiles capped at 46 px) so most of the arena fits.
- **CTF players** stand on their shadows (they floated before).
- **Ski:** click on the slope to hop (PC). HOP button colours are locked so it can't render blank. Skiers riding through a divot are no longer hidden under it (divots drawn as ground first, on both screens).
- **Shoes:** every character gets a small toe at the end of each leg: forward in side views, outward from the front. Applies to every dance and game, not skates.
- **Skip timer:** reacts on the press, before anything can grab the pointer. If the song is still loading it shows "Starting…" and goes as soon as it's ready.
- **Practice:** no Talk button in the dance menu (there's no chat with only bots; Talk works when live).
- **Ski designer:** Red flag and Blue flag tools (pass red on its left, blue on its right; flags keep their side when saved, and the default run's flags are no longer dropped). The mouse wheel scrolls down the mountain, Ctrl+wheel zooms, and arrows/PageUp/PageDown work.
- **Flag arena designer:** one Boost button per direction (▶ ◀ ▲ ▼). With Mirror off you paint exactly that direction.

## v1.81.41 — Crowd picks the next song (videos)

- **Start a song → Video → 🗳 Crowd picks:** while live, the room votes for 20 s between 4 random videos from your video folder (bots vote too). Viewers see "PICK THE NEXT SONG" with the song names, with the key part of the file name hidden.
- **Performer:** a small yellow card bottom right shows the live counts. When the vote closes, the winner is picked in Start a song, the Key and Alt pickers fill from its file name, and you press Start.
- The video list shows the key read from each file name ("F# Mixolydian") instead of "video".
- **Needs a server redeploy** (new svote messages).
- Check: go live with a video folder loaded, press Crowd picks, vote on a phone, see the winner selected with its key.

## v1.81.40 — 8-bit pop-ups out of the way, pixel names, key pickers, Kart flag fix

- **Kart flag on the performer screen:** the map view now covers Kart flag (it showed nothing before, e.g. after a mosh pit).
- **Kart flag is a whole-song game:** picking it clears the other picks (like Free dance), and it isn't offered in the mid-song crowd vote.
- **Pop-ups (performer screen):** the round result, the crowd vote and the countdown card sit bottom right. They're compact (top 3 only), with square corners, pixel lettering and a hard shadow, and the result hides after 7 s. Key and hotkey toasts are small pixel chips under the instrument button ("KEY G Major · ALT"), not a big pill over the stage. The duplicate "Round N: X wins" toast is gone.
- **Names:** names under people, on both screens, use the pixel lettering. A bot's 🤖 is a pixel robot, in the result card too.
- **Key pickers in Start a song:** Key and Alt (root and scale). They're filled from the song's name when it has a key in it, e.g. "Song - F# Gb Mixolydian", "Song - G Major.E Minor", "Song (A Dorian)", "Song - C#m", "A Major / F# minor". Applied when you press Start (the Shift swap uses Alt).
- Check: pick "… - F# Gb Mixolydian" and Key shows F#/Gb Mixolydian; play Kart flag after another game; the end-of-round card is bottom right.

## v1.81.39 — CTF centre stage; performer and video visible in every game

- **CTF / Kart flag (audience):** the performer stands on a small lit platform in the middle of the arena. With a video playing, it lies on the ground just below him as part of the map, and players run or drive over it. Walls over the video are drawn as glass outlines (still solid). If the middle is off your screen, the small performer shows top right again.
- **CTF (performer screen):** the whole map, you on the platform in the middle, and the video under you, enlarged to about 40% of the screen so the lyrics are readable.
- **Performer screen, every other game** (crowd, step, target, both highways, free dance, mosh, both rinks, keepy uppy, half pipe, walk race): switches to the stage view during the round, so you see yourself and the video on the Jumbotron. With the video down, you stand beside the screen, not in front of the lyrics.
- **Ski (performer screen):** the video is on a board at the top of the run; you ride the lift on the left.
- **Sweep result:** the performer now sees the video and himself in all 16 games, and players see the performer in all of them.
- Check: start a video song with CTF, look at the middle on both screens; walk away from the middle and the corner performer appears.

## v1.81.38 — Shuffle and Cyber goth from the clips

**Shuffle** (reworked from the shuffle clip): every move now **snaps** into place at the start of its eighth note and holds still, so it reads as stop-and-go rather than floaty.
- **Running man**: plant and sink on the beat with the other foot slid back, then snap a knee up high on the "and" with the opposite arm swinging up.
- **T-step**: the leading foot swivels heel-out then toe-out on each eighth, and the body hops sideways in little stops, out over half the bar and back.
- **Spin**: a quick snap all the way round in half a beat (through all 8 facings), then pop out facing front with the arms open.
- **Mix it up**: running man, T-step one way, T-step back, then running man into a spin.

**Cyber goth**: the base is now the guy in the middle of the clip.
- **Stomp & pump**: knees bent, stomping in place, fists pumping up and down in front of the chest in turn with the elbows bent, the shoulders dipping into each stomp.
- **Mix it up** comes back to the stomp & pump every other bar, between the sweeps, arm rolls, windmills and chops (the arm roll is the girl in the second clip).

## v1.81.37 — Holds and Expert

- **Holds no longer run into the next step on the same arrow.** A hold now ends at least half a beat (and at least 0.26 s) before the next step on that arrow, so you can let go and hit it cleanly. If there isn't room for a hold of at least three quarters of a beat, it becomes a normal step.
- **Expert feels like Expert again.** The phone-friendly thinning that every level goes through was capping everything at half beats, so Expert's quarter-beat bursts never got through. On Expert it now lets quarter beats through (never closer than 0.12 s). On a test chart Expert went from 4.9 to 5.6 steps a second; Hard stays at 3.9 and Normal at 2.1.

## v1.81.36 — Skip timer fixed; Kart flag / CTF count-in

- **Skip timer** now sits inside the countdown card, under the number. When the how-to card is showing, it moves to the top of the screen, above the how-to card, which was covering it and swallowing the tap. It also responds to the finger lifting, not only to a click, and Free dance and Leave practice are hidden during the countdown (Exit stays top left).
- **Kart flag / CTF**: everyone waits on the start line for the first 8 beats. This now counts in on screen (GET READY · 4 · 3 · 2 · 1 · GO!), so it no longer looks like the bots and flags are broken. Tested: after GO the practice bots drive off and pick-ups work. Practice doesn't use the server.

## v1.81.35 — Voice between songs

- **🎙 Voice** button: next to Talk for the audience, and next to End Stream on the performer page. Tap it to join voice. Your browser asks for the mic the first time.
- **Your mic is open between songs and fully off during them.** It turns off while a mini game round plays, the video plays, a song map runs, or the performer has played a note in the last 6 s. The button shows 🔇 Song on while it's off. The mic is released completely, not just muted, so an iPhone stays in music mode.
- A little green speaker shows over anyone talking.
- **Up to 8 people in voice per room.** Everyone connects straight to everyone (WebRTC, free); the server only introduces people. The 9th person sees "Voice full".
- Not in practice (there's no one to talk to). Some strict mobile or work networks may not connect; we'd add a relay (TURN) server if that comes up.
- Server change: needs a server redeploy (new voice messages).
- Test: two phones or a phone and a PC in the same show. Join voice on both, talk between songs, check it cuts out when a song starts and comes back after.

## v1.81.34 — Mobile instrument: D is a side trigger

- On the phone instrument, **D is now a tall trigger button down the left edge**, like the side or shoulder buttons in mobile games. Hold it to raise the notes.
- The peanut's separate D half and its middle "Both" spot are gone. Next to the trigger: E and 3 on top, Space below.
- **Four levels from D and Space**, the same as the keyboard: neither (root), D, Space, or D and Space together (two fingers) for the top level. E and 3 work as before.

## v1.81.33 — Character maker: Undo, Save changes, unsaved warning

- **↶ Undo** (next to Surprise me) steps back through your last 60 changes, including Surprise me rolls.
- **Save changes** keeps the new look (the button lights up when there's something to save). Nothing is kept until you save.
- **Back with unsaved changes** asks first: Save, Discard (back to your saved look) or Keep editing. Closing or reloading the page while editing also warns you.

## v1.81.32 — Mosh points

| | off the beat | on the beat |
|---|---|---|
| Swing (windmilling your arms, or a punch that misses) | 10 | 20 |
| Punch that lands | 40 | 60 |

All four are in the lab: Mosh pit → Swing points, Swing on the beat, Punch lands, Punch lands on the beat.

## v1.81.31 — 4-key notes are squares

- **Note highway, 4 keys**: every tap note is a square as wide as its column (never taller than 30% of the highway). Holds are still long bars. The 7-key highway is unchanged.

## v1.81.30 — Mosh: swing points, wall of death on the drop

- **Swing**: a punch swing off the beat is worth **10** points (was 40). On the beat it's still 60. Both are tunable in the lab (Mosh pit: Swing points, On-beat swing points).
- **Wall of death**: the two walls now meet right on the drop. The charge starts 0.8 s before it, the 3-2-1 before that, and the push war begins at the drop.
- **Not too early**: the song analyser doesn't look for the drop in the first 30% of the song. A drop in a game's first 30 s, or first 30% of its length, is moved later.
- Server change: a live show needs the server redeployed so the server and its bots time the push war from the drop.

## v1.81.29 — Walk race pad dead centre

- The dance pad is now centred on the floor in both portrait and landscape, and as big as it fits: up to 94% of the width, or 64% of the screen height, whichever is smaller. The racers run behind it, and the progress bar along the top shows the race.
- The hint line sits at the bottom, centred.
- This replaces the v1.81.15 portrait band layout.

## v1.81.28 — Late hits are misses

- In step dance, target dance and both note highways, a hit that comes **after** the note's PERFECT window counts as a **MISS**: the streak ends and hype drops. Early and on-time hits still count (PERFECT, GREAT or GOOD by how close they are).
- A late hit on a hold note doesn't start the hold.
- The "on time" allowance after the beat is the PERFECT window (tunable in the lab: hw.p4 / hw.p7 for the highways), so normal touch lag isn't punished.

## v1.81.27 — 4-key tiles the standard size; standings order

- **Note highway, 4 keys**: tap notes are now the same short tile as on the 7-key highway (they were about twice as tall). Only holds are long.
- **Standings**: the top 3 is sorted again with your live score, so you're never listed below someone you're ahead of. Before, your score updated but your place didn't.

## v1.81.26 — Hair goes under hats

- With a hat on, hair above the hat's brim isn't drawn, so spikes, mohawks, afros, buns and the rest no longer poke out around the hat. Hair below the brim still shows: sides, fringes, long hair, ponytails.
- This covers the drawn hair and your painted hair edits, in the front, three-quarter, side and back views.
- The crown and the goggles sit on top of the hair, so hair still shows with those.
- Swept: every hair with every hat (30+ × 14), plus close-ups of the tricky ones in all views.

## v1.81.25 — Planner timing in free dance

- **Everyone free dances for about 30 s** before the circle forms. The ring is locked in at 22 s, the first dancer is told then, and the first turn starts about 37 s in (was 23 s).
- **The planner only shows once the circle has formed.** The exception is the first dancer, who gets it as soon as they're told, so they have about 15 s to plan. After the circle forms it stays up while you're in the circle and not in the spotlight (between turns, and after your turns are done).
- Server change: a live show needs the server redeployed to get the 30 s.

## v1.81.24 — Turn planner the whole time

- In free dance, the half-screen drag-and-drop planner now shows the whole time you're in the circle and not in the spotlight: before the circle forms, between your turns, after your turns are done, and when you're not in the turns this song. The header says which.
- Before, it only showed when you had a turn coming up and the circle had formed, otherwise you got the full-screen style columns.

## v1.81.23 — Cap and witch hat on turned views

- **Cap** (and headphones, bandana): in the three-quarter views they now sit on the head instead of a pixel off to the side. Shades and the mask still sit on the face.
- **Witch hat**: turning left no longer flips the curl. The tip curls the same way in the front, three-quarter and back views (side views still show it trailing behind).
- A cap under a hat is hidden, so it doesn't poke out from under the brim.

## v1.81.22 — Standards sweep

I went through every game in portrait and landscape (practice, with bots) and checked each one against the standards:
- **No "You" label under your own character** in capture the flag (on foot) and ski. Every other game was already clean.
- **How-to lines fade after a few seconds on phones held sideways too** (mosh, keepy uppy, half pipe, ski, walk race, rinks, CTF, free dance). Before, they only faded in portrait. The keyboard controls line doesn't show on a touch screen.
- Checked: the version is hidden in every game, there's no bottom strip in practice, team games are even, and the rhythm games have short tap notes and the speed control.
- The drag ghost in the turn planner is square (pixel style).

## v1.81.21 — Character preview stays in view; afro fix

- **Character maker**: the preview stays pinned at the top while you scroll through the options (smaller on phones so the options have room). This also applies to the performer's character dialog.
- **Afro**: the dark band and the erased row under the afro are gone, so it sits on the head with nothing dead underneath. A copy of your pixel edits saved on a device gets the same fix once.

## v1.81.20 — Plan your turn by dragging

In free dance, while you wait in the circle:
- **Tap a style** to try it on your dancer, as before.
- **Drag a style into a slot** to plan it. Dropped on an empty slot it fills the next open spot; dropped on a filled slot it replaces that one.
- **Drag a planned slot** onto another to swap their order, or drag it out of the slots to take it off. The small ✕ in the corner also takes it off.
- The ◀ ▶ ✕ button row and the "Add to my turn" button are gone, so the panel is shorter.

## v1.81.19 — Performer stands on the stage

- The performer and the piano now stand on the stage, with the legs on the stage edge. In portrait they no longer float halfway up the wall.
- On a short landscape stage they're drawn at two-thirds size, so the lid stays below the UNHOLY KEYS sign.

## v1.81.18 — Kart flag boost pads

- The two pads that fired straight into the middle pillars are gone. The arena is mirrored, so each team gets the same set:
  - top and bottom lanes (3 each, towards the middle), as before
  - **2 out of each base** along the open rows either side of it (a 39-tile clear run)
  - **2 across the middle**, between the pillars (a 20-tile clear run)
- Every pad now has at least 20 clear tiles in front of it.
- If you saved your own Kart flag arena in the designer, practice uses that one. Reset it in the designer to get the new pads.

## v1.81.17 — No bottom strip, version on the menu only, flag in the kart

- **No bottom strip in games**: in practice, and on phones and tablets during a game, the chat bar is gone and nothing reserves space for it, so the arena runs to the bottom edge (Kart flag reads the real value now).
- **Version** shows on the main menu only, not during a game.
- **Kart flag**: a carried flag is planted in the kart and sized to it (it was floating well above).

## v1.81.16 — Rinks in landscape, no false bails, practice defaults

- **Roller and ice rink, landscape**: the rink fills the floor down to the bottom edge (it was a thin strip under the stage), the long controls line is gone and the hint sits at the bottom.
- **Bails**: holding the stick to skate as you jump is no longer a trick, so you don't bail on landing. A trick starts when you change direction (or use the trick wheel) in the air, and you only bail if you're still holding a trick when you land.
- **Practice**: Dip is picked to start with and the difficulty starts on Normal.

## v1.81.15 — Walk race portrait, Spin and Worm; CTF blocking

**Dance walk race**
- **Portrait**: the pad is centred at the bottom and the racers get their own band between the stage and the pad (spread to its edges), so they no longer sit under the pad. Landscape is unchanged.
- **Spin**: racers turn all the way round (a turn every 2 beats) as they race.
- **Worm** 🐛 is a new dance in the rotation: the circle wriggles low along the pad and the body does the worm on the floor.

**Capture the flag (on foot)**
- **Tags only hit the flag carrier** (the flag flies home and they go back). Anyone else just bumps: the other team is solid, so you can block for a teammate.
- **Sprint drains and refills twice as fast** (1.2 s meter, 4.5 s refill).
- **Twin Forts has 4 ⚡ refills**: the middle pair, and one in front of each base.

## v1.81.14 — Kart flag tune-up, skip timer

- **Flag pick-up**: the pick-up is now tested along the kart's path since the last update and karts get a bigger reach (1.25 tiles), so stopping on or driving fast over the flag always grabs it. A hiccup in the button display can no longer stop the rules from running.
- **Zoom**: halfway back out (44 px per tile, was 54; the old wide view was about 33).
- **LAUNCH**: a little softer (tap 0.95×, full 1.4× top speed) and a **4 second cooldown**; the button dims and counts down.
- **Items off**: no ? boxes and no item button, just LAUNCH and IMPACT. (Switch: `K_ITEMS` in art.js.)
- **Practice: ⏩ Skip timer** at the bottom during the countdown starts the song right away (once its steps are ready).
- The practice countdown card now says **Kart flag** (not Capture the flag) with the right one-line rules.

All of these are tunable in the lab: Kart flag → Zoom, Launch quick tap / fully charged, Launch cooldown.

## v1.81.13 — Crew cut hair

- **Hair → Crew cut**: close to the head with a short fringe swept across the brow, a little lift at the front from the side, and the neck showing at the back. Swept mop stays as its own option.

## v1.81.12 — Swept mop hair and Open coat

Matching Brian's teal-haired Graal character more closely:
- **Hair → Swept mop**: a big rounded mop, the fringe swept across the brow, a swoop up and back from the side, ending above the neck at the back.
- **Top → Open coat**: an open coat (in your top colour) over a light blue shirt with a dark blue line down the middle.

## v1.81.11 — Graal home assets

New in the character maker, after Brian's Graal characters:
- **Hat → Witch hat**: Bowe's floppy grey witch hat with the orange band, the tip curling over and the little yellow sigils (front, side and back).
- **Extra → Mask**: a black mask over the nose and mouth.
- **Holding** (new row): a **Violin** tucked under the chin with its bow, or a black sparkly **Electric guitar** slung across the body. They stay on the body while you dance (not on the rinks).

## v1.81.10 — Kart flag LAUNCH feels like Mars Rally

- Pressing LAUNCH does the same hop as the Mars Rally drift, then you land in a slide that slows down while you aim, with the same drift sparks (blue while charging, orange when full).
- The launch is about half as strong: a tap is about top speed, a full charge 1.6× (was 2.4×), and the burst is shorter. Both are in the tuning lab.

## v1.81.9 — The app updates itself

Phones, and most of all the home-screen app on iPhone, could open an old copy of the page after a new version was out. Now the page asks the site for its version (with caching off) when it opens and whenever the app comes back to the front: if there's a newer one it reloads straight into it on open, or, in the middle of a game or a show, shows a yellow "Update ready · tap" button. There's also a **Check for update** button on the main menu (and in the performer page's menu) that checks right away and says "Up to date" or updates.

## v1.81.8 — Kart flag has its own how-to card

The card before a Kart flag round was the old Capture the flag one. It now has its own preview (karts, LAUNCH hold-aim-let go, IMPACT sending the flag home, a ? box) and its own how-to and rules.

## v1.81.7 — Tuning lab, round two

- The lab (performer page → Tuning lab) picks games by kind (Rhythm, Dance, Ride & race, Team), has a **search** box across every setting, a compact **Table** view, and one-tap links to every editor (Notes, Arenas, Tracks, Ski, Graphics).
- New settings: base scroll speed for all rhythm games, Capture the flag (speeds, sprint, carrying, pads, tag reach), Kart flag (speed, launch power and charge, IMPACT reach and cooldown, spin, box, shield, nitro, zoom), dance battle match length, free dance spotlight zoom, mosh pit push-war length.
- Sliders apply live in practice while the game runs; the share box sends them to lock in. Shows use the locked-in numbers.
- Performer page: Note editor link; the flag designer is named for both flag games.

## v1.81.6 — Note editor, Exit button, mosh pit layout

- **Note editor** (charts.html): pick a song from the songs folder (or your computer). It finds the beat, then shows the notes in four lanes (← ↓ ↑ → / D F J K) scrolling up past a line. Tap a lane to add a note, tap again to remove it, drag up from a new note for a hold. Snap to 1, ½, ¼, ⅓ or ⅛ of a beat, zoom, play at 1× / 0.75× / 0.5× with a tick on every note, or **Record** (play and press D F J K). Preview what Hard / Normal / Easy make from your notes. Drafts save on the device; **Save** downloads `<song>.chart.json`, **Share** gives the text to send.
- Put `<song>.chart.json` in the songs folder next to the song and practice and shows use it: Expert exactly as written, easier levels thinned from it, Note highway · 4 keys keeps your lanes.
- Practice: an **Exit** button is always at the top left during any game (the panel games keep their X), so you can never get stuck.
- Mosh pit: every song is mosh pit, circle pit, mosh pit, circle pit, and one wall of death at the drop.

## v1.81.5 — Sweep: only the game on screen

- Scroll speed: the old 1.5× is the new 1.0× in every rhythm game; the speed button still adjusts it (your old saved speed is reset once).
- Note highway · 4 keys: every tap note is the same short tile; only holds are long.
- In every game (not free dance): no instrument box, no Talk / Start game / Leave practice; Stop becomes a small button at the top left so it never sits on JUMP, DRIFT or SPRINT.
- Kart flag uses the same fixed zoom as Mars Rally.

## v1.81.4 — Practice menu sorted into kinds of game

The practice menu starts with four tabs: Rhythm (step, target, note highway, 4 keys), Dance (free dance, mosh pit, dance walk race), Ride & race (roller rink, ice rink, keepy uppy, Mars Rally, half pipe, ski) and Team (capture the flag, kart flag). Only that kind's games show below.

## v1.81.3 — Capture the flag / Kart flag: more room

- One thin bar at the top: score (your team underlined) and the clock. The performer is small in the top-right corner. The arena gets the rest of the screen in both orientations; upright phones get a closer camera that follows you.
- The how-to line only shows for the first few seconds (and when you're tagged), under the bar, and Kart flag has its own words.
- Karts are painted in their team's colour.

## v1.81.2 — Kart flag: jump, aim, launch and IMPACT

- **LAUNCH** (big button bottom right, or Shift / X) replaces drift: hold it and the kart hops and slides to a stop while you aim it anywhere with the stick. An arrow grows as it charges (blue, then orange when full at 0.7 s). Let go and the kart shoots off the way you aimed, harder the longer you held.
- **PULSE is now IMPACT**: same blast round you; an enemy carrying your flag drops it and it flies home.

## v1.81.1 — Kart flag: open arena and drift boost

- Kart flag has its own arena: by default "Open Circuit", 64 x 30, wide and open with a few pillars, boost lanes and power-up boxes. The camera shows more of it.
- **DRIFT** (big button bottom right, or Shift / X): hold it while turning to slide, sparks go blue at 0.45 s and orange at 1 s; let go for a boost (orange is longer and faster). PULSE moves above it.
- Designer: pick "Kart flag arena" at the top to edit that arena separately (new Kart wide / Kart huge sizes). The performer page sends it with every Kart flag round.

## v1.81.0 — Kart flag

A new game: Capture the flag in karts, on the same arenas.
- Steer with the stick (gas is automatic). Drive over the enemy flag to grab it, bring it home to score. Bumping does nothing.
- **PULSE** (big pink button, Space): a shockwave about 3 tiles round you. An enemy carrying your flag drops it and it flies home; other enemies spin out. 8 s cooldown, shown filling up on the button.
- **Power-up boxes** (rainbow ? blocks, back after 8 s) give one item; use it with the item button (E / Shift): Nitro (speed burst), Oil (slick behind you that spins enemies out), Shield (immune to pulses for 4 s), Mega (next pulse has double the reach).
- Arena designer (ctf.html): new Power-up box tool and a Test kart flag button. Arenas without boxes use their sprint refills as boxes.
- Practice: the Kart flag tile. Shows: pick Kart flag on the performer page (or in a crowd vote). Bots pulse carriers and use items. Needs the server redeployed.

## v1.80.8 — Battle matches are 20 seconds

In a battle round (Battle in practice, the battle box on the performer page) every 1 v 1 is now 20 s, voted on live by the crowd; the winner goes through and the final takes the end of the song. If the song can't fit everyone, the lowest seeds sit out.

## v1.80.7 — Mars Rally minimap

No leaderboard box in Mars Rally. Your place stays top right, and under it a tiny map of the track shows you (pulsing, coloured by your place) and the karts in 1st, 2nd and 3rd (gold, silver, bronze). No name under your own kart, and the instrument box no longer sits on STOP.

## v1.80.6 — CTF: team score and clock, real running

The mini leaderboard is gone in Capture the Flag; the top shows the team score and the time left. Players run with a proper stride (knees higher when sprinting) instead of gliding, and bump a little on each beat when standing.

CTF teams are always even: in a show with an odd number of people a bot joins for that game and leaves after it (needs the server redeployed); in practice an extra practice dancer is added.

Standings: now a small pill in the top-left corner showing your place. Tap it to see the top five for 5 seconds. It hides during every game, the round banner, the practice menu, the planner and the dance menu.

## v1.80.5 — Your turn: only your styles, and a smaller camera

During your spotlight turn the style buttons are only the styles you picked in the planner (none picked: the game picks two different ones for you). The camera now stops at a zoom where your whole body, arms out, fits between the two button columns.

## v1.80.4 — Add to my turn moves up

The Add to my turn button now sits right under your queued dances, in the spot the sub-style box used to take, as a wide cyan button.

## v1.80.3 — The planner only picks styles

The sub-style picker is gone from the planner. Each style starts on its default sub-style when you step into the ring, and you swap sub-styles from there.

## v1.80.2 — No "You" label under your own character

## v1.80.1 — Calmer beat pulse on the step arrows

The target arrows no longer jump in size on every beat; the outline just glows softly.

## v1.80.0 — Four difficulty levels, pinch zoom, CTF camera, and more

- Easy, Normal, Hard and Expert, built from the song's own rhythm; scroll speed button; practice level menu has Expert.
- Step dance: bigger 8-bit arrows. Phone game panel has more room. CTF follows you with flag and teammate pointers and tagging a carrier works. Pinch to zoom the venue. STOP in practice returns to the dance floor. The Mars Rally hint no longer covers the kart.
- The version tag in the corner is now always on top and easier to read.

## v1.79.59 — Auto key is off until you tick it
- "Auto key" (sets your instrument's key from the song and follows key changes) was on by default and remembered. It now always starts unticked and has to be ticked each time.
- Check: reload the host page: Auto key is unchecked; play a backing track and the key stays where you set it until you tick it.
