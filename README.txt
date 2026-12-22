SATPURA SAATHI - UPDATED MAC / WINDOWS QUICK START
===================================================
This is a laptop-based presentation prototype. All sensor readings, disaster
scenarios, network availability and shelter/route details are DEMO DATA.
It does not connect to live satellites, government departments, real sensors,
real SIM/fiber/satellite/radio links or emergency services. Do not use it for
real evacuation decisions.

REQUIREMENTS
- macOS or Windows
- Node.js 18 or newer
- Chrome, Edge or Safari (Chrome/Edge recommended for speech voices)

RUN ON MAC
1. Extract SATPURA-SAATHI-Prototype.zip (double-click the ZIP in Finder).
2. Open Terminal.
3. Run: cd ~/Downloads/SATPURA-SAATHI
4. Run: npm start
5. Keep Terminal open while using the dashboard.
6. Open http://localhost:3000 in Chrome/Safari.

RUN ON WINDOWS
1. Extract the ZIP.
2. Open the extracted SATPURA-SAATHI folder.
3. Type cmd in the File Explorer address bar and press Enter.
4. Run: npm start
5. Open http://localhost:3000 in Chrome/Edge.

DEMO FEATURES
- Select Flood, Landslide, Heavy Rainfall, Cyclone, Heatwave or Forest Fire.
- Select Marathi, Ahirani, Malvani, Hindi or English voice warning.
- Play all language warnings sequentially.
- Test the electronic siren for up to 20 seconds; Stop Siren stops it earlier.
- Simulate availability of Ethernet/Fiber, 4G/5G, Satellite and authorized radio.
- Automatic failover priority: Ethernet/Fiber > 4G/5G > Satellite > authorized radio > offline local monitoring.
- Uncheck a higher-priority link to demonstrate automatic switching to the next available link.

LANGUAGE NOTE
Marathi and Hindi use browser speech synthesis. Ahirani and Malvani phrases are
prototype draft wording and use a Marathi browser voice fallback. Dialect wording
must be checked by native speakers, and native voice recordings should be stored
locally for a real device. Browser voice availability varies by computer.

NETWORK NOTE
The link availability controls simulate network failures and automatic failover.
They do not activate real connectivity. Satellite communication requires a
compatible terminal/service. Radio requires authorized equipment/frequencies.
If all external links fail, local sensors and locally stored warnings can continue,
but fresh remote alerts cannot arrive.

STOP
Press CTRL+C in the Terminal window.


RECORDED ANNOUNCEMENTS
----------------------
- This build includes the 21 uploaded voice recordings: 7 Ahirani, 7 Malvani, 7 Marathi.
- Marathi, Ahirani and Malvani playback uses the provided recorded audio, converted to MP3 for wider browser compatibility. Original OPUS files are also kept in public/audio/<language>/original-opus/.
- The first six clips in each ZIP are provisionally assigned to the six scenario buttons in this order: Flood, Landslide, Heavy Rainfall, Cyclone, Heatwave, Forest Fire. The seventh clip is available as “Play extra recording”.
- IMPORTANT: This assignment is based on upload/archive order and clip lengths only. The spoken content has not been independently transcribed or verified, so play and check each clip before presenting. If any clip is assigned to the wrong disaster, update public/audio/manifest.json and the recordedFiles map in public/app.js.
- Hindi and English announcements continue to use browser speech synthesis; no Hindi/English recordings were uploaded.


AUTOMATIC ALERT AUDIO (DEMO): Selecting a disaster scenario starts the selected-language recording and a 20-second electronic siren. Selecting Normal stops the siren and plays the Normal / Relaxation clip for Marathi, Ahirani or Malvani. Browser autoplay policies may require the user to interact with the page once or tap Play selected announcement. This is a laptop demo; real sensors and official feeds are not connected.
