import {preferredPodcastUrl} from './podcast-links.js';
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeUrl=value=>{try{const url=new URL(value);return url.protocol==='https:'&&!url.username&&!url.password?url.href:'';}catch{return '';}};

// Additional Markdown links are tokenized as links, never interpreted as HTML.
export function relatedCopyHtml(paragraph,event){
 const text=String(paragraph?.text||''),links=[];
 for(const match of text.matchAll(/\[([^\]\n]+)\]\((https:\/\/[^\s)]+)\)/g)){
  const url=safeUrl(match[2]);if(url)links.push({start:match.index,end:match.index+match[0].length,label:match[1],url});
 }
 const start=paragraph?.linkText?text.indexOf(paragraph.linkText):-1,url=safeUrl(preferredPodcastUrl(event,paragraph?.url));
 if(start>=0&&url&&!links.some(link=>start<link.end&&start+paragraph.linkText.length>link.start))links.push({start,end:start+paragraph.linkText.length,label:paragraph.linkText,url});
 links.sort((a,b)=>a.start-b.start);let output='',cursor=0;
 for(const link of links){output+=`${esc(text.slice(cursor,link.start))}<a href="${esc(link.url)}" target="_blank" rel="noopener noreferrer">${esc(link.label)}</a>`;cursor=link.end;}
 return output+esc(text.slice(cursor));
}
