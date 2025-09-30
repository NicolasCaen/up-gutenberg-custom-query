'use strict';
(function () {
	const { addFilter } = wp.hooks;
	const { __ } = wp.i18n;
	const { createHigherOrderComponent } = wp.compose;
	const { Fragment, useMemo, useState, createElement } = wp.element;
	const { InspectorControls } = wp.blockEditor || wp.editor;
	const { PanelBody, ToggleControl, TextareaControl, Button, Flex, FlexItem, Notice, Tooltip } = wp.components;

	// No attribute extension: we avoid saving extra attributes in block markup.

	// Helper: try to pretty format JSON if valid
	function tryFormatJSON(text) {
		try {
			const obj = JSON.parse(text);
			return JSON.stringify(obj, null, 2);
		} catch (e) {
			return null;
		}
	}

	// 2) Add InspectorControls UI
	const withCustomQueryControls = createHigherOrderComponent( ( BlockEdit ) => {
		return ( props ) => {
			if ( props.name !== 'core/query' ) {
				return createElement( BlockEdit, props );
			}

			const { attributes, setAttributes } = props;
			const currentQuery = attributes.query || {};
			const [ argsText, setArgsText ] = useState( JSON.stringify( currentQuery, null, 2 ) );
			const [ clientValidation, setClientValidation ] = useState(null);

			function normalizeToCoreQueryKeys(obj) {
				const map = {
					// snake_case to core
					'post_type': 'postType',
					'posts_per_page': 'perPage',
					'orderby': 'orderBy',
					'tax_query': 'taxQuery',
					'meta_query': 'metaQuery',
					'category_name': 'categoryName',
					'date_query': 'dateQuery',
					'ignore_sticky_posts': 'sticky',
					// camelCase already fine
					'postType': 'postType',
					'perPage': 'perPage',
					'orderBy': 'orderBy',
					'taxQuery': 'taxQuery',
					'metaQuery': 'metaQuery',
					'categoryName': 'categoryName',
					'dateQuery': 'dateQuery',
					'parents': 'parents',
					'format': 'format',
					'offset': 'offset',
					'order': 'order',
					'author': 'author',
					'search': 'search',
					'exclude': 'exclude',
					'sticky': 'sticky',
					'inherit': 'inherit',
				};
				const out = {};
				Object.keys(obj || {}).forEach((k) => {
					const to = map[k] || k;
					out[to] = obj[k];
				});
				return out;
			}

			const onChangeArgs = ( value ) => {
				setArgsText( value );
				if ( value && value.trim().length ) {
					try {
						JSON.parse( value );
						setClientValidation( { type: 'success', message: __('Valid JSON', 'up-gcq') } );
					} catch (e) {
						setClientValidation( { type: 'warning', message: __('Invalid JSON', 'up-gcq') } );
					}
				} else {
					setClientValidation( null );
				}
			};

			const formatJSON = () => {
				const formatted = tryFormatJSON( argsText );
				if ( formatted ) setArgsText( formatted );
			};

			const syncFromQuery = () => {
				setArgsText( JSON.stringify( attributes.query || {}, null, 2 ) );
				setClientValidation( null );
			};

			const applyToCoreQuery = () => {
				try {
					const parsed = JSON.parse( argsText || '{}' );
					const normalized = normalizeToCoreQueryKeys( parsed );
					const nextQuery = Object.assign( {}, attributes.query || {}, normalized, { inherit: false } );
					const next = { query: nextQuery };
					if ( typeof attributes.queryId === 'undefined' || attributes.queryId === null ) {
						const base = (props.clientId || Math.random().toString()).split('-').join('');
						let hash = 0;
						for ( let i = 0; i < base.length; i++ ) { hash = ((hash << 5) - hash) + base.charCodeAt(i); hash |= 0; }
						next.queryId = Math.abs(hash % 1000000) || Math.floor( Date.now() % 1000000 );
					}
					setAttributes( next );
					setClientValidation( { type: 'success', message: __('Applied to Query', 'up-gcq') } );
				} catch (e) {
					setClientValidation( { type: 'error', message: __('Failed to parse JSON', 'up-gcq') } );
				}
			};

			return createElement(
				Fragment,
				null,
				createElement( BlockEdit, props ),
				createElement(
					InspectorControls,
					null,
					createElement(
						PanelBody,
						{ title: __('Custom Query Args (applies to core/query)', 'up-gcq'), initialOpen: true },
						createElement( TextareaControl, {
							label: __('Custom query args (JSON or PHP-like array)', 'up-gcq'),
							placeholder: '{\n  "postType": "post",\n  "perPage": 6,\n  "orderBy": "date",\n  "order": "DESC"\n}',
							value: argsText,
							onChange: onChangeArgs,
							rows: 6
						} ),
						createElement(
							'p',
							null,
							createElement('small', null, __('Query ID:', 'up-gcq'), ' ', String(attributes.queryId ?? '—'))
						),
						createElement(
							Flex,
							{ justify: 'flex-start', gap: 6, wrap: true },
							createElement(
								FlexItem,
								null,
								createElement( Tooltip, { text: __('Format JSON', 'up-gcq') },
									createElement( Button, { variant: 'tertiary', icon: 'editor-code', label: __('Format JSON', 'up-gcq'), onClick: formatJSON, disabled: !argsText, style: { padding: '2px 6px' } } )
								)
							),
							createElement(
								FlexItem,
								null,
								createElement( Tooltip, { text: __('Sync from Query', 'up-gcq') },
									createElement( Button, { variant: 'tertiary', icon: 'update', label: __('Sync from Query', 'up-gcq'), onClick: syncFromQuery, style: { padding: '2px 6px' } } )
								)
							),
							createElement(
								FlexItem,
								null,
								createElement( Tooltip, { text: __('Apply to Query', 'up-gcq') },
									createElement( Button, { variant: 'primary', icon: 'yes', label: __('Apply to Query', 'up-gcq'), onClick: applyToCoreQuery, disabled: !argsText, style: { padding: '2px 8px' } } )
								)
							)
						),
						clientValidation ? createElement( Notice, { status: clientValidation.type, isDismissible: false }, clientValidation.message ) : null,
						createElement(
							'p',
							{ style: { marginTop: 8 } },
							createElement(
								'small',
								null,
								__('Examples (JSON, applied directly to core/query):', 'up-gcq'),
								createElement('br'),
								createElement('code', null, '{"postType":"page","perPage":-1}'),
								createElement('br'),
								createElement('code', null, '{"post_type":"post","posts_per_page":5,"orderBy":"date","order":"DESC"}')
							)
						)
					)
				)
			);
		};
	}, 'withCustomQueryControls' );
	addFilter( 'editor.BlockEdit', 'up-gcq/add-controls', withCustomQueryControls );
})();
