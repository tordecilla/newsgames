import {appPath} from '../../app-paths.js';
import {editionsByDate,validEditionDate} from '../../editions.js';
import {episodePlatformUrl} from '../../podcast-links.js';
import {validateClueContent} from './content.js';
export async function loadClueArchive(id='',fetcher=fetch){
 const response=await fetcher(appPath('clues/index.json'));if(!response.ok)throw new Error('The clue archive could not be loaded.');
 const archive=await response.json();if(!Array.isArray(archive))throw new Error('The clue archive is invalid.');
 let editions=editionsByDate(archive);if(!editions.length)throw new Error('No clue editions are available yet.');
 const selected=id||editions[0].id;if(!/^[a-z0-9-]+$/.test(selected))throw new Error('This puzzle link is invalid.');
 const content=await fetcher(appPath(`clues/${encodeURIComponent(selected)}.json`));if(!content.ok)throw new Error('This clue edition is unavailable.');
 const puzzle=validateClueContent(await content.json());if(puzzle.id!==selected)throw new Error('The requested clue edition does not match its content.');
 if(!validEditionDate(puzzle.editionDate))throw new Error('This edition has an invalid date.');
 if(!episodePlatformUrl(puzzle.url,'acast')||(puzzle.spotifyUrl&&!episodePlatformUrl(puzzle.spotifyUrl,'spotify')))throw new Error('This edition has invalid episode links.');
 editions=editionsByDate(archive,{id:puzzle.id,date:puzzle.editionDate,title:puzzle.title});
 if(!editions.some(item=>item.id===puzzle.id))throw new Error('This edition has an invalid date.');
 return {editions,puzzle};
}
