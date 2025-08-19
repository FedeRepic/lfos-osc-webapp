// ws-osc-gateway.js
// Usage: node ws-osc-gateway.js [listenPort]
// Example: node ws-osc-gateway.js 8081
const WebSocket = require('ws');
const osc = require('osc'); // npm install osc
const listenPort = process.argv[2] ? parseInt(process.argv[2]) : 8081;

const wss = new WebSocket.Server({ port: listenPort });
console.log(`WebSocket server listening on ws://0.0.0.0:${listenPort}`);

wss.on('connection', (ws, req) => {
  console.log('client connected', req.socket.remoteAddress);
  // default target
  let target = { host: '127.0.0.1', port: 9000 };
  // UDP port to send OSC
  const udpPort = new osc.UDPPort({
    localAddress: "0.0.0.0",
    localPort: 0,
    remoteAddress: target.host,
    remotePort: target.port,
  });
  udpPort.open();

  ws.on('message', (msg) => {
    try{
      const data = JSON.parse(msg.toString());
      if(data.type === 'config' && data.target){
        const parts = data.target.split(':');
        const host = parts[0]; const port = parseInt(parts[1] || '9000');
        target = { host, port };
        console.log('Set target to', target);
        // reconfigure udpPort by closing and reopening
        try{ udpPort.close(); }catch(e){}
        // create new udp port
        const newUdp = new osc.UDPPort({localAddress: "0.0.0.0", localPort: 0, remoteAddress: host, remotePort: port});
        newUdp.open();
        // replace reference
        udpPort.on('close', ()=>{});
        // set current port variable (not ideal but fine for simple gateway)
        udpPort.remoteAddress = host; udpPort.remotePort = port;
        ws.send(JSON.stringify({ status: `target set ${host}:${port}` }));
        return;
      }
      if(data.type === 'osc' && data.address){
        // map args into osc types (numbers or strings)
        const args = (data.args||[]).map(a => {
          if(typeof a === 'number') return { type: 'f', value: a };
          return { type:'s', value: String(a) };
        });
        const packet = { address: data.address, args: args };
        // send via osc
        try{
          // osc.js supports send with UDPPort
          if(udpPort && udpPort.opened){
            udpPort.send(packet, target.host, target.port);
          } else {
            // fallback use a temporary UDP port
            const t = new osc.UDPPort({ localAddress: "0.0.0.0", localPort: 0 });
            t.open();
            t.on('ready', ()=>{ t.send(packet, target.host, target.port); t.close(); });
          }
        }catch(e){
          console.error('send error', e);
        }
        return;
      }
    }catch(e){
      console.error('invalid json', e);
    }
  });

  ws.on('close', ()=>{ console.log('client disconnected'); try{ udpPort.close(); }catch(e){} });
});

