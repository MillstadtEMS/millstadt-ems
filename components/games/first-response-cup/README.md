Website source uses esbuild to inline the Redline decals and the Three.js runtime. Run `npm ci && npm test && npm run build` here after a roster or source change. The ready-to-serve files are in public/games/first-response-cup. Open index.html on the site or directly from this directory in the public folder.

Use Node 24. The game is standalone and makes no online requests during a race. The Three.js runtime, redline painters and game logic are bundled in cup.js. After rebuilding, review the output and update the First Response Cup SHA-256 in eslint.config.mjs. ESLint continues to check the readable source.

Gateway Regional is an arcade interpretation of the 1.25-mile oval in Madison, Illinois, with an exaggerated view of the Arch. The remaining nine circuits are fictional. Reference for the oval: https://wwtraceway.com/track-rental/
