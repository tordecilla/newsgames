export function validOrder(cards,order){
 return Array.isArray(order)&&order.length===cards.length&&new Set(order).size===cards.length&&order.every(id=>cards.some(card=>card.id===id));
}
export function correctOrder(cards){return [...cards].sort((a,b)=>b.amount-a.amount).map(card=>card.id);}
export function moveCard(order,id,target){
 const from=order.indexOf(id);
 if(from<0||!Number.isInteger(target)||target<0||target>=order.length)return [...order];
 const next=order.filter(value=>value!==id);next.splice(target,0,id);return next;
}
export function evaluateOrder(cards,order){
 if(!validOrder(cards,order))throw new Error('Arrange all five distinct cards before submitting.');
 const answer=correctOrder(cards),results=order.map((id,i)=>({id,position:i+1,correctPosition:answer.indexOf(id)+1,correct:id===answer[i]}));
 return {answer,results,score:results.filter(r=>r.correct).length};
}
export function restoreState(cards,saved){
 const order=validOrder(cards,saved?.order)?[...saved.order]:cards.map(c=>c.id);
 return {order,submitted:saved?.submitted===true&&validOrder(cards,saved?.order)};
}
