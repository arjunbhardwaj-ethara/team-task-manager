import http from 'node:http';
import { randomUUID, createHash } from 'node:crypto';
import { URL } from 'node:url';

const env = typeof process === 'undefined' ? { PORT: globalThis.TEAMFLOW_PORT } : process.env;
const PORT = Number(env.PORT || 5174);
const sessions = new Map();

const db = {
  users: [
    {
      _id: 'u-admin',
      name: 'Avery Admin',
      email: 'admin@teamflow.dev',
      password: hash('password123'),
      role: 'Admin',
      avatar: '',
      createdAt: new Date().toISOString()
    },
    {
      _id: 'u-member',
      name: 'Maya Member',
      email: 'member@teamflow.dev',
      password: hash('password123'),
      role: 'Member',
      avatar: '',
      createdAt: new Date().toISOString()
    }
  ],
  projects: [],
  tasks: []
};

seed();

function hash(value) {
  return createHash('sha256').update(value).digest('hex');
}

function json(res, status, payload, headers = {}) {
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    ...headers
  });
  res.end(JSON.stringify(payload));
}

function notFound(res) {
  json(res, 404, { success: false, message: 'Not found' });
}

async function readBody(req) {
  let body = '';
  for await (const chunk of req) body += chunk;
  return body ? JSON.parse(body) : {};
}

function publicUser(user) {
  const { password, ...safe } = user;
  return safe;
}

function getUser(req) {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : '';
  const userId = sessions.get(token);
  return db.users.find((user) => user._id === userId);
}

function requireAuth(req, res) {
  const user = getUser(req);
  if (!user) {
    json(res, 401, { success: false, message: 'Please sign in' });
    return null;
  }
  return user;
}

function requireAdmin(req, res) {
  const user = requireAuth(req, res);
  if (!user) return null;
  if (user.role !== 'Admin') {
    json(res, 403, { success: false, message: 'Admin access required' });
    return null;
  }
  return user;
}

function withRelations(task) {
  return {
    ...task,
    assignedTo: publicUser(db.users.find((user) => user._id === task.assignedTo) || {}),
    createdBy: publicUser(db.users.find((user) => user._id === task.createdBy) || {}),
    project: db.projects.find((project) => project._id === task.project) || null
  };
}

function projectWithRelations(project) {
  return {
    ...project,
    members: project.members.map((id) => publicUser(db.users.find((user) => user._id === id))).filter(Boolean),
    createdBy: publicUser(db.users.find((user) => user._id === project.createdBy) || {})
  };
}

function paginate(items) {
  return { success: true, data: items, pagination: { page: 1, limit: items.length || 10, total: items.length, pages: 1 } };
}

function seed() {
  const admin = db.users[0]._id;
  const member = db.users[1]._id;
  const project = {
    _id: 'p-launch',
    title: 'Website Launch',
    description: 'Coordinate content, design, engineering, QA, and release readiness.',
    status: 'Active',
    members: [admin, member],
    createdBy: admin,
    dueDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 18).toISOString(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };
  db.projects.push(project);
  db.tasks.push(
    {
      _id: 't-copy',
      title: 'Finalize landing page copy',
      description: 'Review hero, pricing, FAQ, and product positioning copy.',
      assignedTo: member,
      project: project._id,
      status: 'In Progress',
      priority: 'High',
      dueDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 3).toISOString(),
      comments: [],
      createdBy: admin,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    },
    {
      _id: 't-qa',
      title: 'Run release QA',
      description: 'Validate authentication, dashboard charts, mobile layout, and CRUD flows.',
      assignedTo: member,
      project: project._id,
      status: 'Todo',
      priority: 'Medium',
      dueDate: new Date(Date.now() + 1000 * 60 * 60 * 24 * 8).toISOString(),
      comments: [],
      createdBy: admin,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
  );
}

