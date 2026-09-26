import { useState, useCallback } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import apiFetch from '@wordpress/api-fetch';

const { blocks: initialBlocks, version } = window.rivoBlocksData || {};

const DASHICON_MAP = {
	menu: 'dashicons-menu',
	'images-alt2': 'dashicons-images-alt2',
	'block-default': 'dashicons-block-default',
};

const App = () => {
	const [ blocks, setBlocks ] = useState( initialBlocks || [] );
	const [ saving, setSaving ] = useState( false );
	const [ notice, setNotice ] = useState( null );

	const handleToggle = useCallback(
		async ( slug, isActive ) => {
			const updated = blocks.map( ( block ) =>
				block.slug === slug ? { ...block, active: isActive } : block
			);

			setBlocks( updated );
			setSaving( true );
			setNotice( null );

			try {
				const activeSlugs = updated
					.filter( ( b ) => b.active )
					.map( ( b ) => b.slug );

				await apiFetch( {
					path: '/rivoblocks/v1/settings',
					method: 'POST',
					data: { active_blocks: activeSlugs },
				} );

				setNotice( {
					status: 'success',
					message: __( 'Settings saved.', 'rivoblocks' ),
				} );
			} catch {
				setBlocks( blocks );
				setNotice( {
					status: 'error',
					message: __( 'Failed to save settings.', 'rivoblocks' ),
				} );
			} finally {
				setSaving( false );
			}
		},
		[ blocks ]
	);

	const activeCount = blocks.filter( ( b ) => b.active ).length;

	return (
		<div className="rivoblocks-admin">
			<div className="rivoblocks-admin__header">
				<div className="rivoblocks-admin__header-inner">
					<div className="rivoblocks-admin__brand">
						<span className="rivoblocks-admin__logo dashicons dashicons-screenoptions" aria-hidden="true" />
						<span className="rivoblocks-admin__brand-text">
							{ __( 'Rivo Blocks', 'rivoblocks' ) }
						</span>
						<span className="rivoblocks-admin__version">{ version }</span>
					</div>
				</div>
			</div>

			<div className="rivoblocks-admin__body">
				<div className="rivoblocks-admin__layout">
					{ /* Main content — card grid */ }
					<main className="rivoblocks-admin__main">
						<div className="rivoblocks-admin__section-header">
							<h2>{ __( 'Blocks', 'rivoblocks' ) }</h2>
							<p className="rivoblocks-admin__subtitle">
								{ activeCount } / { blocks.length }{ ' ' }
								{ __( 'blocks active', 'rivoblocks' ) }
							</p>
						</div>

						<div className="rivoblocks-admin__grid">
							{ blocks.map( ( block ) => (
								<div
									key={ block.slug }
									className={ `rivoblocks-admin__card${
										block.active ? '' : ' rivoblocks-admin__card--disabled'
									}` }
								>
									<div className="rivoblocks-admin__card-top">
										<div className="rivoblocks-admin__card-icon">
											<span
												className={ `dashicons ${
													DASHICON_MAP[ block.icon ] || 'dashicons-block-default'
												}` }
											/>
										</div>
										<div className="rivoblocks-admin__card-toggle">
											<label className="rivoblocks-admin__switch">
												<input
													type="checkbox"
													checked={ block.active }
													onChange={ ( e ) =>
														handleToggle( block.slug, e.target.checked )
													}
													disabled={ saving }
												/>
												<span className="rivoblocks-admin__switch-track" aria-hidden="true" />
											</label>
										</div>
									</div>
									<div className="rivoblocks-admin__card-info">
										<h3 className="rivoblocks-admin__card-title">
											{ block.title }
										</h3>
										{ block.description && (
											<p className="rivoblocks-admin__card-desc">
												{ block.description }
											</p>
										) }
									</div>
								</div>
							) ) }
						</div>
					</main>

					{ /* Sidebar */ }
					<aside className="rivoblocks-admin__sidebar">
						<div className="rivoblocks-admin__sidebar-box">
							<h3>{ __( 'Getting Started', 'rivoblocks' ) }</h3>
							<p>
								{ __(
									'Toggle blocks on or off to control which ones are available in the editor. Disabled blocks will not be registered.',
									'rivoblocks'
								) }
							</p>
						</div>

						<div className="rivoblocks-admin__sidebar-box">
							<h3>{ __( 'Overview', 'rivoblocks' ) }</h3>
							<ul className="rivoblocks-admin__sidebar-stats">
								<li>
									<span className="rivoblocks-admin__stat-label">
										{ __( 'Total Blocks', 'rivoblocks' ) }
									</span>
									<span className="rivoblocks-admin__stat-value">
										{ blocks.length }
									</span>
								</li>
								<li>
									<span className="rivoblocks-admin__stat-label">
										{ __( 'Active', 'rivoblocks' ) }
									</span>
									<span className="rivoblocks-admin__stat-value rivoblocks-admin__stat-value--active">
										{ activeCount }
									</span>
								</li>
								<li>
									<span className="rivoblocks-admin__stat-label">
										{ __( 'Inactive', 'rivoblocks' ) }
									</span>
									<span className="rivoblocks-admin__stat-value rivoblocks-admin__stat-value--inactive">
										{ blocks.length - activeCount }
									</span>
								</li>
							</ul>
						</div>

						<div className="rivoblocks-admin__sidebar-box rivoblocks-admin__sidebar-box--accent">
							<h3>{ __( 'Need Help?', 'rivoblocks' ) }</h3>
							<p>
								{ __(
									'Visit our documentation or contact support for assistance with block configuration.',
									'rivoblocks'
								) }
							</p>
						</div>
					</aside>
				</div>
			</div>

			{ notice && (
				<div
					className={ `rivoblocks-admin__toast rivoblocks-admin__toast--${ notice.status }` }
					role="status"
				>
					<span className="rivoblocks-admin__toast-text">{ notice.message }</span>
					<button
						type="button"
						className="rivoblocks-admin__toast-dismiss"
						onClick={ () => setNotice( null ) }
						aria-label={ __( 'Dismiss', 'rivoblocks' ) }
					>
						&times;
					</button>
				</div>
			) }
		</div>
	);
};

export default App;
