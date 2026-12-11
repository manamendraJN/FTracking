import { useEffect, useState } from 'react';
import { ArrowUpRight, CalendarDays, CircleDollarSign, Clock3, Plus, Sparkles, Wallet, BriefcaseBusiness, CheckCircle2 } from 'lucide-react';

type Attendance = { work_date:string; checked_in_at: string; checked_out_at: string | null } | null;
type Task = { id: string; title: string; status: string; priority: string; due_date: string | null };
type Schedule = { id: string; title: string; starts_at: string; ends_at: string; category: string | null };
type Props = { data: { attendance: Attendance; tasks: Task[]; schedules: Schedule[]; connected: boolean; currency: string; month: { attendanceMinutes:number; completedWorkdays:number; todayAlreadyCounted:boolean; taskMinutes:number; netSalary:number|null; received:number; outstanding:number; income:number; expenses:number; savings:number } } };

const time = (value: string) => new Intl.DateTimeFormat('en-LK',{timeZone:'Asia/Colombo',hour:'2-digit',minute:'2-digit',hour12:true}).format(new Date(value));
const todayInColombo = () => new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Colombo',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const dateLabel = new Intl.DateTimeFormat('en-LK',{timeZone:'Asia/Colombo',weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(new Date());
const money = new Intl.NumberFormat('en-LK',{style:'currency',currency:'LKR',maximumFractionDigits:0});
const hours = (minutes:number) => `${Math.floor(minutes/60)}h ${Math.floor(minutes%60)}m`;

