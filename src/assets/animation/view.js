/**
 * Entrance animation runtime (spec 07).
 *
 * - Blocks with an animation carry `.rb-animate[data-rb-animation]` from the server.
 * - This script is the only thing that hides them (`.rb-anim-pending`), so with no JavaScript,
 *   or with reduced motion, the content is just visible.
 * - Anything already in the viewport at load is left alone: no flash, no LCP or CLS cost.
 * - `[data-rb-animation-stagger]` animates the block's items instead of the block: a list's
 *   or Query Loop's entries, else its direct children. Items revealed together are delayed
 *   one after another (`--rb-animation-index`).
 * - `[data-rb-animation-once="false"]` hides it again when it leaves the viewport.
 */
import './style.scss';

const PENDING = 'rb-anim-pending';
const VISIBLE = 'rb-is-visible';
const MAX_STAGGER_STEPS = 6;

const reduced = () =>
	window.matchMedia &&
	window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches;

/**
 * The items a stagger block animates.
 *
 * @param {Element} el Block root.
 * @return {Element[]} Items.
 */
const staggerItems = ( el ) => {
	let parent = el;
	// Descend through single wrappers only (a Query Loop and its <ul>, a list, a group's
	// inner container), never into a lone card.
	for ( let i = 0; i < 3; i++ ) {
		const kids = Array.from( parent.children ).filter(
			( c ) => ! c.matches( 'script, style, template' )
		);
		if (
			kids.length === 1 &&
			kids[ 0 ].matches(
				'ul, ol, .wp-block-query, .wp-block-post-template, .wp-block-group__inner-container'
			)
		) {
			parent = kids[ 0 ];
			continue;
		}
		return kids;
	}
	return Array.from( parent.children );
};

/**
 * An element with `display: contents` has no box: nothing to observe or fade. Use its first
 * element child instead (e.g. a theme that unwraps image figures).
 *
 * @param {Element} el Element.
 * @return {Element} An element with a box.
 */
const boxed = ( el ) => {
	let node = el;
	while (
		node.firstElementChild &&
		window.getComputedStyle( node ).display === 'contents'
	) {
		node = node.firstElementChild;
	}
	return node;
};

const inView = ( el ) => {
	const r = el.getBoundingClientRect();
	return r.top < window.innerHeight && r.bottom > 0;
};

const init = () => {
	if ( reduced() || ! ( 'IntersectionObserver' in window ) ) {
		return;
	}
	const blocks = document.querySelectorAll( '.rb-animate[data-rb-animation]' );
	if ( ! blocks.length ) {
		return;
	}

	// Targets still waiting (play-once only), for the passed-by check below.
	const waiting = new Set();
	let observer;
	const reveal = ( el, step ) => {
		if ( el.dataset.rbStaggerItem !== undefined ) {
			el.style.setProperty(
				'--rb-animation-index',
				String( Math.min( step, MAX_STAGGER_STEPS ) )
			);
		}
		el.classList.add( VISIBLE );
		if ( el.dataset.rbOnce !== 'false' ) {
			observer.unobserve( el );
			waiting.delete( el );
		}
	};

	observer = new IntersectionObserver(
		( entries ) => {
			let step = 0;
			entries.forEach( ( entry ) => {
				const el = entry.target;
				if ( entry.isIntersecting ) {
					reveal( el, step++ );
				} else if ( el.dataset.rbOnce === 'false' && el.classList.contains( VISIBLE ) ) {
					el.classList.remove( VISIBLE );
				}
			} );
		},
		{ rootMargin: '0px 0px -8% 0px', threshold: 0 }
	);

	// A stagger block inside another stagger block (a card grid in a staggered section)
	// adds its own items to the outer list instead of moving as one piece.
	const expand = ( el, root ) =>
		el.hasAttribute( 'data-rb-animation-stagger' )
			? staggerItems( el ).flatMap( ( item ) =>
					item.matches( '.rb-animate[data-rb-animation-stagger]' ) &&
					item !== root
						? expand( item, root )
						: [ item ]
			  )
			: [ el ];

	blocks.forEach( ( block ) => {
		if ( block.dataset.rbAnimInit !== undefined ) {
			return;
		}
		block.dataset.rbAnimInit = '';
		block
			.querySelectorAll( '.rb-animate[data-rb-animation]' )
			.forEach( ( inner ) => {
				if ( block.hasAttribute( 'data-rb-animation-stagger' ) ) {
					inner.dataset.rbAnimInit = '';
				}
			} );
		const once = block.dataset.rbAnimationOnce === 'false' ? 'false' : 'true';
		const targets = expand( block, block ).map( boxed );

		targets.forEach( ( el ) => {
			if ( el !== block ) {
				el.dataset.rbStaggerItem = '';
				el.dataset.rbAnimation = block.dataset.rbAnimation;
			}
			el.dataset.rbOnce = once;
			// Already on screen at load: leave it as it is.
			if ( once === 'true' && inView( el ) ) {
				return;
			}
			el.classList.add( PENDING );
			observer.observe( el );
			if ( once === 'true' ) {
				waiting.add( el );
			}
		} );
		if ( targets.length && targets[ 0 ] !== block ) {
			block.classList.add( 'rb-animate--stagger' );
		}
	} );

	// IntersectionObserver can miss a target that crosses the viewport between two frames
	// (a fast fling, a jump to an anchor or to the end of the page). Anything the reader has
	// reached or passed is revealed on the next scroll frame, so nothing above them stays hidden.
	let queued = false;
	const sweep = () => {
		queued = false;
		let step = 0;
		waiting.forEach( ( el ) => {
			if ( el.getBoundingClientRect().top < window.innerHeight ) {
				reveal( el, step++ );
			}
		} );
		if ( ! waiting.size ) {
			window.removeEventListener( 'scroll', onScroll );
		}
	};
	const onScroll = () => {
		if ( ! queued ) {
			queued = true;
			window.requestAnimationFrame( sweep );
		}
	};
	if ( waiting.size ) {
		window.addEventListener( 'scroll', onScroll, { passive: true } );
	}
	// Printing shows everything.
	window.addEventListener( 'beforeprint', () =>
		document
			.querySelectorAll( '.' + PENDING )
			.forEach( ( el ) => el.classList.add( VISIBLE ) )
	);
};

if ( document.readyState === 'loading' ) {
	document.addEventListener( 'DOMContentLoaded', init );
} else {
	init();
}
