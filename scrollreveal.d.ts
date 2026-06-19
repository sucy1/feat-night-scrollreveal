declare namespace ScrollReveal {
	interface ScrollRevealRotateObject {
		x?: number
		y?: number
		z?: number
	}

	interface ScrollRevealPositionObject {
		top?: number
		right?: number
		bottom?: number
		left?: number
	}

	interface ScrollRevealOptions {
		delay?: number
		distance?: string
		duration?: number
		easing?: string
		interval?: number
		opacity?: number
		origin?: string
		rotate?: ScrollRevealRotateObject
		scale?: number
		cleanup?: boolean
		container?: HTMLElement | string
		desktop?: boolean
		mobile?: boolean
		reset?: boolean
		useDelay?: 'always' | 'onload' | 'once'
		useObserver?: boolean
		viewFactor?: number
		viewOffset?: ScrollRevealPositionObject
		afterReset?(el: HTMLElement): void
		afterReveal?(el: HTMLElement): void
		beforeReset?(el: HTMLElement): void
		beforeReveal?(el: HTMLElement): void
	}

	interface ScrollRevealObject {
		clean(target: HTMLElement | HTMLElement[] | string): void
		destroy(): void
		reveal(
			target: HTMLElement | HTMLElement[] | string,
			options?: ScrollRevealOptions,
			syncing?: boolean
		): ScrollRevealObject
		sync(): void
		delegate(): void
		defaults: ScrollRevealOptions
		version: string
		noop: boolean
	}

	interface ScrollRevealStatic {
		(options?: ScrollRevealOptions): ScrollRevealObject
		new (options?: ScrollRevealOptions): ScrollRevealObject
		isSupported(): boolean
		debug: boolean
	}
}

declare var ScrollReveal: ScrollReveal.ScrollRevealStatic

declare module 'scrollreveal' {
	export = ScrollReveal
}
