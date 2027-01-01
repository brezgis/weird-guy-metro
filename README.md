<div align="center">

# TUBA, the weird guy metro

<img src="docs/ride.gif" alt="A ride on the red, yellow and teal lines" width="100%">

</div>

The Tiny Underground and Bridge Authority runs four very small metro lines, and you can ride them in your browser. You sit inside the train with a lot of tall, lanky people whose heads are animals. You are a shrimp.

The red line loops under the river and over the rooftops through Marmalade Square, Pickle Bend, Saltshaker Bridge, Upper Kettle and Button Market. The teal line crosses the big red bridge to Goose Island Airport at one end, and climbs through Button Market to Mitten Mountain at the other. The yellow line runs above the main road, from Lantern Park past Library Lawn and Pickle Bend to Far Pond. It crosses the red line at Button Market and at Pickle Bend. You change between lines by the stairs or the lift. The purple line never comes up at all: it runs from underneath Far Pond, through the blue tiles and bubble windows of Teapot Reef on the bottom of the river, under the glass roots of Marrow Farm, to Mole End, where a very large mole is still digging along the wall. At Button Market, three lines and a road share one great hall with buttons of coloured glass in the roof.

You can get off anywhere, walk out into the town, and talk to people, who will usually stop for you. Space makes you jump. You have a small tuba in your pocket.

<table>
<tr>
<td width="50%" align="center" valign="top">

<img src="docs/platform.jpg" alt="Marmalade Square station" width="100%">

</td>
<td width="50%" align="center" valign="top">

<img src="docs/inside.jpg" alt="A frog with a guitar on the red line" width="100%">

</td>
</tr>
<tr>
<td width="50%" align="center" valign="top">

<img src="docs/landline.jpg" alt="A bear on a landline on the teal line" width="100%">

</td>
<td width="50%" align="center" valign="top">

<img src="docs/market.jpg" alt="Button Market, where the yellow and teal lines cross" width="100%">

</td>
</tr>
<tr>
<td width="50%" align="center" valign="top">

<img src="docs/town.jpg" alt="The town around Marmalade Square, with the station cut open underneath" width="100%">

</td>
<td width="50%" align="center" valign="top">

<img src="docs/pickle.jpg" alt="Pickle Bend, where the red and yellow lines cross" width="100%">

</td>
</tr>
<tr>
<td width="50%" align="center" valign="top">

<img src="docs/mountain.jpg" alt="Mitten Mountain and its ski run" width="100%">

</td>
<td width="50%" align="center" valign="top">

<img src="docs/bridge.jpg" alt="The big red bridge to Goose Island" width="100%">

</td>
</tr>
</table>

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
- The mouse steers once you take a seat, and a click goes to the dot in the middle of the screen. Esc gives you the pointer back until you click the view or walk again, and L turns this off and on.
- The stairs and the purple lifts lead to the other platforms.
- The stairs marked “Way out” lead down to the street, and O walks you there. You can go anywhere that is dry, and every station's stairs take you back up.
- The map button takes you to any station.
- Hold H to honk for as long as you like.
- V shows the train from above, E gets on or off, M opens the map, N turns the sound off, and C opens the rest of the controls. The buttons show their keys.

## How it is put together

It is plain JavaScript modules and three.js, and almost everything is made of rounded boxes. `src/path.js` decides where the track goes, and every other file asks it. `src/nav.js` knows where people can stand and how they get from one platform to another. `src/town.js` lays out the neighbourhoods and their streets. `src/street.js` works out where you can walk in town by looking at the scenery, `src/flights.js` has the staircases down to the street, and `src/outside.js` holds what goes on in front of the stations. `src/fit.js` says how far each animal has to hold things from its face, and `tools/fit.mjs` measures that. `src/people.js` builds the passengers, and `people.html` shows them all in one place.

The scripts in `tools/` check the game in a real browser. They need `puppeteer-core` and Chrome, and each one says at the top what it does.

## Credits

The announcers were recorded with [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) (Apache 2.0). The page uses [three.js](https://threejs.org) (MIT) and the fonts Bungee, Rubik, Caprasimo and Young Serif (SIL Open Font License). Their licenses are in `licenses/`.

## License

The code is [MIT licensed](LICENSE). The fonts, the announcer voice and three.js keep their own licenses, as described above.
