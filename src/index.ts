import { InstanceBase, runEntrypoint, InstanceStatus, SomeCompanionConfigField } from '@companion-module/base'
import WebSocket from 'ws'
import { GetActions } from './actions'
import { GetFeedbacks } from './feedbacks'
import { GetVariables, UpdateVariables } from './variables'
import { GetPresets } from './presets'

export interface ModuleConfig {
	host: string
	port: number
}

export interface TimerState {
	mode: string
	running: boolean
	currentMs: number
	targetMs: number
	endBehavior: string
	nextPresetId: string | null
	endReached: boolean
	message: string
	lastExternalMs: number | null
}

export interface TimerPreset {
	id: string
	name: string
}

export class EventsTimerInstance extends InstanceBase<ModuleConfig> {
	public config: ModuleConfig = { host: 'timer.local', port: 80 }

	public timerState: TimerState = {
		mode: 'countdown',
		running: false,
		currentMs: 0,
		targetMs: 0,
		endBehavior: 'hold',
		nextPresetId: null,
		endReached: false,
		message: '',
		lastExternalMs: null,
	}

	public timerPresets: TimerPreset[] = []

	private ws: WebSocket | null = null
	private reconnectTimer: ReturnType<typeof setTimeout> | null = null
	private reconnectDelay = 1000
	private readonly maxReconnectDelay = 30000
	private isDestroyed = false

	// InstanceBase lifecycle

	async init(config: ModuleConfig): Promise<void> {
		this.config = config
		this.updateStatus(InstanceStatus.Disconnected)

		this.setActionDefinitions(GetActions(this))
		this.setFeedbackDefinitions(GetFeedbacks(this))
		this.setVariableDefinitions(GetVariables())
		this.setPresetDefinitions(GetPresets(this))

		UpdateVariables(this)
		this.connect()
	}

	async configUpdated(config: ModuleConfig): Promise<void> {
		this.config = config
		this.connect()
	}

	async destroy(): Promise<void> {
		this.isDestroyed = true
		this.disconnect()
	}

	getConfigFields(): SomeCompanionConfigField[] {
		return [
			{
				type: 'textinput',
				id: 'host',
				label: 'Host',
				default: 'timer.local',
				width: 8,
			},
			{
				type: 'number',
				id: 'port',
				label: 'Port',
				default: 80,
				min: 1,
				max: 65535,
				width: 4,
			},
		]
	}

	// WebSocket connection management

	connect(): void {
		this.disconnect()

		if (!this.config.host) {
			this.updateStatus(InstanceStatus.BadConfig, 'No host configured')
			return
		}

		const url = `ws://${this.config.host}:${this.config.port}/`
		this.log('debug', `Connecting to ${url}`)
		this.updateStatus(InstanceStatus.Connecting)

		try {
			this.ws = new WebSocket(url)

			this.ws.on('open', () => {
				this.log('info', `Connected to EventsTimer at ${url}`)
				this.reconnectDelay = 1000
				this.updateStatus(InstanceStatus.Ok)
			})

			this.ws.on('message', (data: WebSocket.RawData) => {
				try {
					const msg = JSON.parse(data.toString()) as Record<string, unknown>
					this.handleMessage(msg)
				} catch (e) {
					this.log('warn', `Failed to parse message: ${e}`)
				}
			})

			this.ws.on('close', () => {
				this.log('info', 'WebSocket closed')
				this.updateStatus(InstanceStatus.Disconnected)
				this.ws = null
				this.scheduleReconnect()
			})

			this.ws.on('error', (err: Error) => {
				this.log('warn', `WebSocket error: ${err.message}`)
				// 'close' fires after 'error', so reconnect is handled there
			})
		} catch (e) {
			this.log('error', `Failed to create WebSocket: ${e}`)
			this.updateStatus(InstanceStatus.ConnectionFailure)
			this.scheduleReconnect()
		}
	}

	disconnect(): void {
		if (this.reconnectTimer) {
			clearTimeout(this.reconnectTimer)
			this.reconnectTimer = null
		}
		if (this.ws) {
			this.ws.removeAllListeners()
			try {
				this.ws.close()
			} catch {
				// ignore close errors during teardown
			}
			this.ws = null
		}
	}

	private scheduleReconnect(): void {
		if (this.isDestroyed) return
		this.log('debug', `Reconnecting in ${this.reconnectDelay}ms`)
		this.reconnectTimer = setTimeout(() => {
			this.reconnectTimer = null
			this.connect()
		}, this.reconnectDelay)
		this.reconnectDelay = Math.min(this.reconnectDelay * 2, this.maxReconnectDelay)
	}

	private handleMessage(msg: Record<string, unknown>): void {
		if (msg.type === 'state') {
			const payload = msg.payload as Record<string, unknown> | undefined
			if (payload?.timer) {
				this.timerState = payload.timer as TimerState
				UpdateVariables(this)
				this.checkFeedbacks('is_running', 'current_mode', 'time_remaining', 'end_reached', 'message_active')
			}
		} else if (msg.type === 'presets') {
			const payload = msg.payload
			if (Array.isArray(payload)) {
				this.timerPresets = payload as TimerPreset[]
				// Rebuild actions so the load_preset dropdown reflects available presets
				this.setActionDefinitions(GetActions(this))
			}
		}
	}

	// Command helpers

	sendCommand(action: string, extra: Record<string, unknown> = {}): void {
		if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
			this.log('warn', 'Cannot send command: not connected')
			return
		}
		this.ws.send(JSON.stringify({ type: 'command', payload: { action, ...extra } }))
	}

	sendPresetCommand(action: string, preset: Record<string, unknown>): void {
		if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
			this.log('warn', 'Cannot send preset command: not connected')
			return
		}
		this.ws.send(JSON.stringify({ type: 'preset', payload: { action, preset } }))
	}
}

runEntrypoint(EventsTimerInstance, [])
