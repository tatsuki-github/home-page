import assets from '../../data/source-media.json';
const map=assets as Record<string,string>;
export function sourceImage(value:string){
 if(value.startsWith('/source-images/'))return map[value.slice(15)]||value;
 if(value.includes('fukuokarunning.blob.core.windows.net/images/'))return map[decodeURIComponent(value.split('/images/')[1])]||value;
 return value;
}
export function getPublicImageUrl(path:string){return sourceImage('/source-images/'+path.replace(/^\//,''))}
export function getDefaultNoImageUrl(){return getPublicImageUrl('noimage.webp')}
