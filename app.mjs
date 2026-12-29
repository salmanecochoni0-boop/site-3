import http from 'node:http';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomUUID } from 'node:crypto';
const here = dirname(fileURLToPath(import.meta.url));
export function createApp(dataFile = join(here, 'data', 'social.json')) {
  let s = { profiles: [], posts: [], rooms: ['Général','Idées'], messages: [], requests: [], activity: [] };
  try { s = { ...s, ...JSON.parse(readFileSync(dataFile, 'utf8')) }; }
  catch (e) { if (e.code !== 'ENOENT') throw e; }
  const page = readFileSync(join(here,'index.html'),'utf8');
  const save = () => { mkdirSync(dirname(dataFile),{recursive:true}); writeFileSync(dataFile,JSON.stringify(s),'utf8'); };
  const image = v => typeof v === 'string' && /^data:image\/(png|jpeg|webp|gif);base64,/.test(v) && v.length < 2800000 ? v : '';
  const notify = (to,from,text) => { if(to !== from) s.activity.push({id:randomUUID(),to,from,text,time:Date.now()}); };
  return http.createServer(async (req,res) => {
    const reply = (status,body,type='application/json') => {
      res.writeHead(status,{'Content-Type':type+'; charset=utf-8'});
      res.end(type==='application/json'?JSON.stringify(body):body);
    };
    const path = (req.url||'/').split('?')[0];
    if(req.method==='GET' && path==='/') return reply(200,page,'text/html');
    if(req.method==='GET' && path==='/state') return reply(200,s);
    if(req.method!=='POST' || path!=='/action') return reply(404,{error:'Page introuvable'});
    try {
      let raw='';
      for await(const chunk of req) { raw+=chunk.toString('utf8'); if(raw.length>3000000) return reply(400,{error:'Fichier trop volumineux'}); }
      const b=JSON.parse(raw);
      const name=String(b.name||'').trim().slice(0,40);
      if(!name) return reply(400,{error:'Choisis un nom'});
      if(b.type==='profile') {
        const p=s.profiles.find(x=>x.name===name);
        const values={name,bio:String(b.bio||'').slice(0,200),photo:image(b.photo)};
        if(p) Object.assign(p,values); else s.profiles.push(values);
      } else {
        if(!s.profiles.some(p=>p.name===name)) return reply(400,{error:'Profil introuvable'});
        const text=String(b.text||'').trim().slice(0,2000);
        if(b.type==='post') {
          const photo=image(b.photo);
          if(!text&&!photo) return reply(400,{error:'Ajoute du texte ou une photo'});
          s.posts.unshift({id:randomUUID(),name,text,photo,time:Date.now(),likes:[],comments:[]});
        } else if(b.type==='like' || b.type==='comment') {
          const p=s.posts.find(x=>x.id===b.id);
          if(!p) return reply(400,{error:'Publication introuvable'});
          if(b.type==='like') {
            if(p.likes.includes(name)) p.likes=p.likes.filter(x=>x!==name);
            else { p.likes.push(name); notify(p.name,name,'a aimé ta publication'); }
          } else {
            if(!text) return reply(400,{error:'Commentaire vide'});
            p.comments.push({name,text,time:Date.now()}); notify(p.name,name,'a commenté ta publication');
          }
        } else if(b.type==='room') {
          const room=String(b.room||'').trim().slice(0,40);
          if(!room) return reply(400,{error:'Nom de salon vide'});
          if(!s.rooms.includes(room)) s.rooms.push(room);
        } else if(b.type==='message') {
          if(!text||!s.rooms.includes(b.room)) return reply(400,{error:'Message invalide'});
          s.messages.push({name,text,room:b.room,time:Date.now()});
        } else if(b.type==='request') {
          if(b.to===name||!s.profiles.some(p=>p.name===b.to)) return reply(400,{error:'Profil invalide'});
          if(!s.requests.some(r=>(r.from===name&&r.to===b.to)||(r.from===b.to&&r.to===name))) {
            s.requests.push({from:name,to:b.to,status:'pending'}); notify(b.to,name,"t’a envoyé une demande d’ami");
          }
        } else if(b.type==='accept') {
          const r=s.requests.find(x=>x.to===name&&x.from===b.from&&x.status==='pending');
          if(!r) return reply(400,{error:'Demande introuvable'});
          r.status='accepted'; notify(r.from,name,'a accepté ta demande');
        } else return reply(400,{error:'Action inconnue'});
      }
      save(); return reply(200,{ok:true});
    } catch { return reply(400,{error:'Action impossible'}); }
  });
}
