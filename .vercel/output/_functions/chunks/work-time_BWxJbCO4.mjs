// src/services/work-time.ts
function trackedMinutes(entries, now = Date.now()) {
	return entries.reduce((total, entry) => {
		const completed = Number(entry.duration_minutes) || 0;
		if (!entry.started_at || entry.ended_at) return total + completed;
		const elapsed = Math.max(0, Math.floor((now - new Date(entry.started_at).getTime()) / 6e4));
		return total + completed + elapsed;
	}, 0);
}
function taskTimerReadout(entries, estimatedMinutes, now = Date.now()) {
	const elapsedSeconds = entries.reduce((total, entry) => {
		if (entry.started_at && !entry.ended_at) return total + Math.max(0, Math.floor((now - new Date(entry.started_at).getTime()) / 1e3));
		return total + (Number(entry.duration_minutes) || 0) * 60;
	}, 0);
	const clock = (seconds) => `${String(Math.floor(seconds / 3600)).padStart(2, "0")}:${String(Math.floor(seconds % 3600 / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
	if (estimatedMinutes === null) return `Elapsed ${clock(elapsedSeconds)}`;
	const remainingSeconds = estimatedMinutes * 60 - elapsedSeconds;
	return remainingSeconds >= 0 ? `${clock(remainingSeconds)} left` : `Over estimate ${clock(-remainingSeconds)}`;
}
export { trackedMinutes as n, taskTimerReadout as t };
