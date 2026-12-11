import { useEffect, useState } from 'react';
import { ArrowUpRight, CalendarDays, Clock3, LogIn, LogOut, PencilLine } from 'lucide-react';

type Row = { id:string; work_date:string; checked_in_at:string; checked_out_at:string|null; status:string; source:string; notes:string|null };
const todayInColombo = () => new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Colombo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const fmtDate = (value:string) => new Intl.DateTimeFormat('en-LK',{timeZone:'Asia/Colombo',weekday:'short',day:'numeric',month:'short',year:'numeric'}).format(new Date(`${value}T12:00:00+05:30`));
const fmtTime = (value:string|null) => value ? new Intl.DateTimeFormat('en-LK',{timeZone:'Asia/Colombo',hour:'2-digit',minute:'2-digit',hour12:true}).format(new Date(value)) : '—';
const duration = (row:Row) => { if(!row.checked_out_at)return 'In progress'; const minutes=Math.floor(Math.max(0,new Date(row.checked_out_at).getTime()-new Date(row.checked_in_at).getTime())/60000); return `${Math.floor(minutes/60)}h ${minutes%60}m`; };

export default function AttendancePanel({rows:initial,enabled,monthStats}:{rows:Row[];enabled:boolean;monthStats:{completedWorkdays:number;attendanceMinutes:number}}) {
  const [rows,setRows]=useState(initial); const [busy,setBusy]=useState(false); const [message,setMessage]=useState(''); const [error,setError]=useState(''); const [manualOpen,setManualOpen]=useState(false);
  useEffect(()=>{const initialDay=todayInColombo();const timer=window.setInterval(()=>{if(todayInColombo()!==initialDay)window.location.reload();},30_000);return()=>window.clearInterval(timer);},[]);
  const today=todayInColombo();
  const active=rows.find(row=>row.work_date===today&&!row.checked_out_at);
  const todayRows=rows.filter(row=>row.work_date===today).sort((a,b)=>b.checked_in_at.localeCompare(a.checked_in_at));
  const lastToday=todayRows[0];
  const dayComplete=Boolean(!active&&lastToday?.checked_out_at);
  const priorIncomplete=rows.some(row=>row.work_date<today&&!row.checked_out_at);

  const send=async(action:string,extra:Record<string,unknown>={})=>{
    setBusy(true);setError('');setMessage('');
    try{
      const r=await fetch('/api/attendance',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,...extra})});
      const result=await r.json();if(!r.ok)throw new Error(result.error??'Could not update attendance.');
      setRows(old=>action==='check-out'?old.map(item=>item.id===result.attendance.id?result.attendance:item):[result.attendance,...old]);
      setMessage(result.message);
      if(action==='check-out'||action==='manual-entry')window.setTimeout(()=>window.location.reload(),300);
      return true;
    }catch(e){setError(e instanceof Error?e.message:'Could not update attendance.');return false;}
    finally{setBusy(false);}
  };
  const punch=()=>send(active?'check-out':'check-in');
  const resumeAfterAccident=()=>{if(window.confirm('Resume work now? The checkout will remain recorded, and a new timed session will start.'))void send('resume');};
  const submitManual=async(form:HTMLFormElement)=>{
    const f=new FormData(form);const ok=await send('manual-entry',{work_date:f.get('work_date'),checked_in_time:f.get('checked_in_time'),checked_out_time:f.get('checked_out_time'),notes:f.get('notes')});
    if(ok){form.reset();setManualOpen(false);}
  };

  return <div className="page-content">
    <div className="page-heading"><div><div className="eyebrow"><span className="eyebrow-dot"/>WORK MANAGEMENT</div><h1>Attendance</h1><p>Check in to start work. Check out to complete the date. Manual entries are available for past sessions.</p></div><div className="heading-actions"><button className="secondary-button" disabled={!enabled||busy} onClick={()=>setManualOpen(v=>!v)}><PencilLine size={14}/>{manualOpen?'Close manual entry':'Add manual entry'}</button>{dayComplete?<><button className="secondary-button attendance-complete-button" disabled><Clock3 size={13}/>Date complete · {fmtTime(lastToday!.checked_out_at)}</button><button className="attendance-resume" disabled={!enabled||busy} onClick={resumeAfterAccident}>Accidentally checked out? Resume</button></>:<button className="primary-button" disabled={!enabled||busy} onClick={()=>void punch()}>{active?<LogOut size={14}/>:<LogIn size={14}/>} {busy?'Saving…':active?'Check out':'Check in'}</button>}</div></div>
    {!enabled&&<div className="banner"><div className="banner-copy"><div className="banner-mark"><Clock3 size={13}/></div><div><strong>Connect Supabase to record attendance</strong><span>Configure your project environment variables to use attendance across devices.</span></div></div><a className="banner-action" href="/login">Sign in <ArrowUpRight size={12}/></a></div>}
    {error&&<p role="alert" className="attendance-message attendance-error">{error}</p>}{message&&<p role="status" className="attendance-message">{message}</p>}
    {priorIncomplete&&<p className="form-help">A session from a previous date is still incomplete. It will not block check-in for today.</p>}
    <div className="attendance-overview"><div className="attendance-overview-main"><span className={`status-pill ${active?'live':''}`}><i className="state-dot"/>{active?'Currently working':dayComplete?'Date complete':'Not checked in'}</span><div className="attendance-overview-time">{active?fmtTime(active.checked_in_at):dayComplete?`Checked out at ${fmtTime(lastToday!.checked_out_at)}`:'Ready for your workday'}</div><span className="attendance-overview-caption">{active?`Session started ${fmtDate(active.work_date)}`:dayComplete?'Your attendance for today is complete.':'Check in when your workday begins'}</span></div><div className="attendance-overview-side"><div className="attendance-total-label"><CalendarDays size={13}/> Completed workdays this month</div><strong>{monthStats.completedWorkdays} {monthStats.completedWorkdays===1?'day':'days'}</strong><span>{Math.floor(monthStats.attendanceMinutes/60)}h {Math.floor(monthStats.attendanceMinutes%60)}m attendance time · completed dates only</span></div></div>
    {manualOpen&&<form className="task-form attendance-manual-form" onSubmit={e=>{e.preventDefault();void submitManual(e.currentTarget);}}><h2>Enter a completed session</h2><div className="task-form-row"><label>Work date<input name="work_date" type="date" defaultValue={today} max={today} required/></label><label>Reason or notes<input name="notes" maxLength={1000} placeholder="Optional note for your personal record"/></label></div><div className="task-form-row"><label>Check-in time<input name="checked_in_time" type="time" required/></label><label>Check-out time<input name="checked_out_time" type="time" required/></label></div><div className="task-form-actions"><button type="button" className="secondary-button" onClick={()=>setManualOpen(false)}>Cancel</button><button className="primary-button" disabled={busy}>{busy?'Saving…':'Save manual entry'}</button></div></form>}
    <div className="panel attendance-history"><div className="panel-header"><div className="panel-title"><Clock3 size={14} className="panel-title-icon"/> Recent sessions</div><span className="history-count">{rows.length} {rows.length===1?'session':'sessions'}</span></div>{rows.length?<div className="history-scroll"><table className="history-table"><thead><tr><th>WORK DATE</th><th>CHECK IN</th><th>CHECK OUT</th><th>DURATION</th><th>ENTRY</th><th>STATUS</th></tr></thead><tbody>{rows.map(row=><tr key={row.id}><td>{fmtDate(row.work_date)}</td><td>{fmtTime(row.checked_in_at)}</td><td>{fmtTime(row.checked_out_at)}</td><td>{duration(row)}</td><td>{row.source==='manual'?'Manual':'Clock'}</td><td><span className={`history-status ${row.status==='completed'?'done':''}`}>{!row.checked_out_at&&row.work_date<today?'Incomplete':row.status.replaceAll('_',' ')}</span></td></tr>)}</tbody></table></div>:<div className="attendance-history-empty"><Clock3 size={20}/><strong>No attendance records yet</strong><span>Your check-in and check-out sessions will appear here.</span></div>}</div>
  </div>;
}
