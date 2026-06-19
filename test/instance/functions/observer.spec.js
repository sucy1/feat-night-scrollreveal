import ScrollReveal from '../../../src/instance/constructor'
import defaults from '../../../src/instance/defaults'
import rinse from '../../../src/instance/functions/rinse'
import clean from '../../../src/instance/methods/clean'
import {
	createObserver,
	observeElement,
	unobserveElement,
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

		it('should export unobserveElement function', () => {
			expect(unobserveElement).to.exist
			expect(unobserveElement).to.be.a('function')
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

	describe('Mode Switching', () => {
		it('should clean up scroll listeners when switching from scroll to observer mode', done => {
			if (typeof IntersectionObserver === 'undefined') {
				done()
				return
			}

			const sr = ScrollReveal({ useObserver: false })
			const removeEventListenerSpy = sinon.spy(window, 'removeEventListener')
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
				ScrollReveal({ useObserver: true })
				sr.sync()

				setTimeout(() => {
					expect(removeEventListenerSpy.calledWith('scroll', sr.delegate)).to.be.true
					expect(removeEventListenerSpy.calledWith('resize', sr.delegate)).to.be.true
					expect(observeSpy.called).to.be.true

					removeEventListenerSpy.restore()
					sr.destroy()
					document.body.removeChild(elem)
					window.IntersectionObserver = originalIntersectionObserver
					done()
				}, 50)
			}, 50)
		})

		it('should clean up observer when switching from observer to scroll mode', done => {
			if (typeof IntersectionObserver === 'undefined') {
				done()
				return
			}

			const sr = ScrollReveal({ useObserver: true })
			const disconnectSpy = sinon.spy()
			const addEventListenerSpy = sinon.spy(window, 'addEventListener')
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
				ScrollReveal({ useObserver: false })
				sr.sync()

				setTimeout(() => {
					expect(disconnectSpy.called).to.be.true
					expect(addEventListenerSpy.calledWith('scroll', sr.delegate)).to.be.true
					expect(addEventListenerSpy.calledWith('resize', sr.delegate)).to.be.true

					addEventListenerSpy.restore()
					sr.destroy()
					document.body.removeChild(elem)
					window.IntersectionObserver = originalIntersectionObserver
					done()
				}, 50)
			}, 50)
		})

		it('should not have both scroll listeners and observer active simultaneously', done => {
			if (typeof IntersectionObserver === 'undefined') {
				done()
				return
			}

			let addEventListenerSpy = sinon.spy(window, 'addEventListener')
			const observeSpy = sinon.spy()
			const originalIntersectionObserver = window.IntersectionObserver

			window.IntersectionObserver = function(callback, options) {
				this.observe = observeSpy
				this.disconnect = sinon.spy()
				return this
			}

			const sr = ScrollReveal({ useObserver: true })
			const elem = document.createElement('div')
			document.body.appendChild(elem)
			sr.reveal(elem)

			setTimeout(() => {
				expect(observeSpy.called).to.be.true
				expect(addEventListenerSpy.calledWith('scroll', sr.delegate)).to.be.false
				expect(addEventListenerSpy.calledWith('resize', sr.delegate)).to.be.false

				addEventListenerSpy.restore()
				addEventListenerSpy = sinon.spy(window, 'addEventListener')
				observeSpy.resetHistory()

				ScrollReveal({ useObserver: false })
				sr.sync()

				setTimeout(() => {
					expect(addEventListenerSpy.calledWith('scroll', sr.delegate)).to.be.true
					expect(addEventListenerSpy.calledWith('resize', sr.delegate)).to.be.true
					expect(observeSpy.called).to.be.false

					addEventListenerSpy.restore()
					sr.destroy()
					document.body.removeChild(elem)
					window.IntersectionObserver = originalIntersectionObserver
					done()
				}, 50)
			}, 50)
		})

		it('should handle multiple mode switches correctly', done => {
			if (typeof IntersectionObserver === 'undefined') {
				done()
				return
			}

			const disconnectSpy = sinon.spy()
			const observeSpy = sinon.spy()
			const originalIntersectionObserver = window.IntersectionObserver
			let constructorCallCount = 0

			window.IntersectionObserver = function(callback, options) {
				constructorCallCount++
				this.observe = observeSpy
				this.disconnect = disconnectSpy
				return this
			}

			const sr = ScrollReveal({ useObserver: true })
			const elem = document.createElement('div')
			document.body.appendChild(elem)
			sr.reveal(elem)

			setTimeout(() => {
				expect(constructorCallCount).to.equal(1)
				expect(disconnectSpy.called).to.be.false

				ScrollReveal({ useObserver: false })
				sr.sync()

				setTimeout(() => {
					expect(disconnectSpy.called).to.be.true
					expect(constructorCallCount).to.equal(1)

					ScrollReveal({ useObserver: true })
					sr.sync()

					setTimeout(() => {
						expect(constructorCallCount).to.equal(2)

						ScrollReveal({ useObserver: false })
						sr.sync()

						setTimeout(() => {
							expect(disconnectSpy.callCount).to.equal(2)

							sr.destroy()
							document.body.removeChild(elem)
							window.IntersectionObserver = originalIntersectionObserver
							done()
						}, 50)
					}, 50)
				}, 50)
			}, 50)
		})
	})

	describe('Observer Repeated Triggers', () => {
		it('should handle multiple intersection events correctly', done => {
			if (typeof IntersectionObserver === 'undefined') {
				done()
				return
			}

			let observerCallback
			const observeSpy = sinon.spy()
			const originalIntersectionObserver = window.IntersectionObserver

			window.IntersectionObserver = function(callback, options) {
				observerCallback = callback
				this.observe = observeSpy
				this.disconnect = sinon.spy()
				return this
			}

			const sr = ScrollReveal({ useObserver: true, reset: true })
			const elem = document.createElement('div')
			document.body.appendChild(elem)
			sr.reveal(elem)

			const entry = {
				target: elem,
				isIntersecting: true
			}

			setTimeout(() => {
				expect(observeSpy.called).to.be.true

				observerCallback([entry])

				setTimeout(() => {
					const id = elem.getAttribute('data-sr-id')
					expect(sr.store.elements[id].visible).to.be.true
					expect(sr.store.elements[id].revealed).to.be.true

					entry.isIntersecting = false
					observerCallback([entry])

					setTimeout(() => {
						expect(sr.store.elements[id].visible).to.be.false
						expect(sr.store.elements[id].revealed).to.be.false

						entry.isIntersecting = true
						observerCallback([entry])

						setTimeout(() => {
							expect(sr.store.elements[id].visible).to.be.true
							expect(sr.store.elements[id].revealed).to.be.true

							sr.destroy()
							document.body.removeChild(elem)
							window.IntersectionObserver = originalIntersectionObserver
							done()
						}, 50)
					}, 50)
				}, 50)
			}, 50)
		})

		it('should trigger reveal only once when reset is false', done => {
			if (typeof IntersectionObserver === 'undefined') {
				done()
				return
			}

			let observerCallback
			const originalIntersectionObserver = window.IntersectionObserver

			window.IntersectionObserver = function(callback, options) {
				observerCallback = callback
				this.observe = sinon.spy()
				this.disconnect = sinon.spy()
				return this
			}

			const sr = ScrollReveal({ useObserver: true, reset: false })
			const elem = document.createElement('div')
			document.body.appendChild(elem)
			sr.reveal(elem)

			const entry = {
				target: elem,
				isIntersecting: true
			}

			setTimeout(() => {
				observerCallback([entry])

				setTimeout(() => {
					const id = elem.getAttribute('data-sr-id')
					expect(sr.store.elements[id].revealed).to.be.true
					expect(sr.store.elements[id].seen).to.be.true

					entry.isIntersecting = false
					observerCallback([entry])

					setTimeout(() => {
						expect(sr.store.elements[id].visible).to.be.false
						expect(sr.store.elements[id].revealed).to.be.true

						entry.isIntersecting = true
						observerCallback([entry])

						setTimeout(() => {
							expect(sr.store.elements[id].visible).to.be.true
							expect(sr.store.elements[id].revealed).to.be.true

							sr.destroy()
							document.body.removeChild(elem)
							window.IntersectionObserver = originalIntersectionObserver
							done()
						}, 50)
					}, 50)
				}, 50)
			}, 50)
		})

		it('should handle multiple elements with observer', done => {
			if (typeof IntersectionObserver === 'undefined') {
				done()
				return
			}

			let observerCallback
			const observeSpy = sinon.spy()
			const originalIntersectionObserver = window.IntersectionObserver

			window.IntersectionObserver = function(callback, options) {
				observerCallback = callback
				this.observe = observeSpy
				this.disconnect = sinon.spy()
				return this
			}

			const sr = ScrollReveal({ useObserver: true })
			const elem1 = document.createElement('div')
			const elem2 = document.createElement('div')
			document.body.appendChild(elem1)
			document.body.appendChild(elem2)
			sr.reveal([elem1, elem2])

			setTimeout(() => {
				expect(observeSpy.callCount).to.equal(2)
				expect(observeSpy.calledWith(elem1)).to.be.true
				expect(observeSpy.calledWith(elem2)).to.be.true

				const entries = [
					{ target: elem1, isIntersecting: true },
					{ target: elem2, isIntersecting: false }
				]
				observerCallback(entries)

				setTimeout(() => {
					const id1 = elem1.getAttribute('data-sr-id')
					const id2 = elem2.getAttribute('data-sr-id')
					expect(sr.store.elements[id1].visible).to.be.true
					expect(sr.store.elements[id1].revealed).to.be.true
					expect(sr.store.elements[id2].visible).to.be.false
					expect(sr.store.elements[id2].revealed).to.be.false

					entries[0].isIntersecting = false
					entries[1].isIntersecting = true
					observerCallback(entries)

					setTimeout(() => {
						expect(sr.store.elements[id1].visible).to.be.false
						expect(sr.store.elements[id2].visible).to.be.true
						expect(sr.store.elements[id2].revealed).to.be.true

						sr.destroy()
						document.body.removeChild(elem1)
						document.body.removeChild(elem2)
						window.IntersectionObserver = originalIntersectionObserver
						done()
					}, 50)
				}, 50)
			}, 50)
		})

		it('should handle fixed position elements with observer', done => {
			if (typeof IntersectionObserver === 'undefined') {
				done()
				return
			}

			let observerCallback
			const originalIntersectionObserver = window.IntersectionObserver

			window.IntersectionObserver = function(callback, options) {
				observerCallback = callback
				this.observe = sinon.spy()
				this.disconnect = sinon.spy()
				return this
			}

			const sr = ScrollReveal({ useObserver: true })
			const elem = document.createElement('div')
			elem.style.position = 'fixed'
			document.body.appendChild(elem)
			sr.reveal(elem)

			const entry = {
				target: elem,
				isIntersecting: false
			}

			setTimeout(() => {
				observerCallback([entry])

				setTimeout(() => {
					const id = elem.getAttribute('data-sr-id')
					expect(sr.store.elements[id].visible).to.be.true
					expect(sr.store.elements[id].revealed).to.be.true

					sr.destroy()
					document.body.removeChild(elem)
					window.IntersectionObserver = originalIntersectionObserver
					done()
				}, 50)
			}, 50)
		})
	})

	describe('unobserveElement', () => {
		it('should call unobserve on the observer when element exists', () => {
			if (typeof IntersectionObserver === 'undefined') {
				return
			}

			const unobserveSpy = sinon.spy()
			const container = {
				observer: {
					unobserve: unobserveSpy
				}
			}
			const element = {
				node: document.createElement('div')
			}

			unobserveElement(container, element)

			expect(unobserveSpy.calledWith(element.node)).to.be.true
		})

		it('should not throw when observer is null', () => {
			const container = { observer: null }
			const element = { node: document.createElement('div') }

			expect(() => unobserveElement(container, element)).to.not.throw()
		})

		it('should not throw when element is null', () => {
			const container = { observer: { unobserve: sinon.spy() } }

			expect(() => unobserveElement(container, null)).to.not.throw()
		})

		it('should not throw when element.node is missing', () => {
			const container = { observer: { unobserve: sinon.spy() } }
			const element = {}

			expect(() => unobserveElement(container, element)).to.not.throw()
		})
	})

	describe('Rinse unobserving', () => {
		it('should unobserve stale elements from IntersectionObserver', done => {
			if (typeof IntersectionObserver === 'undefined') {
				done()
				return
			}

			const unobserveSpy = sinon.spy()
			const originalIntersectionObserver = window.IntersectionObserver

			window.IntersectionObserver = function(callback, options) {
				this.observe = sinon.spy()
				this.unobserve = unobserveSpy
				this.disconnect = sinon.spy()
				return this
			}

			const sr = ScrollReveal({ useObserver: true })
			const elem = document.createElement('div')
			document.body.appendChild(elem)
			sr.reveal(elem)

			setTimeout(() => {
				const id = elem.getAttribute('data-sr-id')
				const element = sr.store.elements[id]
				elem.removeAttribute('data-sr-id')
				delete sr.store.elements[id]

				sr.store.elements[id] = element
				rinse.call(sr)

				expect(unobserveSpy.calledWith(elem)).to.be.true

				sr.destroy()
				document.body.removeChild(elem)
				window.IntersectionObserver = originalIntersectionObserver
				done()
			}, 50)
		})
	})

	describe('Clean unobserving', () => {
		it('should unobserve elements from IntersectionObserver when cleaned', done => {
			if (typeof IntersectionObserver === 'undefined') {
				done()
				return
			}

			const unobserveSpy = sinon.spy()
			const originalIntersectionObserver = window.IntersectionObserver

			window.IntersectionObserver = function(callback, options) {
				this.observe = sinon.spy()
				this.unobserve = unobserveSpy
				this.disconnect = sinon.spy()
				return this
			}

			const sr = ScrollReveal({ useObserver: true })
			const elem = document.createElement('div')
			document.body.appendChild(elem)
			sr.reveal(elem)

			setTimeout(() => {
				clean.call(sr, elem)

				expect(unobserveSpy.calledWith(elem)).to.be.true

				sr.destroy()
				document.body.removeChild(elem)
				window.IntersectionObserver = originalIntersectionObserver
				done()
			}, 50)
		})
	})

	describe('Animation trigger prevention', () => {
		it('should only animate affected elements when observer callback fires', done => {
			if (typeof IntersectionObserver === 'undefined') {
				done()
				return
			}

			let observerCallback
			const originalIntersectionObserver = window.IntersectionObserver

			window.IntersectionObserver = function(callback, options) {
				observerCallback = callback
				this.observe = sinon.spy()
				this.disconnect = sinon.spy()
				return this
			}

			const sr = ScrollReveal({ useObserver: true, reset: true })
			const elem1 = document.createElement('div')
			const elem2 = document.createElement('div')
			document.body.appendChild(elem1)
			document.body.appendChild(elem2)
			sr.reveal([elem1, elem2])

			setTimeout(() => {
				const id1 = elem1.getAttribute('data-sr-id')
				const id2 = elem2.getAttribute('data-sr-id')

				sr.store.elements[id1].visible = false
				sr.store.elements[id1].revealed = false
				sr.store.elements[id2].visible = false
				sr.store.elements[id2].revealed = false

				const entries = [
					{ target: elem1, isIntersecting: true }
				]
				observerCallback(entries)

				setTimeout(() => {
					expect(sr.store.elements[id1].visible).to.be.true
					expect(sr.store.elements[id1].revealed).to.be.true

					expect(sr.store.elements[id2].visible).to.be.false
					expect(sr.store.elements[id2].revealed).to.be.false

					sr.destroy()
					document.body.removeChild(elem1)
					document.body.removeChild(elem2)
					window.IntersectionObserver = originalIntersectionObserver
					done()
				}, 50)
			}, 50)
		})

		it('should not repeatedly trigger animation for elements whose state has not changed', done => {
			if (typeof IntersectionObserver === 'undefined') {
				done()
				return
			}

			let observerCallback
			const originalIntersectionObserver = window.IntersectionObserver

			window.IntersectionObserver = function(callback, options) {
				observerCallback = callback
				this.observe = sinon.spy()
				this.disconnect = sinon.spy()
				return this
			}

			const sr = ScrollReveal({ useObserver: true, reset: false })
			const elem = document.createElement('div')
			document.body.appendChild(elem)
			sr.reveal(elem)

			setTimeout(() => {
				const id = elem.getAttribute('data-sr-id')

				const entry = { target: elem, isIntersecting: true }
				observerCallback([entry])

				setTimeout(() => {
					expect(sr.store.elements[id].revealed).to.be.true
					expect(sr.store.elements[id].seen).to.be.true

					const currentTransition = elem.style.transition

					observerCallback([entry])

					setTimeout(() => {
						expect(sr.store.elements[id].revealed).to.be.true
						expect(sr.store.elements[id].seen).to.be.true

						expect(elem.style.transition).to.equal(currentTransition)

						sr.destroy()
						document.body.removeChild(elem)
						window.IntersectionObserver = originalIntersectionObserver
						done()
					}, 50)
				}, 50)
			}, 50)
		})
	})
})
