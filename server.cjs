const http=require('node:http'),fs=require('node:fs'),{DatabaseSync}=require('node:sqlite')
process.chdir(__dirname)
const db=new DatabaseSync('fifa_gems.sqlite')
if(!db.prepare('PRAGMA table_info(users)').all().some(c=>c.name==='game_nick'))db.exec('ALTER TABLE users ADD COLUMN game_nick TEXT')
const insert=db.prepare('INSERT INTO users(username,game_nick) VALUES (?,?) ON CONFLICT(username) DO NOTHING RETURNING id,username')
const host='127.0.0.1:38762'
http.createServer(async(req,res)=>{
 const end=(code,data={})=>res.writeHead(code,{'Content-Type':'application/json'}).end(JSON.stringify(data))
 if(req.headers.host!==host)return end(403)
 if(req.method==='GET'&&req.url==='/')return res.writeHead(200,{'Content-Type':'text/html;charset=utf-8','Cache-Control':'no-store'}).end(fs.readFileSync('index.html'))
 if(req.method!=='POST'||req.url!=='/profile')return end(404)
 if(req.headers.origin!=='http://'+host||req.headers['content-type']!=='application/json')return end(403)
 let username,game_nick
 try{
 let raw=''
 req.setEncoding('utf8')
 for await(const chunk of req){raw+=chunk;if(raw.length>256)return end(413)}
 ;({username,game_nick}=JSON.parse(raw))
 if(typeof game_nick!=='string'||!/^\p{L}[\p{L}0-9_]{2,23}$/u.test(game_nick))return end(400)
 if(typeof username!=='string'||!/^\p{L}[\p{L}0-9_]{2,23}$/u.test(username))return end(400)
 }catch{return end(400)}
 try{const row=insert.get(username,game_nick);return row?end(201,row):end(409)}catch{return end(500)}
}).listen(38762,'127.0.0.1',()=>{
 console.log('http://'+host+' - Keep this window open. Press Ctrl+C to stop.')
 if(process.argv.includes('--open'))require('node:child_process').spawn('explorer.exe',['http://'+host],{windowsHide:true}).on('error',()=>console.log('Open the address above.'))
})


