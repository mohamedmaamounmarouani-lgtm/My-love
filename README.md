# A little universe for my 3inaya

A New Year 2027 love letter, made of plain HTML, CSS and JavaScript. There is nothing to install and nothing to pay for.

## Look at it on your computer

Unzip the folder and double-click `index.html`.

## Put it online with GitHub Pages

1. Sign in at https://github.com and choose **New repository** (the **+** at the top right).
2. Give it a name, for example `our-little-universe`. Choose **Public** (free accounts need this for Pages), then **Create repository**.
3. On the next page, choose **uploading an existing file**.
4. Open the unzipped folder, select **everything inside it** (`index.html`, `style.css`, `script.js`, `reasons.js`, `README.md` and the `assets` folder) and drag it all into the browser. `index.html` must be at the top level, not inside another folder.
5. Choose **Commit changes**.
6. Go to **Settings**, then **Pages**. Under **Branch**, choose `main` and `/ (root)`, then **Save**.
7. Wait a minute or two and refresh. Your address appears at the top:
   `https://YOUR-USERNAME.github.io/our-little-universe/`

Open the address on your own phone first, with the sound on. Then send it to her.

**Who can see it:** a public repository and its site can be opened by anyone who has the address. The page asks search engines not to list it, but that is a request, not a lock. A repository name that is hard to guess helps.

## Change the music

The site already has a song, an original piano piece composed for this gift. To use another:

1. Choose an MP3 you have the right to use (your own recording, or a royalty-free track).
2. Name it `our-song.mp3`.
3. Put it in `assets/music/`, replacing the old one.

The title beside the play button is the text `For my Nouara`. It appears once in `index.html` and once in `script.js`. If the player says "Song not found", check the file name and folder.

## Change the words

| What | Where |
| --- | --- |
| The story, letter, apology and final messages | `index.html` |
| The 365 reasons | `reasons.js` (keep the quotes and commas) |
| The small messages in the garden | `WHISPERS` in `script.js` |
| Colours | the top of `style.css` |

The most precious change you can make: replace a few of the reasons with things only the two of you know.

## What is inside

```
index.html      the pages and the words
style.css       the look
script.js       the animations, music, garden and final scene
reasons.js      the 365 reasons
assets/images   roses, petals, moon
assets/fonts    the lettering (stored here, so nothing loads from elsewhere)
assets/music    the song
.nojekyll       tells GitHub Pages to publish the files as they are
```

## Good to know

- The secret section appears after she presses "One more kiss? 💋".
- The site remembers, on her own device, which of the 365 lights she has already lit.
- If her phone is set to reduce motion, the site shows a calmer version.

## Credits

- Roses, petals, moon and music were made for this site.
- Piano sound: Salamander Grand Piano V3 by Alexander Holm, licensed under CC BY 3.0 (https://creativecommons.org/licenses/by/3.0/).
- Fonts: Bodoni Moda, EB Garamond, Jost and La Belle Aurore, under the SIL Open Font License.
