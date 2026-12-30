# Code 3 Ice on a private network

## Start a match

1. On one computer, install [Node.js](https://nodejs.org/) 22 or newer. Extract the entire LAN host ZIP. Other players only need a web browser and access to the same private network.
2. Open `Start-Mac.command` on macOS or `Start-Windows.cmd` on Windows. Alternatively, open a terminal in the extracted Code-3-Ice folder and run `node tools/code-3-ice-lan/server.mjs`. The game files and the WebSocket library are bundled. Keep the terminal running.
3. On the host computer, open [the local game](http://127.0.0.1:3939/), choose LAN and create a room. Share the six-character code and the private network URL shown in the terminal. If multiple addresses appear, use the one for the Wi-Fi or Ethernet network you share with the other players.
4. On each guest device, open that network URL, for example `http://192.168.1.24:3939/`. Choose LAN and enter the code. Up to three guests can join the host. Keep the host's browser tab active during play. Closing it ends the room. Stop the server with Ctrl+C.

A guest cannot use the host's 127.0.0.1 link because that address always points back to the device using it. If guests cannot connect, check client isolation on guest Wi-Fi and whether your firewall permits inbound TCP 3939 on your private network. Use `ICE_PORT` to change the port. Keep port forwarding disabled.

## HTTPS and controllers

An HTTPS page opening a plain `ws://` socket can trigger a mixed-content block. The public site and District 39 cabinet never connect to a local server. For LAN, open the page served by the LAN computer on every participating device. It connects to its own origin at `/play`, using `ws://` for HTTP and `wss://` for HTTPS.

Plain HTTP is unencrypted. Use it only on a trusted LAN. A six-character code identifies a room and anyone on that network with the code can join an open slot. HTTP on a private IP address may also prevent a browser from exposing a gamepad or USB arcade stick. A keyboard works independently of the Gamepad API. Browsers generally treat the host's loopback address as a secure context.

For secure LAN play, use a TLS certificate with a matching DNS name or IP address and a chain trusted by every device. Keep the key and certificate outside the game folder. For a hostname, configure local DNS to resolve it to the host's private IPv4 address and set `ICE_NAME` to that name. For an IP certificate, omit `ICE_NAME` and use the matching address. For example, in a macOS or Linux terminal from the extracted folder run

```sh
ICE_CERT=/path/to/fullchain.pem ICE_KEY=/path/to/private-key.pem ICE_NAME=rink.example.local \
  node tools/code-3-ice-lan/server.mjs
```

Then all players open `https://rink.example.local:3939/` with their own matching hostname. A certificate warning means trust or the name needs fixing. Do not bypass browser security settings.

See [MDN on WebSocket security](https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API/Writing_WebSocket_client_applications#security_considerations), [MDN on secure contexts](https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Secure_Contexts) and [Mozilla on gamepads](https://hacks.mozilla.org/2020/07/securing-gamepad-api/).

## What the server does

The first browser runs the match simulation. The server relays guest controls and the host's game snapshots. Rooms exist only in memory. The server accepts local and private IPv4 connections and serves an explicit list of game files and matching roster PNGs. It has no login, database, scores service or connection to portal systems. The WebSocket dependency and its MIT license are in `tools/code-3-ice-lan/node_modules/ws`.

## Building from the website source

In the full repository, use `cd tools/code-3-ice-lan`, then `npm ci --ignore-scripts`, `npm test` and `npm start`. After changing any game files, run `npm run pack` in this directory to refresh `public/games/code-3-ice/lan-host.zip`. The public ZIP contains only the LAN runtime, its WebSocket dependency, launchers, instructions and the reviewed game assets.
