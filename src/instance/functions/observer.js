import each from '../../utils/each'
import getGeometry from '../../utils/get-geometry'
import raf from 'miniraf'
import sequence from './sequence'
import animate from './animate'

export function createObserver(container, elements) {
	const viewFactor = Math.max(0, Math.min(1, this.defaults.viewFactor))
	const viewOffset = this.defaults.viewOffset

	const rootMargin = `${viewOffset.top}px ${viewOffset.right}px ${viewOffset.bottom}px ${viewOffset.left}px`

	const threshold = 1 - viewFactor

	const observer = new IntersectionObserver(
		entries => {
			raf(() => {
				const stale = false

				each(this.store.containers, c => {
					if (stale || c.geometry === undefined) {
						c.geometry = getGeometry.call(this, c, true)
					}
				})

				each(entries, entry => {
					const id = entry.target.getAttribute('data-sr-id')
					const element = this.store.elements[id]

					if (element) {
						if (stale || element.geometry === undefined) {
							element.geometry = getGeometry.call(this, element)
						}

						element.visible =
							entry.isIntersecting || element.styles.position === 'fixed'
					}
				})

				each(this.store.elements, element => {
					if (element.sequence) {
						sequence.call(this, element)
					} else {
						animate.call(this, element)
					}
				})

				this.pristine = false
			})
		},
		{
			root: container.node === document.documentElement ? null : container.node,
			rootMargin,
			threshold
		}
	)

	each(elements, element => {
		if (element.containerId === container.id) {
			observer.observe(element.node)
		}
	})

	return observer
}

export function observeElement(container, element) {
	if (container.observer) {
		container.observer.observe(element.node)
	}
}

export function destroyObserver(container) {
	if (container.observer) {
		container.observer.disconnect()
		container.observer = null
	}
}

export default {
	createObserver,
	observeElement,
	destroyObserver
}
