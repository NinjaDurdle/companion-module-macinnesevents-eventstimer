import { CompanionFeedbackDefinitions, combineRgb } from '@companion-module/base'
import type { EventsTimerInstance } from './index'

export function GetFeedbacks(instance: EventsTimerInstance): CompanionFeedbackDefinitions {
	return {
		is_running: {
			type: 'boolean',
			name: 'Timer is running',
			description: 'Active when the timer is running',
			defaultStyle: {
				bgcolor: combineRgb(0, 180, 0),
				color: combineRgb(255, 255, 255),
			},
			options: [],
			callback: () => instance.timerState.running,
		},

		current_mode: {
			type: 'boolean',
			name: 'Current mode',
			description: 'Active when the timer is in the selected mode',
			defaultStyle: {
				bgcolor: combineRgb(0, 100, 200),
				color: combineRgb(255, 255, 255),
			},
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
			callback: (feedback) => instance.timerState.mode === feedback.options.mode,
		},

		time_remaining: {
			type: 'boolean',
			name: 'Time remaining \u2264 threshold',
			description: 'Active when the current timer value is at or below the given threshold',
			defaultStyle: {
				bgcolor: combineRgb(200, 100, 0),
				color: combineRgb(255, 255, 255),
			},
			options: [
				{
					type: 'number',
					id: 'threshold_ms',
					label: 'Threshold (ms)',
					default: 60000,
					min: 0,
					max: 86400000,
				},
			],
			callback: (feedback) =>
				instance.timerState.currentMs <= (feedback.options.threshold_ms as number),
		},

		end_reached: {
			type: 'boolean',
			name: 'End reached',
			description: 'Active when the timer has counted down to zero and end behavior has triggered',
			defaultStyle: {
				bgcolor: combineRgb(220, 0, 0),
				color: combineRgb(255, 255, 255),
			},
			options: [],
			callback: () => instance.timerState.endReached,
		},

		message_active: {
			type: 'boolean',
			name: 'Message active',
			description: 'Active when a message is currently being displayed on the timer',
			defaultStyle: {
				bgcolor: combineRgb(120, 0, 200),
				color: combineRgb(255, 255, 255),
			},
			options: [],
			callback: () => instance.timerState.message.length > 0,
		},
	}
}
