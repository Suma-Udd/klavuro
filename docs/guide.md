# Guide

[Back to the README](../README.md)

- [Where do I get a MIDI file?](#where-do-i-get-a-midi-file)
- [Using a recording instead](#using-a-recording-instead)
- [The sustain pedal](#the-sustain-pedal)
- [For TikTok, Reels and Shorts](#for-tiktok-reels-and-shorts)
- [The camera](#the-camera)
- [Cut your video](#cut-your-video)
- [Your own pictures](#your-own-pictures)
- [Text on your video](#text-on-your-video)
- [Your videos](#your-videos)
- [The settings in the app](#the-settings-in-the-app)
- [Questions](#questions)

## Where do I get a MIDI file?

A MIDI file (`.mid`) is a list of which keys were pressed and when. It gives the cleanest video, because nothing has to be guessed.

- **Digital piano or keyboard.** Most can record straight to MIDI, over USB or onto a USB stick. Look for a "record" or "USB" button, or plug it into your computer and record with a free app like [MuseScore](https://musescore.org) or GarageBand.
- **Sheet music apps.** MuseScore, Flat and Noteflight can all export MIDI.
- **The internet.** Search for the song name plus "MIDI". Lots of classical pieces are free and public domain.

No MIDI at all? Use a recording.

## Using a recording instead

Pick an audio or video file (mp3, wav, m4a, mp4, mov and more) and Klavuro figures out the notes by itself, right on your computer, and keeps the real sound under the video.

It listens with a model made only for piano, which also hears the sustain pedal and how hard each key was hit. The app downloads it once, the first time you use a recording, so you need internet for that.

The model is called Transkun (58 MB). In our tests it got about 99% of note starts right on clean recordings, and 93% on phone recordings in an echoey room.

Be realistic about this part though. **A MIDI file is exact, a recording is a very good guess.** Phone recordings, TikTok or YouTube rips, a lot of room echo, singing or other instruments in the background all make it miss some quiet notes and invent a few that weren't there. For the best result, record just the piano in a quiet room, or use MIDI if your piano can make one.

On the command line, `--keep-midi notes.mid` saves what Klavuro heard, so you can fix wrong notes in any MIDI editor and render that instead.

## The sustain pedal

When you hold the sustain pedal, a note keeps ringing after you let go of the key. So how long should the falling block be? It depends what the video is for, so you get to pick.

- **By default a block is as long as the key was held.** That's what you'd copy when learning a piece, and fast passages stay readable.
- **Turn on "Notes ring with the pedal"** (or use `--sustain pedal`) and blocks last as long as the sound does. If a key is played again while the pedal is down, the old block stops there, like on a real piano.
- **The sound always follows the pedal** either way, and a small **Sustain** sign lights up in the top right corner while it's down.

With a recording, the piano model hears the pedal too, so this works there as well.

One honest limit: with the pedal down nobody can hear the exact moment a finger left the key, because the note keeps ringing. So the lengths of pedalled notes are a good guess. Before listening Klavuro also corrects a piano that's out of tune. When it's done, **Save as MIDI** keeps what it heard as a MIDI file.

## For TikTok, Reels and Shorts

Those apps put their buttons and your caption on top of your video. Choose the format **For posting**, and the hands, the keys, the notes that are played and the chord stay clear of them, as long as your caption is short. The preview shows you where the buttons are. They're not in your video.

If you don't mind that, **Phone** has the same size and uses the whole picture.

## The camera

The camera comes closer to what's played and follows the hands. Press **Camera** to choose how:

- **Whole keyboard** stands still and shows all the keys of your song.
- **With the hands** stays close to what you play. That's how it is when you don't change anything.
- **Lively** comes closest and moves the most.
- The two sliders are for everything in between: how close it comes, and how much it moves.

Want it in one exact place? Press **Set it by hand**, drag the video to move the camera and scroll to come closer. You can do that as often as you like in a song. Your title and your texts always stay where they are.

## Cut your video

Press **Edit** and drag the two ends of the strip to where your video starts and ends. The sound is cut along with it.

## Your own pictures

You can put pictures behind the falling notes. Pick one of the five dark looks (Midnight, Sunset, Ocean, Neon or Gold), press **Edit** and then **Add picture**, and add as many as you like.

The editor is a **beta**. It's still being tested, so something can go wrong. If it does, [tell me](https://github.com/Suma-Udd/klavuro/issues/new/choose).

- Drag a picture along the strip to move it in the song, or pull its edges to make it longer or shorter.
- Drag the video itself to choose which part of the picture shows.
- Pictures melt softly into each other, and bright ones get a bit darker, so the notes stay easy to see.

## Text on your video

Press **Edit** and then **Add text**. It starts with the name of your song, and you can write whatever you like. It works with all ten looks.

- Drag the text on the video to move it, and pull its corner to make it bigger or smaller.
- On the strip you choose when it comes and how long it stays.
- The button next to the text field switches between three kinds of letters.

## Your videos

Klavuro remembers every video you make. Press **Your videos** on the start screen to play one again, or **Edit** to open its song with everything how you left it. The list stays on your computer, and taking a video off it never deletes the video itself.

## The settings in the app

| setting | what it does |
| --- | --- |
| Format | **Phone** is 1080 × 1920. **For posting** has the same size, with [room for the buttons](#for-tiktok-reels-and-shorts) of TikTok, Reels and Shorts. **YouTube** is 1920 × 1080. **Square** is 1080 × 1080. |
| Look | Five glowing colour themes and five hand made pages that also show the chord that's playing. Every note has its name on it, and a thin line leads down to its key. |
| Camera | How close it comes and how much it moves, see [the camera](#the-camera). |
| Start | How long the first note takes to land: **Right away** is 0.3 seconds, **Quick** is 1 and **Calm** is 2.5. Silence at the beginning of a recording gets cut off. It's the button next to **Create Video**. |
| Title | Text in the top corner. Leave it empty for none. Press the song's name at the top to find it. |
| Sound | **Piano** plays the notes on a piano, a real Steinway. **Recording** uses your own audio or video file. **None** makes a silent video. |
| Smooth motion | 60 frames a second. Turn it off for 30, which renders twice as fast. |
| Notes ring with the pedal | See [the sustain pedal](#the-sustain-pedal). |
| Sparks | The little sparks where notes hit the keys (pencil marks in the Paper look). |
| Hands on the keys | A woman's hands that play along, in every look. They glide to where the music goes next and press each key with a finger, so you can see roughly how it's played. They're a guide, not a teacher's fingering. |

## Questions

**How long does it take?** Often about as long as the song at 60 fps, and longer on a slow laptop. It uses all your CPU cores. Turning off smooth motion halves the time.

**Why are the hands the colours they are?** If the MIDI has two tracks (most piano MIDIs do), or tracks named something like "Left hand" and "Right hand", Klavuro uses those. Otherwise it splits by pitch. You can force the split point with `--split C4`.

**The keyboard doesn't show all 88 keys.** On purpose. It shows only the range your song uses, and the camera comes closer to what's played, so the keys are big enough to see on a phone. For more of them, press **Camera** and choose **Whole keyboard**.

**Do I need to install ffmpeg?** No, Klavuro brings its own.

**On Linux a video opens in another player.** Klavuro plays your videos right in its window when your Linux can play MP4s. If it can't, your own video player opens instead. On Ubuntu and Debian `sudo apt install gstreamer1.0-libav` adds what's missing.

**Klavuro's window doesn't open on Linux.** It draws its window with WebKitGTK, which most systems have. If yours doesn't, Klavuro tells you what to install.

**Something broke.** Please [open an issue](https://github.com/Suma-Udd/klavuro/issues) with the message you got. If it's about a MIDI file, attaching the file helps a lot.
