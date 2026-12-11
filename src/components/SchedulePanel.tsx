import {useMemo,useState} from 'react';
import {CalendarDays,ChevronLeft,ChevronRight,Clock3,Plus,X} from 'lucide-react';

type Event={id:string;title:string;description:string|null;starts_at:string;ends_at:string;status:string;category_id:string|null};
type GoogleEvent={id:string;title:string;description:string|null;starts_at:string;ends_at:string;sync_status:string};
type Category={id:string;name:string;color:string};
const fmtDay=(v:string)=>new Intl.DateTimeFormat('en-LK',{timeZone:'Asia/Colombo',weekday:'long',day:'numeric',month:'long'}).format(new Date(v));
const fmtTime=(v:string)=>new Intl.DateTimeFormat('en-LK',{timeZone:'Asia/Colombo',hour:'2-digit',minute:'2-digit',hour12:true}).format(new Date(v));
const dateKey=(value:Date)=>{const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Colombo',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(value);const pick=(type:string)=>parts.find(p=>p.type===type)?.value??'00';return `${pick('year')}-${pick('month')}-${pick('day')}`;};
const shiftDay=(key:string,days:number)=>{const [y=1970,m=1,d=1]=key.split('-').map(Number);return new Date(Date.UTC(y,m-1,d+days)).toISOString().slice(0,10);};
const mondayFor=(key:string)=>{const [y=1970,m=1,d=1]=key.split('-').map(Number);const weekday=new Date(Date.UTC(y,m-1,d)).getUTCDay();return shiftDay(key,-((weekday+6)%7));};
const inputIso=(value:string)=>new Date(`${value}:00+05:30`).toISOString();

export default function SchedulePanel({events:initial,categories,enabled,googleEvents,googleConnected,lastGoogleSync}:{events:Event[];categories:Category[];enabled:boolean;googleEvents:GoogleEvent[];googleConnected:boolean;lastGoogleSync:string|null}){
  const [events,setEvents]=useState(initial);
  const [formOpen,setFormOpen]=useState(false);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  const [view,setView]=useState<'agenda'|'week'>('agenda');
  const [weekStart,setWeekStart]=useState(()=>mondayFor(dateKey(new Date())));
  const sorted=[...events].sort((a,b)=>a.starts_at.localeCompare(b.starts_at));
  const sortedGoogle=[...googleEvents].sort((a,b)=>a.starts_at.localeCompare(b.starts_at));
  const weekDays=useMemo(()=>Array.from({length:7},(_,i)=>shiftDay(weekStart,i)),[weekStart]);
  const weekLabel=`${fmtDay(`${weekStart}T12:00:00+05:30`)} – ${fmtDay(`${weekDays[6]}T12:00:00+05:30`)}`;

  const save=async(form:HTMLFormElement)=>{
    setBusy(true);setError('');const f=new FormData(form);
    try{
      const r=await fetch('/api/schedules',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({title:f.get('title'),description:f.get('description'),starts_at:inputIso(String(f.get('starts_at'))),ends_at:inputIso(String(f.get('ends_at'))),category_id:f.get('category_id')})});
      const result=await r.json();if(!r.ok)throw new Error(result.error);
      setEvents(old=>[...old,result.schedule].sort((a,b)=>a.starts_at.localeCompare(b.starts_at)));setFormOpen(false);form.reset();
    }catch(e){setError(e instanceof Error?e.message:'Unable to save schedule.');}finally{setBusy(false);}
  };
  const cancel=async(item:Event)=>{
    setError('');
    try{
      const r=await fetch('/api/schedules',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'cancel',id:item.id})});
      const result=await r.json();if(!r.ok)throw new Error(result.error);setEvents(old=>old.map(e=>e.id===item.id?{...e,status:'cancelled'}:e));
    }catch(e){setError(e instanceof Error?e.message:'Unable to cancel schedule.');}
  };

  return <div className="page-content">
    <div className="page-heading"><div><div className="eyebrow"><span className="eyebrow-dot"/>WORK MANAGEMENT</div><h1>Work schedule</h1><p>Plan your workday and keep your time commitments in one place.</p></div><button className="primary-button" disabled={!enabled} onClick={()=>setFormOpen(v=>!v)}><Plus size={14}/>{formOpen?'Close':'Add schedule'}</button></div>
    {!enabled&&<div className="banner"><div className="banner-copy"><div className="banner-mark"><CalendarDays size={13}/></div><div><strong>Connect Supabase to create schedules</strong><span>Schedules are saved to your personal workspace and shared across devices.</span></div></div><a className="banner-action" href="/login">Sign in →</a></div>}
    {error&&<div className="task-error" role="alert">{error}</div>}
    {formOpen&&<form className="task-form" onSubmit={e=>{e.preventDefault();void save(e.currentTarget);}}><label>Schedule title<input name="title" required maxLength={180} placeholder="Focus time, meeting, or planned work"/></label><label>Description<input name="description" placeholder="Details (optional)"/></label><div className="task-form-row"><label>Starts in Sri Lanka time<input name="starts_at" type="datetime-local" required/></label><label>Ends in Sri Lanka time<input name="ends_at" type="datetime-local" required/></label></div><label>Work category<select name="category_id"><option value="">No category</option>{categories.map(c=><option value={c.id} key={c.id}>{c.name}</option>)}</select></label><div className="task-form-actions"><button type="button" className="secondary-button" onClick={()=>setFormOpen(false)}>Cancel</button><button type="submit" className="primary-button" disabled={busy}>{busy?'Saving…':'Save schedule'}</button></div></form>}
    <div className="panel"><div className="panel-header"><div className="panel-title"><CalendarDays size={14} className="panel-title-icon"/>Planned activities</div><div className="schedule-view-actions"><button className={view==='agenda'?'selected':''} onClick={()=>setView('agenda')}>Agenda</button><button className={view==='week'?'selected':''} onClick={()=>setView('week')}>Week</button></div></div>
      {view==='week'&&<div className="week-controls"><button aria-label="Previous week" onClick={()=>setWeekStart(shiftDay(weekStart,-7))}><ChevronLeft size={14}/></button><strong>{weekLabel}</strong><button aria-label="Next week" onClick={()=>setWeekStart(shiftDay(weekStart,7))}><ChevronRight size={14}/></button><button className="week-today" onClick={()=>setWeekStart(mondayFor(dateKey(new Date())))}>Today</button></div>}
      {view==='agenda'?(sorted.length?<div className="schedule-list">{sorted.map(item=>{const category=categories.find(c=>c.id===item.category_id);return <div className={`schedule-record ${item.status==='cancelled'?'cancelled':''}`} key={item.id}><div className="schedule-record-date"><span>{fmtDay(item.starts_at)}</span><strong>{fmtTime(item.starts_at)} – {fmtTime(item.ends_at)}</strong></div><div className="schedule-record-main"><strong>{item.title}</strong>{item.description&&<span>{item.description}</span>}</div><span className="schedule-tag">{category?.name??'Uncategorized'}</span><span className={`task-status ${item.status==='in_progress'?'progress':''}`}>{item.status}</span>{item.status!=='cancelled'&&<button className="schedule-cancel" aria-label={`Cancel ${item.title}`} onClick={()=>void cancel(item)}><X size={13}/></button>}</div>})}</div>:<div className="schedule-empty"><Clock3 size={19}/><strong>No scheduled activities yet</strong><span>Add a schedule to plan your workday.</span></div>):<div className="week-grid">{weekDays.map(day=>{const dayEvents=sorted.filter(item=>dateKey(new Date(item.starts_at))===day);const dayGoogleEvents=sortedGoogle.filter(item=>dateKey(new Date(item.starts_at))===day);const date=new Date(`${day}T12:00:00+05:30`);return <section className={`week-day ${day===dateKey(new Date())?'today':''}`} key={day}><div className="week-day-label"><span>{new Intl.DateTimeFormat('en-LK',{timeZone:'Asia/Colombo',weekday:'short'}).format(date)}</span><strong>{day.slice(-2)}</strong></div>{dayEvents.map(item=><div className={`week-event ${item.status==='cancelled'?'cancelled':''}`} key={`work-${item.id}`}><strong>{item.title}</strong><span>{fmtTime(item.starts_at)}</span></div>)}{dayGoogleEvents.map(item=><div className="week-event google-calendar-week-event" key={`google-${item.id}`}><strong>{item.title}</strong><span>{fmtTime(item.starts_at)} · Google</span></div>)}{!dayEvents.length&&!dayGoogleEvents.length&&<span className="week-empty">—</span>}</section>})}</div>}
    </div>
    {googleConnected&&<section className="panel google-calendar-events" id="google-calendar-events"><div className="panel-header"><div className="panel-title"><CalendarDays size={14} className="panel-title-icon"/>Google Calendar</div><div className="calendar-events-actions">{lastGoogleSync&&<span className="history-count">Synced {new Date(lastGoogleSync).toLocaleString('en-LK',{timeZone:'Asia/Colombo'})}</span>}<a className="panel-action" href="/settings#google-calendar-settings">Sync & settings</a></div></div>{sortedGoogle.length?<div className="schedule-list">{sortedGoogle.map(item=><div className="schedule-record google-calendar-record" key={item.id}><div className="schedule-record-date"><span>{fmtDay(item.starts_at)}</span><strong>{fmtTime(item.starts_at)} – {fmtTime(item.ends_at)}</strong></div><div className="schedule-record-main"><strong>{item.title}</strong>{item.description&&<span>{item.description}</span>}</div><span className="google-event-source">Google Calendar</span></div>)}</div>:<div className="schedule-empty"><CalendarDays size={19}/><strong>No Google events synced yet</strong><span>Open Settings, choose Sync now, then return here. FTracking shows events from the last 30 days through the next 90 days.</span></div>}</section>}
  </div>;
}
