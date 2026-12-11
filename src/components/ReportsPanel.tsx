import { useEffect, useRef, useState } from 'react';
import { Download, FileSpreadsheet, FileText, RotateCcw } from 'lucide-react';
import { automaticBackupEnabled, getLastBackupDate, getLastRestoreDate, markBackupComplete, markRestoreComplete, setAutomaticBackup } from '@/lib/auto-backup-client';

type Summary={days:number;attendanceMinutes:number;taskMinutes:number;netSalary:number;received:number;expenses:number;leaveDays:number;currency:string};
const money=(v:number,c:string)=>{try{return new Intl.NumberFormat('en-LK',{style:'currency',currency:c,maximumFractionDigits:0}).format(v);}catch{return `${c} ${Math.round(v)}`;}};
const hours=(m:number)=>`${Math.floor(m/60)}h ${Math.floor(m%60)}m`;
const exports=[['attendance','Attendance CSV'],['time','Task time CSV'],['leave','Leave CSV'],['salary','Salary CSV'],['payments','Salary payments CSV'],['transactions','Transactions CSV'],['tasks','Tasks CSV'],['schedules','Schedules CSV'],['projects','Projects CSV']];

export default function ReportsPanel({summary,year,ready,userId}:{summary:Summary;year:number;ready:boolean;userId:string}){
 const [autoBackup,setAutoBackup]=useState(false);
 const [restoring,setRestoring]=useState(false);
 const [backingUp,setBackingUp]=useState(false);
 const [lastBackup,setLastBackup]=useState<string|null>(null);
 const [lastRestore,setLastRestore]=useState<string|null>(null);
 const [message,setMessage]=useState('');
 const fileRef=useRef<HTMLInputElement>(null);
 useEffect(()=>{
  if(userId){setAutoBackup(automaticBackupEnabled(userId));setLastBackup(getLastBackupDate(userId));setLastRestore(getLastRestoreDate(userId));}
  const onResult=(event:Event)=>{const detail=(event as CustomEvent).detail;if(detail.ok){setLastBackup(detail.date);setMessage(`Automatic backup downloaded for ${detail.date}.`);}else setMessage(detail.message);};
  window.addEventListener('ftracking:auto-backup-result',onResult);
  return()=>window.removeEventListener('ftracking:auto-backup-result',onResult);
 },[userId]);
 const downloadBackup=async()=>{
  setBackingUp(true);setMessage('');
  try{
   const response=await fetch('/api/export?type=all',{credentials:'same-origin',cache:'no-store'});
   if(!response.ok){const result=await response.json().catch(()=>({}));throw new Error(result.error??'Backup download failed.');}
   const url=URL.createObjectURL(await response.blob());const link=document.createElement('a');link.href=url;link.download='ftracking-backup.json';link.click();URL.revokeObjectURL(url);
   markBackupComplete(userId);setLastBackup(getLastBackupDate(userId));setMessage('Backup downloaded.');
  }catch(error){setMessage(error instanceof Error?error.message:'Backup download failed.');}
  finally{setBackingUp(false);}
 };
 const restore=async()=>{
  const file=fileRef.current?.files?.[0];if(!file)return setMessage('Choose an FTracking backup JSON file first.');
  if(file.size>25*1024*1024)return setMessage('Backup files must be 25 MB or smaller.');
  if(!window.confirm('Restore and merge this backup into the signed-in account? Rows with matching IDs will be updated; other existing rows will be kept.'))return;
  setRestoring(true);setMessage('');
  try{
   const response=await fetch('/api/backup/restore',{method:'POST',headers:{'Content-Type':'application/json'},credentials:'same-origin',body:await file.text()});
   const result=await response.json();if(!response.ok)throw new Error(result.error??'Restore failed.');
   markRestoreComplete(userId);setLastRestore(getLastRestoreDate(userId));setMessage(`${result.message} Reloading…`);window.setTimeout(()=>window.location.reload(),1200);
  }catch(error){setMessage(error instanceof Error?error.message:'Restore failed.');}
  finally{setRestoring(false);}
 };
 return <div className="page-content"><div className="page-heading"><div><div className="eyebrow"><span className="eyebrow-dot"/>REPORTING</div><h1>Reports & exports</h1><p>Year-to-date summary for {year} and private downloads of your records.</p></div><button className="primary-button" type="button" disabled={!ready||backingUp} onClick={()=>void downloadBackup()}><FileText size={13}/>{backingUp?'Preparing…':'Download backup'}</button></div>
 {!ready&&<div className="banner"><div className="banner-copy"><div className="banner-mark"><FileSpreadsheet size={13}/></div><div><strong>Connect Supabase to create reports</strong><span>Report totals use your saved records, not sample data.</span></div></div><a className="banner-action" href="/login">Sign in →</a></div>}
 <section className="report-summary-grid"><ReportMetric label="Attendance days" value={String(summary.days)} detail="Days with at least one record"/><ReportMetric label="Attendance time" value={hours(summary.attendanceMinutes)} detail="Completed sessions less recorded breaks"/><ReportMetric label="Task time" value={hours(summary.taskMinutes)} detail="Separate from attendance"/><ReportMetric label="Salary calculated" value={money(summary.netSalary,summary.currency)} detail={`${money(summary.received,summary.currency)} confirmed received`}/><ReportMetric label="Expenses" value={money(summary.expenses,summary.currency)} detail="Confirmed financial transactions"/><ReportMetric label="Approved leave" value={`${summary.leaveDays} days`} detail="Approved applications only"/></section>
 <section className="panel export-panel"><div className="panel-header"><div className="panel-title"><RotateCcw size={14} className="panel-title-icon"/>Backup and restore</div><span className="history-count">Free · stored on your device</span></div>
  <div className="backup-controls"><label className="backup-toggle"><input type="checkbox" checked={autoBackup} disabled={!ready||!userId} onChange={event=>{const enabled=event.target.checked;setAutoBackup(enabled);setAutomaticBackup(userId,enabled);setMessage(enabled?'Automatic daily backup enabled on this browser.':'Automatic backup disabled.');}}/><span><strong>Automatic daily backup</strong><small>Downloads one JSON backup per day when you open FTracking in this browser.</small></span></label>
  <div className="restore-controls"><input ref={fileRef} type="file" accept=".json,application/json" aria-label="Choose backup JSON file"/><button className="secondary-button" type="button" disabled={!ready||restoring} onClick={()=>void restore()}>{restoring?'Restoring…':'Restore backup'}</button></div></div>
  <div className="backup-history"><span><strong>Last backup</strong>{lastBackup?new Date(`${lastBackup}T00:00:00+05:30`).toLocaleDateString('en-LK',{timeZone:'Asia/Colombo',year:'numeric',month:'short',day:'numeric'}):'No backup recorded in this browser'}</span><span><strong>Last restore</strong>{lastRestore?new Date(`${lastRestore}T00:00:00+05:30`).toLocaleDateString('en-LK',{timeZone:'Asia/Colombo',year:'numeric',month:'short',day:'numeric'}):'No restore recorded in this browser'}</span></div>
  {message&&<p className="export-note" role="status">{message}</p>}<p className="export-note">Backup and restore dates are stored in this browser. Automatic backups run only when this browser opens the app; they do not use cloud storage.</p>
 </section>
 <section className="panel export-panel"><div className="panel-header"><div className="panel-title"><Download size={14} className="panel-title-icon"/>Download reports</div><span className="history-count">CSV files · up to 10,000 rows per export</span></div><div className="export-grid">{exports.map(([type,label])=><a className="export-link" href={`/api/export?type=${type}`} key={type}><FileSpreadsheet size={14}/><span>{label}</span><Download size={12}/></a>)}</div><p className="export-note">JSON backup includes your FTracking records. It does not include your sign-in credentials or Google Calendar connection tokens.</p></section>
 </div>;
}
function ReportMetric({label,value,detail}:{label:string;value:string;detail:string}){return <article className="panel report-metric"><span>{label}</span><strong>{value}</strong><small>{detail}</small></article>;}
