export function describeBudgetSource(puzzle,card){
 const source={...puzzle,...card?.budgetSource};
 if(!Number.isInteger(source.year)||!['GAA','NEP'].includes(source.sourceType))throw new Error('A budget year and source type are required.');
 const enacted=source.sourceType==='GAA';
 return {
  label:`${source.year} ${source.sourceType}`,
  status:enacted?'Enacted':'Proposed',
  title:`${source.year} ${enacted?'General Appropriations Act':'National Expenditure Program'}`,
  verb:enacted?'allocates':'proposes',
  url:source.sourcePage,
  workbook:source.source,
 };
}
