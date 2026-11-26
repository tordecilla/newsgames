export function validEditionDate(value){
 return typeof value==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(value)&&Number.isFinite(Date.parse(`${value}T00:00:00Z`))&&new Date(`${value}T00:00:00Z`).toISOString().slice(0,10)===value;
}
export function editionsByDate(archive,current){
 const dates=new Map();
 for(const edition of archive){
  if(edition&&/^[a-z0-9-]+$/.test(edition.id)&&validEditionDate(edition.date)&&!dates.has(edition.date))dates.set(edition.date,edition);
 }
 // Keep a directly linked snapshot selected while showing one edition per date.
 if(current&&validEditionDate(current.date))dates.set(current.date,current);
 return [...dates.values()].sort((a,b)=>b.date.localeCompare(a.date));
}
export const formatEditionDate=date=>new Intl.DateTimeFormat('en',{dateStyle:'long',timeZone:'UTC'}).format(new Date(`${date}T00:00:00Z`));
