import { CompanionActionDefinitions } from '@companion-module/base'
import type { EventsTimerInstance } from './index'

export function GetActions(instance: EventsTimerInstance): CompanionActionDefinitions {
	return {
		start: {
			name: 'Start',
			options: [],
			callback: () => {
				instance.sendCommand('start')
			},
		},

		pause: {
			name: 'Pause',
			options: [],
			callback: () => {
				instance.sendCommand('pause')
			},
		},

		stop: {
			name: 'Stop',
			options: [],
			callback: () => {
				instance.sendCommand('stop')
			},
		},

		reset: {
			name: 'Reset',
			options: [],
			callback: () => {
				instance.sendCommand('reset')
			},
		},

		set_time: {
			name: 'Set Time',
			options: [
				{
					type: 'textinput',
					id: 'time',
					label: 'Time (HH:MM:SS)',
					default: '00:05:00',
					useVariables: true,
				},
			],
			callback: async (action, context) => {
				const timeStr = await context.parseVariablesInString(action.options.time as string)
				const ms = parseTimeToMs(timeStr)
				if (ms !== null) {
					instance.sendCommand('setTime', { ms })
				} else {
					instance.log('warn', `Invalid time format: "${timeStr}" — expected HH:MM:SS or MM:SS`)
				}
			},
		},

		add_time: {
			name: 'Add Time',
			options: [
				{
					type: 'number',
					id: 'seconds',
					label: 'Seconds to add',
					default: 60,
					min: 1,
					max: 86400,
				},
			],
			callback: (action) => {
				instance.sendCommand('adjust', { deltaMs: (action.options.seconds as number) * 1000 })
			},
		},

		subtract_time: {
			name: 'Subtract Time',
			options: [
				{
					type: 'number',
					id: 'seconds',
					label: 'Seconds to subtract',
					default: 60,
					min: 1,
					max: 86400,
				},
			],
			callback: (action) => {
				instance.sendCommand('adjust', { deltaMs: -(action.options.seconds as number) * 1000 })
			},
		},

		set_mode: {
			name: 'Set Mode',
			options: [
				{
					type: 'dropdown',
					id: 'mode',
					label: 'Mode',
					default: 'countdown',
					choices: [
						{ id: 'countdown', label: 'Countdown' },
						{ id: 'countup', label: 'Count Up' },
						{ id: 'clock', label: 'Clock' },
						{ id: 'external', label: 'External' },
					],
				},
			],
			callback: (action) => {
				instance.sendCommand('setMode', { mode: action.options.mode })
			},
		},

		set_end_behavior: {
			name: 'Set End Behavior',
			options: [
				{
					type: 'dropdown',
					id: 'behavior',
					label: 'End Behavior',
					default: 'hold',
					choices: [
						{ id: 'hold', label: 'Hold' },
						{ id: 'flash', label: 'Flash' },
						{ id: 'next', label: 'Next Preset' },
					],
				},
			],
			callback: (action) => {
				instance.sendCommand('setEndBehavior', {
					behavior: action.options.behavior,
					nextPresetId: instance.timerState.nextPresetId,
				})
			},
		},

		load_preset: {
			name: 'Load Preset',
			options: [
				{
					type: 'dropdown',
					id: 'preset_id',
					label: 'Preset',
					default: instance.timerPresets[0]?.id ?? '',
					choices:
						instance.timerPresets.length > 0
							? instance.timerPresets.map((p) => ({ id: p.id, label: p.name }))
							: [{ id: '', label: 'No presets available' }],
				},
			],
			callback: (action) => {
				const id = action.options.preset_id as string
				if (id) {
					instance.sendPresetCommand('load', { id })
				}
			},
		},

		set_message: {
			name: 'Set Message',
			options: [
				{
					type: 'textinput',
					id: 'text',
					label: 'Message text',
					default: '',
					useVariables: true,
				},
			],
			callback: async (action, context) => {
				const text = await context.parseVariablesInString(action.options.text as string)
				instance.sendCommand('setMessage', { text })
			},
		},

		clear_message: {
			name: 'Clear Message',
			options: [],
			callback: () => {
				instance.sendCommand('setMessage', { text: '' })
			},
		},
	}
}

/**
 * Parse a time string in HH:MM:SS or MM:SS format into milliseconds.
 * Returns null if the string cannot be parsed.
 */
function parseTimeToMs(timeStr: string): number | null {
	const parts = timeStr.trim().split(':')
	if (parts.length === 3) {
		const [h, m, s] = parts.map((p) => parseInt(p, 10))
		if (!isNaN(h) && !isNaN(m) && !isNaN(s) && m < 60 && s < 60) {
			return (h * 3600 + m * 60 + s) * 1000
		}
	} else if (parts.length === 2) {
		const [m, s] = parts.map((p) => parseInt(p, 10))
		if (!isNaN(m) && !isNaN(s) && s < 60) {
			return (m * 60 + s) * 1000
		}
	}
	return null
}
