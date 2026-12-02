// GAA 2026: exact audited allocations, in pesos. Automatic RLIP excluded.
// Source-row evidence stays in the private authoring workspace.
export const edition = {
  id: 'science-and-culture-2026-v1',
  title: 'Science & culture',
  date: '2026-11-29',
  subject: 'agency',
  year: 2026,
  sourceType: 'GAA',
  source: 'https://www.dbm.gov.ph/wp-content/uploads/GAA/GAA2026/FY2026-GAA-Byobject.xlsx',
  sourcePage: 'https://www.dbm.gov.ph/index.php/2026/general-appropriations-act-gaa-fy-2026',
  cards: [
    {id:'museum', name:'National Museum of the Philippines', fullName:'National Museum of the Philippines', description:'Keeping our stories, art and heritage alive.', amount:986964000, category:'Culture & heritage'},
    {id:'pagasa', name:'PAGASA', fullName:'Philippine Atmospheric, Geophysical and Astronomical Services Administration', description:'Watching the weather. Tracking the next typhoon.', amount:2838780000, category:'Weather & climate'},
    {id:'phivolcs', name:'PHIVOLCS', fullName:'Philippine Institute of Volcanology and Seismology', description:'Keeping an eye on earthquakes and volcanoes.', amount:1057033000, category:'Earthquakes & volcanoes'},
    {id:'pshs', name:'Philippine Science High School System', fullName:'Philippine Science High School System', description:'The public science high schools we know as Pisay.', amount:3468029000, category:'Science education'},
    {id:'fnri', name:'Food and Nutrition Research Institute', fullName:'Food and Nutrition Research Institute', description:'Studying what we eat, and how well we eat.', amount:1127241000, category:'Food & nutrition'},
  ],
};

export const editions=[{
 id:'public-service-2026-v1',title:'Public service',date:'2026-11-14',year:2026,sourceType:'GAA',subject:'agency',source:edition.source,sourcePage:edition.sourcePage,
 cards:[
  {id:'nnc',name:'National Nutrition Council',amount:304546000,category:'DOH · Nutrition',art:'nutrition'},
  {id:'museum',name:'National Museum of the Philippines',amount:986964000,category:'Culture & heritage'},
  {id:'fnri',name:'Food and Nutrition Research Institute',amount:1127241000,category:'DOST · Research'},
  {id:'ovp',name:'Office of the Vice-President',amount:889236000,category:'Office of the Vice-President',art:'office'},
  {id:'pagasa',name:'PAGASA',amount:2838780000,category:'Weather & climate'},
 ],
},{
 id:'learning-curve-2026-v1',title:'Learning curve',date:'2026-11-17',year:2026,sourceType:'GAA',subject:'agency',source:edition.source,sourcePage:edition.sourcePage,
 cards:[
  {id:'up',name:'University of the Philippines System',amount:29474779000,category:'State universities & colleges',art:'books'},
  {id:'pshs',name:'Philippine Science High School System',amount:3468029000,category:'DOST · Science education'},
  {id:'sei',name:'Science Education Institute',amount:7599698000,category:'DOST · Science education',art:'scholarship'},
  {id:'pup',name:'Polytechnic University of the Philippines',amount:3793196000,category:'State universities & colleges',art:'university'},
  {id:'museum',name:'National Museum of the Philippines',amount:986964000,category:'Culture & heritage'},
 ],
},{
 id:'food-and-families-2026-v1',title:'Food & families',date:'2026-11-20',year:2026,sourceType:'GAA',subject:'program',source:edition.source,sourcePage:edition.sourcePage,
 cards:[
  {id:'bangun',name:'DSWD BangUN Nutrition Program',amount:160474000,category:'DSWD · BARMM nutrition',art:'nutrition'},
  {id:'dswd-feeding',name:'DSWD Supplementary Feeding Program',amount:9563551000,category:'DSWD · Nutrition',art:'bowl'},
  {id:'school-feeding',name:'DepEd School-Based Feeding Program',amount:25695443000,category:'DepEd · Nutrition',art:'feeding'},
  {id:'family-health',name:'DOH Commodities for Family Health, Immunization, Nutrition and Responsible Parenting',amount:10241198000,category:'DOH · Multiple health purposes',art:'health'},
  {id:'4ps',name:'DSWD Pantawid Pamilyang Pilipino Program',amount:112997044000,category:'DSWD · Conditional cash transfers',art:'family'},
 ],
},{
 id:'when-help-is-needed-2026-v1',title:'When help is needed',date:'2026-11-23',year:2026,sourceType:'GAA',subject:'item',source:edition.source,sourcePage:edition.sourcePage,
 cards:[
  {id:'pagasa',name:'PAGASA',amount:2838780000,category:'Weather & climate'},
  {id:'deped-disasters',name:'DepEd Disaster Preparedness and Response Program',amount:3772006000,category:'DepEd · Disaster preparedness',art:'school'},
  {id:'phivolcs',name:'PHIVOLCS',amount:1057033000,category:'Earthquakes & volcanoes'},
  {id:'dswd-disasters',name:'DSWD Disaster Response and Rehabilitation Program',amount:2186131000,category:'DSWD · Response & rehabilitation',art:'relief'},
  {id:'medical-assistance',name:'DOH Medical Assistance to Indigent and Financially Incapacitated Patients',amount:51647816000,category:'DOH · MAIFIP',art:'health'},
 ],
},{
 id:'care-and-support-2026-v1',title:'Care & support',date:'2026-11-26',year:2026,sourceType:'GAA',subject:'item',source:edition.source,sourcePage:edition.sourcePage,
 cards:[
  {id:'tb-society',name:'DOH Assistance to the Philippine Tuberculosis Society',amount:15360000,category:'DOH · Named recipient assistance',art:'lungs'},
  {id:'cancer',name:'DOH Cancer Assistance Fund',amount:1500000000,category:'DOH · Health',art:'health'},
  {id:'medical-assistance',name:'DOH Medical Assistance to Indigent and Financially Incapacitated Patients',amount:51647816000,category:'DOH · MAIFIP',art:'relief'},
  {id:'bangun',name:'DSWD BangUN Nutrition Program',amount:160474000,category:'DSWD · BARMM nutrition',art:'nutrition'},
  {id:'social-pension',name:'DSWD Social Pension for Indigent Senior Citizens',amount:51864795000,category:'DSWD · Social protection',art:'pension'},
 ],
},edition,{
 id:'everyday-essentials-2026-v1',
 title:'Everyday essentials',
 date:'2026-12-02',
 year:2026,sourceType:'GAA',
 subject:'program',
 source:edition.source,
 sourcePage:edition.sourcePage,
 cards:[
  {id:'school-feeding',name:'DepEd School-Based Feeding Program',amount:25695443000,category:'DepEd · Nutrition',art:'feeding'},
  {id:'dswd-feeding',name:'DSWD Supplementary Feeding Program',amount:9563551000,category:'DSWD · Nutrition',art:'bowl'},
  {id:'cancer',name:'DOH Cancer Assistance Fund',amount:1500000000,category:'DOH · Health',art:'health'},
  {id:'social-pension',name:'DSWD Social Pension for Indigent Senior Citizens',amount:51864795000,category:'DSWD · Social protection',art:'pension'},
  {id:'computers',name:'DepEd Computerization Program',amount:10680275000,category:'DepEd · Education',art:'computer'},
 ],
}];

export function getEdition(id){return editions.find(item=>item.id===id)||editions.at(-1);}
