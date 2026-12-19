const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const {DatabaseSync} = require('node:sqlite');
const hostname = '127.0.0.1';
const port = Number(process.env.DEMO_PORT || 38762);
const origin = 'http://' + hostname + ':' + port;
const db = new DatabaseSync(path.join(__dirname, 'demo_profiles.sqlite'));
db.exec(`CREATE TABLE IF NOT EXISTS demo_profiles (
  id INTEGER PRIMARY KEY,
  number_example TEXT NOT NULL CHECK(number_example IN ('demo-1','demo-2','demo-3')),
  nickname_example TEXT NOT NULL CHECK(nickname_example IN ('DemoFC','BlueTeam','GoalTest'))
)`);
const insert = db.prepare('INSERT INTO demo_profiles (number_example,nickname_example) VALUES (?,?)');
const samples = new Set(['demo-1','demo-2','demo-3']);
const nicks = new Set(['DemoFC','BlueTeam','GoalTest']);

const server = http.createServer(async (req,res) => {
  const json = (status,data) => {
    res.writeHead(status, {'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});
    res.end(JSON.stringify(data));
  };
  if (req.headers.host !== hostname + ':' + port) return json(403,{ok:false});
  if (req.method === 'GET' && req.url === '/') {
    res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});
    return res.end(fs.readFileSync(path.join(__dirname,'index.html')));
  }
  if (req.method !== 'POST' || req.url !== '/demo-profile') return json(404,{ok:false});
  if (req.headers.origin !== origin || req.headers['content-type'] !== 'application/json') return json(403,{ok:false});
  try {
    let raw = '';
    req.setEncoding('utf8');
    for await (const chunk of req) {
      raw += chunk;
      if (raw.length > 256) return json(413,{ok:false});
    }
    const data = JSON.parse(raw);
    if (!data || !samples.has(data.numberExample) || !nicks.has(data.nickExample)) {
      return json(400,{ok:false});
    }
    insert.run(data.numberExample,data.nickExample);
    return json(201,{ok:true});
  } catch {
    return json(400,{ok:false});
  }
});
server.listen(port,hostname, () => console.log('Open ' + origin + ' in your browser.'));
