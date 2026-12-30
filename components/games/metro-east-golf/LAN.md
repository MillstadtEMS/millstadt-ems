# Pin Duel on the same Wi-Fi

Two to four golfers play three closest-to-the-pin rounds on Triple Lakes No. 3. Everyone tees off on their own device in the same wind. Each golfer has one shot per round. The host scores the closest final distance to the inch and awards one point to each golfer tied for the closest shot. Water or out-of-bounds shots earn no points. Tied tournament leaders share the win.

## Start the match

1. Put the hosting computer and the other players on the same trusted private network. Leave the game source folder and its built `preview` folder together. Node.js 22 or later is needed only on the hosting computer.
2. From the game source folder run `node lan.mjs --lan`. Keep that terminal open. If the game has not yet been built, first run `npm ci` and `npm run build`.
3. Open the exact HTTP address printed by the terminal on every device, including the host. The first player selects an agency and uniform and chooses **Create room**.
4. The other players select their golfer, enter the six digits and choose **Join room**. Select **Ready** on each device. Once everyone is in, the room captain chooses **Start duel**.
5. Aim, choose a club and press the swing button three times to set power and accuracy. The next leaderboard appears after your shot. The captain chooses **Next round** once each golfer has scored.
6. Choose **Rematch** after the third round or **Leave** to exit. Press Control-C on the hosting computer to stop the server.

The lobby works by touch or mouse. With a keyboard, use Tab or arrows to move between controls and Enter to choose. With a standard controller, use the D-pad and A. In the room-code field, use left and right to select a digit, up and down to change it and A to join. B exits the field.

## Network and cleanup

- The host listens on one private IPv4 address and port 39875. If the printed address belongs to the wrong adapter, stop the host and run `node lan.mjs --lan 192.168.1.24` with the hosting computer's actual Wi-Fi address in place of the example. Guest networks may block communication between devices.
- Keep the host on a trusted network. The numeric code identifies a room. Player scores come from participants' game clients. The host uses plain local HTTP, has no accounts or online services, and keeps rooms and game state in memory. Do not publish the port or use port forwarding.
- Keep the game tab open during play. A browser refresh loses that seat. After about 90 seconds without a check-in, the server removes the disconnected player and passes captain duties to another golfer if needed. A match with fewer than two connected players returns to its lobby. Empty rooms disappear.
- The standalone file, website package and District 39 cartridge have no LAN transport. Only the local Node server adds the Pin Duel lobby and score messages. No connection to a public website or central game service is required after the build.

## Local verification

For a single computer, `node lan.mjs` without the flag serves only the loopback address. Open the printed address in two separate tabs to play through the lobby. Run `node --test lan-test.mjs` after the game build to check local packaging, multiplayer scoring, readiness, seat cleanup and the client event flow. The tests start temporary loopback hosts and close them.
