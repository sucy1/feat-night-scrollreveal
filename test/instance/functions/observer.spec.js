import ScrollReveal from '../../../src/instance/constructor'
import defaults from '../../../src/instance/defaults'
import rinse from '../../../src/instance/functions/rinse'
import {
	createObserver,
	observeElement,
	destroyObserver
} from '../../../src/instance/functions/observer'

describe('Observer', () => {
	describe('Defaults', () => {
		it('should have useObserver default to false', () => {
			expect(defaults.useObserver).to.exist
			expect(defaults.useObserver).to.be.false
		})

		it('should include useObserver in ScrollReveal defaults', () => {
			const sr = ScrollReveal()
			expect(sr.defaults.useObserver).to.exist
			expect(sr.defaults.useObserver).to.be.false
		})

		it('should allow useObserver to be set to true', () => {
			const sr = ScrollReveal({ useObserver: true })
			expect(sr.defaults.useObserver).to.be.true
		})
	})

	describe('Initialization', () => {
		it('should use scroll events when useObserver is false', done => {
			const sr = ScrollReveal({ useObserver: false })
			const addEventListenerSpy = sinon.spy(window, 'addEventListener')

			const elem = document.createElement('div')
			document.body.appendChild(elem)
			sr.reveal(elem)

			setTimeout(() => {
				expect(addEventListenerSpy.calledWith('scroll', sr.delegate)).to.be.true
				expect(addEventListenerSpy.calledWith('resize', sr.delegate)).to.be.true
				addEventListenerSpy.restore()
				sr.destroy()
				document.body.removeChild(elem)
				done()
			}, 50)
		})

		it('should use IntersectionObserver when useObserver is true and supported', done => {
			if (typeof IntersectionObserver === 'undefined') {
				done()
				return
			}

			const sr = ScrollReveal({ useObserver: true })
			const addEventListenerSpy = sinon.spy(window, 'addEventListener')

			const elem = document.createElement('div')
			document.body.appendChild(elem)
			sr.reveal(elem)

			setTimeout(() => {
				expect(addEventListenerSpy.calledWith('scroll', sr.delegate)).to.be.false
				expect(addEventListenerSpy.calledWith('resize', sr.delegate)).to.be.false
				addEventListenerSpy.restore()
				sr.destroy()
				document.body.removeChild(elem)
				done()
			}, 50)
		})

		it('should fall back to scroll events when useObserver is true but IntersectionObserver is not supported', done => {
			const originalIntersectionObserver = window.IntersectionObserver
			delete window.IntersectionObserver

			const sr = ScrollReveal({ useObserver: true })
			const addEventListenerSpy = sinon.spy(window, 'addEventListener')

			const elem = document.createElement('div')
			document.body.appendChild(elem)
			sr.reveal(elem)

			setTimeout(() => {
				expect(addEventListenerSpy.calledWith('scroll', sr.delegate)).to.be.true
				expect(addEventListenerSpy.calledWith('resize', sr.delegate)).to.be.true
				addEventListenerSpy.restore()
				sr.destroy()
				document.body.removeChild(elem)
				window.IntersectionObserver = originalIntersectionObserver
				done()
			}, 50)
		})
	})

	describe('Cleanup', () => {
		it('should destroy observer on destroy when useObserver is true', done => {
			if (typeof IntersectionObserver === 'undefined') {
				done()
				return
			}

			const sr = ScrollReveal({ useObserver: true })
			const disconnectSpy = sinon.spy()
			const originalIntersectionObserver = window.IntersectionObserver

			window.IntersectionObserver = function(callback, options) {
				this.observe = sinon.spy()
				this.disconnect = disconnectSpy
				return this
			}

			const elem = document.createElement('div')
			document.body.appendChild(elem)
			sr.reveal(elem)

			setTimeout(() => {
				sr.destroy()
				expect(disconnectSpy.called).to.be.true
				document.body.removeChild(elem)
				window.IntersectionObserver = originalIntersectionObserver
				done()
			}, 50)
		})

		it('should create and destroy observer correctly', done => {
			if (typeof IntersectionObserver === 'undefined') {
				done()
				return
			}

			const sr = ScrollReveal({ useObserver: true })
			const disconnectSpy = sinon.spy()
			const observeSpy = sinon.spy()
			const originalIntersectionObserver = window.IntersectionObserver

			window.IntersectionObserver = function(callback, options) {
				this.observe = observeSpy
				this.disconnect = disconnectSpy
				return this
			}

			const elem = document.createElement('div')
			document.body.appendChild(elem)
			sr.reveal(elem)

			setTimeout(() => {
				expect(observeSpy.called).to.be.true
				sr.destroy()
				expect(disconnectSpy.called).to.be.true
				document.body.removeChild(elem)
				window.IntersectionObserver = originalIntersectionObserver
				done()
			}, 50)
		})
	})

	describe('Module exports', () => {
		it('should export createObserver function', () => {
			expect(createObserver).to.exist
			expect(createObserver).to.be.a('function')
		})

		it('should export observeElement function', () => {
			expect(observeElement).to.exist
			expect(observeElement).to.be.a('function')
		})

		it('should export destroyObserver function', () => {
			expect(destroyObserver).to.exist
			expect(destroyObserver).to.be.a('function')
		})
	})

	describe('Rinse', () => {
		it('should destroy observer when container becomes stale', done => {
			if (typeof IntersectionObserver === 'undefined') {
				done()
				return
			}

			const sr = ScrollReveal({ useObserver: true })
			const disconnectSpy = sinon.spy()
			const originalIntersectionObserver = window.IntersectionObserver

			window.IntersectionObserver = function(callback, options) {
				this.observe = sinon.spy()
				this.disconnect = disconnectSpy
				return this
			}

			const elem = document.createElement('div')
			document.body.appendChild(elem)
			sr.reveal(elem)

			setTimeout(() => {
				const id = elem.getAttribute('data-sr-id')
				elem.removeAttribute('data-sr-id')
				delete sr.store.elements[id]

				rinse.call(sr)

				expect(disconnectSpy.called).to.be.true
				document.body.removeChild(elem)
				window.IntersectionObserver = originalIntersectionObserver
				done()
			}, 50)
		})
	})
})
