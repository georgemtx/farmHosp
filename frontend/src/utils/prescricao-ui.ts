export function esc(v: unknown): string { const s=document.createElement('span'); s.textContent=String(v??''); return s.innerHTML.replace(/"/g,'&quot;').replace(/'/g,'&#39;'); }
export const moeda=(v:number)=>new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'}).format(v);
export const erro=(e:unknown)=>e instanceof Error?e.message:'Erro inesperado.';
export const normalizar=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
