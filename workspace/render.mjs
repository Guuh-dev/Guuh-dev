import {readFileSync as read,writeFileSync as write} from 'node:fs'
const user='Guuh-dev', token=process.env.GH_TOKEN
const png=f=>'data:image/'+(f.endsWith('jpg')?'jpeg':'png')+';base64,'+read('workspace/'+f,'base64')
const escape=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const date=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Sao_Paulo',dateStyle:'short',timeStyle:'short'}).format(new Date())
const hour=+date.slice(11,13), birthday=date.slice(5,10)==='08-27'
const phase=hour<5||hour>=21?0:hour<8?1:hour<16?2:hour<18?3:4
const config=JSON.parse(read('workspace/settings.json'))
let data=JSON.parse(read('workspace/december.json'))
async function api(path,query){
 const res=await fetch('https://api.github.com/'+path,{headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},...(query?{method:'POST',body:JSON.stringify({query})}:{})})
 if(!res.ok) throw Error(path+' HTTP '+res.status)
 const result=await res.json()
 if(result.errors||result.incomplete_results) throw Error('Incomplete GitHub data')
 return result
}
if(token){
 const [graph,commits,prs]=await Promise.all([api('graphql',`{user(login:"Guuh-dev"){contributionsCollection{contributionCalendar{weeks{contributionDays{date contributionCount}}}} repositories(first:100,privacy:PUBLIC,ownerAffiliations:OWNER,orderBy:{field:PUSHED_AT,direction:DESC}){totalCount nodes{name stargazerCount isFork primaryLanguage{name}}}}}`),api('search/commits?q=author:Guuh-dev+is:public&sort=author-date&order=desc&per_page=5'),api('search/issues?q=author:Guuh-dev+is:pr+is:public&per_page=1')])
 const u=graph.data.user,days=u.contributionsCollection.contributionCalendar.weeks.flatMap(w=>w.contributionDays)
 const repos=u.repositories.nodes
 data={days:days.map(d=>d.contributionCount),period:'PAST YEAR',end:days.at(-1).date,commits:commits.total_count,prs:prs.total_count,repos:u.repositories.totalCount,stars:repos.reduce((s,r)=>s+r.stargazerCount,0),latest:commits.items.map(c=>c.sha.slice(0,7)),projects:repos}
}
const {days,commits}=data
let best=0,run=0,current=0
days.forEach((n,i)=>{run=n?run+1:0;best=Math.max(best,run);if(n||i<days.length-1)current=run})
const mint='#88efbc',cream='#fff0c9',gray='#b1c0d6',ink='#141c2b'
const rect=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`
const txt=(x,y,s,c=cream,z=20,b=400)=>`<text x="${x}" y="${y}" font-size="${z}" font-weight="${b}" fill="${c}">${escape(s)}</text>`
const sprite=(x,y,k,rows,palette)=>'<g transform="translate('+x+' '+y+') scale('+k+')" shape-rendering="crispEdges">'+rows.split('/').map((row,j)=>[...row].map((p,i)=>+p?rect(i,j,1,1,palette[p-1]):'').join('')).join('')+'</g>'
const motion=(name,x,y,s,delay=0)=>`<animateTransform attributeName="transform" type="translate" values="0 0;${x} ${y};0 0" dur="${s}s" begin="-${delay}s" repeatCount="indefinite"/>`
const glow=s=>`<animate attributeName="opacity" values=".12;.75;.12" dur="${s}s" repeatCount="indefinite"/>`
const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const scene=png('scene.jpg')
function save(name,height,body){
 write('public/'+name+'.svg',`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 1080 ${height}" width="1080" height="${height}" font-family="monospace"><style>@media(prefers-reduced-motion:reduce){.move{display:none}}</style><clipPath id="edge">${rect(0,0,1080,height,'white',18)}</clipPath><g clip-path="url(#edge)">${rect(0,0,1080,height,ink)}${body}</g></svg>`)
}
const sky=[['#091437','#324880'],['#798abe','#ffd6a6'],['#59baf7','#d3efff'],['#ee7976','#ffd677'],['#532e89','#ee8ca9']][phase]
const mountain='M0 166L35 161L78 148L117 134L152 151L195 135L205 139L258 112L312 141V0H0Z'
const windowPath='M0 12H65V98H0ZM75 12H143V98H75ZM153 12H313V98H153ZM0 108H65V256H0ZM75 108H143V272H75ZM153 108H313V272H153Z'
let room=`<defs><image id="bg" width="1080" height="360" xlink:href="${scene}"/><clipPath id="window"><path d="${windowPath}"/></clipPath><linearGradient id="sky" x2="0" y2="1"><stop stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient><clipPath id="back"><ellipse cx="787" cy="255" rx="28" ry="21"/></clipPath></defs><use xlink:href="#bg"/><g clip-path="url(#window)">`
if(phase)room+=`<path d="${mountain}" fill="url(#sky)" opacity=".92" style="mix-blend-mode:screen"/><g opacity=".29">${rect(0,0,315,275,sky[1])}</g>`
room+='<g class="move">'+repeat(14,i=>`<g><animateTransform attributeName="transform" type="translate" from="${i*21} -10" to="${i*21+52} 288" dur="${7+i%5}s" begin="-${i*1.73}s" repeatCount="indefinite"/>${sprite(0,0,1.6,'011/120',['#ff9db8','#ffcee2'])}</g>`)
if(!phase&&[1,4].includes(new Date().getUTCDay()))room+=repeat(43,i=>`<g opacity=".42"><animateTransform attributeName="transform" type="translate" from="${i*9} -20" to="${i*9-45} 300" dur=".94s" begin="-${i*.143}s" repeatCount="indefinite"/><path d="M0 0l-2 13" stroke="#c6e7ff"/></g>`)
room+=repeat(10,i=>`<g>${glow(1.7+i*.31)}${rect(178+i*12,225+i*13%41,8,1,cream)}</g>`)+'</g></g>'
room+=`<g class="move"><g clip-path="url(#back)">${motion('',0,-2,3.8)}<use xlink:href="#bg"/></g><g>${glow(3.1)}${txt(816,225,'z',cream,15)}${motion('',3,-10,3.1)}</g><g>${glow(4)}${rect(1024,15,40,47,'#ffdc7855',3)}</g>${repeat(3,i=>`<g>${motion('',3,-9,3,i)}${glow(2+i)}<path d="M${421+i*5} 259q-4 -5 0 -9t0 -9" stroke="#ffefd5" fill="none" opacity=".5"/></g>`)}</g>`
room+=rect(456,149,229,93,'#141421')+txt(468,170,'$ git log --oneline',mint,16)+data.latest.slice(0,3).map((s,i)=>txt(469,190+19*i,s,['#ff91bb','#86c8ff',cream][i],16)+rect(552,181+i*19,92-i*19,6,['#ac86ff','#6acddd','#ffa14b'][i])).join('')+`<g class="move">${glow(1)}${rect(647,223,10,4,mint)}</g>`
const gold=['#ffbd46','#fff5c3','#914031']
if(commits>=500)room+=sprite(711,231,3,'001111111100/010000000010/100000000001/100000000001/220000000022/220000000022/220000000022',['#362c58','#ac91fa'])
if(commits>=1000)room+=sprite(753,290,3,'111111111111/122222222221/122222222221/111111111111',['#aaa1be',cream])
if(commits>=2500)room+=rect(338,153,101,71,'#272338',5)+rect(344,159,89,59,'#102340')+txt(351,194,'> META',mint,18)
if(commits>=5000)room+=rect(847,175,94,4,mint)+rect(479,293,182,3,'#c6a7ff')
if(commits>=10000)room+='<circle cx="736" cy="264" r="33" fill="#75cfee" fill-opacity=".18" stroke="white" stroke-width="3"/>'
if(config.saas)room+=sprite(859,130,4,'111111111/121111121/011111110/001111100/000010000/000111000/003333300',gold)
if(config.client)room+=sprite(945,143,3,'01110/11211/11211/11211/01110',gold)
if(birthday)room+=rect(426,52,299,53,'#ffe8ac')+txt(433,89,'HAPPY BIRTHDAY!',ink,31,700)
save('room',360,room)
const level=1+Math.floor(commits/100)
let stats=`<rect x="880" y="30" width="162" height="162" rx="12" fill="#ffdb9e"/><image x="880" y="30" width="162" height="162" xlink:href="${png('player.png')}"/>`
stats+=txt(36,49,'> PLAYER 01  /  BRAZIL',mint)+txt(36,101,'Gustavo Araújo','#fff',43,700)+txt(36,142,'I build web and Android apps. My daily planner, META,',cream,23)+txt(36,174,'helps me get back on track when plans change.',cream,23)
stats+=txt(36,222,'LV. '+level,mint)+rect(134,208,536,13,'#304055',4)+rect(134,208,536*(commits%100)/100,13,mint,4)+txt(690,222,commits%100+' / 100 XP',gray,18)+txt(877,222,'1 COMMIT = 1 XP',gray,16)
stats+=rect(36,250,1008,1,'#3b4658')+txt(36,293,'> '+data.period+'  /  '+data.end,mint)
const series=days.length>31?Array.from({length:53},(_,i)=>days.slice(i*7,i*7+7).reduce((a,b)=>a+b,0)):days
const step=1010/series.length
stats+=series.map((v,i)=>{const h=v?Math.max(8,72*v/Math.max(...series)):4;return rect(36+i*step,388-h,step-5,h,v?mint:'#364356',2)}).join('')
const metrics=token?[[commits,'COMMITS'],[data.prs,'PULL REQUESTS'],[data.stars,'STARS'],[data.repos,'PUBLIC REPOS'],[current,'STREAK (D)'],[best,'BEST (D)']]:[[339,'DEC COMMITS'],[16,'ACTIVE DAYS'],[10,'BEST STREAK'],[6,'ACTIVE REPOS']]
metrics.forEach(([n,s],i)=>{const x=36+i*1010/metrics.length;stats+=txt(x,445,n,'#fff',34,700)+txt(x,478,s,gray,17)})
if(token)stats+=txt(36,515,'Weekly contributions and streaks over the past year  /  Public totals at refresh',gray,17)
save('stats',token?542:510,stats)
const list=['MetaFocoAppPessoal','Nexus-AI-v2','SaaS_Flowdesk-AI','clinica-alvear-landing-page']
let info=txt(36,48,'> INVENTORY',mint)+txt(36,94,'WEB      React   /   TypeScript   /   Node.js',cream,23)+txt(36,132,'MOBILE   Expo    /   React Native /   Capacitor',cream,23)+txt(36,170,'STUDY    Python  /   SQL          /   REST APIs',gray,23)
if(data.projects){
 const langs={}
 for(const r of data.projects)if(!r.isFork&&r.primaryLanguage)langs[r.primaryLanguage.name]=(langs[r.primaryLanguage.name]||0)+1
 info+=txt(36,220,'> PRIMARY LANGUAGES BY REPOSITORY',mint,18)+txt(36,254,Object.entries(langs).sort((a,b)=>b[1]-a[1]).slice(0,4).map(([k,n])=>k+' × '+n).join('   '),cream,21)
}
save('projects',data.projects?285:205,info)
