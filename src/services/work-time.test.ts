import {describe,expect,it} from 'vitest';
import {taskTimerReadout,trackedMinutes} from './work-time';

describe('task tracked time',()=>{
  const now=Date.parse('2026-12-10T12:00:00Z');
  it('adds completed manual and timer entries',()=>{
    expect(trackedMinutes([{duration_minutes:35},{duration_minutes:42,started_at:'2026-12-10T10:00:00Z',ended_at:'2026-12-10T10:42:00Z'}],now)).toBe(77);
  });
  it('includes only elapsed whole minutes for a running timer',()=>{
    expect(trackedMinutes([{duration_minutes:0,started_at:'2026-12-10T11:38:30Z',ended_at:null}],now)).toBe(21);
  });
  it('does not count a future timer as negative duration',()=>{
    expect(trackedMinutes([{duration_minutes:12,started_at:'2026-12-10T12:05:00Z',ended_at:null}],now)).toBe(12);
  });
});

describe('task timer display',()=>{
 const now=Date.parse('2026-12-10T12:00:00Z');
 it('shows an elapsed clock while a timer runs without an estimate',()=>{
  expect(taskTimerReadout([{duration_minutes:0,started_at:'2026-12-10T11:59:30Z',ended_at:null}],null,now)).toBe('Elapsed 00:00:30');
 });
 it('counts down from the estimate using completed and running time',()=>{
  expect(taskTimerReadout([{duration_minutes:2},{duration_minutes:0,started_at:'2026-12-10T11:59:30Z',ended_at:null}],5,now)).toBe('00:02:30 left');
 });
 it('shows overtime after the estimate has elapsed',()=>{
  expect(taskTimerReadout([{duration_minutes:6}],5,now)).toBe('Over estimate 00:01:00');
 });
});
