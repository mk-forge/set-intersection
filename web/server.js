let https = require('https');
let fs = require('fs');
let path = require('path');

let mimeTypes = {
    '.html': 'text/html',
    '.js': 'text/javascript',
    '.mjs': 'text/javascript',
    '.css': 'text/css',
    '.wasm': 'application/wasm',
    '.data': 'application/octet-stream',
    '.svg': 'image/svg+xml'
};

let tlsOptions = {
    key: fs.readFileSync(path.resolve(__dirname, 'key.pem')),
    cert: fs.readFileSync(path.resolve(__dirname, 'cert.pem'))
};

let server = https.createServer(tlsOptions, (req, res) => {
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
    res.setHeader('Cross-Origin-Embedder-Policy', 'require-corp');

    let rootDir = path.resolve(__dirname);
    let safeUrl = decodeURIComponent(req.url.split('?')[0]);
    let filePath = path.resolve(rootDir, '.' + (safeUrl == '/' ? '/index.html' : safeUrl));

    if (!filePath.startsWith(rootDir + path.sep)) {
        res.writeHead(403);
        res.end('Forbidden');
        return;
    }

    let ext = path.extname(filePath);

    let cacheControl;
    if (req.url.startsWith('/docs/'))
        cacheControl = 'public, max-age=31536000, immutable';
    else if (ext == '.html')
        cacheControl = 'no-cache';
    else
        cacheControl = 'public, max-age=31536000, immutable';

    fs.readFile(filePath, (error, data) => {
        if (error) {
            res.writeHead(404);
            res.end('Not found');
            return;
        }
        res.writeHead(200, { 'Content-Type': mimeTypes[ext] || 'application/octet-stream', 'Cache-Control': cacheControl });
        res.end(data);
    });
});

server.listen(8000, () => {
    console.log('Server running at https://localhost:8000');
});