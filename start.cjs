const fs=require('fs'),path=require('path'),http=require('http')
http.createServer((req,res)=>{
let url=req.url.split('?')[0],file=path.resolve(__dirname,'.'+(url==='/'?'/index.html':url))
if(!file.startsWith(__dirname+path.sep)||!fs.statSync(file,{throwIfNoEntry:false})?.isFile()){res.writeHead(404);res.end();return}
res.setHeader('Content-Type',({'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.json':'application/json','.wasm':'application/wasm'})[path.extname(file)]||'application/octet-stream')
res.setHeader('Cache-Control','no-store');fs.createReadStream(file).pipe(res)
}).listen(5199,'127.0.0.1',()=>console.log('http://127.0.0.1:5199/'))

