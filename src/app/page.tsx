 "use client";
import { useEffect, useRef, useState } from "react";
import { Bot, Plus, Send, Paperclip, Sparkles, FileText, Search, MessageSquare, Settings2, X, LoaderCircle } from "lucide-react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

type Message = { role: "user" | "assistant"; content: string };
type Thread = { id: string; title: string; messages: Message[]; updated: number };
const starters = ["Summarize a document and extract action items","Help me design a scalable Next.js architecture","Research the pros and cons of agentic workflows","Turn these meeting notes into a project plan"];
const newThread = (): Thread => ({ id: crypto.randomUUID(), title: "New conversation", messages: [], updated: Date.now() });
export default function Home() {
  const [threads,setThreads] = useState<Thread[]>([]);
  const [active,setActive] = useState("");
  const [input,setInput] = useState("");
  const [agent,setAgent] = useState("Assistant");
  const [busy,setBusy] = useState(false);
  const [files,setFiles] = useState<{name:string;text:string}[]>([]);
  const [error,setError] = useState("");
  const bottom = useRef<HTMLDivElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const current = threads.find(t=>t.id===active);
  const messages = current?.messages || [];
  useEffect(()=>{ const raw=localStorage.getItem("astra-threads"); if(raw){try{const parsed=JSON.parse(raw) as Thread[];setThreads(parsed);if(parsed[0])setActive(parsed[0].id);else createFirst();}catch{createFirst();}}else createFirst(); },[]);
  useEffect(()=>{ if(threads.length) localStorage.setItem("astra-threads",JSON.stringify(threads)); },[threads]);
  useEffect(()=>{bottom.current?.scrollIntoView({behavior:"smooth"});},[messages,busy]);
  function createFirst(){const t=newThread();setThreads([t]);setActive(t.id);}
  function createChat(){const t=newThread();setThreads(p=>[t,...p]);setActive(t.id);setInput("");setFiles([]);setError("");}
  function updateMessages(id:string, next:Message[]){setThreads(p=>p.map(t=>t.id===id?{...t,messages:next,title:t.messages.length===0?(next[0]?.content.slice(0,34)||"New conversation"):t.title,updated:Date.now()}:t));}
  async function attach(list:FileList|null){if(!list)return;setError("");for(const file of Array.from(list)){const data=new FormData();data.append("file",file);try{const res=await fetch("/api/upload",{method:"POST",body:data});const json=await res.json();if(!res.ok)throw new Error(json.error);setFiles(p=>[...p,{name:json.name,text:json.text}]);}catch(e){setError(e instanceof Error?e.message:"Upload failed");}}}
  async function send(text=input){if((!text.trim()&&!files.length)||busy||!current)return;const id=current.id;const content=text.trim()+(files.length?"\\n\\nAttached context:\\n"+files.map(f=>`### ${f.name}\\n${f.text}`).join("\\n\\n"):"");const next=[...messages,{role:"user" as const,content},{role:"assistant" as const,content:""}];updateMessages(id,next);setInput("");setFiles([]);setBusy(true);setError("");
    try{const history=next.slice(0,-1).map(m=>({role:m.role,content:m.content}));const res=await fetch("/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({messages:history,agent})});if(!res.ok)throw new Error(await res.text());if(!res.body)throw new Error("Streaming is not available in this response.");const reader=res.body.getReader();const decoder=new TextDecoder();let answer="";while(true){const {done,value}=await reader.read();if(done)break;answer+=decoder.decode(value,{stream:true});updateMessages(id,[...next.slice(0,-1),{role:"assistant",content:answer}]);}}
    catch(e){const msg=e instanceof Error?e.message:"Request failed";setError(msg);updateMessages(id,[...next.slice(0,-1),{role:"assistant",content:`**Connection error:** ${msg}`}]);}finally{setBusy(false);}
  }
  return <main className="shell">
    <aside className="sidebar">
      <div className="brand"><div className="brandmark"><Sparkles size={19}/></div><span>Vikas<span style={{color:"#a99fff"}}>. AI</span></span></div>
      <button className="newchat" onClick={createChat}><Plus size={17}/><span>New conversation</span></button>
      <div className="side-label">WORKSPACE</div>
      <div className="thread-list">{[...threads].sort((a,b)=>b.updated-a.updated).map(t=><button key={t.id} className={`thread ${active===t.id?"active":""}`} onClick={()=>setActive(t.id)}><MessageSquare size={13} style={{display:"inline",marginRight:8,verticalAlign:"middle"}}/>{t.title}</button>)}</div>
      <div className="side-bottom"><div className="avatar">VK</div><div className="profile"><b style={{color:"#fff"}}>My workspace</b><div>Personal plan</div></div><Settings2 size={16} style={{marginLeft:"auto"}}/></div>
    </aside>
    <section className="main">
      <header className="topbar"><div className="top-title">AI Assistant <span style={{color:"#9ba3b4",fontWeight:400}}> / Workspace</span></div><div style={{display:"flex",gap:12,alignItems:"center"}}><span className="status"><i className="dot"/> Ready</span><select className="model" value={agent} onChange={e=>setAgent(e.target.value)}><option>Assistant</option><option>Research</option><option>Document Analyst</option></select></div></header>
      <div className="workspace"><div className="conversation">
        {messages.length===0?<div className="welcome"><div className="spark"><Sparkles size={27}/></div><h1>What can I help you with?</h1><p>Your AI workspace for conversations, intelligent document analysis, and agent-assisted work. Ask a question or choose a starting point.</p><div className="suggestions">{starters.map((s,i)=><button key={s} className="suggestion" onClick={()=>send(s)}><span style={{color:"#7666e9",marginRight:7}}>{i===0?<FileText size={15} style={{display:"inline",verticalAlign:"middle"}}/>:i===2?<Search size={15} style={{display:"inline",verticalAlign:"middle"}}/>:<Sparkles size={15} style={{display:"inline",verticalAlign:"middle"}}/>}</span>{s}</button>)}</div></div>
        :<div className="messages">{messages.map((m,i)=><div className={`message ${m.role}`} key={i}><div className="msg-avatar">{m.role==="assistant"?<Bot size={17}/>:<span style={{fontSize:11,fontWeight:700}}>VK</span>}</div><div className="msg-body"><div className="msg-head">{m.role==="assistant"?"Vikas AI":"You"}</div><div className="msg-content">{m.role==="assistant"&&busy&&i===messages.length-1&&!m.content?<div className="typing"><i/><i/><i/></div>:<ReactMarkdown remarkPlugins={[remarkGfm]}>{m.content}</ReactMarkdown>}</div></div></div>)}</div>}
        <div ref={bottom}/>
        <div className="composer-wrap">
          {files.length>0&&<div className="attachments">{files.map((f,i)=><span className="filechip" key={i}><FileText size={12} style={{display:"inline",verticalAlign:"middle",marginRight:5}}/>{f.name}<button onClick={()=>setFiles(p=>p.filter((_,n)=>n!==i))} style={{border:0,background:"none",marginLeft:6,color:"#8992a5"}}><X size={11}/></button></span>)}</div>}
          <div className="composer"><textarea value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();send();}}} placeholder="Message Vikas AI... (Enter to send, Shift + Enter for new line)"/><div className="compose-tools"><div className="tool-left"><button className="icon-btn" onClick={()=>fileInput.current?.click()}><Paperclip size={16}/> Attach file</button><input ref={fileInput} type="file" multiple accept=".pdf,.txt,.md,.csv,.json" className="hidden" onChange={e=>{attach(e.target.files);e.target.value="";}}/><span style={{fontSize:11,color:"#a0a7b5"}}>PDF, TXT, MD, CSV, JSON · 10 MB max</span></div><div className="tool-right"><button className="send" disabled={busy||(!input.trim()&&!files.length)} onClick={()=>send()}>{busy?<LoaderCircle size={14} className="spin"/>:<Send size={14}/>} Send</button></div></div></div><div className="hint">Vikas AI can make mistakes. Verify important information.</div>
        </div>
      </div></div>
    </section>
  </main>;
}