import React, { useState, useRef, useEffect } from "react";

// ─── DATA ─────────────────────────────────────────────────────────────────────
const SECTORS = [
  "Technology & SaaS","Food & Beverage","Retail & E-commerce",
  "Professional Services","Creative & Media","Health & Fitness",
  "Education","Real Estate","Finance & Fintech","Other"
];

const AGE_BRACKETS = [
  { label: "13–18", min:13, max:18 }, { label: "19–25", min:19, max:25 },
  { label: "26–30", min:26, max:30 }, { label: "31–35", min:31, max:35 },
  { label: "36–40", min:36, max:40 }, { label: "41–45", min:41, max:45 },
  { label: "46–50", min:46, max:50 }, { label: "51–55", min:51, max:55 },
  { label: "56–60", min:56, max:60 }, { label: "60+",   min:60, max:999 },
];

const PARTNER_POOL = [
  { id:"p1", name:"Aisha Kamara",  email:"aisha@example.com",  sector:"Technology & SaaS",   location:"Nigeria", age:28, bio:"Building fintech solutions for unbanked communities across West Africa.", avatar:"AK" },
  { id:"p2", name:"Marcus Chen",   email:"marcus@example.com", sector:"Food & Beverage",      location:"Online",  age:34, bio:"Scaling a cloud kitchen network. Looking for ops or marketing co-founder.", avatar:"MC" },
  { id:"p3", name:"Priya Nair",    email:"priya@example.com",  sector:"Health & Fitness",     location:"India",   age:22, bio:"MedTech startup — AI diagnostics for rural clinics. Need a technical co-founder.", avatar:"PN" },
  { id:"p4", name:"James Osei",    email:"james@example.com",  sector:"Real Estate",          location:"Ghana",   age:41, bio:"PropTech platform for affordable housing. Seeking investor-partner.", avatar:"JO" },
  { id:"p5", name:"Sofia Rivera",  email:"sofia@example.com",  sector:"Creative & Media",     location:"Mexico",  age:19, bio:"Gen-Z content studio. Looking for a business-minded co-founder.", avatar:"SR" },
  { id:"p6", name:"Tariq Hassan",  email:"tariq@example.com",  sector:"Finance & Fintech",    location:"UAE",     age:47, bio:"Crypto exchange veteran. Building compliant DeFi rails for MENA region.", avatar:"TH" },
  { id:"p7", name:"Lena Müller",   email:"lena@example.com",   sector:"Education",            location:"Germany", age:31, bio:"EdTech platform for vocational training. Need a growth co-founder.", avatar:"LM" },
  { id:"p8", name:"David Okafor",  email:"david@example.com",  sector:"Retail & E-commerce",  location:"Nigeria", age:26, bio:"Fashion e-commerce for African designers. Seeking a tech partner.", avatar:"DO" },
];

const BILLBOARDS = [
  { id:"b1", userId:"p2", name:"Marcus Chen",  sector:"Food & Beverage",   title:"Cloud Kitchen Network — Series A Ready",   description:"We operate 12 ghost kitchens across 3 cities. Revenue: $2M ARR. Seeking a COO or ops co-founder to scale to 50 cities in 18 months.", invested:500, location:"Online",  avatar:"MC" },
  { id:"b2", userId:"p6", name:"Tariq Hassan", sector:"Finance & Fintech", title:"DeFi Compliance Rails for MENA",            description:"Regulatory-first DeFi platform. Fully licensed in UAE. Looking for a product co-founder with crypto/fintech background.", invested:350, location:"UAE",     avatar:"TH" },
  { id:"b3", userId:"p1", name:"Aisha Kamara", sector:"Technology & SaaS", title:"Fintech for the Unbanked — West Africa",   description:"Mobile-first banking for 200M+ unbanked adults. Pilot live in 3 countries. Need a growth/BD partner with African market experience.", invested:200, location:"Nigeria",  avatar:"AK" },
  { id:"b4", userId:"p4", name:"James Osei",   sector:"Real Estate",       title:"PropTech Affordable Housing Platform",     description:"Connecting developers with micro-investors. $500K pre-seed raised. Looking for a tech co-founder.", invested:150, location:"Ghana",    avatar:"JO" },
];

// ─── UTILS ────────────────────────────────────────────────────────────────────
const uid = () => Math.random().toString(36).slice(2,10);
const AC = (str) => {
  const p = ["#6C63FF","#00C9A7","#00B4D8","#9B59B6","#E74C3C","#F39C12","#2ECC71","#E91E8C"];
  let h=0; for(let c of str) h=(h*31+c.charCodeAt(0))%p.length;
  return p[h];
};
const matchScore = (sector, p) => {
  if (sector === p.sector) return 90+Math.floor(Math.random()*10);
  return 55+Math.floor(Math.random()*35);
};

