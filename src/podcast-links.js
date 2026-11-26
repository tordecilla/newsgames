const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function episodePlatformUrl(value,platform){
 try{
  const url=new URL(value);if(url.protocol!=='https:'||url.username||url.password)return '';
  if(platform==='acast'&&((url.hostname==='shows.acast.com'&&/^\/[^/]+\/episodes\/[^/]+\/?$/.test(url.pathname))||(url.hostname==='play.acast.com'&&/^\/s\/[^/]+\/[^/]+\/?$/.test(url.pathname))))return url.href;
  if(platform==='spotify'&&url.hostname==='open.spotify.com'&&/^\/(?:intl-[a-z]{2}\/)?episode\/[a-zA-Z0-9]+\/?$/.test(url.pathname))return url.href;
 }catch{}
 return '';
}
export function validatePodcastLinks(value){
 if(!value||typeof value!=='object'||!['acast','spotify'].includes(value.preferred))throw new Error('Choose Acast or Spotify as the preferred episode link.');
 for(const [field,platform] of [['acastUrl','acast'],['spotifyUrl','spotify']])if(typeof value[field]!=='string'||(value[field]&&!episodePlatformUrl(value[field],platform)))throw new Error(`Use a valid ${platform==='acast'?'Acast':'Spotify'} episode URL, or leave it blank.`);
 if(!value[`${value.preferred}Url`])throw new Error('Add an episode URL for the preferred listening platform.');
 return value;
}
export function podcastLinks(event,fallback=''){
 const urls=[fallback,...(event?.related||[]).map(item=>item.url)];
 const acastUrl=episodePlatformUrl(event?.podcast?.acastUrl,'acast')||urls.map(url=>episodePlatformUrl(url,'acast')).find(Boolean)||'';
 const spotifyUrl=episodePlatformUrl(event?.podcast?.spotifyUrl,'spotify')||urls.map(url=>episodePlatformUrl(url,'spotify')).find(Boolean)||'';
 return {acastUrl,spotifyUrl,preferred:event?.podcast?.preferred==='spotify'&&spotifyUrl?'spotify':acastUrl?'acast':'spotify'};
}
export function preferredPodcastUrl(event,original){
 const links=podcastLinks(event),known=[links.acastUrl,links.spotifyUrl].filter(Boolean);
 const matches=known.some(value=>{try{const a=new URL(value),b=new URL(original);return a.origin===b.origin&&a.pathname.replace(/\/$/,'')===b.pathname.replace(/\/$/,'');}catch{return false;}});
 return matches?links[`${links.preferred}Url`]||original:original;
}
export function podcastLinksHtml(event,fallback=''){
 const links=podcastLinks(event,fallback);
 if(!links.acastUrl&&!links.spotifyUrl)return '';
 return `<div class="podcast-links" aria-label="Listen to the episode"><span>Listen on&nbsp;</span> ${links.acastUrl?`<a href="${esc(links.acastUrl)}" target="_blank" rel="noopener noreferrer">Acast &#8599;</a>`:''} ${links.spotifyUrl?`<a href="${esc(links.spotifyUrl)}" target="_blank" rel="noopener noreferrer">Spotify &#8599;</a>`:''}</div>`;
}
