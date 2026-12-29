# TUBA, the weird guy metro

The Tiny Underground and Bridge Authority runs two very small metro lines, and you can ride them in your browser. You sit inside the train with a lot of tall, lanky people whose heads are animals. You are a shrimp.

The red line loops under the river and over the rooftops between Marmalade Square and Upper Kettle. The teal line crosses the big red bridge to Goose Island Airport at one end, and climbs through Button Market to Mitten Mountain at the other.

## Running it

There is nothing to install or build. The page only needs a static file server.

```
python3 -m http.server 9030
```

Then open http://localhost:9030/ in a browser.

## Getting around

- Click a seat to sit in it, click the floor to walk there, and click a person to say hello.
- Double click to run, or hold Shift.
- W, A, S and D walk, and the left and right arrows turn your head. You can also drag to look around.
- The stairs and the purple lifts lead to the other platforms.
- The map button takes you to any station that is open.
- Hold H to honk for as long as you like.
- V shows the train from above, E gets on or off, and M turns the sound off.

## How it is put together

It is plain JavaScript modules and three.js, and almost everything is made of rounded boxes. `src/path.js` decides where the track goes, and every other file asks it. `src/nav.js` knows where people can stand and how they get from one platform to another. `src/people.js` builds the passengers, and `people.html` shows them all in one place.

The scripts in `tools/` check the game in a real browser. They need `puppeteer-core` and Chrome, and each one says at the top what it does.

## Credits

The announcers were recorded with [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) (Apache 2.0). The page uses [three.js](https://threejs.org) (MIT) and the fonts Bungee, Rubik, Caprasimo and Young Serif (SIL Open Font License). Their licenses are in `licenses/`.
