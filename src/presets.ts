import { CompanionPresetDefinitions, combineRgb } from '@companion-module/base'
import type { EventsTimerInstance } from './index'

export function GetPresets(_instance: EventsTimerInstance): CompanionPresetDefinitions {
	return {
		go: {
			type: 'button',
			category: 'Transport',
			name: 'GO',
			style: {
				text: 'GO',
				size: '18',
				color: combineRgb(255, 255, 255),
				bgcolor: combineRgb(0, 160, 0),
			},
			feedbacks: [
				{
					feedbackId: 'is_running',
					style: {
						bgcolor: combineRgb(0, 220, 0),
						color: combineRgb(255, 255, 255),
					},
					options: {},
				},
			],
			steps: [
				{
					down: [{ actionId: 'start', options: {} }],
					up: [],
				},
			],
		},

		pause: {
			type: 'button',
			category: 'Transport',
			name: 'PAUSE',
			style: {
				text: 'PAUSE',
				size: '14',
				color: combineRgb(255, 255, 255),
				bgcolor: combineRgb(180, 130, 0),
			},
			feedbacks: [],
			steps: [
				{
					down: [{ actionId: 'pause', options: {} }],
					up: [],
				},
			],
		},

		stop: {
			type: 'button',
			category: 'Transport',
			name: 'STOP',
			style: {
				text: 'STOP',
				size: '18',
				color: combineRgb(255, 255, 255),
				bgcolor: combineRgb(200, 0, 0),
			},
			feedbacks: [],
			steps: [
				{
					down: [{ actionId: 'stop', options: {} }],
					up: [],
				},
			],
		},

		reset: {
			type: 'button',
			category: 'Transport',
			name: 'RESET',
			style: {
				text: 'RESET',
				size: '14',
				color: combineRgb(255, 255, 255),
				bgcolor: combineRgb(80, 80, 80),
			},
			feedbacks: [],
			steps: [
				{
					down: [{ actionId: 'reset', options: {} }],
					up: [],
				},
			],
		},

		add_1min: {
			type: 'button',
			category: 'Time Adjust',
			name: '+1 Min',
			style: {
				text: '+1:00',
				size: '18',
				color: combineRgb(255, 255, 255),
				bgcolor: combineRgb(0, 80, 180),
			},
			feedbacks: [],
			steps: [
				{
					down: [{ actionId: 'add_time', options: { seconds: 60 } }],
					up: [],
				},
			],
		},

		subtract_1min: {
			type: 'button',
			category: 'Time Adjust',
			name: '-1 Min',
			style: {
				text: '-1:00',
				size: '18',
				color: combineRgb(255, 255, 255),
				bgcolor: combineRgb(160, 0, 80),
			},
			feedbacks: [],
			steps: [
				{
					down: [{ actionId: 'subtract_time', options: { seconds: 60 } }],
					up: [],
				},
			],
		},
	}
}
