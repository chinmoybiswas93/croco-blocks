/**
 * Filter Tabs (spec 12): show or hide the items of a target by a key class.
 *
 * Target: the `target` selector, or the next element after the block. Items: `itemSelector`
 * inside the target, a Query Loop's post-template children, a gallery's images, or the
 * target's direct children. An item matches a tab when it has the class `{prefix}{key}`.
 * Counts are the matching items, or, with `countSelector`, the distinct posts (post-N class)
 * or elements inside them, so a post shown in two groups counts once.
 */
( () => {
	const readKey = ( cfg ) => {
		const url = new URL( window.location.href );
		if ( cfg.urlSync === 'query' ) {
			return url.searchParams.get( cfg.urlParam );
		}
		if ( cfg.urlSync === 'hash' ) {
			const m = new RegExp( `^#${ cfg.urlParam }-(.+)$` ).exec( url.hash );
			return m ? decodeURIComponent( m[ 1 ] ) : null;
		}
		return null;
	};

	const writeKey = ( cfg, key ) => {
		const url = new URL( window.location.href );
		if ( cfg.urlSync === 'query' ) {
			if ( key ) {
				url.searchParams.set( cfg.urlParam, key );
			} else {
				url.searchParams.delete( cfg.urlParam );
			}
		} else if ( cfg.urlSync === 'hash' ) {
			url.hash = key ? `${ cfg.urlParam }-${ encodeURIComponent( key ) }` : '';
		} else {
			return;
		}
		window.history.replaceState( window.history.state, '', url.toString() );
	};

	const resolveTarget = ( root, selector ) => {
		if ( selector ) {
			try {
				return document.querySelector( selector );
			} catch ( e ) {
				return null;
			}
		}
		return root.nextElementSibling;
	};

	const resolveItems = ( target, selector ) => {
		if ( selector ) {
			try {
				return [ ...target.querySelectorAll( selector ) ];
			} catch ( e ) {
				return [];
			}
		}
		// Only the target itself or its direct child: groups that each hold a Query Loop
		// must stay the items.
		const template = target.matches( '.wp-block-post-template' )
			? target
			: target.querySelector( ':scope > .wp-block-post-template' );
		if ( template ) {
			return [ ...template.children ];
		}
		const gallery = target.matches( '.wp-block-gallery' )
			? target
			: target.querySelector( ':scope > .wp-block-gallery' );
		if ( gallery ) {
			return [ ...gallery.children ].filter( ( el ) => el.matches( 'figure' ) );
		}
		return [ ...target.children ];
	};

	const identity = ( el ) => {
		for ( let node = el; node && node.nodeType === 1; node = node.parentElement ) {
			const m = /(?:^|\s)post-(\d+)(?:\s|$)/.exec( node.getAttribute( 'class' ) || '' );
			if ( m ) {
				return `post-${ m[ 1 ] }`;
			}
		}
		return el;
	};

	const init = ( root ) => {
		let cfg;
		try {
			cfg = JSON.parse( root.getAttribute( 'data-rb-filter' ) || '{}' );
		} catch ( e ) {
			return;
		}
		const target = resolveTarget( root, cfg.target );
		if ( ! target ) {
			return;
		}
		const items = resolveItems( target, cfg.itemSelector );
		const buttons = [ ...root.querySelectorAll( '.rb-filter-tabs__tab' ) ];
		const status = root.querySelector( '.rb-filter-tabs__status' );
		const prefix = cfg.prefix || '';
		const matches = ( item, key ) => key === '' || item.classList.contains( prefix + key );

		const countFor = ( key ) => {
			const hit = items.filter( ( item ) => matches( item, key ) );
			if ( ! cfg.countSelector ) {
				return hit.length;
			}
			const seen = new Set();
			hit.forEach( ( item ) => {
				let inner = [];
				try {
					inner = [ ...item.querySelectorAll( cfg.countSelector ) ];
				} catch ( e ) {}
				inner.forEach( ( el ) => seen.add( identity( el ) ) );
			} );
			return seen.size;
		};

		const counts = new Map();
		buttons.forEach( ( button ) => {
			const key = button.dataset.key || '';
			const n = countFor( key );
			counts.set( key, n );
			const badge = button.querySelector( '.rb-filter-tabs__count' );
			if ( badge ) {
				badge.textContent = String( n );
				badge.hidden = ! cfg.showCounts;
			}
			if ( cfg.hideEmpty && key !== '' && n === 0 ) {
				button.hidden = true;
			}
		} );

		const valid = ( key ) =>
			key !== null && buttons.some( ( b ) => ( b.dataset.key || '' ) === key && ! b.hidden );

		const statusText = ( key ) => {
			const n = counts.get( key ) ?? 0;
			if ( key === '' && cfg.allText ) {
				return cfg.allText.replace( /\{count\}/g, String( n ) );
			}
			return `${ n } ${ n === 1 ? cfg.singular : cfg.plural }`.trim();
		};

		target.classList.add( 'rb-filter-target' );

		const apply = ( key, fromUser ) => {
			items.forEach( ( item ) => {
				item.hidden = ! matches( item, key );
			} );
			buttons.forEach( ( button ) => {
				const on = ( button.dataset.key || '' ) === key;
				button.setAttribute( 'aria-pressed', on ? 'true' : 'false' );
				button.classList.toggle( 'is-active', on );
			} );
			if ( status ) {
				status.textContent = statusText( key );
			}
			if ( fromUser ) {
				writeKey( cfg, key );
			}
			target.dispatchEvent(
				new CustomEvent( 'rivoblocks:filter', {
					bubbles: true,
					detail: { key, count: counts.get( key ) ?? 0 },
				} )
			);
		};

		buttons.forEach( ( button ) => {
			button.addEventListener( 'click', () => apply( button.dataset.key || '', true ) );
		} );

		const fromUrl = readKey( cfg );
		const start = valid( fromUrl ) ? fromUrl : valid( cfg.defaultKey || '' ) ? cfg.defaultKey || '' : buttons.find( ( b ) => ! b.hidden )?.dataset.key || '';
		apply( start, false );
		root.classList.add( 'rb-filter-tabs--js' );
	};

	const boot = () => document.querySelectorAll( '.rb-filter-tabs[data-rb-filter]' ).forEach( init );
	if ( document.readyState === 'loading' ) {
		document.addEventListener( 'DOMContentLoaded', boot );
	} else {
		boot();
	}
} )();