export default function Dashboard({ data }: Props) {
  useEffect(()=>{const initialDay=todayInColombo();const timer=window.setInterval(()=>{if(todayInColombo()!==initialDay)window.location.reload();},30_000);return()=>window.clearInterval(timer);},[]);
  const [attendance,setAttendance] = useState(data.attendance);
  const [completedWorkdays,setCompletedWorkdays] = useState(data.month.completedWorkdays);
  const [todayAlreadyCounted,setTodayAlreadyCounted] = useState(data.month.todayAlreadyCounted);
  const [busy,setBusy] = useState(false);
  const [message,setMessage] = useState('');
  const punch = async (overrideAction?:'check-in'|'check-out'|'resume') => {
    if (!data.connected || busy) return;
    setBusy(true); setMessage('');
    try {
      const action = overrideAction ?? (attendance && !attendance.checked_out_at ? 'check-out' : attendance?.work_date === todayInColombo() ? 'resume' : 'check-in');
      const response = await fetch('/api/attendance', {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action})});
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? 'Unable to save attendance.');
      setAttendance(result.attendance); setMessage(result.message);
      if(action==='check-out'&&!todayAlreadyCounted){setCompletedWorkdays(count=>count+1);setTodayAlreadyCounted(true);}
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Unable to save attendance.'); }
    finally { setBusy(false); }
  };
  const checkedIn = Boolean(attendance && !attendance.checked_out_at);
  const attendanceToday = attendance?.work_date === todayInColombo();
  const completedToday = Boolean(attendanceToday && attendance.checked_out_at);
  const visibleAttendance = checkedIn || attendanceToday ? attendance : null;
  const resumeAfterAccident = () => { if (window.confirm('Resume work now? The checkout will remain recorded, and a new timed session will start.')) void punch('resume'); };
  return <div className="page-content">
    <div className="page-heading"><div><div className="eyebrow"><span className="eyebrow-dot"/>YOUR PERSONAL WORKSPACE</div><h1>Your day at a glance <span style={{fontSize:19}}>✳</span></h1><p>{dateLabel} <span style={{color:'#c4ccc8'}}>·</span> A clear view of work, time, and money.</p></div><div className="heading-actions"><span className="period-select"><CalendarDays size={13}/> This month</span><a className="primary-button" href="/tasks"><Plus size={14}/> Add task</a></div></div>
    {!data.connected && <div className="banner"><div className="banner-copy"><div className="banner-mark"><Sparkles size={13}/></div><div><strong>Connect your Supabase project to get started</strong><span>Your dashboard is ready. Add your project URL and anon key to load your private records.</span></div></div><a className="banner-action" href="/settings">Configure connection <ArrowUpRight size={12}/></a></div>}
    <section className="summary-grid" aria-label="Monthly summary">
      <Metric title="Attendance this month" value={data.connected?hours(data.month.attendanceMinutes):'—'} note="Completed attendance, less recorded breaks" icon={<Clock3 size={14}/>} tone="green"/>
      <Metric title="Completed workdays" value={data.connected?String(completedWorkdays):'—'} note="Dates with checkout this month" icon={<CalendarDays size={14}/>} tone="green"/>
      <Metric title="Task time tracked" value={data.connected?hours(data.month.taskMinutes):'—'} note="Tracked separately from attendance" icon={<CheckCircle2 size={14}/>} tone="blue"/>
      <Metric title="Expected net salary" value={data.month.netSalary===null?'—':moneyFor(data.month.netSalary,data.currency)} note={data.month.netSalary===null?'No salary records for this month':`${moneyFor(data.month.received,data.currency)} confirmed received`} icon={<CircleDollarSign size={14}/>} tone="gold"/>
      <Metric title="Salary outstanding" value={data.month.netSalary===null?'—':moneyFor(data.month.outstanding,data.currency)} note="Only verified payments count" icon={<Wallet size={14}/>} tone="purple"/>
    </section>
    <section className="dashboard-grid">
      <div className="panel"><div className="panel-header"><div className="panel-title"><CalendarDays size={14} className="panel-title-icon"/> Today’s schedule</div><a className="panel-action" href="/schedule">View schedule <ArrowUpRight size={11}/></a></div><div className="panel-body">{data.schedules.length ? data.schedules.map((item,i)=><div className="schedule-item" key={item.id}><div className="schedule-time">{time(item.starts_at)}</div><div className={`schedule-rule ${i%2?'blue':'green'}`}/><div className="schedule-copy"><strong>{item.title}</strong><span>{time(item.starts_at)} – {time(item.ends_at)}</span></div><span className="schedule-tag">{item.category ?? 'Work'}</span></div>) : <div className="schedule-empty"><strong>Your day is open</strong><span>{data.connected ? 'No schedules planned for today.' : 'Schedules you create will appear here.'}</span></div>}</div></div>
      <div className="panel"><div className="panel-header"><div className="panel-title"><Clock3 size={14} className="panel-title-icon"/> Attendance</div><span className="live-label">Today</span></div><div className="panel-body attendance-panel"><div className="attendance-state"><span className={`status-pill ${checkedIn?'live':''}`}><i className="state-dot"/>{checkedIn?(attendanceToday?'Currently working':'Open session'):completedToday?'Date complete':attendanceToday?'Session completed':'Not started'}</span><span className="live-label">Sri Lanka time</span></div><div className="attendance-stats"><div className="attendance-stat"><span>CHECK IN</span><strong>{visibleAttendance?time(visibleAttendance.checked_in_at):'— — : — —'}</strong></div><div className="attendance-stat"><span>CHECK OUT</span><strong>{visibleAttendance?.checked_out_at?time(visibleAttendance.checked_out_at):'— — : — —'}</strong></div></div><button className="attendance-button" disabled={!data.connected||busy||completedToday} onClick={()=>void punch()}>{busy?'Saving…':checkedIn?'Check out':completedToday?`Date complete · ${time(attendance!.checked_out_at!)}`:'Check in'}</button>{completedToday&&<button className="attendance-resume" disabled={!data.connected||busy} onClick={resumeAfterAccident}>Accidentally checked out? Resume work</button>}{message&&<p role="status" className="attendance-footnote">{message}</p>}<p className="attendance-footnote">Attendance time and task time are tracked separately.</p></div></div>
    </section>
    <section className="lower-grid">
      <div className="panel"><div className="panel-header"><div className="panel-title"><BriefcaseBusiness size={14} className="panel-title-icon"/> Priority tasks</div><a className="panel-action" href="/tasks">View all <ArrowUpRight size={11}/></a></div><div className="panel-body">{data.tasks.length ? <table className="task-table"><thead><tr><th>TASK</th><th>PRIORITY</th><th>DUE DATE</th><th>STATUS</th></tr></thead><tbody>{data.tasks.map(task=><tr key={task.id}><td><div className="task-title">{task.title}</div><div className="task-sub">Personal workspace</div></td><td><span className={`priority ${task.priority}`}><i/>{task.priority}</span></td><td>{task.due_date??'—'}</td><td><span className={`task-status ${task.status==='in_progress'?'progress':''}`}>{task.status.replace('_',' ')}</span></td></tr>)}</tbody></table> : <div className="tasks-empty">{data.connected?'No active tasks. Add one to organize your day.':'Your active tasks will appear here once connected.'}</div>}</div></div>
      <div className="panel"><div className="panel-header"><div className="panel-title"><Wallet size={14} className="panel-title-icon"/> Financial snapshot</div><span className="today-date">This month</span></div><div className="panel-body"><div className="money-list"><Money label="Income received" value={data.connected?moneyFor(data.month.income,data.currency):'—'} tone="green"/><Money label="Monthly expenses" value={data.connected?moneyFor(data.month.expenses,data.currency):'—'} tone="red"/><Money label="Savings deposits this month" value={data.connected?moneyFor(data.month.savings,data.currency):'—'} tone="blue"/><Money label="Unallocated income" value="—" tone="gold"/></div><div className="empty-footnote">Confirmed transactions only · outstanding salary is excluded from available funds.</div></div></div>
    </section>
  </div>;
}

function Metric({title,value,suffix,note,icon,tone}:{title:string;value:string;suffix?:string;note:string;icon:React.ReactNode;tone:string}) { return <div className="summary-card"><div className="card-top"><span>{title}</span><span className={`metric-icon ${tone}`}>{icon}</span></div><div className="metric-value">{value}{suffix&&<span className="metric-suffix">{suffix}</span>}</div><div className="metric-note">{note}</div></div>; }
function Money({label,value,tone}:{label:string;value:string;tone:string}) { return <div className="money-row"><div className="money-label"><span className={`money-marker ${tone==='green'?'':tone}`}/>{label}</div><div className="money-value muted">{value}</div></div>; }
function moneyFor(amount:number,currency:string) { try { return new Intl.NumberFormat('en-LK',{style:'currency',currency,maximumFractionDigits:0}).format(amount); } catch { return `${currency} ${amount.toFixed(0)}`; } }
