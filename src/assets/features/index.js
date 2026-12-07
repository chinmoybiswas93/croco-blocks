/**
 * Built-in block features (spec 00). Add a feature: create features/<name>/index.js that calls
 * registerBlockFeature(), import it here, add it to config/features.json and register its PHP
 * declarations. Every rivoblocks block picks it up with no block edits.
 */
import './padding';
import './margin';
import './border';
import './background';

export * from './registry';
export * from './schema';
