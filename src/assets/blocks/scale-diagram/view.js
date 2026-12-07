/**
 * Scale Diagram (spec 13): size buttons pick the highlighted box and update the readouts.
 */
( () => {
	const init = ( root ) => {
		const picks = [ ...root.querySelectorAll( '.rb-scale__pick' ) ];
		if ( ! picks.length ) {
			return;
		}
		const boxes = [ ...root.querySelectorAll( '.rb-scale__box' ) ];
		const ro = root.querySelector( '.rb-scale__ro' );
		const roSub = root.querySelector( '.rb-scale__ro-sub' );
		const live = root.querySelector( '.rb-scale__readout' );
		const select = ( pick ) => {
			const index = pick.dataset.index;
			picks.forEach( ( p ) => {
				const on = p === pick;
				p.setAttribute( 'aria-pressed', on ? 'true' : 'false' );
				p.classList.toggle( 'is-on', on );
			} );
			boxes.forEach( ( box ) => {
				const on = box.dataset.index === index;
				box.classList.toggle( 'is-on', on );
				if ( on ) {
					// Paint last: SVG has no z-index.
					box.parentNode.appendChild( box );
				}
			} );
			if ( ro ) {
				ro.textContent = pick.dataset.readout;
			}
			if ( roSub ) {
				roSub.textContent = pick.dataset.readout2;
			}
			if ( live ) {
				live.querySelector( 'b' ).textContent = pick.dataset.readout;
				live.querySelector( 'span' ).textContent = pick.dataset.readout2;
			}
		};
		picks.forEach( ( pick ) => pick.addEventListener( 'click', () => select( pick ) ) );
		root.classList.add( 'rb-scale--js' );
	};
	const boot = () => document.querySelectorAll( '.rb-scale' ).forEach( init );
	if ( document.readyState === 'loading' ) {
		document.addEventListener( 'DOMContentLoaded', boot );
	} else {
		boot();
	}
} )();
