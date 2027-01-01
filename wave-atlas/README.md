# Wave Atlas

[Open the editor](https://pickle233333.github.io/Pickle233333/wave-atlas/)

Drag across the waveform to select an interval, or use the start and end sliders. Preview plays only the selection. Export writes an interleaved 16-bit PCM WAV file. The built-in demo is a synthetic test pulse generated in the browser.

Decoded samples stay in the browser. No audio upload, analytics or third-party libraries. Input is limited to 20 MB and, after browser decoding, five minutes of mono or stereo. Browser codec support varies. Web Audio may resample to the device's playback rate. Long compressed files can require substantial memory while decoding. Metadata is discarded.

The renderer caches absolute peaks across channels before plotting. The WAV encoder works directly from the decoded samples, including the start frame and excluding the end frame. Clipped values saturate at the signed integer limits.

Run `node --test audio.test.mjs` from this directory with Node 22 or later. Serve the parent directory over HTTP to run the UI with its shared CSS.

Design references: [BBC audiowaveform](https://github.com/bbc/audiowaveform) and [wavesurfer.js](https://github.com/katspaugh/wavesurfer.js). This project implements its own peak reduction, selection UI and PCM writer.
