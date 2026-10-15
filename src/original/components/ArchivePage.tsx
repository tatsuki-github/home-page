import {LocationContext} from '../compat/navigation';
import Article from '../pages/article';
import AsukiClub from '../pages/asuki_club';
import Race from '../pages/race';
import Stadium from '../pages/runspot-stadium';
import Park from '../pages/runspot-park';
import Search from '../pages/search';
import {CategoryArticleGrid} from './ui/CategoryArticleGrid';
import type {PostMetadata} from '../types/post';
export default function ArchivePage({route,allPosts,searchParams}:{route:string;allPosts:PostMetadata[];searchParams:Record<string,string>}){
 const props={allPosts,searchParams};const pages:Record<string,typeof Article>={article:Article,asuki_club:AsukiClub,race:Race,'runspot/stadium':Stadium,'runspot/park':Park,search:Search};const Component=pages[route];
 const tags:Record<string,string>={club_introduce:'クラブ紹介',fabpro_marathon:'FABPROマラソン部',makishi_room:'まきしの部屋',asuki_club:'asuki_club'};
 const tag=tags[route]||'';
 return <LocationContext.Provider value={{pathname:'/'+route,search:new URLSearchParams(searchParams).toString()}}>{Component?<Component {...props}/>:<CategoryArticleGrid allPosts={allPosts.filter(p=>p.category==='article')} tag={tag} heading={route==='asuki_club'?'飛貴倶楽部':tag} baseUrl={'/'+route} breadcrumbLabel={tag} emptyEmoji="📰" emptyDescription="最新の記事をお届けします" currentPage={Math.max(1,parseInt(searchParams.page||'1')||1)}/>}</LocationContext.Provider>
}
