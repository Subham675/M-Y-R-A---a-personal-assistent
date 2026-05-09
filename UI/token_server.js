// token_server.js
// Run with: node token_server.js

const http = require('http');
const { AccessToken } = require('livekit-server-sdk');
require('dotenv').config();

const API_KEY    = process.env.LIVEKIT_API_KEY;
const API_SECRET = process.env.LIVEKIT_API_SECRET;
const PORT       = 3001;

const server = http.createServer(async (req, res) => {
    // Allow CORS so browser can fetch token
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Content-Type', 'application/json');

    if (req.url === '/token') {
        try {
            const token = new AccessToken(API_KEY, API_SECRET, {
                identity: 'myra-user-' + Date.now(),
                ttl: '1h',
            });
            token.addGrant({
                roomJoin: true,
                room: 'myra-room',
                canPublish: true,
                canSubscribe: true,
            });
            const jwt = await token.toJwt();
            res.writeHead(200);
            res.end(JSON.stringify({ token: jwt }));
        } catch (e) {
            res.writeHead(500);
            res.end(JSON.stringify({ error: e.message }));
        }
    } else {
        res.writeHead(404);
        res.end(JSON.stringify({ error: 'Not found' }));
    }
});

server.listen(PORT, () => {
    console.log(`✅ Token server running at http://localhost:${PORT}`);
    console.log(`   Get token at: http://localhost:${PORT}/token`);
});
