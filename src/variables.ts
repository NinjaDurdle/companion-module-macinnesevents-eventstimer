import { CompanionVariableDefinition } from '@companion-module/base'
import type { EventsTimerInstance } from './index'

export function GetVariables(): CompanionVariableDefinition[] {
	return [
		{ variableId: 'time', name: 'Current time (HH:MM:SS)' },
		{ variableId: 'ms', name: 'Current time in milliseconds' },
		{ variableId: 'mode', name: 'Current mode' },
		{ variableId: 'running', name: 'Timer running (true/false)' },
		{ variableId: 'end_reached', name: 'End reached (true/false)' },
		{ variableId: 'message', name: 'Active message text' },
	]
}

export function UpdateVariables(instance: EventsTimerInstance): void {
	const s = instance.timerState
	instance.setVariableValues({
		time: msToHms(s.currentMs),
		ms: String(s.currentMs),
		mode: s.mode,
		running: String(s.running),
		end_reached: String(s.endReached),
		message: s.message,
	})
}

/**
 * Convert milliseconds to HH:MM:SS string.
 * Handles negative values (prefixed with '-').
 */
function msToHms(ms: number): string {
	const sign = ms < 0 ? '-' : ''
	const totalSeconds = Math.floor(Math.abs(ms) / 1000)
	const h = Math.floor(totalSeconds / 3600)
	const m = Math.floor((totalSeconds % 3600) / 60)
	const s = totalSeconds % 60
	return `${sign}${pad(h)}:${pad(m)}:${pad(s)}`
}

function pad(n: number): string {
	return String(n).padStart(2, '0')
}
