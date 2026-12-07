/**
 * Front-end behavior for CB Navigation toggle menu.
 *
 * Handles:
 * - Hamburger open/close of off-canvas panel.
 * - ESC key to close.
 * - Simple accordion behavior for submenus inside the off-canvas menu.
 */

const initCbNavigationToggle = () => {
	const navs = document.querySelectorAll(
		'nav.rb-navigation.rb-navigation--has-toggle'
	);

	navs.forEach( ( nav ) => {
		const toggleButton = nav.querySelector(
			'.rb-navigation__toggle-button'
		);
		const offcanvas = nav.querySelector( '.rb-navigation__offcanvas' );

		if ( ! toggleButton || ! offcanvas ) {
			return;
		}

		const openNav = () => {
			nav.classList.add( 'rb-navigation--is-open' );
			toggleButton.setAttribute( 'aria-expanded', 'true' );
			offcanvas.setAttribute( 'aria-hidden', 'false' );
			offcanvas.inert = false;
			document.body.classList.add( 'rb-navigation-offcanvas-open' );
		};

		const closeNav = () => {
			nav.classList.remove( 'rb-navigation--is-open' );
			toggleButton.setAttribute( 'aria-expanded', 'false' );
			offcanvas.setAttribute( 'aria-hidden', 'true' );
			// Closed panel: its links leave the tab order too (aria-hidden alone hides them
			// from screen readers but keeps them focusable).
			offcanvas.inert = true;
			document.body.classList.remove( 'rb-navigation-offcanvas-open' );
		};

		// Dedicated close button inside the panel, and a click on the backdrop.
		const closeButton = offcanvas.querySelector(
			'.rb-navigation__close-button'
		);
		if ( closeButton ) {
			closeButton.addEventListener( 'click', () => {
				closeNav();
				toggleButton.focus();
			} );
		}
		offcanvas.addEventListener( 'click', ( event ) => {
			if ( event.target === offcanvas ) {
				closeNav();
			}
		} );

		toggleButton.addEventListener( 'click', () => {
			if ( nav.classList.contains( 'rb-navigation--is-open' ) ) {
				closeNav();
			} else {
				openNav();
			}
		} );

		document.addEventListener( 'keydown', ( event ) => {
			if ( event.key === 'Escape' ) {
				if ( nav.classList.contains( 'rb-navigation--is-open' ) ) {
					closeNav();
				}
			}
		} );

		// Accordion behavior for submenus inside the off-canvas menu.
		const offcanvasMenu = offcanvas.querySelector(
			'.rb-navigation__list--offcanvas'
		);

		if ( offcanvasMenu ) {
			const parentLinks = offcanvasMenu.querySelectorAll(
				'.menu-item-has-children > a'
			);

			parentLinks.forEach( ( link ) => {
				const parentItem = link.closest( '.menu-item-has-children' );
				const submenu = parentItem
					? parentItem.querySelector( '.sub-menu' )
					: null;

				if ( ! submenu ) {
					return;
				}

				link.setAttribute( 'aria-expanded', 'false' );

				link.addEventListener( 'click', ( event ) => {
					event.preventDefault();

					const isOpen = parentItem.classList.toggle( 'is-open' );
					link.setAttribute(
						'aria-expanded',
						isOpen ? 'true' : 'false'
					);
				} );
			} );
		}
	} );
};

if ( document.readyState === 'loading' ) {
	document.addEventListener( 'DOMContentLoaded', initCbNavigationToggle );
} else {
	initCbNavigationToggle();
}

