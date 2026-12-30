# Code 3 SlugFest on local Wi-Fi

## Start a game

Use a computer with Node.js 22 or later and this website checkout. In the website repository, run the following commands.

```sh
cd components/games/code-3-slugfest
npm ci
npm run build
npm run lan
```

1. On the host computer, open [http://127.0.0.1:39453/](http://127.0.0.1:39453/). Choose the teams and uniforms, then create a LAN room. Only a browser connecting over loopback can create a room.
2. Give the other players the Wi-Fi address printed in the terminal and the six-character room code. Each guest opens that address on their own device and enters the code. Use the address for the shared network. A loopback address always points back to the device opening it.
3. The host starts the game. Players one and three share a team, and players two and four share the other. The CPU fills empty seats. Guests can leave and rejoin an open seat with the same code.
4. Keep the host tab open. Closing or reloading it ends that room. Stop the server with Ctrl+C. Restart it if you change networks, rebuild assets or change the roster.

If port 39453 is busy, run `PORT=3940 npm run lan` and use the addresses printed by that process. If a guest cannot connect, check that both devices are on the same private IPv4 network, that its Wi-Fi settings allow device-to-device connections and that the host firewall permits the selected port on that network.

## HTTPS and controllers

The public website and the District 39 cabinet run on one screen. Only the local server adds the LAN client. The public site never scans for hosts or sends a join code to the local network.

Opening the local page over HTTP uses a same-origin `ws://` socket. Anyone able to observe unencrypted network traffic could see the code and inputs. Use this mode only with people you trust on a private network. Keep the port off the internet. A join code selects a room and does not encrypt traffic.

Browsers generally restrict insecure WebSockets opened by HTTPS pages. Some allow local-network exceptions behind a permission prompt. For a reliable encrypted setup, serve the local page over HTTPS with its matching `wss://` connection. Use a certificate trusted by each device whose subject alternative names include the host's LAN IP and the loopback IP or `localhost` used by the host. Store the private key outside the repository and public directories.

```sh
TLS_CERT=/private/path/fullchain.pem TLS_KEY=/private/path/key.pem npm run lan
```

Use the printed HTTPS addresses. If the certificate covers `localhost` instead of 127.0.0.1, open `https://localhost:39453/` on the host. Resolve certificate warnings before playing. Some browsers restrict gamepads or USB sticks in gamepad mode on insecure origins. Loopback can qualify as a secure context even over HTTP. For guests, use trusted HTTPS or use the keyboard, touch controls or a keyboard-mode arcade stick.

Browser background is available in [MDN's WebSocket guide](https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API/Writing_WebSocket_client_applications#security_considerations), [MDN's guide to secure contexts](https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Secure_Contexts) and [Chrome's local network guidance](https://developer.chrome.com/docs/modern-web-guidance/guides/security/local-network-access).

## Implementation and checks

The local server simulates the game at 60 steps per second and sends public snapshots at 30 updates per second. The server assigns the seat for each socket, validates inputs against the current phase and allows at most 100 ms of timing compensation. It sends no pitch selection during windup. The server runs rooms in memory without accounts, saved data, analytics, proxy routes or portal connections.

The server preloads a small list of static game files, rejects symlinks and never resolves incoming paths against the filesystem. If adding more approved logos, add their exact public paths to the allowlist in `host.mjs` as well as the filenames in `teams.js`. Run `node --test lan.test.mjs` to check four simulated clients, seat changes, hidden pitch selection, invalid origins and the static asset boundary over loopback.
