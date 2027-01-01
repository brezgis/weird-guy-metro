"""Record the announcer. Usage: nice python tools/voice.py MODEL_DIR OUT_DIR
Kokoro-82M (Apache 2.0) through kokoro-onnx. Rerun this when a station is added."""
import subprocess, sys, pathlib, tempfile
import soundfile as sf
from kokoro_onnx import Kokoro
src, out = map(pathlib.Path, sys.argv[1:3])
S = {'a': 'Marmalade Square', 'b': 'Upper Kettle', 'c': 'Gull Landing', 'd': 'Goose Island Airport', 'e': 'Button Market', 'f': 'Mitten Mountain', 'g': 'Saltshaker Bridge', 'h': 'Lantern Park', 'i': 'Library Lawn', 'j': 'Pickle Bend', 'k': 'Far Pond', 'l': 'Teapot Reef', 'm': 'Marrow Farm', 'n': 'Mole End'}
# The train and the stations have different announcers.
CAR, HALL = ('af_heart', 'en-us'), ('bm_george', 'en-gb')
L = {}
for k, n in S.items():
    L[f'hello-{k}'] = f'Welcome to the Tuba. This stop is {n}.', CAR   # a ride can start anywhere
    L[f'next-{k}'] = f'The next stop is {n}.', CAR; L[f'here-{k}'] = f'We are now arriving at {n}.', CAR; L[f'on-{k}'] = f'Welcome aboard. The next stop is {n}.', CAR
    L[f'off-{k}'] = f'You are now getting off at {n}. Have a lovely day.', HALL
    L[f'to-{k}'] = f'The train to {n} is now arriving. Please stand behind the yellow line.', HALL
L['here-b'] = 'We are now arriving at Upper Kettle. Change here for Gull Landing and the airport.', CAR
L['here-b'] = 'We are now arriving at Upper Kettle. Change here for the teal line.', CAR
L['here-a'] = 'We are now arriving at Marmalade Square. Change here for the teal line.', CAR
L['here-a2'] = 'We are now arriving at Marmalade Square. Change here for the red line.', CAR
L['here-f'] = 'We are now arriving at Mitten Mountain. It is cold outside, so please find both of your mittens.', CAR
L['here-e'] = 'We are now arriving at Button Market. Change here for the red line and the yellow line. Please check that you still have all of your buttons.', CAR
L['here-e2'] = 'We are now arriving at Button Market. Change here for the red line and the teal line. Please check that you still have all of your buttons.', CAR
L['here-e3'] = 'We are now arriving at Button Market. Change here for the yellow line and the teal line. Please check that you still have all of your buttons.', CAR
L['here-g'] = 'We are now arriving at Saltshaker Bridge. If you need to sneeze, please do it over the river.', CAR
L['here-h'] = 'We are now arriving at Lantern Park. This is the end of the yellow line. Please follow the lights.', CAR
L['here-i'] = 'We are now arriving at Library Lawn. Please finish your sentence before you stand up.', CAR
L['here-j'] = 'We are now arriving at Pickle Bend. Change here for the red line. Please hold on, because the pickles are.', CAR
L['here-j2'] = 'We are now arriving at Pickle Bend. Change here for the yellow line. Please hold on, because the pickles are.', CAR
L['here-k'] = 'We are now arriving at Far Pond. This is the end of the yellow line. The frogs are expecting you.', CAR
L['here-b2'] = 'We are now arriving at Upper Kettle. Change here for the red line.', CAR
L['here-k'] = 'We are now arriving at Far Pond. This is the end of the yellow line. Change here for the purple line. The frogs are expecting you.', CAR
L['here-k2'] = 'We are now arriving at Far Pond. This is the end of the purple line. Change here for the yellow line. Please do not wave at the frogs.', CAR
L['here-j'] = 'We are now arriving at Pickle Bend. Change here for the red line and the purple line. Please hold on, because the pickles are.', CAR
L['here-j2'] = 'We are now arriving at Pickle Bend. Change here for the yellow line and the purple line. Please hold on, because the pickles are.', CAR
L['here-j3'] = 'We are now arriving at Pickle Bend. Change here for the red line and the yellow line. Please hold on, because the pickles are.', CAR
L['here-l'] = 'We are now arriving at Teapot Reef. The way out is for fish only. Everybody else, please take the train.', CAR
L['here-m'] = 'We are now arriving at Marrow Farm. Please mind your head, because the carrots are still growing.', CAR
L['here-n'] = 'We are now arriving at Mole End. This is the end of the purple line. Please leave quietly, because somebody lives here.', CAR
L['here-d'] = 'We are now arriving at Goose Island Airport. Please do not feed the pilots.', CAR
k = Kokoro(str(src / 'kokoro-v1.0.onnx'), str(src / 'voices-v1.0.bin'))
def make(text, voice, path, lang):
    a, sr = k.create(text, voice=voice, speed=0.94, lang=lang)
    with tempfile.NamedTemporaryFile(suffix='.wav') as t:
        sf.write(t.name, a, sr)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', t.name, '-af', 'loudnorm=I=-18:TP=-2', '-ar', '44100', '-ac', '1', '-b:a', '80k', str(path)], check=True)
    print(path.name, round(len(a) / sr, 1), flush=True)
only = sys.argv[3:]   # names to record, or nothing for all of them
for name, (text, (v, lang)) in L.items():
  if not only or name in only: make(text, v, out / f'{name}.mp3', lang)
for v, lang in () if only else (('af_heart', 'en-us'), ('bf_emma', 'en-gb'), ('am_michael', 'en-us'), ('bm_george', 'en-gb')): make('The next stop is Upper Kettle. Please mind the soup.', v, out / f'sample-{v}.mp3', lang)