function html() {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>TeamFlow Live Preview</title>
  <style>
    *{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;font-family:Inter,ui-sans-serif,system-ui,Segoe UI,sans-serif;color:#e5eefb;background:#030712;overflow-x:hidden}body:before{content:"";position:fixed;inset:-20%;z-index:-3;background:radial-gradient(circle at 12% 10%,rgba(99,102,241,.34),transparent 28%),radial-gradient(circle at 88% 14%,rgba(6,182,212,.25),transparent 30%),radial-gradient(circle at 55% 92%,rgba(16,185,129,.13),transparent 28%),linear-gradient(135deg,#020617,#0f172a 44%,#111827);animation:bgFloat 16s ease-in-out infinite alternate}body:after{content:"";position:fixed;inset:0;z-index:-2;background-image:linear-gradient(rgba(148,163,184,.055) 1px,transparent 1px),linear-gradient(90deg,rgba(148,163,184,.055) 1px,transparent 1px);background-size:34px 34px;mask-image:linear-gradient(to bottom,black,transparent 82%)}.spark{position:fixed;z-index:-1;border-radius:999px;filter:blur(4px);opacity:.65;animation:drift 9s ease-in-out infinite alternate}.spark.one{width:10px;height:10px;left:18%;top:20%;background:#818cf8}.spark.two{width:14px;height:14px;right:16%;top:36%;background:#22d3ee;animation-delay:1.2s}.spark.three{width:8px;height:8px;left:62%;bottom:18%;background:#34d399;animation-delay:.6s}.app{display:grid;grid-template-columns:292px 1fr;min-height:100vh}.side{position:sticky;top:0;height:100vh;padding:24px;background:linear-gradient(180deg,rgba(2,6,23,.97),rgba(15,23,42,.96));color:white;border-right:1px solid rgba(148,163,184,.16);box-shadow:24px 0 70px rgba(0,0,0,.34);animation:slideIn .55s cubic-bezier(.2,.8,.2,1)}.side:after{content:"";position:absolute;inset:0;background:linear-gradient(135deg,rgba(99,102,241,.20),transparent 34%,rgba(34,211,238,.11));pointer-events:none}.brand-wrap{position:relative;z-index:1;display:flex;align-items:center;gap:12px}.logo{display:grid;place-items:center;width:46px;height:46px;border-radius:15px;background:linear-gradient(135deg,#818cf8,#22d3ee);font-weight:950;color:#020617;box-shadow:0 16px 42px rgba(34,211,238,.24);animation:pulseGlow 2.8s ease-in-out infinite}.brand{font-size:22px;font-weight:950;line-height:1}.side .muted{color:#94a3b8}.side-note{position:absolute;z-index:1;left:24px;right:24px;bottom:24px;padding:16px;border:1px solid rgba(148,163,184,.16);border-radius:18px;background:rgba(15,23,42,.72);backdrop-filter:blur(18px)}.nav{position:relative;z-index:1;display:grid;gap:8px;margin-top:34px}.nav button{border:0;background:transparent;text-align:left;padding:13px 14px;border-radius:14px;font-weight:850;color:#cbd5e1;cursor:pointer;transition:.22s cubic-bezier(.2,.8,.2,1)}.nav button:hover{background:rgba(148,163,184,.11);color:white;transform:translateX(5px)}.nav button.active{background:linear-gradient(135deg,#6366f1,#06b6d4);color:white;box-shadow:0 16px 36px rgba(6,182,212,.20)}.main{padding:28px;max-width:1240px;width:100%;margin:0 auto;animation:fadeUp .5s ease both}.top{display:flex;justify-content:space-between;gap:18px;align-items:center;margin-bottom:24px}.eyebrow{display:inline-flex;align-items:center;gap:8px;font-size:12px;font-weight:950;text-transform:uppercase;color:#a5b4fc;background:rgba(15,23,42,.84);border:1px solid rgba(129,140,248,.28);border-radius:999px;padding:7px 11px;box-shadow:0 10px 28px rgba(79,70,229,.16)}.top h1,.auth h1{margin:10px 0 0;font-size:36px;line-height:1.05;font-weight:950;letter-spacing:0;color:#f8fafc}.user-pill{display:flex;align-items:center;gap:12px;padding:9px 10px;border:1px solid rgba(148,163,184,.22);border-radius:18px;background:rgba(15,23,42,.70);backdrop-filter:blur(18px);box-shadow:0 16px 38px rgba(0,0,0,.22);transition:.2s}.user-pill:hover{transform:translateY(-2px);box-shadow:0 24px 54px rgba(0,0,0,.30)}.avatar{display:grid;place-items:center;width:42px;height:42px;border-radius:14px;background:linear-gradient(135deg,#818cf8,#22d3ee);color:#020617;font-weight:950;box-shadow:0 12px 28px rgba(34,211,238,.18)}.card{position:relative;overflow:hidden;background:linear-gradient(180deg,rgba(15,23,42,.88),rgba(15,23,42,.72));border:1px solid rgba(148,163,184,.18);border-radius:22px;padding:22px;box-shadow:0 24px 70px rgba(0,0,0,.25);backdrop-filter:blur(16px);animation:popIn .48s cubic-bezier(.2,.8,.2,1) both;transition:transform .24s cubic-bezier(.2,.8,.2,1),box-shadow .24s,border-color .24s}.card:before{content:"";position:absolute;inset:0;background:linear-gradient(135deg,rgba(255,255,255,.06),transparent 45%);pointer-events:none}.card>*{position:relative}.card:hover{transform:translateY(-4px);box-shadow:0 34px 82px rgba(0,0,0,.34);border-color:rgba(129,140,248,.42)}.card h2{margin:0 0 8px;font-size:19px;color:#f8fafc}.grid{display:grid;gap:18px}.stats{grid-template-columns:repeat(4,minmax(0,1fr))}.two{grid-template-columns:1fr 1fr}.btn{border:1px solid rgba(148,163,184,.22);background:rgba(15,23,42,.82);border-radius:13px;padding:11px 15px;font-weight:900;cursor:pointer;color:#e2e8f0;transition:.2s cubic-bezier(.2,.8,.2,1)}.btn:hover{transform:translateY(-2px);box-shadow:0 16px 34px rgba(0,0,0,.24);border-color:rgba(129,140,248,.38)}.btn:active{transform:translateY(0) scale(.98)}.primary{border:0!important;background:linear-gradient(135deg,#6366f1,#06b6d4)!important;background-size:180% 180%!important;color:white!important;animation:gradientMove 4s ease infinite}.field{width:100%;border:1px solid rgba(148,163,184,.22);background:rgba(2,6,23,.58);border-radius:13px;padding:12px 13px;margin-top:6px;font:inherit;color:#f8fafc;transition:.2s}.field::placeholder{color:#64748b}.field:focus{outline:4px solid rgba(99,102,241,.18);border-color:#818cf8;transform:translateY(-1px)}.badge{display:inline-flex;align-items:center;border-radius:999px;padding:6px 10px;font-size:12px;font-weight:950;background:rgba(99,102,241,.20);color:#c7d2fe;border:1px solid rgba(129,140,248,.24);animation:softBounce .7s ease both}.badge.green{background:rgba(16,185,129,.14);color:#86efac;border-color:rgba(16,185,129,.22)}.badge.cyan{background:rgba(6,182,212,.16);color:#67e8f9;border-color:rgba(6,182,212,.24)}.badge.amber{background:rgba(245,158,11,.14);color:#fcd34d;border-color:rgba(245,158,11,.24)}.badge.rose{background:rgba(244,63,94,.14);color:#fda4af;border-color:rgba(244,63,94,.24)}.row{display:flex;align-items:center;justify-content:space-between;gap:14px;padding:15px;border:1px solid rgba(148,163,184,.16);border-radius:16px;background:rgba(2,6,23,.36);transition:.2s}.row:hover{border-color:rgba(129,140,248,.40);transform:translateX(4px);box-shadow:0 18px 34px rgba(0,0,0,.18)}.muted{color:#94a3b8}.stat-card{min-height:150px}.stat-card:after{content:"";position:absolute;right:-36px;top:-42px;width:124px;height:124px;border-radius:999px;background:linear-gradient(135deg,rgba(129,140,248,.20),rgba(34,211,238,.17));animation:orbPulse 4s ease-in-out infinite}.stat-icon{display:grid;place-items:center;width:46px;height:46px;border-radius:16px;background:linear-gradient(135deg,#818cf8,#22d3ee);color:#020617;font-weight:950;box-shadow:0 14px 30px rgba(34,211,238,.16)}.stat-top{display:flex;justify-content:space-between;align-items:flex-start}.stat-value{font-size:38px;font-weight:950;margin:16px 0 0;color:#f8fafc}.progress{height:9px;border-radius:999px;background:rgba(51,65,85,.75);overflow:hidden;margin-top:16px}.progress span{display:block;height:100%;border-radius:999px;background:linear-gradient(90deg,#818cf8,#22d3ee);transform-origin:left;animation:growWidth .9s ease both}.hero{display:grid;grid-template-columns:1.25fr .75fr;gap:18px;margin-bottom:18px}.hero-card{background:linear-gradient(135deg,rgba(2,6,23,.98),rgba(49,46,129,.72));color:white;min-height:280px}.hero-card:after{content:"";position:absolute;width:260px;height:260px;border-radius:999px;right:-90px;bottom:-100px;background:radial-gradient(circle,rgba(34,211,238,.36),transparent 68%);animation:heroOrb 6s ease-in-out infinite alternate}.hero-card .muted{color:#cbd5e1}.metric-strip{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-top:22px}.mini{padding:13px;border-radius:16px;background:rgba(15,23,42,.58);border:1px solid rgba(148,163,184,.16);transition:.2s}.mini:hover{transform:translateY(-2px);background:rgba(30,41,59,.72)}.chart-bars{display:flex;align-items:end;gap:12px;height:190px;padding-top:12px}.bar{flex:1;min-height:22px;border-radius:12px 12px 4px 4px;background:linear-gradient(180deg,#818cf8,#22d3ee);box-shadow:0 14px 30px rgba(34,211,238,.14);transform-origin:bottom;animation:barRise .8s cubic-bezier(.2,.8,.2,1) both}.bar:nth-child(2){animation-delay:.1s}.bar:nth-child(3){animation-delay:.2s}.bar:nth-child(4){animation-delay:.3s}.project-card,.task-card{transition:.24s cubic-bezier(.2,.8,.2,1)}.project-card:hover,.task-card:hover{transform:translateY(-6px) scale(1.01);box-shadow:0 36px 84px rgba(0,0,0,.34)}.card-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px}.meta{display:flex;flex-wrap:wrap;gap:10px;margin-top:16px}.chip{display:inline-flex;align-items:center;gap:7px;padding:8px 10px;border-radius:999px;background:rgba(30,41,59,.72);color:#cbd5e1;border:1px solid rgba(148,163,184,.14);font-size:13px;font-weight:800;transition:.18s}.chip:hover{background:rgba(99,102,241,.20);color:#e0e7ff;transform:translateY(-1px)}.priority{height:8px;border-radius:999px;background:linear-gradient(90deg,#34d399,#facc15,#fb7185);background-size:200% 100%;margin-top:16px;animation:gradientMove 3s ease infinite}.auth{min-height:100vh;display:grid;place-items:center;padding:24px}.auth-layout{display:grid;grid-template-columns:1fr 430px;align-items:center;gap:42px;max-width:1080px;width:100%;animation:fadeUp .55s ease both}.auth-copy h1{font-size:58px}.auth-copy p{font-size:18px;line-height:1.7}.auth .card{width:100%}.hidden{display:none}.danger{color:#fb7185}.success{color:#34d399}@keyframes bgFloat{0%{transform:translate3d(0,0,0) scale(1)}100%{transform:translate3d(-2%,1%,0) scale(1.04)}}@keyframes drift{0%{transform:translateY(0) translateX(0)}100%{transform:translateY(-36px) translateX(24px)}}@keyframes slideIn{from{opacity:0;transform:translateX(-28px)}to{opacity:1;transform:none}}@keyframes fadeUp{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}@keyframes popIn{from{opacity:0;transform:translateY(14px) scale(.985)}to{opacity:1;transform:none}}@keyframes pulseGlow{0%,100%{box-shadow:0 16px 38px rgba(129,140,248,.26)}50%{box-shadow:0 18px 50px rgba(34,211,238,.36)}}@keyframes gradientMove{0%,100%{background-position:0% 50%}50%{background-position:100% 50%}}@keyframes growWidth{from{transform:scaleX(0)}to{transform:scaleX(1)}}@keyframes barRise{from{transform:scaleY(.12);opacity:.35}to{transform:scaleY(1);opacity:1}}@keyframes orbPulse{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(1.12);opacity:.72}}@keyframes heroOrb{from{transform:translate(0,0) scale(1)}to{transform:translate(-24px,-18px) scale(1.12)}}@keyframes softBounce{from{transform:scale(.92);opacity:.6}to{transform:scale(1);opacity:1}}@media(prefers-reduced-motion:reduce){*,*:before,*:after{animation:none!important;transition:none!important}}@media(max-width:960px){.app{grid-template-columns:1fr}.side{position:static;height:auto}.side-note{display:none}.stats,.two,.hero,.auth-layout{grid-template-columns:1fr}.main{padding:18px}.top{align-items:flex-start;flex-direction:column}.auth-copy{display:none}}@media(max-width:620px){.stats{grid-template-columns:1fr}.metric-strip{grid-template-columns:1fr}.top h1,.auth h1{font-size:28px}.side{padding:18px}.nav{grid-template-columns:1fr 1fr;margin-top:18px}.nav button{font-size:13px}}
  </style>
</head>
<body>
  <span class="spark one"></span>
  <span class="spark two"></span>
  <span class="spark three"></span>
  <div id="root"></div>
  <script>
    const api = path => '/api' + path;
    let token = localStorage.getItem('live_token') || '';
    let user = JSON.parse(localStorage.getItem('live_user') || 'null');
    const state = { view: 'dashboard', projects: [], tasks: [], users: [], stats: null };
    const root = document.getElementById('root');
    const request = async (path, options={}) => {
      const res = await fetch(api(path), { ...options, headers: { 'Content-Type': 'application/json', Authorization: token ? 'Bearer '+token : '', ...(options.headers||{}) } });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Request failed');
      return data;
    };
    const fmt = d => new Date(d).toLocaleDateString();
    const toast = msg => alert(msg);
    async function login(email='admin@teamflow.dev', password='password123') {
      const data = await request('/auth/login', { method:'POST', body: JSON.stringify({ email, password }) });
      token = data.token; user = data.user;
      localStorage.setItem('live_token', token); localStorage.setItem('live_user', JSON.stringify(user));
      await load(); render();
    }
    async function signup(e){e.preventDefault();const f=new FormData(e.target);try{const data=await request('/auth/register',{method:'POST',body:JSON.stringify(Object.fromEntries(f))});token=data.token;user=data.user;localStorage.setItem('live_token',token);localStorage.setItem('live_user',JSON.stringify(user));await load();render()}catch(err){toast(err.message)}}
    async function load(){
      if(!user) return;
      const [projects,tasks,stats,users] = await Promise.all([
        request('/projects'), request('/tasks'), request('/dashboard'), user.role==='Admin'?request('/users'):Promise.resolve({data:[]})
      ]);
      state.projects=projects.data; state.tasks=tasks.data; state.stats=stats.data; state.users=users.data||[];
    }
    function logout(){localStorage.clear();token='';user=null;render()}
    function badgeTone(value){
      if(['Completed','Active','Admin'].includes(value)) return 'green';
      if(['In Progress','Member'].includes(value)) return 'cyan';
      if(['Todo','Medium','On Hold'].includes(value)) return 'amber';
      if(['High','Overdue'].includes(value)) return 'rose';
      return '';
    }
    function authScreen(){
      root.innerHTML = '<div class="auth"><div class="auth-layout"><div class="auth-copy"><span class="eyebrow">Production workspace</span><h1>Run projects with calm, visible momentum.</h1><p class="muted">A polished team dashboard for task ownership, project delivery, deadline health, and role-aware collaboration.</p><div class="metric-strip"><div class="mini"><b>JWT Auth</b><p class="muted">Admin and member flows</p></div><div class="mini"><b>Live APIs</b><p class="muted">CRUD and analytics</p></div><div class="mini"><b>Responsive</b><p class="muted">Built for every screen</p></div></div></div><div class="card"><span class="eyebrow">TeamFlow</span><h1>Welcome back</h1><p class="muted">Use admin@teamflow.dev / password123 or create a new account.</p><form id="login"><input class="field" name="email" value="admin@teamflow.dev"><input class="field" name="password" type="password" value="password123"><button class="btn primary" style="width:100%;margin-top:14px">Sign in to dashboard</button></form><div style="height:1px;background:#e2e8f0;margin:22px 0"></div><form id="signup"><input class="field" name="name" placeholder="Full name"><input class="field" name="email" placeholder="Email address"><input class="field" name="password" type="password" placeholder="Password"><select class="field" name="role"><option>Member</option><option>Admin</option></select><button class="btn" style="width:100%;margin-top:14px">Create account</button></form></div></div></div>';
      document.getElementById('login').onsubmit=e=>{e.preventDefault();const f=new FormData(e.target);login(f.get('email'),f.get('password')).catch(err=>toast(err.message))};
      document.getElementById('signup').onsubmit=signup;
    }
    function shell(content){
      const nav=['dashboard','projects','tasks'].concat(user.role==='Admin'?['team']:[]).concat(['profile']);
      root.innerHTML='<div class="app"><aside class="side"><div class="brand-wrap"><div class="logo">TF</div><div><div class="brand">TeamFlow</div><p class="muted">Operations dashboard</p></div></div><div class="nav">'+nav.map(v=>'<button class="'+(state.view===v?'active':'')+'" data-view="'+v+'">'+v[0].toUpperCase()+v.slice(1)+'</button>').join('')+'</div><div class="side-note"><b>Workspace health</b><p class="muted">Projects, people, and deadlines stay connected in one clean command center.</p></div></aside><main class="main"><div class="top"><div><span class="eyebrow">Live preview</span><h1>'+state.view[0].toUpperCase()+state.view.slice(1)+'</h1><p class="muted">'+(state.view==='dashboard'?'Portfolio health, workload, and recent team movement.':'Manage '+state.view+' with role-aware controls and responsive views.')+'</p></div><div class="user-pill"><div class="avatar">'+user.name.charAt(0)+'</div><div><b>'+user.name+'</b><p class="muted" style="margin:2px 0 0">'+user.role+'</p></div><button class="btn" id="logout">Logout</button></div></div>'+content+'</main></div>';
      document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{state.view=b.dataset.view;render()});
      document.getElementById('logout').onclick=logout;
    }
    function dashboard(){
      const c=state.stats.cards;
      const cards=[['Projects',c.totalProjects,'64'],['Tasks',c.totalTasks,'78'],['Completed',c.completedTasks,'88'],['Overdue',c.overdueTasks,'24']];
      shell('<div class="hero"><div class="card hero-card"><span class="eyebrow">Team command center</span><h2 style="font-size:32px;margin-top:14px">Everything important is visible at a glance.</h2><p class="muted">Monitor delivery health, spot blocked work, and move tasks forward without leaving the dashboard.</p><div class="metric-strip"><div class="mini"><b>'+c.pendingTasks+'</b><p class="muted">Pending tasks</p></div><div class="mini"><b>'+c.teamMembers+'</b><p class="muted">Team members</p></div><div class="mini"><b>'+Math.max(0,c.totalTasks-c.overdueTasks)+'</b><p class="muted">On-track items</p></div></div></div><div class="card"><h2>Workload shape</h2><p class="muted">Status distribution from current tasks.</p><div class="chart-bars">'+state.stats.charts.status.map((s,i)=>'<div class="bar" title="'+s.name+'" style="height:'+(40+s.value*38)+'px"></div>').join('')+'</div></div></div><div class="grid stats">'+cards.map(x=>'<div class="card stat-card"><div class="stat-top"><div><p class="muted">'+x[0]+'</p><div class="stat-value">'+x[1]+'</div></div><div class="stat-icon">'+x[0].charAt(0)+'</div></div><div class="progress"><span style="width:'+x[2]+'%"></span></div></div>').join('')+'</div><div class="grid two" style="margin-top:18px"><div class="card"><div class="card-head"><div><h2>Recent activity</h2><p class="muted">Latest updated work across the portfolio.</p></div></div>'+state.stats.recentActivity.map(a=>'<div class="row"><div><b>'+a.title+'</b><p class="muted" style="margin:4px 0 0">'+(a.description||'Updated recently')+'</p></div><span class="badge '+badgeTone(a.status)+'">'+a.status+'</span></div>').join('')+'</div><div class="card"><h2>Status analytics</h2><p class="muted">Task counts by workflow stage.</p>'+state.stats.charts.status.map(s=>'<div style="margin-top:16px"><div class="card-head"><b>'+s.name+'</b><span class="badge '+badgeTone(s.name)+'">'+s.value+'</span></div><div class="progress"><span style="width:'+(s.value*36+24)+'%"></span></div></div>').join('')+'</div></div>');
    }
    async function createProject(e){e.preventDefault();const f=new FormData(e.target);await request('/projects',{method:'POST',body:JSON.stringify({title:f.get('title'),description:f.get('description'),status:'Active',members:state.users.map(u=>u._id),dueDate:f.get('dueDate')})});await load();render()}
    function projects(){
      shell((user.role==='Admin'?'<div class="card"><div class="card-head"><div><h2>Create project</h2><p class="muted">Spin up a new delivery stream and assign the workspace.</p></div></div><form id="projectForm" class="grid two"><input class="field" name="title" placeholder="Project title"><input class="field" name="dueDate" type="date"><input class="field" name="description" placeholder="Project description"><button class="btn primary">Create project</button></form></div>':'')+'<div class="grid two" style="margin-top:18px">'+state.projects.map(p=>'<div class="card project-card"><div class="card-head"><div><h2>'+p.title+'</h2><p class="muted">'+p.description+'</p></div><span class="badge '+badgeTone(p.status)+'">'+p.status+'</span></div><div class="meta"><span class="chip">Due '+fmt(p.dueDate)+'</span><span class="chip">'+(p.members?.length||0)+' members</span><span class="chip">Created by '+(p.createdBy?.name||'Admin')+'</span></div><div class="progress"><span style="width:'+(p.status==='Completed'?100:p.status==='On Hold'?42:68)+'%"></span></div></div>').join('')+'</div>');
      const form=document.getElementById('projectForm'); if(form) form.onsubmit=createProject;
    }
    async function updateTask(id,status){await request('/tasks/'+id,{method:'PUT',body:JSON.stringify({status})});await load();render()}
    async function createTask(e){e.preventDefault();const f=new FormData(e.target);await request('/tasks',{method:'POST',body:JSON.stringify({title:f.get('title'),description:f.get('description'),assignedTo:f.get('assignedTo'),project:f.get('project'),status:'Todo',priority:f.get('priority'),dueDate:f.get('dueDate')})});await load();render()}
    function tasks(){
      const form=user.role==='Admin'?'<div class="card"><h2>Create task</h2><p class="muted">Assign ownership, due date, and priority.</p><form id="taskForm" class="grid two"><input class="field" name="title" placeholder="Task title"><input class="field" name="description" placeholder="Description"><select class="field" name="project">'+state.projects.map(p=>'<option value="'+p._id+'">'+p.title+'</option>').join('')+'</select><select class="field" name="assignedTo">'+state.users.map(u=>'<option value="'+u._id+'">'+u.name+'</option>').join('')+'</select><select class="field" name="priority"><option>Low</option><option>Medium</option><option>High</option></select><input class="field" name="dueDate" type="date"><button class="btn primary">Create task</button></form></div>':'';
      shell(form+'<div class="grid two" style="margin-top:18px">'+state.tasks.map(t=>'<div class="card task-card"><div class="card-head"><div><h2>'+t.title+'</h2><p class="muted">'+t.description+'</p></div><span class="badge '+badgeTone(t.priority)+'">'+t.priority+'</span></div><div class="meta"><span class="chip">Owner '+t.assignedTo.name+'</span><span class="chip">Due '+fmt(t.dueDate)+'</span><span class="chip">'+(t.project?.title||'Project')+'</span></div><div class="priority"></div><select class="field" data-task="'+t._id+'"><option '+(t.status==='Todo'?'selected':'')+'>Todo</option><option '+(t.status==='In Progress'?'selected':'')+'>In Progress</option><option '+(t.status==='Completed'?'selected':'')+'>Completed</option><option '+(t.status==='Overdue'?'selected':'')+'>Overdue</option></select></div>').join('')+'</div>');
      const tf=document.getElementById('taskForm'); if(tf) tf.onsubmit=createTask;
      document.querySelectorAll('[data-task]').forEach(s=>s.onchange=()=>updateTask(s.dataset.task,s.value));
    }
    function team(){shell('<div class="grid two">'+state.users.map(u=>'<div class="card"><div class="card-head"><div style="display:flex;gap:14px;align-items:center"><div class="avatar">'+u.name.charAt(0)+'</div><div><h2>'+u.name+'</h2><p class="muted">'+u.email+'</p></div></div><span class="badge '+badgeTone(u.role)+'">'+u.role+'</span></div><div class="meta"><span class="chip">Joined '+fmt(u.createdAt)+'</span><span class="chip">Workspace member</span></div></div>').join('')+'</div>')}
    function profile(){shell('<div class="card" style="max-width:720px"><div class="card-head"><div style="display:flex;gap:16px;align-items:center"><div class="avatar" style="width:64px;height:64px;font-size:24px">'+user.name.charAt(0)+'</div><div><h2>'+user.name+'</h2><p class="muted">'+user.email+'</p></div></div><span class="badge '+badgeTone(user.role)+'">'+user.role+'</span></div><div class="metric-strip"><div class="mini"><b>'+state.tasks.length+'</b><p class="muted">Visible tasks</p></div><div class="mini"><b>'+state.projects.length+'</b><p class="muted">Projects</p></div><div class="mini"><b>Live</b><p class="muted">Session status</p></div></div></div>')}
    function render(){if(!user)return authScreen(); if(state.view==='dashboard')dashboard(); if(state.view==='projects')projects(); if(state.view==='tasks')tasks(); if(state.view==='team')team(); if(state.view==='profile')profile()}
    load().then(render).catch(()=>authScreen());
  </script>
</body>
</html>`;
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  if (req.method === 'OPTIONS') return json(res, 200, {});
  if (!url.pathname.startsWith('/api')) {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    return res.end(html());
  }

  try {
    if (url.pathname === '/api/auth/register' && req.method === 'POST') {
      const body = await readBody(req);
      if (!body.name || !body.email || !body.password || body.password.length < 6) return json(res, 422, { success: false, message: 'Valid name, email, and 6 character password are required' });
      if (db.users.some((user) => user.email === body.email)) return json(res, 409, { success: false, message: 'Email already exists' });
      const user = { _id: randomUUID(), name: body.name, email: body.email, password: hash(body.password), role: body.role === 'Admin' ? 'Admin' : 'Member', avatar: '', createdAt: new Date().toISOString() };
      db.users.push(user);
      const token = randomUUID();
      sessions.set(token, user._id);
      return json(res, 201, { success: true, token, user: publicUser(user) });
    }
    if (url.pathname === '/api/auth/login' && req.method === 'POST') {
      const body = await readBody(req);
      const user = db.users.find((item) => item.email === body.email && item.password === hash(body.password || ''));
      if (!user) return json(res, 401, { success: false, message: 'Invalid email or password' });
      const token = randomUUID();
      sessions.set(token, user._id);
      return json(res, 200, { success: true, token, user: publicUser(user) });
    }
    if (url.pathname === '/api/auth/me') {
      const user = requireAuth(req, res);
      return user && json(res, 200, { success: true, user: publicUser(user) });
    }
    if (url.pathname === '/api/users') {
      if (!requireAdmin(req, res)) return;
      return json(res, 200, paginate(db.users.map(publicUser)));
    }
    if (url.pathname === '/api/projects' && req.method === 'GET') {
      const user = requireAuth(req, res);
      if (!user) return;
      const items = db.projects.filter((project) => user.role === 'Admin' || project.members.includes(user._id)).map(projectWithRelations);
      return json(res, 200, paginate(items));
    }
    if (url.pathname === '/api/projects' && req.method === 'POST') {
      const user = requireAdmin(req, res);
      if (!user) return;
      const body = await readBody(req);
      const project = { _id: randomUUID(), title: body.title, description: body.description, status: body.status || 'Active', members: [...new Set([user._id, ...(body.members || [])])], createdBy: user._id, dueDate: body.dueDate, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
      db.projects.push(project);
      return json(res, 201, { success: true, data: projectWithRelations(project) });
    }
    if (url.pathname === '/api/tasks' && req.method === 'GET') {
      const user = requireAuth(req, res);
      if (!user) return;
      const items = db.tasks.filter((task) => user.role === 'Admin' || task.assignedTo === user._id).map(withRelations);
      return json(res, 200, paginate(items));
    }
    if (url.pathname === '/api/tasks' && req.method === 'POST') {
      const user = requireAdmin(req, res);
      if (!user) return;
      const body = await readBody(req);
      const task = { _id: randomUUID(), title: body.title, description: body.description, assignedTo: body.assignedTo, project: body.project, status: body.status || 'Todo', priority: body.priority || 'Medium', dueDate: body.dueDate, comments: [], createdBy: user._id, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
      db.tasks.push(task);
      return json(res, 201, { success: true, data: withRelations(task) });
    }
    if (url.pathname.startsWith('/api/tasks/') && req.method === 'PUT') {
      const user = requireAuth(req, res);
      if (!user) return;
      const task = db.tasks.find((item) => item._id === url.pathname.split('/').pop());
      if (!task) return notFound(res);
      if (user.role !== 'Admin' && task.assignedTo !== user._id) return json(res, 403, { success: false, message: 'You can only update assigned tasks' });
      const body = await readBody(req);
      Object.assign(task, user.role === 'Admin' ? body : { status: body.status }, { updatedAt: new Date().toISOString() });
      return json(res, 200, { success: true, data: withRelations(task) });
    }
    if (url.pathname === '/api/dashboard') {
      const user = requireAuth(req, res);
      if (!user) return;
      const tasks = db.tasks.filter((task) => user.role === 'Admin' || task.assignedTo === user._id);
      const projects = db.projects.filter((project) => user.role === 'Admin' || project.members.includes(user._id));
      const statusMap = tasks.reduce((acc, task) => ({ ...acc, [task.status]: (acc[task.status] || 0) + 1 }), {});
      return json(res, 200, {
        success: true,
        data: {
          cards: {
            totalProjects: projects.length,
            totalTasks: tasks.length,
            completedTasks: tasks.filter((task) => task.status === 'Completed').length,
            pendingTasks: tasks.filter((task) => ['Todo', 'In Progress'].includes(task.status)).length,
            overdueTasks: tasks.filter((task) => task.status !== 'Completed' && new Date(task.dueDate) < new Date()).length,
            teamMembers: db.users.filter((item) => item.role === 'Member').length
          },
          charts: { status: Object.entries(statusMap).map(([name, value]) => ({ name, value })) },
          recentActivity: [...tasks, ...projects].sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)).slice(0, 8)
        }
      });
    }
    return notFound(res);
  } catch (error) {
    return json(res, 500, { success: false, message: error.message });
  }
});

globalThis.__teamflowServer = server;
globalThis.__teamflowPort = PORT;
server.on('error', (error) => {
  globalThis.__teamflowError = error.message;
  console.error(error);
});
server.listen(PORT, '127.0.0.1', () => {
  console.log(`Live preview running at http://localhost:${PORT}`);
});