// ─── STYLES ───────────────────────────────────────────────────────────────────
const GS = ({ dark }) => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:ital,wght@0,400;0,500;0,600;0,700;0,800;1,400&display=swap');
    *,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}
    :root{
      --bg:   ${dark?"#0D1117":"#F0F4FA"};
      --bg2:  ${dark?"#161B27":"#FFFFFF"};
      --bg3:  ${dark?"#1E2535":"#E8EEF8"};
      --bg4:  ${dark?"#252D3D":"#DDE4F0"};
      --bdr:  ${dark?"#252D3D":"#D0D9EC"};
      --txt:  ${dark?"#E6EDF3":"#1A2035"};
      --tx2:  ${dark?"#7D8FA9":"#5A6A85"};
      --pur:  #6C63FF;
      --tel:  #00C9A7;
      --tel2: #00B4D8;
      --gld:  #F5C518;
      --red:  #FF4D6D;
    }
    body{font-family:'Plus Jakarta Sans',sans-serif;background:var(--bg);color:var(--txt);min-height:100vh;}
    ::-webkit-scrollbar{width:4px;}
    ::-webkit-scrollbar-thumb{background:var(--bdr);border-radius:4px;}
    input,textarea,select{font-family:inherit;}
    button{font-family:inherit;cursor:pointer;}
    *{transition:background .15s,color .15s,border-color .15s;}
  `}</style>
);

// ─── AVATAR ───────────────────────────────────────────────────────────────────
const Av = ({ initials, size=36 }) => (
  <div style={{width:size,height:size,borderRadius:"50%",background:`linear-gradient(135deg,${AC(initials)},${AC(initials+"z")})`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:size*.32,fontWeight:800,color:"#fff",flexShrink:0,letterSpacing:"-0.5px"}}>{initials}</div>
);

// ─── CHIP ─────────────────────────────────────────────────────────────────────
const Chip = ({ label, active, onClick }) => (
  <span onClick={onClick} style={{padding:"5px 12px",borderRadius:20,fontSize:12,fontWeight:600,border:`1px solid ${active?"var(--pur)":"var(--bdr)"}`,background:active?"var(--pur)":"var(--bg3)",color:active?"#fff":"var(--tx2)",cursor:"pointer",userSelect:"none"}}>{label}</span>
);

// ─── CARD ─────────────────────────────────────────────────────────────────────
const Card = ({ children, sx={} }) => (
  <div style={{background:"var(--bg2)",border:"1px solid var(--bdr)",borderRadius:14,...sx}}>{children}</div>
);

// ─── AUTH ─────────────────────────────────────────────────────────────────────
const Auth = ({ onLogin }) => {
  const [mode, setMode] = useState("login");
  const [f, setF] = useState({ name:"", email:"", password:"" });
  const [err, setErr] = useState("");

  // Use in-memory store for demo (no localStorage in artifacts)
  const DEMO_USERS = [
    { id:"demo1", name:"Demo User", email:"demo@example.com", password:"demo123", avatar:"DU" }
  ];
  const [users, setUsers] = useState(DEMO_USERS);

  const submit = (e) => {
    e.preventDefault(); setErr("");
    if (mode==="login") {
      const u = users.find(u=>u.email===f.email&&u.password===f.password);
      if (!u) { setErr("Invalid email or password."); return; }
      onLogin(u);
    } else {
      if (!f.name||!f.email||!f.password) { setErr("All fields are required."); return; }
      if (users.find(u=>u.email===f.email)) { setErr("Email already registered."); return; }
      const nu = { id:uid(), name:f.name, email:f.email, password:f.password, avatar:f.name.split(" ").map(w=>w[0]).join("").slice(0,2).toUpperCase() };
      setUsers(prev=>[...prev,nu]);
      onLogin(nu);
    }
  };

  const inp = { width:"100%", background:"var(--bg3)", border:"1px solid var(--bdr)", color:"var(--txt)", borderRadius:8, padding:"11px 14px", fontSize:14, outline:"none" };

  return (
    <div style={{minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center",padding:20,background:"var(--bg)",position:"relative",overflow:"hidden"}}>
      <div style={{position:"absolute",top:"15%",left:"40%",width:600,height:500,background:"radial-gradient(ellipse,rgba(108,99,255,.13) 0%,transparent 70%)",pointerEvents:"none"}}/>
      <Card sx={{width:"100%",maxWidth:420,padding:36,position:"relative"}}>
        <div style={{textAlign:"center",marginBottom:28}}>
          <div style={{display:"inline-flex",alignItems:"center",gap:10,marginBottom:10}}>
            <div style={{width:38,height:38,borderRadius:10,background:"linear-gradient(135deg,#6C63FF,#9B8CFF)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:20}}>⚡</div>
            <span style={{fontSize:23,fontWeight:800,letterSpacing:"-0.5px"}}>Chopper Slide</span>
          </div>
          <div style={{fontSize:13,color:"var(--tx2)"}}>Business Partner Matching Platform</div>
        </div>

        <div style={{display:"flex",gap:4,marginBottom:22,background:"var(--bg3)",padding:4,borderRadius:10}}>
          {[["login","Sign In"],["signup","Sign Up"]].map(([m,l])=>(
            <button key={m} onClick={()=>{setMode(m);setErr("");}} style={{flex:1,padding:"8px 0",borderRadius:7,border:"none",background:mode===m?"var(--bg2)":"transparent",color:mode===m?"var(--txt)":"var(--tx2)",fontWeight:700,fontSize:13,boxShadow:mode===m?"0 1px 4px rgba(0,0,0,.12)":"none"}}>{l}</button>
          ))}
        </div>

        <form onSubmit={submit} style={{display:"flex",flexDirection:"column",gap:12}}>
          {mode==="signup"&&<div><div style={{fontSize:12,fontWeight:600,color:"var(--tx2)",marginBottom:5}}>Full Name</div><input style={inp} placeholder="John Doe" value={f.name} onChange={e=>setF({...f,name:e.target.value})}/></div>}
          <div><div style={{fontSize:12,fontWeight:600,color:"var(--tx2)",marginBottom:5}}>Email</div><input style={inp} type="email" placeholder="you@example.com" value={f.email} onChange={e=>setF({...f,email:e.target.value})}/></div>
          <div><div style={{fontSize:12,fontWeight:600,color:"var(--tx2)",marginBottom:5}}>Password</div><input style={inp} type="password" placeholder="••••••••" value={f.password} onChange={e=>setF({...f,password:e.target.value})}/></div>
          {err&&<div style={{fontSize:12,color:"var(--red)",textAlign:"center",padding:"4px 0"}}>{err}</div>}
          <button type="submit" style={{marginTop:4,padding:"12px 0",borderRadius:10,border:"none",background:"linear-gradient(135deg,#6C63FF,#8B7FFF)",color:"#fff",fontWeight:700,fontSize:15,cursor:"pointer"}}>
            {mode==="login"?"Sign In →":"Create Account →"}
          </button>
        </form>
        <div style={{marginTop:14,fontSize:12,color:"var(--tx2)",textAlign:"center"}}>Demo: demo@example.com / demo123</div>
      </Card>
    </div>
  );
};

// ─── HOME ─────────────────────────────────────────────────────────────────────
const Home = ({ setTab }) => (
  <div style={{minHeight:"calc(100vh - 60px)",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:"60px 24px",position:"relative",overflow:"hidden"}}>
    <div style={{position:"absolute",top:"5%",left:"25%",width:700,height:600,background:"radial-gradient(ellipse,rgba(108,99,255,.12) 0%,transparent 65%)",pointerEvents:"none"}}/>
    <div style={{position:"absolute",bottom:"10%",right:"15%",width:500,height:400,background:"radial-gradient(ellipse,rgba(0,201,167,.07) 0%,transparent 65%)",pointerEvents:"none"}}/>

    <div style={{textAlign:"center",maxWidth:680,position:"relative"}}>
      <div style={{display:"inline-flex",alignItems:"center",gap:8,background:"var(--bg2)",border:"1px solid var(--bdr)",borderRadius:20,padding:"6px 16px",fontSize:13,color:"var(--tx2)",marginBottom:28}}>
        <span style={{color:"var(--pur)"}}>✦</span> AI-Powered Partner Matching
      </div>

      <h1 style={{fontSize:"clamp(38px,6vw,66px)",fontWeight:800,lineHeight:1.1,marginBottom:20,letterSpacing:"-1.5px"}}>
        Find Your Perfect<br/>
        <span style={{background:"linear-gradient(90deg,#6C63FF,#00C9A7)",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent"}}>Business Partner</span>
      </h1>

      <p style={{fontSize:17,color:"var(--tx2)",lineHeight:1.75,maxWidth:520,margin:"0 auto 36px"}}>
        Describe the business you want to build. We'll match you with someone who shares your vision. Two minds, one mission — let's build something great.
      </p>

      <div style={{display:"flex",gap:12,justifyContent:"center",flexWrap:"wrap"}}>
        <button onClick={()=>setTab("find")} style={{padding:"13px 28px",borderRadius:12,border:"none",background:"linear-gradient(135deg,#6C63FF,#8B7FFF)",color:"#fff",fontWeight:700,fontSize:15,cursor:"pointer",display:"flex",alignItems:"center",gap:6}}>Get Matched Now →</button>
        <button onClick={()=>setTab("matches")} style={{padding:"13px 28px",borderRadius:12,border:"1px solid var(--bdr)",background:"var(--bg2)",color:"var(--txt)",fontWeight:700,fontSize:15,cursor:"pointer"}}>View My Matches</button>
      </div>

      <div style={{display:"flex",gap:40,justifyContent:"center",marginTop:56,flexWrap:"wrap"}}>
        {[["2,400+","Entrepreneurs"],["94%","Match Rate"],["10","Industries"]].map(([n,l])=>(
          <div key={l} style={{textAlign:"center"}}>
            <div style={{fontSize:28,fontWeight:800,background:"linear-gradient(90deg,#6C63FF,#00C9A7)",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent"}}>{n}</div>
            <div style={{fontSize:13,color:"var(--tx2)",marginTop:2}}>{l}</div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

// ─── FIND PARTNER ─────────────────────────────────────────────────────────────
const FindPartner = ({ user, onSubmit }) => {
  const [f, setF] = useState({ name:user?.name||"", email:user?.email||"", location:"", sector:"", idea:"", ages:[], allAges:false });
  const [done, setDone] = useState(false);
  const [err, setErr] = useState("");

  const toggleAge = (l) => setF(p=>({...p,allAges:false,ages:p.ages.includes(l)?p.ages.filter(a=>a!==l):[...p.ages,l]}));
  const toggleAll = () => setF(p=>p.allAges?{...p,allAges:false,ages:[]}:{...p,allAges:true,ages:AGE_BRACKETS.map(b=>b.label)});

  const submit = (e) => {
    e.preventDefault(); setErr("");
    if (!f.name||!f.email||!f.location||!f.sector||!f.idea) { setErr("Please fill out all fields."); return; }
    onSubmit(f); setDone(true);
  };

  if (done) return (
    <div style={{padding:80,textAlign:"center"}}>
      <div style={{fontSize:56,marginBottom:16}}>🎉</div>
      <h2 style={{fontSize:24,fontWeight:800,marginBottom:8}}>Idea Submitted!</h2>
      <p style={{color:"var(--tx2)",marginBottom:24}}>We found your best matches. Check "My Matches" to see results.</p>
      <button onClick={()=>setDone(false)} style={{padding:"11px 24px",borderRadius:10,border:"none",background:"linear-gradient(135deg,#6C63FF,#8B7FFF)",color:"#fff",fontWeight:700,fontSize:14,cursor:"pointer"}}>Submit Another Idea</button>
    </div>
  );

  const inp = { width:"100%", background:"var(--bg3)", border:"1px solid var(--bdr)", color:"var(--txt)", borderRadius:8, padding:"11px 14px", fontSize:14, outline:"none" };

  return (
    <div style={{padding:"32px 24px",maxWidth:720,margin:"0 auto"}}>
      <div style={{textAlign:"center",marginBottom:30}}>
        <div style={{display:"inline-flex",alignItems:"center",gap:8,background:"var(--bg2)",border:"1px solid var(--bdr)",borderRadius:20,padding:"5px 14px",fontSize:12,color:"var(--tx2)",marginBottom:14}}>
          <span style={{color:"var(--pur)"}}>✦</span> Submit Your Interest
        </div>
        <h2 style={{fontSize:30,fontWeight:800,letterSpacing:"-0.5px",marginBottom:8}}>What Do You Want to Build?</h2>
        <p style={{color:"var(--tx2)",fontSize:15}}>Describe your business idea and we'll find someone who shares your vision.</p>
      </div>

      <Card sx={{padding:28}}>
        <form onSubmit={submit}>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16,marginBottom:16}}>
            <div><div style={{fontSize:12,fontWeight:600,color:"var(--tx2)",marginBottom:5}}>Your Name</div><input style={inp} placeholder="John Doe" value={f.name} onChange={e=>setF({...f,name:e.target.value})}/></div>
            <div><div style={{fontSize:12,fontWeight:600,color:"var(--tx2)",marginBottom:5}}>Contact Email</div><input style={inp} type="email" placeholder="john@example.com" value={f.email} onChange={e=>setF({...f,email:e.target.value})}/></div>
          </div>

          <div style={{marginBottom:16}}>
            <div style={{fontSize:12,fontWeight:600,color:"var(--tx2)",marginBottom:5}}>Location</div>
            <div style={{position:"relative"}}>
              <span style={{position:"absolute",left:12,top:"50%",transform:"translateY(-50%)",fontSize:14}}>📍</span>
              <input value={f.location} onChange={e=>setF({...f,location:e.target.value})} placeholder="Location (e.g. United States, Online...)" style={{...inp,paddingLeft:34}}/>
            </div>
            <div style={{display:"flex",flexWrap:"wrap",gap:6,marginTop:8}}>
              {["Online","Nigeria","Ghana","India","UAE","UK","USA"].map(l=><Chip key={l} label={l} active={f.location===l} onClick={()=>setF({...f,location:l})}/>)}
            </div>
          </div>

          <div style={{marginBottom:16}}>
            <div style={{fontSize:12,fontWeight:600,color:"var(--tx2)",marginBottom:5}}>Business Category</div>
            <select value={f.sector} onChange={e=>setF({...f,sector:e.target.value})} style={{...inp,appearance:"none",color:f.sector?"var(--txt)":"var(--tx2)"}}>
              <option value="">Select a category</option>
              {SECTORS.map(s=><option key={s} value={s}>{s}</option>)}
            </select>
          </div>

          <div style={{marginBottom:16}}>
            <div style={{fontSize:12,fontWeight:600,color:"var(--tx2)",marginBottom:5}}>Partner Age Preference <span style={{fontWeight:400}}>(optional)</span></div>
            <div style={{display:"flex",flexWrap:"wrap",gap:6}}>
              <Chip label="13+ (All)" active={f.allAges} onClick={toggleAll}/>
              {AGE_BRACKETS.map(b=><Chip key={b.label} label={b.label} active={f.ages.includes(b.label)} onClick={()=>toggleAge(b.label)}/>)}
            </div>
          </div>

          <div style={{marginBottom:8}}>
            <div style={{fontSize:12,fontWeight:600,color:"var(--tx2)",marginBottom:5}}>Describe Your Business Idea</div>
            <textarea value={f.idea} onChange={e=>setF({...f,idea:e.target.value})} rows={5}
              placeholder="I want to start an AI-powered tutoring platform that matches students with personalized learning paths..."
              style={{...inp,resize:"vertical",lineHeight:1.6}}/>
            <div style={{fontSize:12,color:"var(--tx2)",marginTop:4}}>Be as specific as possible — better descriptions lead to better matches.</div>
          </div>

          {err&&<div style={{fontSize:13,color:"var(--red)",marginBottom:12,textAlign:"center"}}>{err}</div>}

          <button type="submit" style={{width:"100%",padding:"13px 0",borderRadius:10,border:"none",background:"linear-gradient(135deg,#6C63FF,#8B7FFF)",color:"#fff",fontWeight:700,fontSize:15,marginTop:8,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",gap:8}}>
            ✦ Submit &amp; Find Partner
          </button>
        </form>
      </Card>
    </div>
  );
};

// ─── MY MATCHES ───────────────────────────────────────────────────────────────
const MyMatches = ({ ideas, setIdeas, onContact }) => {
  if (!ideas.length) return (
    <div style={{padding:60,textAlign:"center",color:"var(--tx2)"}}>
      <div style={{fontSize:48,marginBottom:12}}>🔍</div>
      <h3 style={{fontSize:20,fontWeight:700,marginBottom:8,color:"var(--txt)"}}>No Matches Yet</h3>
      <p style={{fontSize:14}}>Submit a business idea in "Find Partner" to get matched with partners.</p>
    </div>
  );

  const sorted = [...ideas].sort((a,b)=>(b.pinned?1:0)-(a.pinned?1:0));

  return (
    <div style={{padding:"32px 24px",maxWidth:800,margin:"0 auto"}}>
      <div style={{textAlign:"center",marginBottom:28}}>
        <h2 style={{fontSize:30,fontWeight:800,letterSpacing:"-0.5px",marginBottom:6}}>My Matches</h2>
        <p style={{color:"var(--tx2)",fontSize:15}}>Track your business interests and partner connections</p>
      </div>

      <div style={{display:"flex",flexDirection:"column",gap:16}}>
        {sorted.map(idea=>(
          <Card key={idea.id} sx={{padding:20,border:idea.pinned?"1px solid var(--pur)":"1px solid var(--bdr)"}}>
            <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:8,marginBottom:14}}>
              <div style={{display:"flex",alignItems:"center",gap:8}}>
                <span style={{background:"var(--bg3)",border:"1px solid var(--bdr)",borderRadius:20,padding:"3px 12px",fontSize:12,fontWeight:600,color:"var(--tx2)"}}>{idea.sector}</span>
                {idea.pinned&&<span style={{fontSize:11}}>📌</span>}
              </div>
              <div style={{display:"flex",alignItems:"center",gap:8}}>
                <span style={{background:"linear-gradient(135deg,#00C9A7,#00B4D8)",color:"#000",borderRadius:20,padding:"4px 12px",fontSize:12,fontWeight:700,display:"flex",alignItems:"center",gap:4}}>
                  ✦ Matched — {idea.matches[0]?.score||0}%
                </span>
                <button onClick={()=>setIdeas(p=>p.map(i=>i.id===idea.id?{...i,pinned:!i.pinned}:i))} style={{background:"none",border:"none",fontSize:14,cursor:"pointer",opacity:.6,color:"var(--tx2)"}} title="Pin">📌</button>
                <button onClick={()=>setIdeas(p=>p.filter(i=>i.id!==idea.id))} style={{background:"none",border:"none",fontSize:17,cursor:"pointer",color:"var(--tx2)"}}>✕</button>
              </div>
            </div>

            <div style={{marginBottom:14}}>
              <div style={{fontSize:13,fontWeight:700,marginBottom:4}}>Your Idea</div>
              <div style={{fontSize:13,color:"var(--tx2)",lineHeight:1.6}}>{idea.idea}</div>
            </div>

            <div style={{display:"flex",flexDirection:"column",gap:10}}>
              {idea.matches.map(m=>(
                <div key={m.id} style={{background:"var(--bg3)",borderRadius:10,padding:"14px 16px"}}>
                  <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:8}}>
                    <Av initials={m.avatar} size={36}/>
                    <div style={{flex:1}}>
                      <div style={{fontWeight:700,fontSize:14}}>{m.name}</div>
                      <div style={{fontSize:12,color:"var(--tx2)"}}>{m.email}</div>
                    </div>
                    <span style={{fontSize:12,color:"var(--tel)",fontWeight:700,fontFamily:"monospace"}}>{m.score}%</span>
                  </div>
                  <div style={{fontSize:12,color:"var(--tx2)",lineHeight:1.5,marginBottom:12,paddingLeft:46}}>{m.bio}</div>
                  <div style={{paddingLeft:46}}>
                    <button onClick={()=>onContact(m)} style={{padding:"7px 16px",borderRadius:8,border:"none",background:"linear-gradient(135deg,#6C63FF,#8B7FFF)",color:"#fff",fontWeight:700,fontSize:12,cursor:"pointer",display:"inline-flex",alignItems:"center",gap:6}}>💬 Contact Partner</button>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};

// ─── CHATS ────────────────────────────────────────────────────────────────────
const Chats = ({ user, contacts, setContacts, conversations, setConversations }) => {
  const [activeId, setActiveId] = useState(null);
  const [input, setInput] = useState("");
  const bottomRef = useRef();
  const active = contacts.find(c=>c.id===activeId);
  const msgs = activeId?(conversations[activeId]||[]):[];

  const send = () => {
    if (!input.trim()||!activeId) return;
    const msg = {id:uid(),from:"me",text:input.trim(),time:new Date().toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})};
    setConversations(p=>({...p,[activeId]:[...(p[activeId]||[]),msg]}));
    setInput("");
    setTimeout(()=>{
      const rep = {id:uid(),from:activeId,text:"Thanks for reaching out! I'd love to explore this opportunity further — let's set up a call.",time:new Date().toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})};
      setConversations(p=>({...p,[activeId]:[...(p[activeId]||[]),rep]}));
    },1400);
  };

  const del = (id) => {
    setContacts(p=>p.filter(c=>c.id!==id));
    setConversations(p=>{const n={...p};delete n[id];return n;});
    if(activeId===id) setActiveId(null);
  };

  useEffect(()=>{bottomRef.current?.scrollIntoView({behavior:"smooth"});},[msgs]);

  const sorted = [...contacts].sort((a,b)=>(b.pinned?1:0)-(a.pinned?1:0));

  return (
    <div style={{display:"flex",height:"calc(100vh - 60px)",overflow:"hidden"}}>
      <div style={{width:270,borderRight:"1px solid var(--bdr)",overflowY:"auto",flexShrink:0,background:"var(--bg2)"}}>
        <div style={{padding:"14px 14px 6px",fontSize:10,fontWeight:700,color:"var(--tx2)",textTransform:"uppercase",letterSpacing:1.2}}>Messages</div>
        {sorted.length===0
          ? <div style={{padding:"18px 14px",fontSize:13,color:"var(--tx2)",lineHeight:1.6}}>No conversations yet.<br/>Contact a partner to start chatting.</div>
          : sorted.map(c=>(
            <div key={c.id} onClick={()=>setActiveId(c.id)} style={{display:"flex",alignItems:"center",gap:10,padding:"11px 14px",cursor:"pointer",background:activeId===c.id?"var(--bg3)":"transparent",borderLeft:activeId===c.id?"3px solid var(--pur)":"3px solid transparent"}}>
              <Av initials={c.avatar} size={36}/>
              <div style={{flex:1,minWidth:0}}>
                <div style={{fontWeight:600,fontSize:13,display:"flex",gap:4,alignItems:"center"}}>{c.name}{c.pinned&&<span style={{fontSize:10}}>📌</span>}</div>
                <div style={{fontSize:11,color:"var(--tx2)",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{(conversations[c.id]||[]).at(-1)?.text||c.sector}</div>
              </div>
              <div style={{display:"flex",flexDirection:"column",gap:2}}>
                <button onClick={e=>{e.stopPropagation();setContacts(p=>p.map(ct=>ct.id===c.id?{...ct,pinned:!ct.pinned}:ct));}} style={{background:"none",border:"none",fontSize:10,cursor:"pointer",opacity:c.pinned?1:.4,color:"var(--pur)"}}>📌</button>
                <button onClick={e=>{e.stopPropagation();del(c.id);}} style={{background:"none",border:"none",fontSize:11,cursor:"pointer",color:"var(--tx2)"}}>✕</button>
              </div>
            </div>
          ))
        }
      </div>

      <div style={{flex:1,display:"flex",flexDirection:"column",overflow:"hidden"}}>
        {!active
          ? <div style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",color:"var(--tx2)"}}>
              <div style={{fontSize:52,marginBottom:12}}>💬</div>
              <div style={{fontSize:17,fontWeight:700,color:"var(--txt)",marginBottom:6}}>Select a Match</div>
              <div style={{fontSize:13}}>Choose a conversation from the left to start chatting</div>
            </div>
          : <>
              <div style={{padding:"13px 20px",borderBottom:"1px solid var(--bdr)",display:"flex",alignItems:"center",gap:12,background:"var(--bg2)"}}>
                <Av initials={active.avatar} size={36}/>
                <div>
                  <div style={{fontWeight:700,fontSize:15}}>{active.name}</div>
                  <div style={{fontSize:12,color:"var(--tel)"}}>{active.sector}</div>
                </div>
              </div>
              <div style={{flex:1,overflowY:"auto",padding:"18px 20px 8px",background:"var(--bg)"}}>
                {msgs.length===0
                  ? <div style={{textAlign:"center",color:"var(--tx2)",fontSize:13,paddingTop:40}}>Send a message to start the conversation!</div>
                  : msgs.map(msg=>{
                      const mine = msg.from==="me";
                      return (
                        <div key={msg.id} style={{display:"flex",justifyContent:mine?"flex-end":"flex-start",marginBottom:10}}>
                          <div style={{maxWidth:"68%",padding:"10px 14px",borderRadius:mine?"14px 14px 4px 14px":"14px 14px 14px 4px",background:mine?"linear-gradient(135deg,#6C63FF,#8B7FFF)":"var(--bg2)",color:mine?"#fff":"var(--txt)",fontSize:14,lineHeight:1.5,border:mine?"none":"1px solid var(--bdr)"}}>
                            {msg.text}
                            <div style={{fontSize:10,opacity:.55,marginTop:4,textAlign:"right"}}>{msg.time}</div>
                          </div>
                        </div>
                      );
                    })
                }
                <div ref={bottomRef}/>
              </div>
              <div style={{padding:"11px 16px",borderTop:"1px solid var(--bdr)",display:"flex",gap:10,background:"var(--bg2)"}}>
                <input value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>e.key==="Enter"&&send()} placeholder="Type a message..."
                  style={{flex:1,background:"var(--bg3)",border:"1px solid var(--bdr)",color:"var(--txt)",borderRadius:24,padding:"10px 18px",fontSize:14,outline:"none"}}/>
                <button onClick={send} style={{padding:"10px 22px",borderRadius:24,border:"none",background:"linear-gradient(135deg,#6C63FF,#8B7FFF)",color:"#fff",fontWeight:700,fontSize:14,cursor:"pointer"}}>Send</button>
              </div>
            </>
        }
      </div>
    </div>
  );
};

// ─── BILLBOARDS ───────────────────────────────────────────────────────────────
const BillboardsTab = ({ user, applied, setApplied, onApply }) => {
  const sorted = [...BILLBOARDS].sort((a,b)=>b.invested-a.invested);
  return (
    <div style={{padding:"32px 24px",maxWidth:860,margin:"0 auto"}}>
      <div style={{marginBottom:28}}>
        <h2 style={{fontSize:30,fontWeight:800,letterSpacing:"-0.5px",marginBottom:6}}>Billboards</h2>
        <p style={{color:"var(--tx2)",fontSize:15}}>Boosted partner searches — ranked by investment. Top listings get maximum visibility.</p>
      </div>
      <div style={{display:"flex",flexDirection:"column",gap:14}}>
        {sorted.map((b,i)=>(
          <div key={b.id} style={{background:"var(--bg2)",border:`1px solid ${i===0?"var(--gld)":"var(--bdr)"}`,borderRadius:14,padding:22,position:"relative",overflow:"hidden"}}>
            {i===0&&<div style={{position:"absolute",top:0,left:0,right:0,height:3,background:"linear-gradient(90deg,#F5C518,#FFD700)"}}/>}
            <div style={{display:"flex",alignItems:"flex-start",gap:16,flexWrap:"wrap"}}>
              <Av initials={b.avatar} size={50}/>
              <div style={{flex:1,minWidth:200}}>
                <div style={{display:"flex",alignItems:"center",gap:8,flexWrap:"wrap",marginBottom:4}}>
                  <span style={{fontWeight:800,fontSize:16}}>{b.title}</span>
                  {i===0&&<span style={{background:"#F5C518",color:"#000",fontSize:11,fontWeight:700,padding:"2px 10px",borderRadius:20}}>👑 TOP FEATURED</span>}
                  {i===1&&<span style={{background:"var(--bg3)",color:"var(--tx2)",fontSize:11,fontWeight:600,padding:"2px 10px",borderRadius:20}}>⭐ Featured</span>}
                </div>
                <div style={{fontSize:13,color:"var(--tel)",marginBottom:8}}>{b.name} · {b.sector}</div>
                <div style={{fontSize:13,color:"var(--tx2)",lineHeight:1.6,marginBottom:10}}>{b.description}</div>
                <div style={{display:"flex",gap:16,fontSize:12,color:"var(--tx2)"}}>
                  <span>📍 {b.location}</span><span>💰 ${b.invested} invested</span>
                </div>
              </div>
              <div style={{display:"flex",flexDirection:"column",gap:8,alignItems:"flex-end"}}>
                <div style={{fontSize:24,fontWeight:800,color:i===0?"var(--gld)":"var(--tx2)",fontFamily:"monospace"}}>#{i+1}</div>
                <button onClick={()=>onApply(b)} disabled={applied[b.id]||b.userId===user?.id}
                  style={{padding:"8px 18px",borderRadius:8,border:"none",background:applied[b.id]?"var(--bg3)":"linear-gradient(135deg,#00C9A7,#00B4D8)",color:applied[b.id]?"var(--tx2)":"#000",fontWeight:700,fontSize:13,cursor:applied[b.id]||b.userId===user?.id?"default":"pointer",opacity:b.userId===user?.id?.6:1}}>
                  {b.userId===user?.id?"Your Listing":applied[b.id]?"✓ Applied":"Apply as Partner"}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// ─── CONTACT MODAL ────────────────────────────────────────────────────────────
const ContactModal = ({ target, onMsg, onClose }) => (
  <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,.65)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:1000}} onClick={onClose}>
    <Card sx={{width:360,padding:28}} onClick={e=>e.stopPropagation()}>
      <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:18}}>
        <Av initials={target.avatar} size={44}/>
        <div><div style={{fontWeight:700}}>{target.name}</div><div style={{fontSize:12,color:"var(--tel)"}}>{target.sector}</div></div>
      </div>
      <p style={{fontSize:13,color:"var(--tx2)",marginBottom:18}}>How would you like to contact {target.name.split(" ")[0]}?</p>
      <div style={{display:"flex",flexDirection:"column",gap:10}}>
        <button onClick={onMsg} style={{padding:"11px 0",borderRadius:10,border:"none",background:"linear-gradient(135deg,#6C63FF,#8B7FFF)",color:"#fff",fontWeight:700,fontSize:14,cursor:"pointer"}}>💬 Message (Internal Chat)</button>
        <a href={`mailto:${target.email}?subject=Partnership via Chopper Slide&body=Hi ${target.name.split(" ")[0]}, I found your profile on Chopper Slide!`} onClick={onClose}
          style={{display:"block",padding:"11px 0",borderRadius:10,border:"1px solid var(--bdr)",color:"var(--txt)",fontWeight:600,fontSize:14,textAlign:"center"}}>📧 Email</a>
        <button onClick={onClose} style={{background:"none",border:"none",color:"var(--tx2)",fontSize:13,cursor:"pointer",padding:"6px 0"}}>Cancel</button>
      </div>
    </Card>
  </div>
);

// ─── DRAWER ───────────────────────────────────────────────────────────────────
const Drawer = ({ open, onClose, setTab, sectorFilter, setSectorFilter }) => (
  <>
    {open&&<div style={{position:"fixed",inset:0,zIndex:190}} onClick={onClose}/>}
    <div style={{position:"fixed",top:60,left:0,bottom:0,width:256,background:"var(--bg2)",borderRight:"1px solid var(--bdr)",zIndex:200,transform:open?"translateX(0)":"translateX(-100%)",transition:"transform .25s cubic-bezier(.4,0,.2,1)",overflowY:"auto"}}>
      <div style={{padding:"14px 16px 6px",fontSize:10,fontWeight:700,color:"var(--tx2)",textTransform:"uppercase",letterSpacing:1.2}}>Browse by Sector</div>
      {SECTORS.map(s=>(
        <div key={s} onClick={()=>{setSectorFilter(sectorFilter===s?null:s);setTab("find");onClose();}}
          style={{padding:"11px 16px",cursor:"pointer",fontSize:14,fontWeight:sectorFilter===s?700:400,color:sectorFilter===s?"var(--pur)":"var(--txt)",borderLeft:sectorFilter===s?"3px solid var(--pur)":"3px solid transparent",background:sectorFilter===s?"var(--bg3)":"transparent"}}>{s}</div>
      ))}
    </div>
  </>
);

// ─── MAIN ─────────────────────────────────────────────────────────────────────
export default function App() {
  const [dark, setDark] = useState(true);
  const [user, setUser] = useState(null);
  const [tab, setTab] = useState("home");
  const [drawer, setDrawer] = useState(false);
  const [sectorFilter, setSectorFilter] = useState(null);
  const [ideas, setIdeas] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [conversations, setConversations] = useState({});
  const [contactTarget, setContactTarget] = useState(null);
  const [applied, setApplied] = useState({});

  const handleSubmit = (form) => {
    const pool = PARTNER_POOL;
    const matches = pool
      .map(p=>({...p,score:matchScore(form.sector,p)}))
      .sort((a,b)=>b.score-a.score)
      .slice(0,3);
    setIdeas(prev=>[...prev,{id:uid(),...form,matches,pinned:false}]);
    setTab("matches");
  };

  const handleContact = (p) => setContactTarget(p);

  const handleMsg = () => {
    if (!contactTarget) return;
    if (!contacts.find(c=>c.id===contactTarget.id)) setContacts(prev=>[...prev,{...contactTarget,pinned:false}]);
    setContactTarget(null);
    setTab("chats");
  };

  const handleApply = (b) => {
    const p = PARTNER_POOL.find(p=>p.id===b.userId);
    if (!p) return;
    setApplied(prev=>({...prev,[b.id]:true}));
    if (!contacts.find(c=>c.id===p.id)) setContacts(prev=>[...prev,{...p,pinned:false}]);
    setTab("chats");
  };

  const NAV = [
    {id:"home",label:"Home"},{id:"find",label:"Find Partner"},
    {id:"billboards",label:"Billboards"},{id:"matches",label:"My Matches"},{id:"chats",label:"Chats"},
  ];

  if (!user) return (<><GS dark={dark}/><Auth onLogin={setUser}/></>);

  return (
    <>
      <GS dark={dark}/>
      <div style={{height:60,background:"var(--bg2)",borderBottom:"1px solid var(--bdr)",display:"flex",alignItems:"center",padding:"0 16px",gap:10,position:"sticky",top:0,zIndex:150}}>
        <button onClick={()=>setDrawer(!drawer)} style={{background:"none",border:"none",color:"var(--txt)",fontSize:19,padding:"4px 6px",lineHeight:1}}>☰</button>
        <div style={{display:"flex",alignItems:"center",gap:8,marginRight:6}}>
          <div style={{width:30,height:30,borderRadius:8,background:"linear-gradient(135deg,#6C63FF,#9B8CFF)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:16}}>⚡</div>
          <span style={{fontWeight:800,fontSize:15,letterSpacing:"-0.3px"}}>Chopper Slide</span>
        </div>
        <div style={{display:"flex",gap:2,flex:1,overflowX:"auto"}}>
          {NAV.map(n=>(
            <button key={n.id} onClick={()=>setTab(n.id)} style={{padding:"6px 12px",borderRadius:8,border:"none",background:tab===n.id?"var(--bg3)":"transparent",color:tab===n.id?"var(--txt)":"var(--tx2)",fontWeight:tab===n.id?700:500,fontSize:13,whiteSpace:"nowrap"}}>
              {n.label}
            </button>
          ))}
        </div>
        <button onClick={()=>setDark(!dark)} style={{background:"var(--bg3)",border:"1px solid var(--bdr)",borderRadius:8,padding:"6px 10px",color:"var(--txt)",fontSize:13,flexShrink:0}}>{dark?"☀️":"🌙"}</button>
        <div style={{display:"flex",alignItems:"center",gap:8,flexShrink:0}}>
          <Av initials={user.avatar} size={28}/>
          <button onClick={()=>setUser(null)} style={{background:"none",border:"none",fontSize:12,color:"var(--tx2)",cursor:"pointer"}}>Sign out</button>
        </div>
      </div>

      <Drawer open={drawer} onClose={()=>setDrawer(false)} setTab={setTab} sectorFilter={sectorFilter} setSectorFilter={setSectorFilter}/>

      <div style={{background:"var(--bg)",minHeight:"calc(100vh - 60px)"}}>
        {tab==="home"       && <Home setTab={setTab}/>}
        {tab==="find"       && <FindPartner user={user} onSubmit={handleSubmit}/>}
        {tab==="matches"    && <MyMatches ideas={ideas} setIdeas={setIdeas} onContact={handleContact}/>}
        {tab==="chats"      && <Chats user={user} contacts={contacts} setContacts={setContacts} conversations={conversations} setConversations={setConversations}/>}
        {tab==="billboards" && <BillboardsTab user={user} applied={applied} setApplied={setApplied} onApply={handleApply}/>}
      </div>

      {contactTarget&&<ContactModal target={contactTarget} onMsg={handleMsg} onClose={()=>setContactTarget(null)}/>}
    </>
  );
}