# one more prompt

A 19 second film about staying up too late with an AI. It is not a video.

Every frame is drawn by your graphics card while you watch, and the soundtrack is worked out from scratch when the page opens. There is no footage, no 3D model and no audio file in this repo. So you can pause it and look around.

![One frozen moment of the film from four camera angles](still.jpg)

## Run it

You need [Node](https://nodejs.org) and a browser with WebGL 2.

```bash
npm start
```

Then open http://localhost:4747. There is nothing to install.

> **Flashing lights.** The film has fast cuts and red flashes.

## Things to do

Pause it, then:

- **Drag** to swing the camera around. **Scroll** to move in and out.
- **Type.** Your words go up on the TVs, and he types along with you.
- **Pull the sun** up out of the sea, in the shot with the wall of TVs.
- Press **play** and the film carries on from wherever you left the camera.

Space plays and pauses. Once you have typed something, use Enter instead. The arrow keys skip a second. Escape clears your words.

## Make it yours

| File | What is in it |
| --- | --- |
| `film.js` | The cut list (`S`), the camera moves, the words on screen and what is on each TV |
| `shaders/wall.glsl` | The TV wall, the sea and the guy |
| `shaders/tv.glsl`, `tunnel.glsl`, `eye.glsl`, `cursor.glsl`, `phos.glsl` | One file per scene |
| `shaders/common.glsl` | Camera, sky, sun and the TV picture itself |
| `shaders/post.glsl` | Film grain, glow, the black and white, red and dithered looks |
| `sound.js` | Drums, bass, choir, birds and the TV switching off |
| `player.js` | The controls |

Start with the cut list in `film.js`. Each line is a shot: when it starts, when it ends, which scene, which look, and the words on top.

## Save it as a video

This needs [ffmpeg](https://ffmpeg.org) and Chrome.

```bash
npm install
npm run export
```

## Credits

Made by [Isaiah Bjork](https://x.com/isaiah_bjork) with Claude Opus 5.6.

The code is MIT, so use it however you like. The typeface is Bjork Grotesk Display, derived from [Geist](https://github.com/vercel/geist-font), under the SIL Open Font License in `fonts/OFL.txt`.
