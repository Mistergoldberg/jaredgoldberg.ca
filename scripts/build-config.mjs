import {readFileSync} from 'node:fs';
export function buildConfig(env=process.env){
 const environment=env.BUILD_ENV||'preview';
 if(!['preview','staging','production'].includes(environment))throw new Error('Unknown BUILD_ENV');
 if(env.SOURCE_COMMIT&&!/^[a-f0-9]{40}$/.test(env.SOURCE_COMMIT))throw new Error('SOURCE_COMMIT must be a full Git SHA');
 const config=JSON.parse(readFileSync(new URL(`../config/build/${environment}.json`,import.meta.url)));
 if(env.CONTACT_MODE){if(!['prototype','calendly'].includes(env.CONTACT_MODE))throw new Error('Unknown CONTACT_MODE');config.contact=env.CONTACT_MODE;}
 if(environment==='production'&&config.contact!=='calendly')throw new Error('Production permits Calendly only; prototype remains available in development/staging');
 if(env.ANALYTICS_MODE&&env.ANALYTICS_MODE!=='disabled')throw new Error('Analytics activation is not authorized');
 return Object.freeze(config);
}
