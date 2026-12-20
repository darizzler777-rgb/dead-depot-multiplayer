DEAD DEPOT MULTIPLAYER - FIRST ONLINE CO-OP BUILD

This package adds a Node.js + Socket.IO server and a room UI to the existing song-free game.
It currently supports room creation/joining (up to 4 players) and live player-position/heading replication.
It is an initial networking milestone: zombie health/AI, inventory, generator state, loot and vehicles are NOT yet authoritative/shared. Those require further gameplay integration before calling the world fully synchronized.

DEPLOY ON RENDER
1. Upload/extract all package contents into the root of a NEW GitHub repository (keep public/index.html in the public folder).
2. In Render choose New + > Web Service and connect that repository.
3. Runtime: Node. Build command: npm install. Start command: npm start.
4. Deploy. The same Render service serves the game and the WebSocket endpoint.
5. Open the Render URL in two browser tabs/devices. Tap MULTIPLAYER, create a room in one, then enter the room code in the other.

Do not deploy this as a Static Site; it needs a persistent Node Web Service for Socket.IO.
