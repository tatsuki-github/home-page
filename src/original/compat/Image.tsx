import type { ImgHTMLAttributes } from 'react';
import { sourceImage } from '../lib/assets';
type Props=ImgHTMLAttributes<HTMLImageElement>&{fill?:boolean;priority?:boolean;unoptimized?:boolean};
export default function Image({fill,priority,unoptimized:_,src,style,...props}:Props){return <img {...props} src={sourceImage(typeof src==='string'?src:'')} loading={priority?'eager':props.loading||'lazy'} fetchPriority={priority?'high':undefined} style={fill?{position:'absolute',height:'100%',width:'100%',inset:0,...style}:style}/>}
