// Bundled help: available without internet, even when a pairing attempt fails.
// Keep product limitations aligned with the signed game's tested platform matrix.
export const SETUP=[
 {title:"Before you start",steps:[
  "Open District 39 on every device before going offline. Install or cache the full game and all map assets first; the browser may need Internet for its first load.",
  "Use the same game build on every device. A build mismatch is rejected; don't try to bypass it.",
  "Connect everyone to the same private Wi-Fi network. Devices can use different access points or Ethernet on the same LAN if the network allows them to talk to one another.",
  "Pick the most powerful available device as host. Keep it plugged in, awake and in the foreground. Each guest also needs its own copy of the game.",
  "Allow local-network access when prompted. Use only a network you trust and play only with people you invite."
 ]},
 {title:"Host a session",steps:[
  "Select Local Area Network (LAN) → Host game.",
  "In the game crew setup, choose a unit and available crew seat for your first guest. The host's own players may use couch split-screen.",
  "Generate an invitation. Share or copy the complete invitation to that guest. Use QR scanning only if your build offers it.",
  "The guest joins by creating a reply. Paste or scan that reply on the host and select Connect guest.",
  "Wait for the confirmation, then add the next guest. The host can admit players only while performance and network conditions allow.",
  "Start or resume the shared game. All players share the host's district, but have their own assigned controls and crew roles."
 ]},
 {title:"Join a session",steps:[
  "Join the same private Wi-Fi as the host. Open the game and select Local Area Network (LAN) → Join game.",
  "Receive the complete invitation from your host. Paste it into the invitation box. If the build offers an offline QR scanner, scan every frame.",
  "Select Create reply, then share or copy the reply back to the host. Keep this screen open.",
  "The host pastes your reply and selects Connect guest; select Wait for host on your device. Both sides must finish pairing before entering the district.",
  "Once connected, join the assigned vehicle and role. Release the accelerator, brake and sticks before moving."
 ]},
 {title:"No Internet? Use a private router or hotspot",steps:[
  "A Wi-Fi router can create a LAN even if its Internet cable is disconnected. Load the game on every device before disconnecting Internet access.",
  "On iPhone/iPad where Personal Hotspot is available, open Settings → Personal Hotspot, enable Allow Others to Join, and connect other devices through Wi-Fi.",
  "On Android, open Settings or Quick Settings → Hotspot / Tethering, start a Wi-Fi hotspot, then connect the other devices to it. Names vary by manufacturer.",
  "A phone hotspot may use mobile data, require a carrier plan, or isolate clients. Local gameplay needs no hosted Internet relay, but hotspot or initial game downloads can still use data.",
  "A private travel router without a WAN connection is often more predictable than a phone hotspot. Do not disable safety settings on a public or workplace network."
 ]}
];
export const COMPATIBILITY=[
 {name:"iPhone ↔ iPad / iPhone",status:"Target",detail:"Same-LAN play is intended; allow local-network access and keep the game open. Requires verified physical testing for this build."},
 {name:"Apple ↔ Android phones/tablets",status:"Target",detail:"Use the common same-LAN transport with matching builds. Native router-free discovery and direct Bluetooth pairing are not included yet."},
 {name:"Windows / Mac ↔ mobile",status:"Target",detail:"Use a supported secure browser or installed client on the same LAN. A local firewall must allow the app; do not turn off the firewall globally."},
 {name:"TV / console",status:"Varies by platform",detail:"Only a released client with compatible networking and input support can join. A TV browser or console cannot be assumed to support LAN."},
 {name:"Same-router Wi-Fi / Ethernet",status:"Intended",detail:"No dedicated server or Internet relay. Players can be in different rooms if their devices can reach each other on the private network."},
 {name:"Private hotspot",status:"Network dependent",detail:"Works only if the hotspot permits direct local traffic. Use a private router if client isolation prevents connection."},
 {name:"Bluetooth game controllers",status:"Separate feature",detail:"Pair the Xbox or other supported controller to your own device first. This does not connect player devices together."},
 {name:"Bluetooth-only device-to-device",status:"Not available",detail:"Cross-platform Bluetooth/Wi-Fi discovery without a shared LAN is a future native feature; pairing controllers does not enable it."},
 {name:"Remote Internet / cellular-only",status:"Not available",detail:"Players on separate networks cannot connect through this LAN mode. No cloud relay, Internet lobby or port forwarding is required or provided."},
 {name:"Mixed builds or sleeping host",status:"Not supported",detail:"Use the same updated build, keep the host running, and rejoin after disconnect. Host migration is not implemented."}
];
export const TROUBLE=[
 {title:"Can't find or connect to the host",body:"Verify the Wi-Fi network name on both devices; guest Wi-Fi may have client isolation. Move closer, use a private router, allow local-network permission, and check the same build. Don't use a VPN if it blocks local traffic; where permitted, pause it or use a trusted local network instead. Generate a fresh invitation. There is no online room list to search."},
 {title:"No local network path or no local candidates",body:"The device/browser couldn't find a direct local connection. Verify Wi-Fi, then check app permissions and network isolation. On iPhone/iPad: Settings → Privacy & Security → Local Network → allow District 39 or its browser if listed. Reload and retry; use another compatible device if it still fails."},
 {title:"Invitation doesn't work, is too long or expires",body:"Use the entire code, not a short text PIN. Share the host's invitation to the guest and the guest's reply back to the same host. Pair one guest at a time and promptly finish both steps. If expired, cancelled, corrupted or mixed with another invitation, cancel and generate a fresh invitation. The host's slot reservation expires after about one minute."},
 {title:"Same-build or wrong-room message",body:"Update or reload all clients while online, then verify the displayed build identifier matches. A reply for another guest, seat or previous invitation does not work. Don't edit the pairing code."},
 {title:"Connection times out",body:"Both players must complete the invitation and reply steps. Keep both screens open, remain on the same Wi-Fi, check permissions and firewall rules, and try a fresh invitation. If your network isolates clients, use a trusted private router. No cloud relay is used as a fallback."},
 {title:"Host is full / new join paused",body:"The game opens additional seats only when host frame time, simulation time, peer latency and network queues have sufficient headroom. Wait for conditions to recover, lower graphics, close other apps, use a stronger host or reduce the number of players. Each EMS or police unit has up to two crew members; a fire unit has up to four. Join a different available unit if that particular crew is full."},
 {title:"Lag, skipping or delayed steering",body:"Move devices nearer the access point. Prefer the strongest stable Wi-Fi, reduce graphics or split-screen render load, and pause other heavy network use. Don't add more players until latency and frame pacing recover. Try Ethernet for the host. If the problem happens in solo play too, report the game build, controller, device and steps separately from LAN."},
 {title:"Phone locks, sleeps or switches apps",body:"Keep the game in the foreground while playing. Mobile sleep/background disconnects are intentional to prevent a stuck pedal. Return to the game, obtain a new invitation and rejoin. Release all movement controls before moving."},
 {title:"Controller won't drive or a button gets stuck",body:"Check that the controller is paired to your device and assigned to your player. Only the assigned driver can drive a shared apparatus. Let go of RT/R2 and LT/L2 and center both sticks before resuming. For touch, release and touch again. If it persists, park, disconnect and reconnect the controller or session; check the same controls in solo mode."},
 {title:"The host closed the game or changed networks",body:"The host device runs the session, so the session ends if it closes or disappears. Save or complete your shift first where supported. Reopen the game, host a fresh session and re-invite everyone; automatic host migration is not available."},
 {title:"The game won't open without Internet",body:"Load or install the current game and its assets while online first. An ordinary web browser can clear cached files; offline availability depends on the installed client/cache. LAN eliminates the dedicated multiplayer server, not the initial download."},
 {title:"Can't share or copy a code",body:"Select the entire code in the read-only box and copy it manually. If available, an offline QR scanner/renderer or native local share target can exchange it. Some browser clipboard features require a secure context or permission. Never post the code publicly."},
 {title:"Internet works, but LAN doesn't",body:"Internet connectivity is not a test of device-to-device access. Public, hotel, school, guest and some workplace Wi-Fi networks intentionally isolate devices. Avoid changing managed-network policies. Try a private router/hotspot that permits local peer traffic."},
 {title:"How do I report a bug?",body:"Write down the game build, device models, OS/browser versions, controller type, Wi-Fi or hotspot, number of players, exact message and steps. Note whether both devices can reproduce it and whether solo play also fails. Do not share invitation codes, personal network passwords or personal data."}
];
export const FAQ=[
 {title:"What is LAN, exactly?",body:"Local Area Network means devices on the same reachable local network. One player hosts the game simulation and the others join that device. No paid dedicated multiplayer server, remote Internet matchmaking or subscription is required."},
 {title:"How far apart can we play?",body:"It depends on the network, not a fixed game radius. Wi-Fi may cover a room, house or multiple rooms in a station. Walls, radio interference, network isolation and device quality affect it. Start close to the router and move farther away only while the connection stays smooth."},
 {title:"How many players can join?",body:"Couch mode is up to four players on one screen. LAN can span multiple apparatus crews. The host starts conservatively and allows more only with measured performance headroom and tested capacity. There is no guaranteed player count across phones and computers."},
 {title:"Can two people share an ambulance?",body:"The crew design supports Medic, EMT and PHRN combinations in a two-person ambulance. Police can have one or two officers; fire can have one through four crew members. One player drives while partners perform crew tasks and share the call. Availability depends on the integrated game build."},
 {title:"Can my friend use a phone while I use a tablet or controller?",body:"That's the goal of the cross-platform LAN mode: independent touch or assigned controllers, each player's own view, and one shared district. The compatibility page lists which combinations still need physical certification."},
 {title:"Is it private?",body:"Sessions require a host invitation and guest reply, with matching room, slot and game build. The game protocol accepts inputs rather than guest-provided positions or completed tasks. Use trusted private Wi-Fi, do not share invitation codes publicly, and cancel any unfamiliar pairing."},
 {title:"Does it need a server?",body:"No separate rented server. The host device itself is authoritative for the session. The fastest device is usually the best host. If the host leaves, the session ends."},
 {title:"Does LAN replace couch play?",body:"No. Couch co-op has up to four players sharing one screen. LAN is for players using nearby devices; where supported, couch players on the host can play with LAN guests."}
];
