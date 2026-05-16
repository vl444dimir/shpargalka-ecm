const https = require('https');
const fs = require('fs');
const path = require('path');
const os = require('os');

async function start() {
    const selfsigned = require('selfsigned');
    const pems = await selfsigned.generate([{ name: 'commonName', value: 'localhost' }], { days: 3650 });

    const certPath = path.join(__dirname, 'cert.pem');
    const keyPath = path.join(__dirname, 'key.pem');
    fs.writeFileSync(certPath, pems.cert);
    fs.writeFileSync(keyPath, pems.private);

    const options = { cert: pems.cert, key: pems.private, rejectUnauthorized: false };

    const serve = require('serve-handler');

    https.createServer(options, (req, res) => {
        serve(req, res, { public: __dirname });
    }).listen(3443, () => {
        console.log('HTTPS server started!');
        console.log('Open on your phone:');
        const ifaces = os.networkInterfaces();
        for (const name of Object.keys(ifaces)) {
            for (const iface of ifaces[name]) {
                if (iface.family === 'IPv4' && !iface.internal) {
                    console.log(`  https://${iface.address}:3443`);
                }
            }
        }
        console.log('\nAccept the security warning in Chrome.');
    });
}

start().catch(console.error);
