import {createContext,useContext} from 'react';
export const LocationContext=createContext({pathname:'/',search:''});
export const usePathname=()=>useContext(LocationContext).pathname;
export const useSearchParams=()=>new URLSearchParams(useContext(LocationContext).search);
export const useRouter=()=>({push:(url:string)=>{window.location.assign(url)},refresh:()=>window.location.reload()});
