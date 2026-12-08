var e=Object.defineProperty,t=(t,n)=>{let r=Object.setPrototypeOf({},null);for(var i in t)e(r,i,{get:t[i],enumerable:!0});return n&1||e(r,Symbol.toStringTag,{value:`Module`}),n&2?r:Object.preventExtensions(r)};(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var n=null,r={obterUsuario:()=>n?{...n}:null,definirUsuario(e){n={...e},window.dispatchEvent(new Event(`auth:changed`))},limpar(){n=null,window.dispatchEvent(new Event(`auth:changed`))}};`http://localhost:3000/api`.replace(/\/$/,``);var i={async cadastrar(e){return await new Promise(e=>setTimeout(e,600)),{id:1,status:`PENDENTE`,message:`Simulação: solicitação de cadastro recebida.`}},async login(e){throw Error(`Autenticação real indisponível no modo demonstração.`)},async logout(){},async obterSessao(){return null}},a=e=>e.status===`PENDENTE`||e.status===`PARCIALMENTE_DISPENSADA`,o=new class{itens=new Map;leito=``;prescricao=null;enviando=!1;emEnvio(){return this.enviando}definirEnvio(e){this.enviando=e}obterPrescricao(){return this.prescricao}selecionarPrescricao(e){if(this.enviando)throw Error(`Dispensação em processamento.`);if(e&&!a(e))throw Error(`Prescrição indisponível.`);if(this.prescricao?.id!==e?.id)this.itens.clear();else if(e)for(let[t,n]of this.itens){let r=e.medicamentos.flatMap(e=>e.lotes).find(e=>e.id===t);r?n.medicamento={...r}:this.itens.delete(t)}this.prescricao=e,this.leito=e?.paciente.leito??``}limite(e){let t=this.prescricao?.medicamentos.find(t=>t.lotes.some(t=>t.id===e.id));if(!t)return 0;let n=this.listarItens().filter(n=>n.medicamento.id!==e.id&&t.lotes.some(e=>e.id===n.medicamento.id)).reduce((e,t)=>e+t.quantidade,0);return Math.max(0,Math.min(e.estoque,t.quantidade-t.quantidadeDispensada-n))}definirLeito(e){this.leito=this.prescricao?.paciente.leito??e.trim()}obterLeito(){return this.leito}validarMedicamento(e,t){let n=new Date,r=[n.getFullYear(),String(n.getMonth()+1).padStart(2,`0`),String(n.getDate()).padStart(2,`0`)].join(`-`);if(e.validade.slice(0,10)<r||e.status===`VENCIDO`||e.status===`SEM_ESTOQUE`)throw Error(`Não é permitido dispensar medicamentos vencidos.`);if(!Number.isInteger(t)||t<=0)throw Error(`Quantidade inválida.`);if(t>this.limite(e))throw Error(`Estoque insuficiente para ${e.nome}.`)}adicionar(e,t=1){if(this.enviando||!this.prescricao)throw Error(`Selecione uma prescrição disponível na aba Dispensação.`);if(!Number.isInteger(t)||t<=0)throw Error(`Quantidade inválida.`);let n=(this.itens.get(e.id)?.quantidade??0)+t;this.validarMedicamento(e,n),this.itens.set(e.id,{medicamento:{...e},quantidade:n})}atualizarQuantidade(e,t){if(this.enviando)throw Error(`Dispensação em processamento.`);let n=this.itens.get(e);if(!n)throw Error(`Medicamento não encontrado.`);t===0?this.remover(e):(this.validarMedicamento(n.medicamento,t),n.quantidade=t)}remover(e){if(this.enviando)throw Error(`Dispensação em processamento.`);this.itens.delete(e)}listarItens(){return Array.from(this.itens.values()).map(e=>({medicamento:{...e.medicamento},quantidade:e.quantidade}))}calcularSubtotal(e){return Math.round(e.medicamento.preco*100)*e.quantidade/100}calcularTotal(){return this.listarItens().reduce((e,t)=>e+Math.round(t.medicamento.preco*100)*t.quantidade,0)/100}totalUnidades(){return this.listarItens().reduce((e,t)=>e+t.quantidade,0)}estaVazio(){return this.itens.size===0}limpar(){if(this.enviando)throw Error(`Dispensação em processamento.`);this.itens.clear(),this.leito=this.prescricao?.paciente.leito??``}gerarPayload(){if(!this.prescricao||!a(this.prescricao))throw Error(`Selecione uma prescrição disponível.`);if(!this.leito||this.leito.length>30)throw Error(`Informe um leito válido.`);if(this.estaVazio())throw Error(`Adicione pelo menos um medicamento.`);let e=this.listarItens();return e.forEach(e=>{this.validarMedicamento(e.medicamento,e.quantidade)}),{prescricaoId:this.prescricao.id,pacienteId:this.prescricao.paciente.id,leito:this.leito,itens:e.map(e=>({itemPrescricaoId:this.prescricao.medicamentos.find(t=>t.lotes.some(t=>t.id===e.medicamento.id)).id,medicamentoId:e.medicamento.id,quantidade:e.quantidade}))}}},s=`bottom`,c=`right`,l=`left`,u=`auto`,d=[`top`,s,c,l],f=`start`,p=`clippingParents`,m=`viewport`,h=`popper`,g=`reference`,_=d.reduce(function(e,t){return e.concat([t+`-`+f,t+`-end`])},[]),v=[].concat(d,[u]).reduce(function(e,t){return e.concat([t,t+`-`+f,t+`-end`])},[]),y=`beforeRead`,b=`read`,x=`afterRead`,S=`beforeMain`,C=`main`,w=`afterMain`,T=`beforeWrite`,E=`write`,D=`afterWrite`,O=[y,b,x,S,C,w,T,E,D];function k(e){return e?(e.nodeName||``).toLowerCase():null}function A(e){if(e==null)return window;if(e.toString()!==`[object Window]`){var t=e.ownerDocument;return t&&t.defaultView||window}return e}function j(e){return e instanceof A(e).Element||e instanceof Element}function M(e){return e instanceof A(e).HTMLElement||e instanceof HTMLElement}function N(e){return typeof ShadowRoot>`u`?!1:e instanceof A(e).ShadowRoot||e instanceof ShadowRoot}function P(e){var t=e.state;Object.keys(t.elements).forEach(function(e){var n=t.styles[e]||{},r=t.attributes[e]||{},i=t.elements[e];M(i)&&k(i)&&(Object.assign(i.style,n),Object.keys(r).forEach(function(e){var t=r[e];t===!1?i.removeAttribute(e):i.setAttribute(e,t===!0?``:t)}))})}function F(e){var t=e.state,n={popper:{position:t.options.strategy,left:`0`,top:`0`,margin:`0`},arrow:{position:`absolute`},reference:{}};return Object.assign(t.elements.popper.style,n.popper),t.styles=n,t.elements.arrow&&Object.assign(t.elements.arrow.style,n.arrow),function(){Object.keys(t.elements).forEach(function(e){var r=t.elements[e],i=t.attributes[e]||{},a=Object.keys(t.styles.hasOwnProperty(e)?t.styles[e]:n[e]).reduce(function(e,t){return e[t]=``,e},{});M(r)&&k(r)&&(Object.assign(r.style,a),Object.keys(i).forEach(function(e){r.removeAttribute(e)}))})}}var I={name:`applyStyles`,enabled:!0,phase:`write`,fn:P,effect:F,requires:[`computeStyles`]};function L(e){return e.split(`-`)[0]}var ee=Math.max,te=Math.min,R=Math.round;function ne(){var e=navigator.userAgentData;return e!=null&&e.brands&&Array.isArray(e.brands)?e.brands.map(function(e){return e.brand+`/`+e.version}).join(` `):navigator.userAgent}function re(){return!/^((?!chrome|android).)*safari/i.test(ne())}function ie(e,t,n){t===void 0&&(t=!1),n===void 0&&(n=!1);var r=e.getBoundingClientRect(),i=1,a=1;t&&M(e)&&(i=e.offsetWidth>0&&R(r.width)/e.offsetWidth||1,a=e.offsetHeight>0&&R(r.height)/e.offsetHeight||1);var o=(j(e)?A(e):window).visualViewport,s=!re()&&n,c=(r.left+(s&&o?o.offsetLeft:0))/i,l=(r.top+(s&&o?o.offsetTop:0))/a,u=r.width/i,d=r.height/a;return{width:u,height:d,top:l,right:c+u,bottom:l+d,left:c,x:c,y:l}}function ae(e){var t=ie(e),n=e.offsetWidth,r=e.offsetHeight;return Math.abs(t.width-n)<=1&&(n=t.width),Math.abs(t.height-r)<=1&&(r=t.height),{x:e.offsetLeft,y:e.offsetTop,width:n,height:r}}function oe(e,t){var n=t.getRootNode&&t.getRootNode();if(e.contains(t))return!0;if(n&&N(n)){var r=t;do{if(r&&e.isSameNode(r))return!0;r=r.parentNode||r.host}while(r)}return!1}function z(e){return A(e).getComputedStyle(e)}function se(e){return[`table`,`td`,`th`].indexOf(k(e))>=0}function B(e){return((j(e)?e.ownerDocument:e.document)||window.document).documentElement}function ce(e){return k(e)===`html`?e:e.assignedSlot||e.parentNode||(N(e)?e.host:null)||B(e)}function le(e){return!M(e)||z(e).position===`fixed`?null:e.offsetParent}function ue(e){var t=/firefox/i.test(ne());if(/Trident/i.test(ne())&&M(e)&&z(e).position===`fixed`)return null;var n=ce(e);for(N(n)&&(n=n.host);M(n)&&[`html`,`body`].indexOf(k(n))<0;){var r=z(n);if(r.transform!==`none`||r.perspective!==`none`||r.contain===`paint`||[`transform`,`perspective`].indexOf(r.willChange)!==-1||t&&r.willChange===`filter`||t&&r.filter&&r.filter!==`none`)return n;n=n.parentNode}return null}function de(e){for(var t=A(e),n=le(e);n&&se(n)&&z(n).position===`static`;)n=le(n);return n&&(k(n)===`html`||k(n)===`body`&&z(n).position===`static`)?t:n||ue(e)||t}function fe(e){return[`top`,`bottom`].indexOf(e)>=0?`x`:`y`}function pe(e,t,n){return ee(e,te(t,n))}function me(e,t,n){var r=pe(e,t,n);return r>n?n:r}function he(){return{top:0,right:0,bottom:0,left:0}}function ge(e){return Object.assign({},he(),e)}function _e(e,t){return t.reduce(function(t,n){return t[n]=e,t},{})}var ve=function(e,t){return e=typeof e==`function`?e(Object.assign({},t.rects,{placement:t.placement})):e,ge(typeof e==`number`?_e(e,d):e)};function ye(e){var t,n=e.state,r=e.name,i=e.options,a=n.elements.arrow,o=n.modifiersData.popperOffsets,u=L(n.placement),d=fe(u),f=[`left`,`right`].indexOf(u)>=0?`height`:`width`;if(a&&o){var p=ve(i.padding,n),m=ae(a),h=d===`y`?`top`:l,g=d===`y`?s:c,_=n.rects.reference[f]+n.rects.reference[d]-o[d]-n.rects.popper[f],v=o[d]-n.rects.reference[d],y=de(a),b=y?d===`y`?y.clientHeight||0:y.clientWidth||0:0,x=_/2-v/2,S=p[h],C=b-m[f]-p[g],w=b/2-m[f]/2+x,T=pe(S,w,C),E=d;n.modifiersData[r]=(t={},t[E]=T,t.centerOffset=T-w,t)}}function be(e){var t=e.state,n=e.options.element,r=n===void 0?`[data-popper-arrow]`:n;r!=null&&(typeof r==`string`&&(r=t.elements.popper.querySelector(r),!r)||oe(t.elements.popper,r)&&(t.elements.arrow=r))}var xe={name:`arrow`,enabled:!0,phase:`main`,fn:ye,effect:be,requires:[`popperOffsets`],requiresIfExists:[`preventOverflow`]};function Se(e){return e.split(`-`)[1]}var Ce={top:`auto`,right:`auto`,bottom:`auto`,left:`auto`};function we(e,t){var n=e.x,r=e.y,i=t.devicePixelRatio||1;return{x:R(n*i)/i||0,y:R(r*i)/i||0}}function Te(e){var t,n=e.popper,r=e.popperRect,i=e.placement,a=e.variation,o=e.offsets,u=e.position,d=e.gpuAcceleration,f=e.adaptive,p=e.roundOffsets,m=e.isFixed,h=o.x,g=h===void 0?0:h,_=o.y,v=_===void 0?0:_,y=typeof p==`function`?p({x:g,y:v}):{x:g,y:v};g=y.x,v=y.y;var b=o.hasOwnProperty(`x`),x=o.hasOwnProperty(`y`),S=l,C=`top`,w=window;if(f){var T=de(n),E=`clientHeight`,D=`clientWidth`;if(T===A(n)&&(T=B(n),z(T).position!==`static`&&u===`absolute`&&(E=`scrollHeight`,D=`scrollWidth`)),T=T,i===`top`||(i===`left`||i===`right`)&&a===`end`){C=s;var O=m&&T===w&&w.visualViewport?w.visualViewport.height:T[E];v-=O-r.height,v*=d?1:-1}if(i===`left`||(i===`top`||i===`bottom`)&&a===`end`){S=c;var k=m&&T===w&&w.visualViewport?w.visualViewport.width:T[D];g-=k-r.width,g*=d?1:-1}}var j=Object.assign({position:u},f&&Ce),M=p===!0?we({x:g,y:v},A(n)):{x:g,y:v};if(g=M.x,v=M.y,d){var N;return Object.assign({},j,(N={},N[C]=x?`0`:``,N[S]=b?`0`:``,N.transform=(w.devicePixelRatio||1)<=1?`translate(`+g+`px, `+v+`px)`:`translate3d(`+g+`px, `+v+`px, 0)`,N))}return Object.assign({},j,(t={},t[C]=x?v+`px`:``,t[S]=b?g+`px`:``,t.transform=``,t))}function Ee(e){var t=e.state,n=e.options,r=n.gpuAcceleration,i=r===void 0||r,a=n.adaptive,o=a===void 0||a,s=n.roundOffsets,c=s===void 0||s,l={placement:L(t.placement),variation:Se(t.placement),popper:t.elements.popper,popperRect:t.rects.popper,gpuAcceleration:i,isFixed:t.options.strategy===`fixed`};t.modifiersData.popperOffsets!=null&&(t.styles.popper=Object.assign({},t.styles.popper,Te(Object.assign({},l,{offsets:t.modifiersData.popperOffsets,position:t.options.strategy,adaptive:o,roundOffsets:c})))),t.modifiersData.arrow!=null&&(t.styles.arrow=Object.assign({},t.styles.arrow,Te(Object.assign({},l,{offsets:t.modifiersData.arrow,position:`absolute`,adaptive:!1,roundOffsets:c})))),t.attributes.popper=Object.assign({},t.attributes.popper,{"data-popper-placement":t.placement})}var De={name:`computeStyles`,enabled:!0,phase:`beforeWrite`,fn:Ee,data:{}},Oe={passive:!0};function ke(e){var t=e.state,n=e.instance,r=e.options,i=r.scroll,a=i===void 0||i,o=r.resize,s=o===void 0||o,c=A(t.elements.popper),l=[].concat(t.scrollParents.reference,t.scrollParents.popper);return a&&l.forEach(function(e){e.addEventListener(`scroll`,n.update,Oe)}),s&&c.addEventListener(`resize`,n.update,Oe),function(){a&&l.forEach(function(e){e.removeEventListener(`scroll`,n.update,Oe)}),s&&c.removeEventListener(`resize`,n.update,Oe)}}var Ae={name:`eventListeners`,enabled:!0,phase:`write`,fn:function(){},effect:ke,data:{}},je={left:`right`,right:`left`,bottom:`top`,top:`bottom`};function Me(e){return e.replace(/left|right|bottom|top/g,function(e){return je[e]})}var Ne={start:`end`,end:`start`};function Pe(e){return e.replace(/start|end/g,function(e){return Ne[e]})}function Fe(e){var t=A(e);return{scrollLeft:t.pageXOffset,scrollTop:t.pageYOffset}}function Ie(e){return ie(B(e)).left+Fe(e).scrollLeft}function Le(e,t){var n=A(e),r=B(e),i=n.visualViewport,a=r.clientWidth,o=r.clientHeight,s=0,c=0;if(i){a=i.width,o=i.height;var l=re();(l||!l&&t===`fixed`)&&(s=i.offsetLeft,c=i.offsetTop)}return{width:a,height:o,x:s+Ie(e),y:c}}function Re(e){var t=B(e),n=Fe(e),r=e.ownerDocument?.body,i=ee(t.scrollWidth,t.clientWidth,r?r.scrollWidth:0,r?r.clientWidth:0),a=ee(t.scrollHeight,t.clientHeight,r?r.scrollHeight:0,r?r.clientHeight:0),o=-n.scrollLeft+Ie(e),s=-n.scrollTop;return z(r||t).direction===`rtl`&&(o+=ee(t.clientWidth,r?r.clientWidth:0)-i),{width:i,height:a,x:o,y:s}}function ze(e){var t=z(e),n=t.overflow,r=t.overflowX,i=t.overflowY;return/auto|scroll|overlay|hidden/.test(n+i+r)}function Be(e){return[`html`,`body`,`#document`].indexOf(k(e))>=0?e.ownerDocument.body:M(e)&&ze(e)?e:Be(ce(e))}function Ve(e,t){t===void 0&&(t=[]);var n=Be(e),r=n===e.ownerDocument?.body,i=A(n),a=r?[i].concat(i.visualViewport||[],ze(n)?n:[]):n,o=t.concat(a);return r?o:o.concat(Ve(ce(a)))}function He(e){return Object.assign({},e,{left:e.x,top:e.y,right:e.x+e.width,bottom:e.y+e.height})}function Ue(e,t){var n=ie(e,!1,t===`fixed`);return n.top+=e.clientTop,n.left+=e.clientLeft,n.bottom=n.top+e.clientHeight,n.right=n.left+e.clientWidth,n.width=e.clientWidth,n.height=e.clientHeight,n.x=n.left,n.y=n.top,n}function We(e,t,n){return t===`viewport`?He(Le(e,n)):j(t)?Ue(t,n):He(Re(B(e)))}function Ge(e){var t=Ve(ce(e)),n=[`absolute`,`fixed`].indexOf(z(e).position)>=0&&M(e)?de(e):e;return j(n)?t.filter(function(e){return j(e)&&oe(e,n)&&k(e)!==`body`}):[]}function Ke(e,t,n,r){var i=t===`clippingParents`?Ge(e):[].concat(t),a=[].concat(i,[n]),o=a[0],s=a.reduce(function(t,n){var i=We(e,n,r);return t.top=ee(i.top,t.top),t.right=te(i.right,t.right),t.bottom=te(i.bottom,t.bottom),t.left=ee(i.left,t.left),t},We(e,o,r));return s.width=s.right-s.left,s.height=s.bottom-s.top,s.x=s.left,s.y=s.top,s}function qe(e){var t=e.reference,n=e.element,r=e.placement,i=r?L(r):null,a=r?Se(r):null,o=t.x+t.width/2-n.width/2,u=t.y+t.height/2-n.height/2,d;switch(i){case`top`:d={x:o,y:t.y-n.height};break;case s:d={x:o,y:t.y+t.height};break;case c:d={x:t.x+t.width,y:u};break;case l:d={x:t.x-n.width,y:u};break;default:d={x:t.x,y:t.y}}var p=i?fe(i):null;if(p!=null){var m=p===`y`?`height`:`width`;switch(a){case f:d[p]=d[p]-(t[m]/2-n[m]/2);break;case`end`:d[p]=d[p]+(t[m]/2-n[m]/2)}}return d}function Je(e,t){t===void 0&&(t={});var n=t,r=n.placement,i=r===void 0?e.placement:r,a=n.strategy,o=a===void 0?e.strategy:a,s=n.boundary,c=s===void 0?p:s,l=n.rootBoundary,u=l===void 0?m:l,f=n.elementContext,_=f===void 0?h:f,v=n.altBoundary,y=v!==void 0&&v,b=n.padding,x=b===void 0?0:b,S=ge(typeof x==`number`?_e(x,d):x),C=_===`popper`?g:h,w=e.rects.popper,T=e.elements[y?C:_],E=Ke(j(T)?T:T.contextElement||B(e.elements.popper),c,u,o),D=ie(e.elements.reference),O=qe({reference:D,element:w,strategy:`absolute`,placement:i}),k=He(Object.assign({},w,O)),A=_===`popper`?k:D,M={top:E.top-A.top+S.top,bottom:A.bottom-E.bottom+S.bottom,left:E.left-A.left+S.left,right:A.right-E.right+S.right},N=e.modifiersData.offset;if(_===`popper`&&N){var P=N[i];Object.keys(M).forEach(function(e){var t=[`right`,`bottom`].indexOf(e)>=0?1:-1,n=[`top`,`bottom`].indexOf(e)>=0?`y`:`x`;M[e]+=P[n]*t})}return M}function Ye(e,t){t===void 0&&(t={});var n=t,r=n.placement,i=n.boundary,a=n.rootBoundary,o=n.padding,s=n.flipVariations,c=n.allowedAutoPlacements,l=c===void 0?v:c,u=Se(r),f=u?s?_:_.filter(function(e){return Se(e)===u}):d,p=f.filter(function(e){return l.indexOf(e)>=0});p.length===0&&(p=f);var m=p.reduce(function(t,n){return t[n]=Je(e,{placement:n,boundary:i,rootBoundary:a,padding:o})[L(n)],t},{});return Object.keys(m).sort(function(e,t){return m[e]-m[t]})}function Xe(e){if(L(e)===`auto`)return[];var t=Me(e);return[Pe(e),t,Pe(t)]}function Ze(e){var t=e.state,n=e.options,r=e.name;if(!t.modifiersData[r]._skip){for(var i=n.mainAxis,a=i===void 0||i,o=n.altAxis,u=o===void 0||o,d=n.fallbackPlacements,p=n.padding,m=n.boundary,h=n.rootBoundary,g=n.altBoundary,_=n.flipVariations,v=_===void 0||_,y=n.allowedAutoPlacements,b=t.options.placement,x=L(b)===b,S=d||(x||!v?[Me(b)]:Xe(b)),C=[b].concat(S).reduce(function(e,n){return e.concat(L(n)===`auto`?Ye(t,{placement:n,boundary:m,rootBoundary:h,padding:p,flipVariations:v,allowedAutoPlacements:y}):n)},[]),w=t.rects.reference,T=t.rects.popper,E=new Map,D=!0,O=C[0],k=0;k<C.length;k++){var A=C[k],j=L(A),M=Se(A)===f,N=[`top`,s].indexOf(j)>=0,P=N?`width`:`height`,F=Je(t,{placement:A,boundary:m,rootBoundary:h,altBoundary:g,padding:p}),I=N?M?c:l:M?s:`top`;w[P]>T[P]&&(I=Me(I));var ee=Me(I),te=[];if(a&&te.push(F[j]<=0),u&&te.push(F[I]<=0,F[ee]<=0),te.every(function(e){return e})){O=A,D=!1;break}E.set(A,te)}if(D)for(var R=v?3:1,ne=function(e){var t=C.find(function(t){var n=E.get(t);if(n)return n.slice(0,e).every(function(e){return e})});if(t)return O=t,`break`},re=R;re>0&&ne(re)!==`break`;re--);t.placement!==O&&(t.modifiersData[r]._skip=!0,t.placement=O,t.reset=!0)}}var Qe={name:`flip`,enabled:!0,phase:`main`,fn:Ze,requiresIfExists:[`offset`],data:{_skip:!1}};function $e(e,t,n){return n===void 0&&(n={x:0,y:0}),{top:e.top-t.height-n.y,right:e.right-t.width+n.x,bottom:e.bottom-t.height+n.y,left:e.left-t.width-n.x}}function et(e){return[`top`,c,s,l].some(function(t){return e[t]>=0})}function tt(e){var t=e.state,n=e.name,r=t.rects.reference,i=t.rects.popper,a=t.modifiersData.preventOverflow,o=Je(t,{elementContext:`reference`}),s=Je(t,{altBoundary:!0}),c=$e(o,r),l=$e(s,i,a),u=et(c),d=et(l);t.modifiersData[n]={referenceClippingOffsets:c,popperEscapeOffsets:l,isReferenceHidden:u,hasPopperEscaped:d},t.attributes.popper=Object.assign({},t.attributes.popper,{"data-popper-reference-hidden":u,"data-popper-escaped":d})}var nt={name:`hide`,enabled:!0,phase:`main`,requiresIfExists:[`preventOverflow`],fn:tt};function rt(e,t,n){var r=L(e),i=[`left`,`top`].indexOf(r)>=0?-1:1,a=typeof n==`function`?n(Object.assign({},t,{placement:e})):n,o=a[0],s=a[1];return o||=0,s=(s||0)*i,[`left`,`right`].indexOf(r)>=0?{x:s,y:o}:{x:o,y:s}}function it(e){var t=e.state,n=e.options,r=e.name,i=n.offset,a=i===void 0?[0,0]:i,o=v.reduce(function(e,n){return e[n]=rt(n,t.rects,a),e},{}),s=o[t.placement],c=s.x,l=s.y;t.modifiersData.popperOffsets!=null&&(t.modifiersData.popperOffsets.x+=c,t.modifiersData.popperOffsets.y+=l),t.modifiersData[r]=o}var at={name:`offset`,enabled:!0,phase:`main`,requires:[`popperOffsets`],fn:it};function ot(e){var t=e.state,n=e.name;t.modifiersData[n]=qe({reference:t.rects.reference,element:t.rects.popper,strategy:`absolute`,placement:t.placement})}var st={name:`popperOffsets`,enabled:!0,phase:`read`,fn:ot,data:{}};function ct(e){return e===`x`?`y`:`x`}function lt(e){var t=e.state,n=e.options,r=e.name,i=n.mainAxis,a=i===void 0||i,o=n.altAxis,u=o!==void 0&&o,d=n.boundary,f=n.rootBoundary,p=n.altBoundary,m=n.padding,h=n.tether,g=h===void 0||h,_=n.tetherOffset,v=_===void 0?0:_,y=Je(t,{boundary:d,rootBoundary:f,padding:m,altBoundary:p}),b=L(t.placement),x=Se(t.placement),S=!x,C=fe(b),w=ct(C),T=t.modifiersData.popperOffsets,E=t.rects.reference,D=t.rects.popper,O=typeof v==`function`?v(Object.assign({},t.rects,{placement:t.placement})):v,k=typeof O==`number`?{mainAxis:O,altAxis:O}:Object.assign({mainAxis:0,altAxis:0},O),A=t.modifiersData.offset?t.modifiersData.offset[t.placement]:null,j={x:0,y:0};if(T){if(a){var M=C===`y`?`top`:l,N=C===`y`?s:c,P=C===`y`?`height`:`width`,F=T[C],I=F+y[M],R=F-y[N],ne=g?-D[P]/2:0,re=x===`start`?E[P]:D[P],ie=x===`start`?-D[P]:-E[P],oe=t.elements.arrow,z=g&&oe?ae(oe):{width:0,height:0},se=t.modifiersData[`arrow#persistent`]?t.modifiersData[`arrow#persistent`].padding:he(),B=se[M],ce=se[N],le=pe(0,E[P],z[P]),ue=S?E[P]/2-ne-le-B-k.mainAxis:re-le-B-k.mainAxis,ge=S?-E[P]/2+ne+le+ce+k.mainAxis:ie+le+ce+k.mainAxis,_e=t.elements.arrow&&de(t.elements.arrow),ve=_e?C===`y`?_e.clientTop||0:_e.clientLeft||0:0,ye=A?.[C]??0,be=F+ue-ye-ve,xe=F+ge-ye,Ce=pe(g?te(I,be):I,F,g?ee(R,xe):R);T[C]=Ce,j[C]=Ce-F}if(u){var we=C===`x`?`top`:l,Te=C===`x`?s:c,Ee=T[w],De=w===`y`?`height`:`width`,Oe=Ee+y[we],ke=Ee-y[Te],Ae=[`top`,l].indexOf(b)!==-1,je=A?.[w]??0,Me=Ae?Oe:Ee-E[De]-D[De]-je+k.altAxis,Ne=Ae?Ee+E[De]+D[De]-je-k.altAxis:ke,Pe=g&&Ae?me(Me,Ee,Ne):pe(g?Me:Oe,Ee,g?Ne:ke);T[w]=Pe,j[w]=Pe-Ee}t.modifiersData[r]=j}}var ut={name:`preventOverflow`,enabled:!0,phase:`main`,fn:lt,requiresIfExists:[`offset`]};function dt(e){return{scrollLeft:e.scrollLeft,scrollTop:e.scrollTop}}function ft(e){return e===A(e)||!M(e)?Fe(e):dt(e)}function pt(e){var t=e.getBoundingClientRect(),n=R(t.width)/e.offsetWidth||1,r=R(t.height)/e.offsetHeight||1;return n!==1||r!==1}function mt(e,t,n){n===void 0&&(n=!1);var r=M(t),i=M(t)&&pt(t),a=B(t),o=ie(e,i,n),s={scrollLeft:0,scrollTop:0},c={x:0,y:0};return(r||!r&&!n)&&((k(t)!==`body`||ze(a))&&(s=ft(t)),M(t)?(c=ie(t,!0),c.x+=t.clientLeft,c.y+=t.clientTop):a&&(c.x=Ie(a))),{x:o.left+s.scrollLeft-c.x,y:o.top+s.scrollTop-c.y,width:o.width,height:o.height}}function ht(e){var t=new Map,n=new Set,r=[];e.forEach(function(e){t.set(e.name,e)});function i(e){n.add(e.name),[].concat(e.requires||[],e.requiresIfExists||[]).forEach(function(e){if(!n.has(e)){var r=t.get(e);r&&i(r)}}),r.push(e)}return e.forEach(function(e){n.has(e.name)||i(e)}),r}function gt(e){var t=ht(e);return O.reduce(function(e,n){return e.concat(t.filter(function(e){return e.phase===n}))},[])}function _t(e){var t;return function(){return t||=new Promise(function(n){Promise.resolve().then(function(){t=void 0,n(e())})}),t}}function vt(e){var t=e.reduce(function(e,t){var n=e[t.name];return e[t.name]=n?Object.assign({},n,t,{options:Object.assign({},n.options,t.options),data:Object.assign({},n.data,t.data)}):t,e},{});return Object.keys(t).map(function(e){return t[e]})}var yt={placement:`bottom`,modifiers:[],strategy:`absolute`};function bt(){return![...arguments].some(function(e){return!(e&&typeof e.getBoundingClientRect==`function`)})}function xt(e){e===void 0&&(e={});var t=e,n=t.defaultModifiers,r=n===void 0?[]:n,i=t.defaultOptions,a=i===void 0?yt:i;return function(e,t,n){n===void 0&&(n=a);var i={placement:`bottom`,orderedModifiers:[],options:Object.assign({},yt,a),modifiersData:{},elements:{reference:e,popper:t},attributes:{},styles:{}},o=[],s=!1,c={state:i,setOptions:function(n){var o=typeof n==`function`?n(i.options):n;u(),i.options=Object.assign({},a,i.options,o),i.scrollParents={reference:j(e)?Ve(e):e.contextElement?Ve(e.contextElement):[],popper:Ve(t)};var s=gt(vt([].concat(r,i.options.modifiers)));return i.orderedModifiers=s.filter(function(e){return e.enabled}),l(),c.update()},forceUpdate:function(){if(!s){var e=i.elements,t=e.reference,n=e.popper;if(bt(t,n)){i.rects={reference:mt(t,de(n),i.options.strategy===`fixed`),popper:ae(n)},i.reset=!1,i.placement=i.options.placement,i.orderedModifiers.forEach(function(e){return i.modifiersData[e.name]=Object.assign({},e.data)});for(var r=0;r<i.orderedModifiers.length;r++)if(i.reset===!0)i.reset=!1,r=-1;else{var a=i.orderedModifiers[r],o=a.fn,l=a.options,u=l===void 0?{}:l,d=a.name;typeof o==`function`&&(i=o({state:i,options:u,name:d,instance:c})||i)}}}},update:_t(function(){return new Promise(function(e){c.forceUpdate(),e(i)})}),destroy:function(){u(),s=!0}};if(!bt(e,t))return c;c.setOptions(n).then(function(e){!s&&n.onFirstUpdate&&n.onFirstUpdate(e)});function l(){i.orderedModifiers.forEach(function(e){var t=e.name,n=e.options,r=n===void 0?{}:n,a=e.effect;if(typeof a==`function`){var s=a({state:i,name:t,instance:c,options:r});o.push(s||function(){})}})}function u(){o.forEach(function(e){return e()}),o=[]}return c}}var St=xt(),Ct=xt({defaultModifiers:[Ae,st,De,I]}),wt=xt({defaultModifiers:[Ae,st,De,I,at,Qe,ut,xe,nt]}),Tt=t({afterMain:()=>w,afterRead:()=>x,afterWrite:()=>D,applyStyles:()=>I,arrow:()=>xe,auto:()=>u,basePlacements:()=>d,beforeMain:()=>S,beforeRead:()=>y,beforeWrite:()=>T,bottom:()=>s,clippingParents:()=>p,computeStyles:()=>De,createPopper:()=>wt,createPopperBase:()=>St,createPopperLite:()=>Ct,detectOverflow:()=>Je,end:()=>`end`,eventListeners:()=>Ae,flip:()=>Qe,hide:()=>nt,left:()=>l,main:()=>C,modifierPhases:()=>O,offset:()=>at,placements:()=>v,popper:()=>h,popperGenerator:()=>xt,popperOffsets:()=>st,preventOverflow:()=>ut,read:()=>b,reference:()=>g,right:()=>c,start:()=>f,top:()=>`top`,variationPlacements:()=>_,viewport:()=>m,write:()=>E}),Et=new Map,Dt={set(e,t,n){Et.has(e)||Et.set(e,new Map);let r=Et.get(e);!r.has(t)&&r.size!==0?console.error(`Bootstrap doesn't allow more than one instance per element. Bound instance: ${Array.from(r.keys())[0]}.`):r.set(t,n)},get(e,t){return Et.has(e)&&Et.get(e).get(t)||null},remove(e,t){if(!Et.has(e))return;let n=Et.get(e);n.delete(t),n.size===0&&Et.delete(e)}},Ot=1e6,kt=1e3,At=`transitionend`,jt=e=>(e&&window.CSS&&window.CSS.escape&&(e=e.replace(/#([^\s"#']+)/g,(e,t)=>`#${CSS.escape(t)}`)),e),Mt=e=>e==null?`${e}`:Object.prototype.toString.call(e).match(/\s([a-z]+)/i)[1].toLowerCase(),Nt=e=>{do e+=Math.floor(Math.random()*Ot);while(document.getElementById(e));return e},Pt=e=>{if(!e)return 0;let{transitionDuration:t,transitionDelay:n}=window.getComputedStyle(e);return!Number.parseFloat(t)&&!Number.parseFloat(n)?0:(t=t.split(`,`)[0],n=n.split(`,`)[0],(Number.parseFloat(t)+Number.parseFloat(n))*kt)},Ft=e=>{e.dispatchEvent(new Event(At))},V=e=>!e||typeof e!=`object`?!1:(e.jquery!==void 0&&(e=e[0]),e.nodeType!==void 0),It=e=>V(e)?e.jquery?e[0]:e:typeof e==`string`&&e.length>0?document.querySelector(jt(e)):null,Lt=e=>{if(!V(e)||e.getClientRects().length===0)return!1;let t=getComputedStyle(e).getPropertyValue(`visibility`)===`visible`,n=e.closest(`details:not([open])`);if(!n)return t;if(n!==e){let t=e.closest(`summary`);if(t&&t.parentNode!==n||t===null)return!1}return t},Rt=e=>!e||e.nodeType!==Node.ELEMENT_NODE||e.classList.contains(`disabled`)?!0:e.disabled===void 0?e.hasAttribute(`disabled`)&&e.getAttribute(`disabled`)!==`false`:e.disabled,zt=e=>{if(!document.documentElement.attachShadow)return null;if(typeof e.getRootNode==`function`){let t=e.getRootNode();return t instanceof ShadowRoot?t:null}return e instanceof ShadowRoot?e:e.parentNode?zt(e.parentNode):null},Bt=()=>{},Vt=e=>{e.offsetHeight},Ht=()=>window.jQuery&&!document.body.hasAttribute(`data-bs-no-jquery`)?window.jQuery:null,Ut=[],Wt=e=>{document.readyState===`loading`?(Ut.length||document.addEventListener(`DOMContentLoaded`,()=>{for(let e of Ut)e()}),Ut.push(e)):e()},H=()=>document.documentElement.dir===`rtl`,U=e=>{Wt(()=>{let t=Ht();if(t){let n=e.NAME,r=t.fn[n];t.fn[n]=e.jQueryInterface,t.fn[n].Constructor=e,t.fn[n].noConflict=()=>(t.fn[n]=r,e.jQueryInterface)}})},W=(e,t=[],n=e)=>typeof e==`function`?e.call(...t):n,Gt=(e,t,n=!0)=>{if(!n){W(e);return}let r=Pt(t)+5,i=!1,a=({target:n})=>{n===t&&(i=!0,t.removeEventListener(At,a),W(e))};t.addEventListener(At,a),setTimeout(()=>{i||Ft(t)},r)},Kt=(e,t,n,r)=>{let i=e.length,a=e.indexOf(t);return a===-1?!n&&r?e[i-1]:e[0]:(a+=n?1:-1,r&&(a=(a+i)%i),e[Math.max(0,Math.min(a,i-1))])},qt=/[^.]*(?=\..*)\.|.*/,Jt=/\..*/,Yt=/::\d+$/,Xt={},Zt=1,Qt={mouseenter:`mouseover`,mouseleave:`mouseout`},$t=new Set(`click.dblclick.mouseup.mousedown.contextmenu.mousewheel.DOMMouseScroll.mouseover.mouseout.mousemove.selectstart.selectend.keydown.keypress.keyup.orientationchange.touchstart.touchmove.touchend.touchcancel.pointerdown.pointermove.pointerup.pointerleave.pointercancel.gesturestart.gesturechange.gestureend.focus.blur.change.reset.select.submit.focusin.focusout.load.unload.beforeunload.resize.move.DOMContentLoaded.readystatechange.error.abort.scroll`.split(`.`));function en(e,t){return t&&`${t}::${Zt++}`||e.uidEvent||Zt++}function tn(e){let t=en(e);return e.uidEvent=t,Xt[t]=Xt[t]||{},Xt[t]}function nn(e,t){return function n(r){return dn(r,{delegateTarget:e}),n.oneOff&&G.off(e,r.type,t),t.apply(e,[r])}}function rn(e,t,n){return function r(i){let a=e.querySelectorAll(t);for(let{target:o}=i;o&&o!==this;o=o.parentNode)for(let s of a)if(s===o)return dn(i,{delegateTarget:o}),r.oneOff&&G.off(e,i.type,t,n),n.apply(o,[i])}}function an(e,t,n=null){return Object.values(e).find(e=>e.callable===t&&e.delegationSelector===n)}function on(e,t,n){let r=typeof t==`string`,i=r?n:t||n,a=un(e);return $t.has(a)||(a=e),[r,i,a]}function sn(e,t,n,r,i){if(typeof t!=`string`||!e)return;let[a,o,s]=on(t,n,r);t in Qt&&(o=(e=>function(t){if(!t.relatedTarget||t.relatedTarget!==t.delegateTarget&&!t.delegateTarget.contains(t.relatedTarget))return e.call(this,t)})(o));let c=tn(e),l=c[s]||(c[s]={}),u=an(l,o,a?n:null);if(u){u.oneOff=u.oneOff&&i;return}let d=en(o,t.replace(qt,``)),f=a?rn(e,n,o):nn(e,o);f.delegationSelector=a?n:null,f.callable=o,f.oneOff=i,f.uidEvent=d,l[d]=f,e.addEventListener(s,f,a)}function cn(e,t,n,r,i){let a=an(t[n],r,i);a&&(e.removeEventListener(n,a,!!i),delete t[n][a.uidEvent])}function ln(e,t,n,r){let i=t[n]||{};for(let[a,o]of Object.entries(i))a.includes(r)&&cn(e,t,n,o.callable,o.delegationSelector)}function un(e){return e=e.replace(Jt,``),Qt[e]||e}var G={on(e,t,n,r){sn(e,t,n,r,!1)},one(e,t,n,r){sn(e,t,n,r,!0)},off(e,t,n,r){if(typeof t!=`string`||!e)return;let[i,a,o]=on(t,n,r),s=o!==t,c=tn(e),l=c[o]||{},u=t.startsWith(`.`);if(a!==void 0){if(!Object.keys(l).length)return;cn(e,c,o,a,i?n:null)}else{if(u)for(let n of Object.keys(c))ln(e,c,n,t.slice(1));for(let[n,r]of Object.entries(l)){let i=n.replace(Yt,``);(!s||t.includes(i))&&cn(e,c,o,r.callable,r.delegationSelector)}}},trigger(e,t,n){if(typeof t!=`string`||!e)return null;let r=Ht(),i=t!==un(t),a=null,o=!0,s=!0,c=!1;i&&r&&(a=r.Event(t,n),r(e).trigger(a),o=!a.isPropagationStopped(),s=!a.isImmediatePropagationStopped(),c=a.isDefaultPrevented());let l=dn(new Event(t,{bubbles:o,cancelable:!0}),n);return c&&l.preventDefault(),s&&e.dispatchEvent(l),l.defaultPrevented&&a&&a.preventDefault(),l}};function dn(e,t={}){for(let[n,r]of Object.entries(t))try{e[n]=r}catch{Object.defineProperty(e,n,{configurable:!0,get(){return r}})}return e}function fn(e){if(e===`true`)return!0;if(e===`false`)return!1;if(e===Number(e).toString())return Number(e);if(e===``||e===`null`)return null;if(typeof e!=`string`)return e;try{return JSON.parse(decodeURIComponent(e))}catch{return e}}function pn(e){return e.replace(/[A-Z]/g,e=>`-${e.toLowerCase()}`)}var K={setDataAttribute(e,t,n){e.setAttribute(`data-bs-${pn(t)}`,n)},removeDataAttribute(e,t){e.removeAttribute(`data-bs-${pn(t)}`)},getDataAttributes(e){if(!e)return{};let t={},n=Object.keys(e.dataset).filter(e=>e.startsWith(`bs`)&&!e.startsWith(`bsConfig`));for(let r of n){let n=r.replace(/^bs/,``);n=n.charAt(0).toLowerCase()+n.slice(1),t[n]=fn(e.dataset[r])}return t},getDataAttribute(e,t){return fn(e.getAttribute(`data-bs-${pn(t)}`))}},mn=class{static get Default(){return{}}static get DefaultType(){return{}}static get NAME(){throw Error(`You have to implement the static method "NAME", for each component!`)}_getConfig(e){return e=this._mergeConfigObj(e),e=this._configAfterMerge(e),this._typeCheckConfig(e),e}_configAfterMerge(e){return e}_mergeConfigObj(e,t){let n=V(t)?K.getDataAttribute(t,`config`):{};return{...this.constructor.Default,...typeof n==`object`?n:{},...V(t)?K.getDataAttributes(t):{},...typeof e==`object`?e:{}}}_typeCheckConfig(e,t=this.constructor.DefaultType){for(let[n,r]of Object.entries(t)){let t=e[n],i=V(t)?`element`:Mt(t);if(!new RegExp(r).test(i))throw TypeError(`${this.constructor.NAME.toUpperCase()}: Option "${n}" provided type "${i}" but expected type "${r}".`)}}},hn=`5.3.9`,q=class extends mn{constructor(e,t){super(),e=It(e),e&&(this._element=e,this._config=this._getConfig(t),Dt.set(this._element,this.constructor.DATA_KEY,this))}dispose(){Dt.remove(this._element,this.constructor.DATA_KEY),G.off(this._element,this.constructor.EVENT_KEY);for(let e of Object.getOwnPropertyNames(this))this[e]=null}_queueCallback(e,t,n=!0){Gt(e,t,n)}_getConfig(e){return e=this._mergeConfigObj(e,this._element),e=this._configAfterMerge(e),this._typeCheckConfig(e),e}static getInstance(e){return Dt.get(It(e),this.DATA_KEY)}static getOrCreateInstance(e,t={}){return this.getInstance(e)||new this(e,typeof t==`object`?t:null)}static get VERSION(){return hn}static get DATA_KEY(){return`bs.${this.NAME}`}static get EVENT_KEY(){return`.${this.DATA_KEY}`}static eventName(e){return`${e}${this.EVENT_KEY}`}},gn=e=>{let t=e.getAttribute(`data-bs-target`);if(!t||t===`#`){let n=e.getAttribute(`href`);if(!n||!n.includes(`#`)&&!n.startsWith(`.`))return null;n.includes(`#`)&&!n.startsWith(`#`)&&(n=`#${n.split(`#`)[1]}`),t=n&&n!==`#`?n.trim():null}return t?t.split(`,`).map(e=>jt(e)).join(`,`):null},J={find(e,t=document.documentElement){return[].concat(...Element.prototype.querySelectorAll.call(t,e))},findOne(e,t=document.documentElement){return Element.prototype.querySelector.call(t,e)},children(e,t){return[].concat(...e.children).filter(e=>e.matches(t))},parents(e,t){let n=[],r=e.parentNode.closest(t);for(;r;)n.push(r),r=r.parentNode.closest(t);return n},prev(e,t){let n=e.previousElementSibling;for(;n;){if(n.matches(t))return[n];n=n.previousElementSibling}return[]},next(e,t){let n=e.nextElementSibling;for(;n;){if(n.matches(t))return[n];n=n.nextElementSibling}return[]},focusableChildren(e){let t=[`a`,`button`,`input`,`textarea`,`select`,`details`,`[tabindex]`,`[contenteditable="true"]`].map(e=>`${e}:not([tabindex^="-"])`).join(`,`);return this.find(t,e).filter(e=>!Rt(e)&&Lt(e))},getSelectorFromElement(e){let t=gn(e);return t&&J.findOne(t)?t:null},getElementFromSelector(e){let t=gn(e);return t?J.findOne(t):null},getMultipleElementsFromSelector(e){let t=gn(e);return t?J.find(t):[]}},_n=(e,t=`hide`)=>{let n=`click.dismiss${e.EVENT_KEY}`,r=e.NAME;G.on(document,n,`[data-bs-dismiss="${r}"]`,function(n){if([`A`,`AREA`].includes(this.tagName)&&n.preventDefault(),Rt(this))return;let i=J.getElementFromSelector(this)||this.closest(`.${r}`);e.getOrCreateInstance(i)[t]()})},vn=`alert`,yn=`.bs.alert`,bn=`close${yn}`,xn=`closed${yn}`,Sn=`fade`,Cn=`show`,wn=class e extends q{static get NAME(){return vn}close(){if(G.trigger(this._element,bn).defaultPrevented)return;this._element.classList.remove(Cn);let e=this._element.classList.contains(Sn);this._queueCallback(()=>this._destroyElement(),this._element,e)}_destroyElement(){this._element.remove(),G.trigger(this._element,xn),this.dispose()}static jQueryInterface(t){return this.each(function(){let n=e.getOrCreateInstance(this);if(typeof t==`string`){if(n[t]===void 0||t.startsWith(`_`)||t===`constructor`)throw TypeError(`No method named "${t}"`);n[t](this)}})}};_n(wn,`close`),U(wn);var Tn=`button`,En=`.bs.button`,Dn=`.data-api`,On=`active`,kn=`[data-bs-toggle="button"]`,An=`click${En}${Dn}`,jn=class e extends q{static get NAME(){return Tn}toggle(){this._element.setAttribute(`aria-pressed`,this._element.classList.toggle(On))}static jQueryInterface(t){return this.each(function(){let n=e.getOrCreateInstance(this);t===`toggle`&&n[t]()})}};G.on(document,An,kn,e=>{e.preventDefault();let t=e.target.closest(kn);jn.getOrCreateInstance(t).toggle()}),U(jn);var Mn=`swipe`,Nn=`.bs.swipe`,Pn=`touchstart${Nn}`,Fn=`touchmove${Nn}`,In=`touchend${Nn}`,Ln=`pointerdown${Nn}`,Rn=`pointerup${Nn}`,zn=`touch`,Bn=`pen`,Vn=`pointer-event`,Hn=40,Un={endCallback:null,leftCallback:null,rightCallback:null},Wn={endCallback:`(function|null)`,leftCallback:`(function|null)`,rightCallback:`(function|null)`},Gn=class e extends mn{constructor(t,n){super(),this._element=t,t&&e.isSupported()&&(this._config=this._getConfig(n),this._startX=0,this._deltaX=0,this._supportPointerEvents=!!window.PointerEvent,this._initEvents())}static get Default(){return Un}static get DefaultType(){return Wn}static get NAME(){return Mn}dispose(){G.off(this._element,Nn)}_start(e){this._deltaX=0,this._supportPointerEvents?this._eventIsPointerPenTouch(e)&&(this._startX=e.clientX):this._startX=e.touches[0].clientX}_end(e){this._eventIsPointerPenTouch(e)&&(this._deltaX=e.clientX-this._startX),this._handleSwipe(),W(this._config.endCallback)}_move(e){this._deltaX=e.touches&&e.touches.length>1?0:e.touches[0].clientX-this._startX}_handleSwipe(){let e=Math.abs(this._deltaX);if(e<=Hn)return;let t=e/this._deltaX;this._deltaX=0,t&&W(t>0?this._config.rightCallback:this._config.leftCallback)}_initEvents(){this._supportPointerEvents?(G.on(this._element,Ln,e=>this._start(e)),G.on(this._element,Rn,e=>this._end(e)),this._element.classList.add(Vn)):(G.on(this._element,Pn,e=>this._start(e)),G.on(this._element,Fn,e=>this._move(e)),G.on(this._element,In,e=>this._end(e)))}_eventIsPointerPenTouch(e){return this._supportPointerEvents&&(e.pointerType===Bn||e.pointerType===zn)}static isSupported(){return`ontouchstart`in document.documentElement||navigator.maxTouchPoints>0}},Kn=`carousel`,qn=`.bs.carousel`,Jn=`.data-api`,Yn=`ArrowLeft`,Xn=`ArrowRight`,Zn=500,Qn=`next`,$n=`prev`,er=`left`,tr=`right`,nr=`slide${qn}`,rr=`slid${qn}`,ir=`keydown${qn}`,ar=`mouseenter${qn}`,or=`mouseleave${qn}`,sr=`dragstart${qn}`,cr=`load${qn}${Jn}`,lr=`click${qn}${Jn}`,ur=`carousel`,dr=`active`,fr=`slide`,pr=`carousel-item-end`,mr=`carousel-item-start`,hr=`carousel-item-next`,gr=`carousel-item-prev`,_r=`.active`,vr=`.carousel-item`,yr=`.active.carousel-item`,br=`.carousel-item img`,xr=`.carousel-indicators`,Sr=`[data-bs-slide], [data-bs-slide-to]`,Cr=`[data-bs-ride="carousel"]`,wr={[Yn]:tr,[Xn]:er},Tr={interval:5e3,keyboard:!0,pause:`hover`,ride:!1,touch:!0,wrap:!0},Er={interval:`(number|boolean)`,keyboard:`boolean`,pause:`(string|boolean)`,ride:`(boolean|string)`,touch:`boolean`,wrap:`boolean`},Dr=class e extends q{constructor(e,t){super(e,t),this._interval=null,this._activeElement=null,this._isSliding=!1,this.touchTimeout=null,this._swipeHelper=null,this._indicatorsElement=J.findOne(xr,this._element),this._addEventListeners(),this._config.ride===ur&&this.cycle()}static get Default(){return Tr}static get DefaultType(){return Er}static get NAME(){return Kn}next(){this._slide(Qn)}nextWhenVisible(){!document.hidden&&Lt(this._element)&&this.next()}prev(){this._slide($n)}pause(){this._isSliding&&Ft(this._element),this._clearInterval()}cycle(){this._clearInterval(),this._updateInterval(),this._interval=setInterval(()=>this.nextWhenVisible(),this._config.interval)}_maybeEnableCycle(){this._config.ride&&(this._isSliding?G.one(this._element,rr,()=>this.cycle()):this.cycle())}to(e){let t=this._getItems();if(e>t.length-1||e<0)return;if(this._isSliding){G.one(this._element,rr,()=>this.to(e));return}let n=this._getItemIndex(this._getActive());if(n===e)return;let r=e>n?Qn:$n;this._slide(r,t[e])}dispose(){this._swipeHelper&&this._swipeHelper.dispose(),super.dispose()}_configAfterMerge(e){return e.defaultInterval=e.interval,e}_addEventListeners(){this._config.keyboard&&G.on(this._element,ir,e=>this._keydown(e)),this._config.pause===`hover`&&(G.on(this._element,ar,()=>this.pause()),G.on(this._element,or,()=>this._maybeEnableCycle())),this._config.touch&&Gn.isSupported()&&this._addTouchEventListeners()}_addTouchEventListeners(){for(let e of J.find(br,this._element))G.on(e,sr,e=>e.preventDefault());let e={leftCallback:()=>this._slide(this._directionToOrder(er)),rightCallback:()=>this._slide(this._directionToOrder(tr)),endCallback:()=>{this._config.pause===`hover`&&(this.pause(),this.touchTimeout&&clearTimeout(this.touchTimeout),this.touchTimeout=setTimeout(()=>this._maybeEnableCycle(),Zn+this._config.interval))}};this._swipeHelper=new Gn(this._element,e)}_keydown(e){if(/input|textarea/i.test(e.target.tagName))return;let t=wr[e.key];t&&(e.preventDefault(),this._slide(this._directionToOrder(t)))}_getItemIndex(e){return this._getItems().indexOf(e)}_setActiveIndicatorElement(e){if(!this._indicatorsElement)return;let t=J.findOne(_r,this._indicatorsElement);t&&(t.classList.remove(dr),t.removeAttribute(`aria-current`));let n=J.findOne(`[data-bs-slide-to="${e}"]`,this._indicatorsElement);n&&(n.classList.add(dr),n.setAttribute(`aria-current`,`true`))}_updateInterval(){let e=this._activeElement||this._getActive();if(!e)return;let t=Number.parseInt(e.getAttribute(`data-bs-interval`),10);this._config.interval=t||this._config.defaultInterval}_slide(e,t=null){if(this._isSliding)return;let n=this._getActive(),r=e===Qn,i=t||Kt(this._getItems(),n,r,this._config.wrap);if(i===n)return;let a=this._getItemIndex(i),o=t=>G.trigger(this._element,t,{relatedTarget:i,direction:this._orderToDirection(e),from:this._getItemIndex(n),to:a});if(o(nr).defaultPrevented||!n||!i)return;let s=!!this._interval;this.pause(),this._isSliding=!0,this._setActiveIndicatorElement(a),this._activeElement=i;let c=r?mr:pr,l=r?hr:gr;i.classList.add(l),Vt(i),n.classList.add(c),i.classList.add(c),this._queueCallback(()=>{i.classList.remove(c,l),i.classList.add(dr),n.classList.remove(dr,l,c),this._isSliding=!1,o(rr)},n,this._isAnimated()),s&&this.cycle()}_isAnimated(){return this._element.classList.contains(fr)}_getActive(){return J.findOne(yr,this._element)}_getItems(){return J.find(vr,this._element)}_clearInterval(){this._interval&&=(clearInterval(this._interval),null)}_directionToOrder(e){return H()?e===er?$n:Qn:e===er?Qn:$n}_orderToDirection(e){return H()?e===$n?er:tr:e===$n?tr:er}static jQueryInterface(t){return this.each(function(){let n=e.getOrCreateInstance(this,t);if(typeof t==`number`)n.to(t);else if(typeof t==`string`){if(n[t]===void 0||t.startsWith(`_`)||t===`constructor`)throw TypeError(`No method named "${t}"`);n[t]()}})}};G.on(document,lr,Sr,function(e){let t=J.getElementFromSelector(this);if(!t||!t.classList.contains(ur))return;e.preventDefault();let n=Dr.getOrCreateInstance(t),r=this.getAttribute(`data-bs-slide-to`);r?(n.to(r),n._maybeEnableCycle()):K.getDataAttribute(this,`slide`)===`next`?(n.next(),n._maybeEnableCycle()):(n.prev(),n._maybeEnableCycle())}),G.on(window,cr,()=>{let e=J.find(Cr);for(let t of e)Dr.getOrCreateInstance(t)}),U(Dr);var Or=`collapse`,kr=`.bs.collapse`,Ar=`.data-api`,jr=`show${kr}`,Mr=`shown${kr}`,Nr=`hide${kr}`,Pr=`hidden${kr}`,Fr=`click${kr}${Ar}`,Ir=`show`,Lr=`collapse`,Rr=`collapsing`,zr=`collapsed`,Br=`:scope .${Lr} .${Lr}`,Vr=`collapse-horizontal`,Hr=`width`,Ur=`height`,Wr=`.collapse.show, .collapse.collapsing`,Gr=`[data-bs-toggle="collapse"]`,Kr={parent:null,toggle:!0},qr={parent:`(null|element)`,toggle:`boolean`},Jr=class e extends q{constructor(e,t){super(e,t),this._isTransitioning=!1,this._triggerArray=[];let n=J.find(Gr);for(let e of n){let t=J.getSelectorFromElement(e),n=J.find(t).filter(e=>e===this._element);t!==null&&n.length&&this._triggerArray.push(e)}this._initializeChildren(),this._config.parent||this._addAriaAndCollapsedClass(this._triggerArray,this._isShown()),this._config.toggle&&this.toggle()}static get Default(){return Kr}static get DefaultType(){return qr}static get NAME(){return Or}toggle(){this._isShown()?this.hide():this.show()}show(){if(this._isTransitioning||this._isShown())return;let t=[];if(this._config.parent&&(t=this._getFirstLevelChildren(Wr).filter(e=>e!==this._element).map(t=>e.getOrCreateInstance(t,{toggle:!1}))),t.length&&t[0]._isTransitioning||G.trigger(this._element,jr).defaultPrevented)return;for(let e of t)e.hide();let n=this._getDimension();this._element.classList.remove(Lr),this._element.classList.add(Rr),this._element.style[n]=0,this._addAriaAndCollapsedClass(this._triggerArray,!0),this._isTransitioning=!0;let r=()=>{this._isTransitioning=!1,this._element.classList.remove(Rr),this._element.classList.add(Lr,Ir),this._element.style[n]=``,G.trigger(this._element,Mr)},i=`scroll${n[0].toUpperCase()+n.slice(1)}`;this._queueCallback(r,this._element,!0),this._element.style[n]=`${this._element[i]}px`}hide(){if(this._isTransitioning||!this._isShown()||G.trigger(this._element,Nr).defaultPrevented)return;let e=this._getDimension();this._element.style[e]=`${this._element.getBoundingClientRect()[e]}px`,Vt(this._element),this._element.classList.add(Rr),this._element.classList.remove(Lr,Ir);for(let e of this._triggerArray){let t=J.getElementFromSelector(e);t&&!this._isShown(t)&&this._addAriaAndCollapsedClass([e],!1)}this._isTransitioning=!0;let t=()=>{this._isTransitioning=!1,this._element.classList.remove(Rr),this._element.classList.add(Lr),G.trigger(this._element,Pr)};this._element.style[e]=``,this._queueCallback(t,this._element,!0)}_isShown(e=this._element){return e.classList.contains(Ir)}_configAfterMerge(e){return e.toggle=!!e.toggle,e.parent=It(e.parent),e}_getDimension(){return this._element.classList.contains(Vr)?Hr:Ur}_initializeChildren(){if(!this._config.parent)return;let e=this._getFirstLevelChildren(Gr);for(let t of e){let e=J.getElementFromSelector(t);e&&this._addAriaAndCollapsedClass([t],this._isShown(e))}}_getFirstLevelChildren(e){let t=J.find(Br,this._config.parent);return J.find(e,this._config.parent).filter(e=>!t.includes(e))}_addAriaAndCollapsedClass(e,t){if(e.length)for(let n of e)n.classList.toggle(zr,!t),n.setAttribute(`aria-expanded`,t)}static jQueryInterface(t){let n={};return typeof t==`string`&&/show|hide/.test(t)&&(n.toggle=!1),this.each(function(){let r=e.getOrCreateInstance(this,n);if(typeof t==`string`){if(r[t]===void 0)throw TypeError(`No method named "${t}"`);r[t]()}})}};G.on(document,Fr,Gr,function(e){(e.target.tagName===`A`||e.delegateTarget&&e.delegateTarget.tagName===`A`)&&e.preventDefault();for(let e of J.getMultipleElementsFromSelector(this))Jr.getOrCreateInstance(e,{toggle:!1}).toggle()}),U(Jr);var Yr=`dropdown`,Xr=`.bs.dropdown`,Zr=`.data-api`,Qr=`Escape`,$r=`Tab`,ei=`ArrowUp`,ti=`ArrowDown`,ni=2,ri=`hide${Xr}`,ii=`hidden${Xr}`,ai=`show${Xr}`,oi=`shown${Xr}`,si=`click${Xr}${Zr}`,ci=`keydown${Xr}${Zr}`,li=`keyup${Xr}${Zr}`,ui=`show`,di=`dropup`,fi=`dropend`,pi=`dropstart`,mi=`dropup-center`,hi=`dropdown-center`,gi=`[data-bs-toggle="dropdown"]:not(.disabled):not(:disabled)`,_i=`${gi}.${ui}`,vi=`.dropdown-menu`,yi=`.navbar`,bi=`.navbar-nav`,xi=`.dropdown-menu .dropdown-item:not(.disabled):not(:disabled)`,Si=H()?`top-end`:`top-start`,Ci=H()?`top-start`:`top-end`,wi=H()?`bottom-end`:`bottom-start`,Ti=H()?`bottom-start`:`bottom-end`,Ei=H()?`left-start`:`right-start`,Di=H()?`right-start`:`left-start`,Oi=`top`,ki=`bottom`,Ai={autoClose:!0,boundary:`clippingParents`,display:`dynamic`,offset:[0,2],popperConfig:null,reference:`toggle`},ji={autoClose:`(boolean|string)`,boundary:`(string|element)`,display:`string`,offset:`(array|string|function)`,popperConfig:`(null|object|function)`,reference:`(string|element|object)`},Mi=class e extends q{constructor(e,t){super(e,t),this._popper=null,this._parent=this._element.parentNode,this._menu=J.next(this._element,vi)[0]||J.prev(this._element,vi)[0]||J.findOne(vi,this._parent),this._inNavbar=this._detectNavbar()}static get Default(){return Ai}static get DefaultType(){return ji}static get NAME(){return Yr}toggle(){return this._isShown()?this.hide():this.show()}show(){if(Rt(this._element)||this._isShown())return;let e={relatedTarget:this._element};if(!G.trigger(this._element,ai,e).defaultPrevented){if(this._createPopper(),`ontouchstart`in document.documentElement&&!this._parent.closest(bi))for(let e of[].concat(...document.body.children))G.on(e,`mouseover`,Bt);this._element.focus(),this._element.setAttribute(`aria-expanded`,!0),this._menu.classList.add(ui),this._element.classList.add(ui),G.trigger(this._element,oi,e)}}hide(){if(Rt(this._element)||!this._isShown())return;let e={relatedTarget:this._element};this._completeHide(e)}dispose(){this._popper&&this._popper.destroy(),super.dispose()}update(){this._inNavbar=this._detectNavbar(),this._popper&&this._popper.update()}_completeHide(e){if(!G.trigger(this._element,ri,e).defaultPrevented){if(`ontouchstart`in document.documentElement)for(let e of[].concat(...document.body.children))G.off(e,`mouseover`,Bt);this._popper&&this._popper.destroy(),this._menu.classList.remove(ui),this._element.classList.remove(ui),this._element.setAttribute(`aria-expanded`,`false`),K.removeDataAttribute(this._menu,`popper`),G.trigger(this._element,ii,e)}}_getConfig(e){if(e=super._getConfig(e),typeof e.reference==`object`&&!V(e.reference)&&typeof e.reference.getBoundingClientRect!=`function`)throw TypeError(`${Yr.toUpperCase()}: Option "reference" provided type "object" without a required "getBoundingClientRect" method.`);return e}_createPopper(){if(Tt===void 0)throw TypeError(`Bootstrap's dropdowns require Popper (https://github.com/floating-ui/popper-docs/blob/main/docs/v2/index.md)`);let e=this._element;this._config.reference===`parent`?e=this._parent:V(this._config.reference)?e=It(this._config.reference):typeof this._config.reference==`object`&&(e=this._config.reference);let t=this._getPopperConfig();this._popper=wt(e,this._menu,t)}_isShown(){return this._menu.classList.contains(ui)}_getPlacement(){let e=this._parent;if(e.classList.contains(fi))return Ei;if(e.classList.contains(pi))return Di;if(e.classList.contains(mi))return Oi;if(e.classList.contains(hi))return ki;let t=getComputedStyle(this._menu).getPropertyValue(`--bs-position`).trim()===`end`;return e.classList.contains(di)?t?Ci:Si:t?Ti:wi}_detectNavbar(){return this._element.closest(yi)!==null}_getOffset(){let{offset:e}=this._config;return typeof e==`string`?e.split(`,`).map(e=>Number.parseInt(e,10)):typeof e==`function`?t=>e(t,this._element):e}_getPopperConfig(){let e={placement:this._getPlacement(),modifiers:[{name:`preventOverflow`,options:{boundary:this._config.boundary}},{name:`offset`,options:{offset:this._getOffset()}}]};return(this._inNavbar||this._config.display===`static`)&&(K.setDataAttribute(this._menu,`popper`,`static`),e.modifiers=[{name:`applyStyles`,enabled:!1}]),{...e,...W(this._config.popperConfig,[void 0,e])}}_selectMenuItem({key:e,target:t}){let n=J.find(xi,this._menu).filter(e=>Lt(e));n.length&&Kt(n,t,e===ti,!n.includes(t)).focus()}static jQueryInterface(t){return this.each(function(){let n=e.getOrCreateInstance(this,t);if(typeof t==`string`){if(n[t]===void 0)throw TypeError(`No method named "${t}"`);n[t]()}})}static clearMenus(t){if(t.button===ni||t.type===`keyup`&&t.key!==$r)return;let n=J.find(_i);for(let r of n){let n=e.getInstance(r);if(!n||n._config.autoClose===!1)continue;let i=t.composedPath(),a=i.includes(n._menu);if(i.includes(n._element)||n._config.autoClose===`inside`&&!a||n._config.autoClose===`outside`&&a||n._menu.contains(t.target)&&(t.type===`keyup`&&t.key===$r||/input|select|option|textarea|form/i.test(t.target.tagName)))continue;let o={relatedTarget:n._element};t.type===`click`&&(o.clickEvent=t),n._completeHide(o)}}static dataApiKeydownHandler(t){let n=/input|textarea/i.test(t.target.tagName),r=t.key===Qr,i=[ei,ti].includes(t.key);if(!i&&!r||n&&!r)return;t.preventDefault();let a=this.matches(gi)?this:J.prev(this,gi)[0]||J.next(this,gi)[0]||J.findOne(gi,t.delegateTarget.parentNode),o=e.getOrCreateInstance(a);i?(t.stopPropagation(),o.show(),o._selectMenuItem(t)):o._isShown()&&(t.stopPropagation(),o.hide(),a.focus())}};G.on(document,ci,gi,Mi.dataApiKeydownHandler),G.on(document,ci,vi,Mi.dataApiKeydownHandler),G.on(document,si,Mi.clearMenus),G.on(document,li,Mi.clearMenus),G.on(document,si,gi,function(e){e.preventDefault(),Mi.getOrCreateInstance(this).toggle()}),U(Mi);var Ni=`backdrop`,Pi=`fade`,Fi=`show`,Ii=`mousedown.bs.${Ni}`,Li={className:`modal-backdrop`,clickCallback:null,isAnimated:!1,isVisible:!0,rootElement:`body`},Ri={className:`string`,clickCallback:`(function|null)`,isAnimated:`boolean`,isVisible:`boolean`,rootElement:`(element|string)`},zi=class extends mn{constructor(e){super(),this._config=this._getConfig(e),this._isAppended=!1,this._element=null}static get Default(){return Li}static get DefaultType(){return Ri}static get NAME(){return Ni}show(e){if(!this._config.isVisible){W(e);return}this._append();let t=this._getElement();this._config.isAnimated&&Vt(t),t.classList.add(Fi),this._emulateAnimation(()=>{W(e)})}hide(e){this._config.isVisible?(this._getElement().classList.remove(Fi),this._emulateAnimation(()=>{this.dispose(),W(e)})):W(e)}dispose(){this._isAppended&&=(G.off(this._element,Ii),this._element.remove(),!1)}_getElement(){if(!this._element){let e=document.createElement(`div`);e.className=this._config.className,this._config.isAnimated&&e.classList.add(Pi),this._element=e}return this._element}_configAfterMerge(e){return e.rootElement=It(e.rootElement),e}_append(){if(this._isAppended)return;let e=this._getElement();this._config.rootElement.append(e),G.on(e,Ii,()=>{W(this._config.clickCallback)}),this._isAppended=!0}_emulateAnimation(e){Gt(e,this._getElement(),this._config.isAnimated)}},Bi=`focustrap`,Vi=`.bs.focustrap`,Hi=`focusin${Vi}`,Ui=`keydown.tab${Vi}`,Wi=`Tab`,Gi=`forward`,Ki=`backward`,qi={autofocus:!0,trapElement:null},Ji={autofocus:`boolean`,trapElement:`element`},Yi=class extends mn{constructor(e){super(),this._config=this._getConfig(e),this._isActive=!1,this._lastTabNavDirection=null}static get Default(){return qi}static get DefaultType(){return Ji}static get NAME(){return Bi}activate(){this._isActive||=(this._config.autofocus&&this._config.trapElement.focus(),G.off(document,Vi),G.on(document,Hi,e=>this._handleFocusin(e)),G.on(document,Ui,e=>this._handleKeydown(e)),!0)}deactivate(){this._isActive&&(this._isActive=!1,G.off(document,Vi))}_handleFocusin(e){let{trapElement:t}=this._config;if(e.target===document||e.target===t||t.contains(e.target))return;let n=J.focusableChildren(t);n.length===0?t.focus():this._lastTabNavDirection===Ki?n[n.length-1].focus():n[0].focus()}_handleKeydown(e){e.key===Wi&&(this._lastTabNavDirection=e.shiftKey?Ki:Gi)}},Xi=`.fixed-top, .fixed-bottom, .is-fixed, .sticky-top`,Zi=`.sticky-top`,Qi=`padding-right`,$i=`margin-right`,ea=class{constructor(){this._element=document.body}getWidth(){let e=document.documentElement.clientWidth;return Math.abs(window.innerWidth-e)}hide(){let e=this.getWidth();this._disableOverFlow(),this._setElementAttributes(this._element,Qi,t=>t+e),this._setElementAttributes(Xi,Qi,t=>t+e),this._setElementAttributes(Zi,$i,t=>t-e)}reset(){this._resetElementAttributes(this._element,`overflow`),this._resetElementAttributes(this._element,Qi),this._resetElementAttributes(Xi,Qi),this._resetElementAttributes(Zi,$i)}isOverflowing(){return this.getWidth()>0}_disableOverFlow(){this._saveInitialAttribute(this._element,`overflow`),this._element.style.overflow=`hidden`}_setElementAttributes(e,t,n){let r=this.getWidth();this._applyManipulationCallback(e,e=>{if(e!==this._element&&window.innerWidth>e.clientWidth+r)return;this._saveInitialAttribute(e,t);let i=window.getComputedStyle(e).getPropertyValue(t);e.style.setProperty(t,`${n(Number.parseFloat(i))}px`)})}_saveInitialAttribute(e,t){let n=e.style.getPropertyValue(t);n&&K.setDataAttribute(e,t,n)}_resetElementAttributes(e,t){this._applyManipulationCallback(e,e=>{let n=K.getDataAttribute(e,t);n===null?e.style.removeProperty(t):(K.removeDataAttribute(e,t),e.style.setProperty(t,n))})}_applyManipulationCallback(e,t){if(V(e))t(e);else for(let n of J.find(e,this._element))t(n)}},ta=`modal`,Y=`.bs.modal`,na=`.data-api`,ra=`Escape`,ia=`hide${Y}`,aa=`hidePrevented${Y}`,oa=`hidden${Y}`,sa=`show${Y}`,ca=`shown${Y}`,la=`resize${Y}`,ua=`click.dismiss${Y}`,da=`mousedown.dismiss${Y}`,fa=`keydown.dismiss${Y}`,pa=`click${Y}${na}`,ma=`modal-open`,ha=`fade`,ga=`show`,_a=`modal-static`,va=`.modal.show`,ya=`.modal-dialog`,ba=`.modal-body`,xa=`[data-bs-toggle="modal"]`,Sa={backdrop:!0,focus:!0,keyboard:!0},Ca={backdrop:`(boolean|string)`,focus:`boolean`,keyboard:`boolean`},wa=class e extends q{constructor(e,t){super(e,t),this._dialog=J.findOne(ya,this._element),this._backdrop=this._initializeBackDrop(),this._focustrap=this._initializeFocusTrap(),this._isShown=!1,this._isTransitioning=!1,this._scrollBar=new ea,this._addEventListeners()}static get Default(){return Sa}static get DefaultType(){return Ca}static get NAME(){return ta}toggle(e){return this._isShown?this.hide():this.show(e)}show(e){this._isShown||this._isTransitioning||G.trigger(this._element,sa,{relatedTarget:e}).defaultPrevented||(this._isShown=!0,this._isTransitioning=!0,this._scrollBar.hide(),document.body.classList.add(ma),this._adjustDialog(),this._backdrop.show(()=>this._showElement(e)))}hide(){this._isShown&&!this._isTransitioning&&(G.trigger(this._element,ia).defaultPrevented||(this._isShown=!1,this._isTransitioning=!0,this._focustrap.deactivate(),this._element.classList.remove(ga),this._queueCallback(()=>this._hideModal(),this._element,this._isAnimated())))}dispose(){G.off(window,Y),G.off(this._dialog,Y),this._backdrop.dispose(),this._focustrap.deactivate(),super.dispose()}handleUpdate(){this._adjustDialog()}_initializeBackDrop(){return new zi({isVisible:!!this._config.backdrop,isAnimated:this._isAnimated()})}_initializeFocusTrap(){return new Yi({trapElement:this._element})}_showElement(e){document.body.contains(this._element)||document.body.append(this._element),this._element.style.display=`block`,this._element.removeAttribute(`aria-hidden`),this._element.setAttribute(`aria-modal`,!0),this._element.setAttribute(`role`,`dialog`),this._element.scrollTop=0;let t=J.findOne(ba,this._dialog);t&&(t.scrollTop=0),Vt(this._element),this._element.classList.add(ga),this._queueCallback(()=>{this._config.focus&&this._focustrap.activate(),this._isTransitioning=!1,G.trigger(this._element,ca,{relatedTarget:e})},this._dialog,this._isAnimated())}_addEventListeners(){G.on(this._element,fa,e=>{e.key===ra&&(this._config.keyboard?this.hide():this._triggerBackdropTransition())}),G.on(window,la,()=>{this._isShown&&!this._isTransitioning&&this._adjustDialog()}),G.on(this._element,da,e=>{G.one(this._element,ua,t=>{this._element===e.target&&this._element===t.target&&(this._config.backdrop===`static`?this._triggerBackdropTransition():this._config.backdrop&&this.hide())})})}_hideModal(){this._element.style.display=`none`,this._element.setAttribute(`aria-hidden`,!0),this._element.removeAttribute(`aria-modal`),this._element.removeAttribute(`role`),this._isTransitioning=!1,this._backdrop.hide(()=>{document.body.classList.remove(ma),this._resetAdjustments(),this._scrollBar.reset(),G.trigger(this._element,oa)})}_isAnimated(){return this._element.classList.contains(ha)}_triggerBackdropTransition(){if(G.trigger(this._element,aa).defaultPrevented)return;let e=this._element.scrollHeight>document.documentElement.clientHeight,t=this._element.style.overflowY;t===`hidden`||this._element.classList.contains(_a)||(e||(this._element.style.overflowY=`hidden`),this._element.classList.add(_a),this._queueCallback(()=>{this._element.classList.remove(_a),this._queueCallback(()=>{this._element.style.overflowY=t},this._dialog)},this._dialog),this._element.focus())}_adjustDialog(){let e=this._element.scrollHeight>document.documentElement.clientHeight,t=this._scrollBar.getWidth(),n=t>0;if(n&&!e){let e=H()?`paddingLeft`:`paddingRight`;this._element.style[e]=`${t}px`}if(!n&&e){let e=H()?`paddingRight`:`paddingLeft`;this._element.style[e]=`${t}px`}}_resetAdjustments(){this._element.style.paddingLeft=``,this._element.style.paddingRight=``}static jQueryInterface(t,n){return this.each(function(){let r=e.getOrCreateInstance(this,t);if(typeof t==`string`){if(r[t]===void 0)throw TypeError(`No method named "${t}"`);r[t](n)}})}};G.on(document,pa,xa,function(e){let t=J.getElementFromSelector(this);[`A`,`AREA`].includes(this.tagName)&&e.preventDefault(),G.one(t,sa,e=>{e.defaultPrevented||G.one(t,oa,()=>{Lt(this)&&this.focus()})});let n=J.findOne(va);n&&wa.getInstance(n).hide(),wa.getOrCreateInstance(t).toggle(this)}),_n(wa),U(wa);var Ta=`offcanvas`,X=`.bs.offcanvas`,Ea=`.data-api`,Da=`load${X}${Ea}`,Oa=`Escape`,ka=`show`,Aa=`showing`,ja=`hiding`,Ma=`offcanvas-backdrop`,Na=`.offcanvas.show`,Pa=`show${X}`,Fa=`shown${X}`,Ia=`hide${X}`,La=`hidePrevented${X}`,Ra=`hidden${X}`,za=`resize${X}`,Ba=`click${X}${Ea}`,Va=`keydown.dismiss${X}`,Ha=`[data-bs-toggle="offcanvas"]`,Ua={backdrop:!0,keyboard:!0,scroll:!1},Wa={backdrop:`(boolean|string)`,keyboard:`boolean`,scroll:`boolean`},Ga=class e extends q{constructor(e,t){super(e,t),this._isShown=!1,this._backdrop=this._initializeBackDrop(),this._focustrap=this._initializeFocusTrap(),this._addEventListeners()}static get Default(){return Ua}static get DefaultType(){return Wa}static get NAME(){return Ta}toggle(e){return this._isShown?this.hide():this.show(e)}show(e){this._isShown||G.trigger(this._element,Pa,{relatedTarget:e}).defaultPrevented||(this._isShown=!0,this._backdrop.show(),this._config.scroll||new ea().hide(),this._element.setAttribute(`aria-modal`,!0),this._element.setAttribute(`role`,`dialog`),this._element.classList.add(Aa),this._queueCallback(()=>{(!this._config.scroll||this._config.backdrop)&&this._focustrap.activate(),this._element.classList.add(ka),this._element.classList.remove(Aa),G.trigger(this._element,Fa,{relatedTarget:e})},this._element,!0))}hide(){this._isShown&&!G.trigger(this._element,Ia).defaultPrevented&&(this._focustrap.deactivate(),this._element.blur(),this._isShown=!1,this._element.classList.add(ja),this._backdrop.hide(),this._queueCallback(()=>{this._element.classList.remove(ka,ja),this._element.removeAttribute(`aria-modal`),this._element.removeAttribute(`role`),this._config.scroll||new ea().reset(),G.trigger(this._element,Ra)},this._element,!0))}dispose(){this._backdrop.dispose(),this._focustrap.deactivate(),super.dispose()}_initializeBackDrop(){let e=()=>{this._config.backdrop===`static`?G.trigger(this._element,La):this.hide()},t=!!this._config.backdrop;return new zi({className:Ma,isVisible:t,isAnimated:!0,rootElement:this._element.parentNode,clickCallback:t?e:null})}_initializeFocusTrap(){return new Yi({trapElement:this._element})}_addEventListeners(){G.on(this._element,Va,e=>{e.key===Oa&&(this._config.keyboard?this.hide():G.trigger(this._element,La))})}static jQueryInterface(t){return this.each(function(){let n=e.getOrCreateInstance(this,t);if(typeof t==`string`){if(n[t]===void 0||t.startsWith(`_`)||t===`constructor`)throw TypeError(`No method named "${t}"`);n[t](this)}})}};G.on(document,Ba,Ha,function(e){let t=J.getElementFromSelector(this);if([`A`,`AREA`].includes(this.tagName)&&e.preventDefault(),Rt(this))return;G.one(t,Ra,()=>{Lt(this)&&this.focus()});let n=J.findOne(Na);n&&n!==t&&Ga.getInstance(n).hide(),Ga.getOrCreateInstance(t).toggle(this)}),G.on(window,Da,()=>{for(let e of J.find(Na))Ga.getOrCreateInstance(e).show()}),G.on(window,za,()=>{for(let e of J.find(`[aria-modal][class*=show][class*=offcanvas-]`))getComputedStyle(e).position!==`fixed`&&Ga.getOrCreateInstance(e).hide()}),_n(Ga),U(Ga);var Ka={"*":[`class`,`dir`,`id`,`lang`,`role`,/^aria-[\w-]*$/i],a:[`target`,`href`,`title`,`rel`],area:[],b:[],br:[],col:[],code:[],dd:[],div:[],dl:[],dt:[],em:[],hr:[],h1:[],h2:[],h3:[],h4:[],h5:[],h6:[],i:[],img:[`src`,`srcset`,`alt`,`title`,`width`,`height`],li:[],ol:[],p:[],pre:[],s:[],small:[],span:[],sub:[],sup:[],strong:[],u:[],ul:[]},qa=new Set([`background`,`cite`,`href`,`itemtype`,`longdesc`,`poster`,`src`,`xlink:href`]),Ja=/^(?!javascript:)(?:[a-z0-9+.-]+:|[^&:/?#]*(?:[/?#]|$))/i,Ya=(e,t)=>{let n=e.nodeName.toLowerCase();return t.includes(n)?!qa.has(n)||!!Ja.test(e.nodeValue):t.filter(e=>e instanceof RegExp).some(e=>e.test(n))};function Xa(e,t,n){if(!e.length)return e;if(n&&typeof n==`function`)return n(e);let r=new window.DOMParser().parseFromString(e,`text/html`),i=[].concat(...r.body.querySelectorAll(`*`));for(let e of i){let n=e.nodeName.toLowerCase();if(!Object.keys(t).includes(n)){e.remove();continue}let r=[].concat(...e.attributes),i=[].concat(t[`*`]||[],t[n]||[]);for(let t of r)Ya(t,i)||e.removeAttribute(t.nodeName)}return r.body.innerHTML}var Za=`TemplateFactory`,Qa={allowList:Ka,content:{},extraClass:``,html:!1,sanitize:!0,sanitizeFn:null,template:`<div></div>`},$a={allowList:`object`,content:`object`,extraClass:`(string|function)`,html:`boolean`,sanitize:`boolean`,sanitizeFn:`(null|function)`,template:`string`},eo={entry:`(string|element|function|null)`,selector:`(string|element)`},to=class extends mn{constructor(e){super(),this._config=this._getConfig(e)}static get Default(){return Qa}static get DefaultType(){return $a}static get NAME(){return Za}getContent(){return Object.values(this._config.content).map(e=>this._resolvePossibleFunction(e)).filter(Boolean)}hasContent(){return this.getContent().length>0}changeContent(e){return this._checkContent(e),this._config.content={...this._config.content,...e},this}toHtml(){let e=document.createElement(`div`);e.innerHTML=this._maybeSanitize(this._config.template);for(let[t,n]of Object.entries(this._config.content))this._setContent(e,n,t);let t=e.children[0],n=this._resolvePossibleFunction(this._config.extraClass);return n&&t.classList.add(...n.split(` `)),t}_typeCheckConfig(e){super._typeCheckConfig(e),this._checkContent(e.content)}_checkContent(e){for(let[t,n]of Object.entries(e))super._typeCheckConfig({selector:t,entry:n},eo)}_setContent(e,t,n){let r=J.findOne(n,e);r&&(t=this._resolvePossibleFunction(t),t?V(t)?this._putElementInTemplate(It(t),r):this._config.html?r.innerHTML=this._maybeSanitize(t):r.textContent=t:r.remove())}_maybeSanitize(e){return this._config.sanitize?Xa(e,this._config.allowList,this._config.sanitizeFn):e}_resolvePossibleFunction(e){return W(e,[void 0,this])}_putElementInTemplate(e,t){this._config.html?(t.innerHTML=``,t.append(e)):t.textContent=e.textContent}},no=`tooltip`,ro=new Set([`sanitize`,`allowList`,`sanitizeFn`]),io=`fade`,ao=`modal`,oo=`show`,so=`.tooltip-inner`,co=`.${ao}`,lo=`hide.bs.modal`,uo=`hover`,fo=`focus`,po=`click`,mo=`manual`,ho=`hide`,go=`hidden`,_o=`show`,vo=`shown`,yo=`inserted`,bo=`click`,xo=`focusin`,So=`focusout`,Co=`mouseenter`,wo=`mouseleave`,To={AUTO:`auto`,TOP:`top`,RIGHT:H()?`left`:`right`,BOTTOM:`bottom`,LEFT:H()?`right`:`left`},Eo={allowList:Ka,animation:!0,boundary:`clippingParents`,container:!1,customClass:``,delay:0,fallbackPlacements:[`top`,`right`,`bottom`,`left`],html:!1,offset:[0,6],placement:`top`,popperConfig:null,sanitize:!0,sanitizeFn:null,selector:!1,template:`<div class="tooltip" role="tooltip"><div class="tooltip-arrow"></div><div class="tooltip-inner"></div></div>`,title:``,trigger:`hover focus`},Do={allowList:`object`,animation:`boolean`,boundary:`(string|element)`,container:`(string|element|boolean)`,customClass:`(string|function)`,delay:`(number|object)`,fallbackPlacements:`array`,html:`boolean`,offset:`(array|string|function)`,placement:`(string|function)`,popperConfig:`(null|object|function)`,sanitize:`boolean`,sanitizeFn:`(null|function)`,selector:`(string|boolean)`,template:`string`,title:`(string|element|function)`,trigger:`string`},Oo=class e extends q{constructor(e,t){if(Tt===void 0)throw TypeError(`Bootstrap's tooltips require Popper (https://github.com/floating-ui/popper-docs/blob/main/docs/v2/index.md)`);super(e,t),this._isEnabled=!0,this._timeout=0,this._isHovered=null,this._activeTrigger={},this._popper=null,this._templateFactory=null,this._newContent=null,this.tip=null,this._setListeners(),this._config.selector||this._fixTitle()}static get Default(){return Eo}static get DefaultType(){return Do}static get NAME(){return no}enable(){this._isEnabled=!0}disable(){this._isEnabled=!1}toggleEnabled(){this._isEnabled=!this._isEnabled}toggle(){this._isEnabled&&(this._isShown()?this._leave():this._enter())}dispose(){clearTimeout(this._timeout),G.off(this._element.closest(co),lo,this._hideModalHandler),this._element.getAttribute(`data-bs-original-title`)&&this._element.setAttribute(`title`,this._element.getAttribute(`data-bs-original-title`)),this._disposePopper(),super.dispose()}show(){if(this._element.style.display===`none`)throw Error(`Please use show on visible elements`);if(!(this._isWithContent()&&this._isEnabled))return;let e=G.trigger(this._element,this.constructor.eventName(_o)),t=(zt(this._element)||this._element.ownerDocument.documentElement).contains(this._element);if(e.defaultPrevented||!t)return;this._disposePopper();let n=this._getTipElement();this._element.setAttribute(`aria-describedby`,n.getAttribute(`id`));let{container:r}=this._config;if(this._element.ownerDocument.documentElement.contains(this.tip)||(r.append(n),G.trigger(this._element,this.constructor.eventName(yo))),this._popper=this._createPopper(n),n.classList.add(oo),`ontouchstart`in document.documentElement)for(let e of[].concat(...document.body.children))G.on(e,`mouseover`,Bt);this._queueCallback(()=>{G.trigger(this._element,this.constructor.eventName(vo)),this._isHovered===!1&&this._leave(),this._isHovered=!1},this.tip,this._isAnimated())}hide(){if(this._isShown()&&!G.trigger(this._element,this.constructor.eventName(ho)).defaultPrevented){if(this._getTipElement().classList.remove(oo),`ontouchstart`in document.documentElement)for(let e of[].concat(...document.body.children))G.off(e,`mouseover`,Bt);this._activeTrigger[po]=!1,this._activeTrigger[fo]=!1,this._activeTrigger[uo]=!1,this._isHovered=null,this._queueCallback(()=>{this._isWithActiveTrigger()||(this._isHovered||this._disposePopper(),this._element.removeAttribute(`aria-describedby`),G.trigger(this._element,this.constructor.eventName(go)))},this.tip,this._isAnimated())}}update(){this._popper&&this._popper.update()}_isWithContent(){return!!this._getTitle()}_getTipElement(){return this.tip||=this._createTipElement(this._newContent||this._getContentForTemplate()),this.tip}_createTipElement(e){let t=this._getTemplateFactory(e).toHtml();if(!t)return null;t.classList.remove(io,oo),t.classList.add(`bs-${this.constructor.NAME}-auto`);let n=Nt(this.constructor.NAME).toString();return t.setAttribute(`id`,n),this._isAnimated()&&t.classList.add(io),t}setContent(e){this._newContent=e,this._isShown()&&(this._disposePopper(),this.show())}_getTemplateFactory(e){return this._templateFactory?this._templateFactory.changeContent(e):this._templateFactory=new to({...this._config,content:e,extraClass:this._resolvePossibleFunction(this._config.customClass)}),this._templateFactory}_getContentForTemplate(){return{[so]:this._getTitle()}}_getTitle(){return this._resolvePossibleFunction(this._config.title)||this._element.getAttribute(`data-bs-original-title`)}_initializeOnDelegatedTarget(e){return this.constructor.getOrCreateInstance(e.delegateTarget,this._getDelegateConfig())}_isAnimated(){return this._config.animation||this.tip&&this.tip.classList.contains(io)}_isShown(){return this.tip&&this.tip.classList.contains(oo)}_createPopper(e){let t=To[W(this._config.placement,[this,e,this._element]).toUpperCase()];return wt(this._element,e,this._getPopperConfig(t))}_getOffset(){let{offset:e}=this._config;return typeof e==`string`?e.split(`,`).map(e=>Number.parseInt(e,10)):typeof e==`function`?t=>e(t,this._element):e}_resolvePossibleFunction(e){return W(e,[this._element,this._element])}_getPopperConfig(e){let t={placement:e,modifiers:[{name:`flip`,options:{fallbackPlacements:this._config.fallbackPlacements}},{name:`offset`,options:{offset:this._getOffset()}},{name:`preventOverflow`,options:{boundary:this._config.boundary}},{name:`arrow`,options:{element:`.${this.constructor.NAME}-arrow`}},{name:`preSetPlacement`,enabled:!0,phase:`beforeMain`,fn:e=>{this._getTipElement().setAttribute(`data-popper-placement`,e.state.placement)}}]};return{...t,...W(this._config.popperConfig,[void 0,t])}}_setListeners(){let e=this._config.trigger.split(` `);for(let t of e)if(t===`click`)G.on(this._element,this.constructor.eventName(bo),this._config.selector,e=>{let t=this._initializeOnDelegatedTarget(e);t._activeTrigger[po]=!(t._isShown()&&t._activeTrigger[po]),t.toggle()});else if(t!==mo){let e=t===uo?this.constructor.eventName(Co):this.constructor.eventName(xo),n=t===uo?this.constructor.eventName(wo):this.constructor.eventName(So);G.on(this._element,e,this._config.selector,e=>{let t=this._initializeOnDelegatedTarget(e);t._activeTrigger[e.type===`focusin`?fo:uo]=!0,t._enter()}),G.on(this._element,n,this._config.selector,e=>{let t=this._initializeOnDelegatedTarget(e);t._activeTrigger[e.type===`focusout`?fo:uo]=t._element.contains(e.relatedTarget),t._leave()})}this._hideModalHandler=()=>{this._element&&this.hide()},G.on(this._element.closest(co),lo,this._hideModalHandler)}_fixTitle(){let e=this._element.getAttribute(`title`);e&&(!this._element.getAttribute(`aria-label`)&&!this._element.textContent.trim()&&this._element.setAttribute(`aria-label`,e),this._element.setAttribute(`data-bs-original-title`,e),this._element.removeAttribute(`title`))}_enter(){this._isShown()||this._isHovered?this._isHovered=!0:(this._isHovered=!0,this._setTimeout(()=>{this._isHovered&&this.show()},this._config.delay.show))}_leave(){this._isWithActiveTrigger()||(this._isHovered=!1,this._setTimeout(()=>{this._isHovered||this.hide()},this._config.delay.hide))}_setTimeout(e,t){clearTimeout(this._timeout),this._timeout=setTimeout(e,t)}_isWithActiveTrigger(){return Object.values(this._activeTrigger).includes(!0)}_getConfig(e){let t=K.getDataAttributes(this._element),n=this._element.getAttribute(`data-bs-title`),r=this._element.getAttribute(`data-bs-content`);n!==null&&(t.title=n),r!==null&&(t.content=r);for(let e of Object.keys(t))ro.has(e)&&delete t[e];return e={...t,...typeof e==`object`&&e?e:{}},e=this._mergeConfigObj(e),e=this._configAfterMerge(e),this._typeCheckConfig(e),e}_configAfterMerge(e){return e.container=e.container===!1?document.body:It(e.container),typeof e.delay==`number`&&(e.delay={show:e.delay,hide:e.delay}),typeof e.title==`number`&&(e.title=e.title.toString()),typeof e.content==`number`&&(e.content=e.content.toString()),e}_getDelegateConfig(){let e={};for(let[t,n]of Object.entries(this._config))this.constructor.Default[t]!==n&&(e[t]=n);return e.selector=!1,e.trigger=`manual`,e}_disposePopper(){this._popper&&=(this._popper.destroy(),null),this.tip&&=(this.tip.remove(),null)}static jQueryInterface(t){return this.each(function(){let n=e.getOrCreateInstance(this,t);if(typeof t==`string`){if(n[t]===void 0)throw TypeError(`No method named "${t}"`);n[t]()}})}};U(Oo);var ko=`popover`,Ao=`.popover-header`,jo=`.popover-body`,Mo={...Oo.Default,content:``,offset:[0,8],placement:`right`,template:`<div class="popover" role="tooltip"><div class="popover-arrow"></div><h3 class="popover-header"></h3><div class="popover-body"></div></div>`,trigger:`click`},No={...Oo.DefaultType,content:`(null|string|element|function)`};U(class e extends Oo{static get Default(){return Mo}static get DefaultType(){return No}static get NAME(){return ko}_isWithContent(){return this._getTitle()||this._getContent()}_getContentForTemplate(){return{[Ao]:this._getTitle(),[jo]:this._getContent()}}_getContent(){return this._resolvePossibleFunction(this._config.content)}static jQueryInterface(t){return this.each(function(){let n=e.getOrCreateInstance(this,t);if(typeof t==`string`){if(n[t]===void 0)throw TypeError(`No method named "${t}"`);n[t]()}})}});var Po=`scrollspy`,Fo=`.bs.scrollspy`,Io=`.data-api`,Lo=`activate${Fo}`,Ro=`click${Fo}`,zo=`load${Fo}${Io}`,Bo=`dropdown-item`,Vo=`active`,Ho=`[data-bs-spy="scroll"]`,Uo=`[href]`,Wo=`.nav, .list-group`,Go=`.nav-link`,Ko=`${Go}, .nav-item > ${Go}, .list-group-item`,qo=`.dropdown`,Jo=`.dropdown-toggle`,Yo={offset:null,rootMargin:`0px 0px -25%`,smoothScroll:!1,target:null,threshold:[.1,.5,1]},Xo={offset:`(number|null)`,rootMargin:`string`,smoothScroll:`boolean`,target:`element`,threshold:`array`},Zo=class e extends q{constructor(e,t){super(e,t),this._targetLinks=new Map,this._observableSections=new Map,this._rootElement=getComputedStyle(this._element).overflowY===`visible`?null:this._element,this._activeTarget=null,this._observer=null,this._previousScrollData={visibleEntryTop:0,parentScrollTop:0},this.refresh()}static get Default(){return Yo}static get DefaultType(){return Xo}static get NAME(){return Po}refresh(){this._initializeTargetsAndObservables(),this._maybeEnableSmoothScroll(),this._observer?this._observer.disconnect():this._observer=this._getNewObserver();for(let e of this._observableSections.values())this._observer.observe(e)}dispose(){this._observer.disconnect(),super.dispose()}_configAfterMerge(e){return e.target=It(e.target)||document.body,e.rootMargin=e.offset?`${e.offset}px 0px -30%`:e.rootMargin,typeof e.threshold==`string`&&(e.threshold=e.threshold.split(`,`).map(e=>Number.parseFloat(e))),e}_maybeEnableSmoothScroll(){this._config.smoothScroll&&(G.off(this._config.target,Ro),G.on(this._config.target,Ro,Uo,e=>{let t=this._observableSections.get(e.delegateTarget.hash);if(t){e.preventDefault();let n=this._rootElement||window,r=t.offsetTop-this._element.offsetTop;if(n.scrollTo){n.scrollTo({top:r,behavior:`smooth`});return}n.scrollTop=r}}))}_getNewObserver(){let e={root:this._rootElement,threshold:this._config.threshold,rootMargin:this._config.rootMargin};return new IntersectionObserver(e=>this._observerCallback(e),e)}_observerCallback(e){let t=e=>this._targetLinks.get(`#${e.target.id}`),n=e=>{this._previousScrollData.visibleEntryTop=e.target.offsetTop,this._process(t(e))},r=(this._rootElement||document.documentElement).scrollTop,i=r>=this._previousScrollData.parentScrollTop;this._previousScrollData.parentScrollTop=r;for(let a of e){if(!a.isIntersecting){this._activeTarget=null,this._clearActiveClass(t(a));continue}let e=a.target.offsetTop>=this._previousScrollData.visibleEntryTop;if(i&&e){if(n(a),!r)return}else!i&&!e&&n(a)}}_initializeTargetsAndObservables(){this._targetLinks=new Map,this._observableSections=new Map;let e=J.find(Uo,this._config.target);for(let t of e){if(!t.hash||Rt(t))continue;let e=J.findOne(decodeURI(t.hash),this._element);Lt(e)&&(this._targetLinks.set(decodeURI(t.hash),t),this._observableSections.set(t.hash,e))}}_process(e){this._activeTarget!==e&&(this._clearActiveClass(this._config.target),this._activeTarget=e,e.classList.add(Vo),this._activateParents(e),G.trigger(this._element,Lo,{relatedTarget:e}))}_activateParents(e){if(e.classList.contains(Bo))J.findOne(Jo,e.closest(qo)).classList.add(Vo);else for(let t of J.parents(e,Wo))for(let e of J.prev(t,Ko))e.classList.add(Vo)}_clearActiveClass(e){e.classList.remove(Vo);let t=J.find(`${Uo}.${Vo}`,e);for(let e of t)e.classList.remove(Vo)}static jQueryInterface(t){return this.each(function(){let n=e.getOrCreateInstance(this,t);if(typeof t==`string`){if(n[t]===void 0||t.startsWith(`_`)||t===`constructor`)throw TypeError(`No method named "${t}"`);n[t]()}})}};G.on(window,zo,()=>{for(let e of J.find(Ho))Zo.getOrCreateInstance(e)}),U(Zo);var Qo=`tab`,$o=`.bs.tab`,es=`hide${$o}`,ts=`hidden${$o}`,ns=`show${$o}`,rs=`shown${$o}`,is=`click${$o}`,as=`keydown${$o}`,os=`load${$o}`,ss=`ArrowLeft`,cs=`ArrowRight`,ls=`ArrowUp`,us=`ArrowDown`,ds=`Home`,fs=`End`,ps=`active`,ms=`fade`,hs=`show`,gs=`dropdown`,_s=`.dropdown-toggle`,vs=`.dropdown-menu`,ys=`:not(${_s})`,bs=`.list-group, .nav, [role="tablist"]`,xs=`.nav-item, .list-group-item`,Ss=`.nav-link${ys}, .list-group-item${ys}, [role="tab"]${ys}`,Cs=`[data-bs-toggle="tab"], [data-bs-toggle="pill"], [data-bs-toggle="list"]`,ws=`${Ss}, ${Cs}`,Ts=`.${ps}[data-bs-toggle="tab"], .${ps}[data-bs-toggle="pill"], .${ps}[data-bs-toggle="list"]`,Es=class e extends q{constructor(e){super(e),this._parent=this._element.closest(bs),this._parent&&(this._setInitialAttributes(this._parent,this._getChildren()),G.on(this._element,as,e=>this._keydown(e)))}static get NAME(){return Qo}show(){let e=this._element;if(this._elemIsActive(e))return;let t=this._getActiveElem(),n=t?G.trigger(t,es,{relatedTarget:e}):null;G.trigger(e,ns,{relatedTarget:t}).defaultPrevented||n&&n.defaultPrevented||(this._deactivate(t,e),this._activate(e,t))}_activate(e,t){e&&(e.classList.add(ps),this._activate(J.getElementFromSelector(e)),this._queueCallback(()=>{e.getAttribute(`role`)===`tab`?(e.removeAttribute(`tabindex`),e.setAttribute(`aria-selected`,!0),this._toggleDropDown(e,!0),G.trigger(e,rs,{relatedTarget:t})):e.classList.add(hs)},e,e.classList.contains(ms)))}_deactivate(e,t){e&&(e.classList.remove(ps),e.blur(),this._deactivate(J.getElementFromSelector(e)),this._queueCallback(()=>{e.getAttribute(`role`)===`tab`?(e.setAttribute(`aria-selected`,!1),e.setAttribute(`tabindex`,`-1`),this._toggleDropDown(e,!1),G.trigger(e,ts,{relatedTarget:t})):e.classList.remove(hs)},e,e.classList.contains(ms)))}_keydown(t){if(![ss,cs,ls,us,ds,fs].includes(t.key))return;t.stopPropagation(),t.preventDefault();let n=this._getChildren().filter(e=>!Rt(e)),r;if([ds,fs].includes(t.key))r=n[t.key===ds?0:n.length-1];else{let e=[cs,us].includes(t.key);r=Kt(n,t.target,e,!0)}r&&(r.focus({preventScroll:!0}),e.getOrCreateInstance(r).show())}_getChildren(){return J.find(ws,this._parent)}_getActiveElem(){return this._getChildren().find(e=>this._elemIsActive(e))||null}_setInitialAttributes(e,t){this._setAttributeIfNotExists(e,`role`,`tablist`);for(let e of t)this._setInitialAttributesOnChild(e)}_setInitialAttributesOnChild(e){e=this._getInnerElement(e);let t=this._elemIsActive(e),n=this._getOuterElement(e);e.setAttribute(`aria-selected`,t),n!==e&&this._setAttributeIfNotExists(n,`role`,`presentation`),t||e.setAttribute(`tabindex`,`-1`),this._setAttributeIfNotExists(e,`role`,`tab`),this._setInitialAttributesOnTargetPanel(e)}_setInitialAttributesOnTargetPanel(e){let t=J.getElementFromSelector(e);t&&(this._setAttributeIfNotExists(t,`role`,`tabpanel`),e.id&&this._setAttributeIfNotExists(t,`aria-labelledby`,`${e.id}`))}_toggleDropDown(e,t){let n=this._getOuterElement(e);if(!n.classList.contains(gs))return;let r=(e,r)=>{let i=J.findOne(e,n);i&&i.classList.toggle(r,t)};r(_s,ps),r(vs,hs),n.setAttribute(`aria-expanded`,t)}_setAttributeIfNotExists(e,t,n){e.hasAttribute(t)||e.setAttribute(t,n)}_elemIsActive(e){return e.classList.contains(ps)}_getInnerElement(e){return e.matches(ws)?e:J.findOne(ws,e)}_getOuterElement(e){return e.closest(xs)||e}static jQueryInterface(t){return this.each(function(){let n=e.getOrCreateInstance(this);if(typeof t==`string`){if(n[t]===void 0||t.startsWith(`_`)||t===`constructor`)throw TypeError(`No method named "${t}"`);n[t]()}})}};G.on(document,is,Cs,function(e){[`A`,`AREA`].includes(this.tagName)&&e.preventDefault(),Rt(this)||Es.getOrCreateInstance(this).show()}),G.on(window,os,()=>{for(let e of J.find(Ts))Es.getOrCreateInstance(e)}),U(Es);var Ds=`toast`,Os=`.bs.toast`,ks=`mouseover${Os}`,As=`mouseout${Os}`,js=`focusin${Os}`,Ms=`focusout${Os}`,Ns=`hide${Os}`,Ps=`hidden${Os}`,Fs=`show${Os}`,Is=`shown${Os}`,Ls=`fade`,Rs=`hide`,zs=`show`,Bs=`showing`,Vs={animation:`boolean`,autohide:`boolean`,delay:`number`},Hs={animation:!0,autohide:!0,delay:5e3},Us=class e extends q{constructor(e,t){super(e,t),this._timeout=null,this._hasMouseInteraction=!1,this._hasKeyboardInteraction=!1,this._setListeners()}static get Default(){return Hs}static get DefaultType(){return Vs}static get NAME(){return Ds}show(){G.trigger(this._element,Fs).defaultPrevented||(this._clearTimeout(),this._config.animation&&this._element.classList.add(Ls),this._element.classList.remove(Rs),Vt(this._element),this._element.classList.add(zs,Bs),this._queueCallback(()=>{this._element.classList.remove(Bs),G.trigger(this._element,Is),this._maybeScheduleHide()},this._element,this._config.animation))}hide(){this.isShown()&&!G.trigger(this._element,Ns).defaultPrevented&&(this._element.classList.add(Bs),this._queueCallback(()=>{this._element.classList.add(Rs),this._element.classList.remove(Bs,zs),G.trigger(this._element,Ps)},this._element,this._config.animation))}dispose(){this._clearTimeout(),this.isShown()&&this._element.classList.remove(zs),super.dispose()}isShown(){return this._element.classList.contains(zs)}_maybeScheduleHide(){this._config.autohide&&(this._hasMouseInteraction||this._hasKeyboardInteraction||(this._timeout=setTimeout(()=>{this.hide()},this._config.delay)))}_onInteraction(e,t){switch(e.type){case`mouseover`:case`mouseout`:this._hasMouseInteraction=t;break;case`focusin`:case`focusout`:this._hasKeyboardInteraction=t}if(t){this._clearTimeout();return}let n=e.relatedTarget;this._element===n||this._element.contains(n)||this._maybeScheduleHide()}_setListeners(){G.on(this._element,ks,e=>this._onInteraction(e,!0)),G.on(this._element,As,e=>this._onInteraction(e,!1)),G.on(this._element,js,e=>this._onInteraction(e,!0)),G.on(this._element,Ms,e=>this._onInteraction(e,!1))}_clearTimeout(){clearTimeout(this._timeout),this._timeout=null}static jQueryInterface(t){return this.each(function(){let n=e.getOrCreateInstance(this,t);if(typeof t==`string`){if(n[t]===void 0)throw TypeError(`No method named "${t}"`);n[t](this)}})}};_n(Us),U(Us);var Ws={FARMACEUTICO:`Farmacêutico`,ENFERMEIRO:`Enfermeiro`,TECNICO_ENFERMAGEM:`Técnico de enfermagem`,MEDICO:`Médico`},Gs={CENTRAL:`Farmácia Central`,UTI:`UTI Adulto`,CENTRO_CIRURGICO:`Centro Cirúrgico`,ONCOLOGIA:`Oncologia`};function Ks(e,t){let n=document.getElementById(e);n&&(n.textContent=t)}function qs(){let e=document.getElementById(`user-menu-container`);if(!e)return;let t=e.querySelector(`[data-bs-toggle="dropdown"]`);t&&Mi.getInstance(t)?.dispose();let n=r.obterUsuario();if(e.innerHTML=`<div class="dropdown fh-user-menu"><button type="button" class="fh-user-trigger" data-bs-toggle="dropdown" aria-expanded="false" aria-label="Minha conta"><span class="fh-user-avatar" id="fh-avatar"><i class="bi bi-person" aria-hidden="true"></i></span><span class="fh-user-label" id="fh-user-name">Minha conta</span><i class="bi bi-chevron-down" aria-hidden="true"></i></button><div class="dropdown-menu dropdown-menu-end fh-user-dropdown">${n?`<div class="px-3 py-2"><strong id="fh-profile-name"></strong><div class="small text-body-secondary" id="fh-profile-role"></div><div class="small text-body-secondary" id="fh-profile-unit"></div></div><hr class="dropdown-divider"><button type="button" class="dropdown-item text-danger" id="fh-logout"><i class="bi bi-box-arrow-right me-2" aria-hidden="true"></i>Sair da conta</button>`:`<div class="px-3 py-2"><strong>Minha conta</strong></div><a class="dropdown-item" href="#/login"><i class="bi bi-box-arrow-in-right me-2" aria-hidden="true"></i>Entrar no sistema</a><a class="dropdown-item" href="#/cadastro"><i class="bi bi-person-plus me-2" aria-hidden="true"></i>Criar conta</a>`}</div></div>`,!n)return;Ks(`fh-avatar`,n.nome.trim().split(/\s+/).slice(0,2).map(e=>e[0]).join(``).toUpperCase()||`U`),Ks(`fh-user-name`,n.nome),Ks(`fh-profile-name`,n.nome),Ks(`fh-profile-role`,Ws[n.perfil]??n.perfil),Ks(`fh-profile-unit`,Gs[n.unidade]??n.unidade);let a=e.querySelector(`#fh-logout`);a?.addEventListener(`click`,async()=>{a.disabled=!0;try{await i.logout(),o.limpar(),r.limpar(),window.location.hash=`#/login`}catch(e){window.alert(e instanceof Error?e.message:`Não foi possível sair.`)}finally{a.disabled=!1}})}var Js=class{dados;constructor(e){this.dados=e}get id(){return this.dados.id}get estoque(){return this.dados.estoque}estaVencido(){let e=new Date,t=[e.getFullYear(),String(e.getMonth()+1).padStart(2,`0`),String(e.getDate()).padStart(2,`0`)].join(`-`);return this.dados.validade<t}getStatus(){return this.estaVencido()?`VENCIDO`:this.estoque===0?`SEM_ESTOQUE`:this.estoque<=10?`ESTOQUE_BAIXO`:`DISPONIVEL`}podeDispensar(e){return Number.isInteger(e)&&e>0&&!this.estaVencido()&&e<=this.estoque}baixarEstoque(e){if(!this.podeDispensar(e))throw Error(`Estoque insuficiente, quantidade inválida ou medicamento vencido.`);this.dados.estoque-=e}toJSON(){return{...this.dados,status:this.getStatus()}}};function Ys(e){let t=new Date;return t.setDate(t.getDate()+e),[t.getFullYear(),String(t.getMonth()+1).padStart(2,`0`),String(t.getDate()).padStart(2,`0`)].join(`-`)}var Xs=[...[{id:1,nome:`Paracetamol 500mg`,lote:`LOT001`,validade:Ys(365),preco:.5,estoque:120,status:`DISPONIVEL`,criadoEm:new Date().toISOString()},{id:2,nome:`Dipirona 500mg`,lote:`LOT002`,validade:Ys(180),preco:.8,estoque:80,status:`DISPONIVEL`,criadoEm:new Date().toISOString()},{id:3,nome:`Amoxicilina 500mg`,lote:`LOT003`,validade:Ys(90),preco:2.5,estoque:5,status:`ESTOQUE_BAIXO`,criadoEm:new Date().toISOString()},{id:4,nome:`Omeprazol 20mg`,lote:`LOT004`,validade:Ys(200),preco:1.2,estoque:0,status:`SEM_ESTOQUE`,criadoEm:new Date().toISOString()},{id:5,nome:`Ibuprofeno 400mg`,lote:`LOT005`,validade:Ys(-10),preco:1.5,estoque:30,status:`VENCIDO`,criadoEm:new Date().toISOString()}].map(e=>new Js(e).toJSON())],Zs={async listar(e={}){{let t=e.search?.toLowerCase()??``,n=Xs.map(e=>new Js({...e}).toJSON()).filter(n=>(n.nome.toLowerCase().includes(t)||n.lote.toLowerCase().includes(t))&&(!e.lote||n.lote===e.lote)&&(!e.status||n.status===e.status)),r=e.page??1,i=e.limit??10;return{data:n.slice((r-1)*i,r*i),pagination:{page:r,limit:i,total:n.length,totalPages:Math.ceil(n.length/i)}}}},async cadastrar(e){{if(Xs.some(t=>t.nome===e.nome&&t.lote===e.lote))throw Error(`Medicamento já cadastrado neste lote.`);let t=new Js({...e,id:Math.max(0,...Xs.map(e=>e.id))+1,status:`DISPONIVEL`,criadoEm:new Date().toISOString()}).toJSON();return Xs.push(t),t}}};`http://localhost:3000/api`.replace(/\/$/,``);var Qs={async listar(){let{data:e}=await Zs.listar({limit:100});return[1,2].map(t=>({id:t,medico:{id:t,nome:t===1?`Dr. Rafael (demo)`:`Dra. Camila (demo)`,especialidade:t===1?`Clínica Geral`:`Cardiologia`},paciente:{id:t,nome:`Paciente fictício ${t}`,leito:`10${t}-A`,setor:`Internação`},status:`PENDENTE`,criadoEm:new Date().toISOString(),medicamentos:e.slice(t===1?0:2,t===1?2:5).map(e=>({id:t*100+e.id,nomeMedicamento:e.nome,dosagem:`Conforme prescrição`,quantidade:6,quantidadeDispensada:0,lotes:[e]}))}))},async buscarPorId(e){let t=(await this.listar()).find(t=>t.id===e);if(!t)throw Error(`Prescrição não encontrada.`);return t}};function Z(e){let t=document.createElement(`span`);return t.textContent=String(e??``),t.innerHTML.replace(/"/g,`&quot;`).replace(/'/g,`&#39;`)}var $s=e=>new Intl.NumberFormat(`pt-BR`,{style:`currency`,currency:`BRL`}).format(e),ec=e=>e instanceof Error?e.message:`Erro inesperado.`,tc=e=>e.normalize(`NFD`).replace(/[\u0300-\u036f]/g,``).toLowerCase();function nc(){return`<main class="container-xl catalogo-page"><h1>Prescrições médicas</h1><p class="fh-muted">Consulte as solicitações médicas recebidas do backend.</p><p class="alert alert-warning">Modo demonstração — dados fictícios.</p><div class="row g-2 mb-3"><div class="col-md-8"><input id="prescricao-busca" class="form-control" aria-label="Buscar prescrição" placeholder="Buscar médico, paciente, especialidade ou leito"></div><div class="col-md-4"><select id="prescricao-status" class="form-select" aria-label="Status"><option value="">Todos os status</option><option value="PENDENTE">Pendentes</option><option value="PARCIALMENTE_DISPENSADA">Parciais</option><option value="DISPENSADA">Dispensadas</option><option value="CANCELADA">Canceladas</option></select></div></div><div id="prescricoes-lista" aria-live="polite">Carregando...</div></main>`}async function rc(){let e=document.querySelector(`#prescricoes-lista`),t=document.querySelector(`#prescricao-busca`),n=document.querySelector(`#prescricao-status`);if(e&&t&&n)try{let r=await Qs.listar();if(!e.isConnected)return;let i=()=>{let i=tc(t.value),o=r.filter(e=>(!n.value||e.status===n.value)&&tc(`${e.id} ${e.medico.nome} ${e.medico.especialidade} ${e.paciente.nome} ${e.paciente.leito}`).includes(i));e.innerHTML=o.map(e=>`<article class="fh-card prescricao-card mb-3 p-3"><div class="d-flex justify-content-between flex-wrap gap-2"><h2 class="h5">Prescrição #${Z(e.id)}</h2><span class="badge text-bg-secondary">${Z(e.status.replace(/_/g,` `))}</span></div><div class="row my-3"><div class="col-md-6"><small>Médico responsável</small><div class="fw-bold">${Z(e.medico.nome)}</div>${Z(e.medico.especialidade)}</div><div class="col-md-6"><small>Paciente</small><div class="fw-bold">${Z(e.paciente.nome)}</div>Leito ${Z(e.paciente.leito)} · ${Z(e.paciente.setor)}</div></div><div class="table-responsive"><table class="table align-middle"><thead><tr><th>Medicamento</th><th>Dosagem</th><th>Prescrito</th><th>Restante</th></tr></thead><tbody>${e.medicamentos.map(e=>`<tr><td>${Z(e.nomeMedicamento)}</td><td>${Z(e.dosagem)}</td><td>${Z(e.quantidade)}</td><td>${Z(e.quantidade-e.quantidadeDispensada)}</td></tr>`).join(``)}</tbody></table></div>${a(e)?`<a class="btn btn-fh" href="#/dispensacao?prescricao=${encodeURIComponent(e.id)}">Dispensar</a>`:``}</article>`).join(``)||`<p>Nenhuma prescrição encontrada.</p>`};t.addEventListener(`input`,i),n.addEventListener(`change`,i),i()}catch(t){e.isConnected&&(e.textContent=ec(t))}}function ic(){return`
    <nav class="navbar navbar-expand-lg
                navbar-dark fh-navbar">

      <div class="container-xl">

        <a class="navbar-brand fw-bold" href="/">
          <i class="bi bi-plus-square-fill me-2"></i>
          FarmaHosp
        </a>

        <button
          class="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#navbarMenu"
          aria-controls="navbarMenu"
          aria-expanded="false"
          aria-label="Abrir menu">
          <span class="navbar-toggler-icon"></span>
        </button>

        <div class="collapse navbar-collapse"
             id="navbarMenu">

          <ul class="navbar-nav mx-auto">

            <li class="nav-item">
              <span class="nav-link disabled">
                <i class="bi bi-grid me-1"></i>
                Visão geral
              </span>
            </li>

            <li class="nav-item">
              <a class="nav-link" href="#/medicamentos">
                  <i class="bi bi-capsule me-1"></i>
                      Medicamentos
              </a>
            </li>

            <li class="nav-item">
              <a class="nav-link" href="#/prescricoes"><i class="bi bi-clipboard-list me-1"></i>Prescrições</a>
            </li><li class="nav-item">
              <a class="nav-link" href="#/dispensacao">
                  <i class="bi bi-clipboard-plus me-1"></i>
                      Dispensação
              </a>
            </li>

            <li class="nav-item">
              <a class="nav-link" href="#/historico"><i class="bi bi-clock-history me-1"></i>Histórico</a>
            </li>



          </ul>

          <div class="d-flex align-items-center gap-2 flex-wrap">
          <button
            id="theme-toggle"
            class="btn btn-outline-light"
            aria-label="Alternar tema">
            <i class="bi bi-moon-stars"></i>
          </button>
          <div id="user-menu-container"></div>
          </div>

        </div>
      </div>
    </nav>
  `}function ac(){return`
    <footer class="fh-footer py-4 mt-4">
      <div class="container text-center">

        <div class="institutional-logos">

          <img
            src="/images/soul-code.png"
            alt="SoulCode Academy">

          <img
            src="/images/j&j.png"
            alt="Johnson & Johnson">

          <img
            src="/images/einstein.png"
            alt="Hospital Israelita Albert Einstein">

        </div>

        <p class="fh-muted small mt-3 mb-0">
          FarmaHosp — Gestão Farmacêutica Hospitalar
        </p>

      </div>
    </footer>
  `}var oc=[{id:3,prescricaoId:101,paciente:{id:1,nome:`Maria Oliveira`,leito:`UTI-012`,setor:`UTI`},medico:{id:10,nome:`Dra. Ana Martins`,especialidade:`Cardiologia`},itens:[{medicamentoId:1,itemPrescricaoId:1001,nome:`Paracetamol`,lote:`L2026-A`,quantidade:5,precoUnitario:4.5,subtotal:22.5},{medicamentoId:2,itemPrescricaoId:1002,nome:`Dipirona`,lote:`L2026-B`,quantidade:2,precoUnitario:3.2,subtotal:6.4}],valorTotal:28.9,criadoEm:`2026-12-07T14:30:00-03:00`},{id:2,prescricaoId:102,paciente:{id:2,nome:`José Ferreira`,leito:`101-A`,setor:`Internação`},medico:{id:11,nome:`Dr. Rafael Almeida`,especialidade:`Clínica Geral`},itens:[{medicamentoId:3,itemPrescricaoId:1003,nome:`Amoxicilina`,lote:`L2026-C`,quantidade:3,precoUnitario:12.8,subtotal:38.4}],valorTotal:38.4,criadoEm:`2026-12-06T10:15:00-03:00`},{id:1,prescricaoId:103,paciente:{id:3,nome:`Ana Costa`,leito:`205-B`,setor:`Enfermaria`},medico:{id:12,nome:`Dra. Camila Souza`,especialidade:`Neurologia`},itens:[{medicamentoId:4,itemPrescricaoId:1004,nome:`Omeprazol`,lote:`L2026-D`,quantidade:4,precoUnitario:8.9,subtotal:35.6}],valorTotal:35.6,criadoEm:`2026-12-05T09:20:00-03:00`}];`http://localhost:3000/api`.replace(/\/$/,``);function sc(e){return e.normalize(`NFD`).replace(/[\u0300-\u036f]/g,``).toLowerCase()}function cc(e){let t=new Date(e);return`${t.getFullYear()}-${String(t.getMonth()+1).padStart(2,`0`)}-${String(t.getDate()).padStart(2,`0`)}`}var lc={async listar(e={},t){let n=e.page??1,r=e.limit??10;{let t=[...oc];if(e.search){let n=sc(e.search);t=t.filter(e=>sc([e.id,e.prescricaoId,e.paciente.nome,e.paciente.leito,e.medico.nome,...e.itens.map(e=>e.nome)].join(` `)).includes(n))}if(e.dataInicio){let n=e.dataInicio;t=t.filter(e=>cc(e.criadoEm)>=n)}if(e.dataFim){let n=e.dataFim;t=t.filter(e=>cc(e.criadoEm)<=n)}t.sort((e,t)=>new Date(t.criadoEm).getTime()-new Date(e.criadoEm).getTime());let i=t.length,a={totalDispensacoes:i,totalUnidades:t.reduce((e,t)=>e+t.itens.reduce((e,t)=>e+t.quantidade,0),0),valorTotal:t.reduce((e,t)=>e+Math.round(t.valorTotal*100),0)/100},o=(n-1)*r;return{data:t.slice(o,o+r),resumo:a,pagination:{page:n,limit:r,total:i,totalPages:Math.ceil(i/r)}}}}};function Q(e){let t=document.createElement(`span`);return t.textContent=String(e??``),t.innerHTML.replace(/"/g,`&quot;`).replace(/'/g,`&#39;`)}function uc(e){return Number(e).toLocaleString(`pt-BR`,{style:`currency`,currency:`BRL`})}function dc(e){let t=new Date(e);return Number.isNaN(t.getTime())?`Data indisponível`:t.toLocaleString(`pt-BR`,{dateStyle:`short`,timeStyle:`short`})}function fc(e){return e.itens.reduce((e,t)=>e+t.quantidade,0)}function pc(){return`
    <main class="container-xl historico-page">

      <header class="historico-header">

        <div>
          <h1>Histórico de dispensações</h1>

          <p class="fh-muted mb-0">
            Consulte e acompanhe os medicamentos
            dispensados.
          </p>
        </div>

        <button
          id="atualizar-historico"
          class="btn btn-outline-secondary"
          type="button"
        >
          <i class="bi bi-arrow-clockwise me-2"></i>
          Atualizar
        </button>

      </header>

      <div class="alert alert-warning">Modo demonstração: registros fictícios.</div>
      <div
        id="historico-feedback"
        role="status"
        aria-live="polite"
      ></div>

      <section class="row g-3 mb-4">

        <div class="col-12 col-md-4">
          <article class="historico-stat-card">

            <div class="historico-stat-icon">
              <i class="bi bi-clipboard-check"></i>
            </div>

            <div>
              <span class="historico-stat-label">
                Dispensações
              </span>

              <h2 id="historico-total">--</h2>
            </div>

          </article>
        </div>

        <div class="col-12 col-md-4">
          <article class="historico-stat-card">

            <div class="historico-stat-icon">
              <i class="bi bi-box-seam"></i>
            </div>

            <div>
              <span class="historico-stat-label">
                Unidades dispensadas
              </span>

              <h2 id="historico-unidades">--</h2>
            </div>

          </article>
        </div>

        <div class="col-12 col-md-4">
          <article class="historico-stat-card">

            <div class="historico-stat-icon">
              <i class="bi bi-cash-stack"></i>
            </div>

            <div>
              <span class="historico-stat-label">
                Valor total
              </span>

              <h2 id="historico-valor">--</h2>
            </div>

          </article>
        </div>

      </section>

      <section class="historico-card">

        <div class="historico-filtros">

          <div class="row g-3 align-items-end">

            <div class="col-12 col-lg-5">

              <label
                for="historico-search"
                class="form-label"
              >
                Pesquisar
              </label>

              <div class="input-group">

                <span class="input-group-text">
                  <i class="bi bi-search"></i>
                </span>

                <input
                  id="historico-search"
                  type="search"
                  class="form-control"
                  placeholder="Paciente, leito ou prescrição..."
                  autocomplete="off"
                />

              </div>

            </div>

            <div class="col-6 col-lg-2">

              <label
                for="historico-inicio"
                class="form-label"
              >
                Data inicial
              </label>

              <input
                id="historico-inicio"
                type="date"
                class="form-control"
              />

            </div>

            <div class="col-6 col-lg-2">

              <label
                for="historico-fim"
                class="form-label"
              >
                Data final
              </label>

              <input
                id="historico-fim"
                type="date"
                class="form-control"
              />

            </div>

            <div class="col-6 col-lg-1">

              <button
                id="historico-filtrar"
                class="btn btn-fh w-100"
                type="button"
                aria-label="Aplicar filtros"
                title="Aplicar filtros"
              >
                <i class="bi bi-funnel"></i>
              </button>

            </div>

            <div class="col-6 col-lg-2">

              <button
                id="historico-limpar"
                class="btn btn-outline-secondary w-100"
                type="button"
              >
                Limpar
              </button>

            </div>

          </div>

        </div>

        <div class="table-responsive">

          <table class="table historico-table align-middle">

            <thead>
              <tr>
                <th>Registro</th>
                <th>Paciente</th>
                <th>Leito</th>
                <th>Médico</th>
                <th>Data e hora</th>
                <th>Unidades</th>
                <th>Valor total</th>
                <th>Status</th>
                <th>Ação</th>
              </tr>
            </thead>

            <tbody id="historico-body">

              <tr>
                <td colspan="9" class="text-center py-5">

                  <div
                    class="spinner-border"
                    role="status"
                  >
                    <span class="visually-hidden">
                      Carregando...
                    </span>
                  </div>

                </td>
              </tr>

            </tbody>

          </table>

        </div>

        <footer class="historico-pagination">

          <span
            id="historico-info"
            class="fh-muted"
          >
            Carregando registros...
          </span>

          <div class="d-flex align-items-center gap-2">

            <button
              id="historico-prev"
              class="btn btn-outline-secondary btn-sm"
              type="button"
              aria-label="Página anterior"
              disabled
            >
              <i class="bi bi-chevron-left"></i>
            </button>

            <span
              id="historico-page"
              class="historico-page-number"
            >
              1
            </span>

            <button
              id="historico-next"
              class="btn btn-outline-secondary btn-sm"
              type="button"
              aria-label="Próxima página"
              disabled
            >
              <i class="bi bi-chevron-right"></i>
            </button>

          </div>

        </footer>

      </section>

      <div
        class="modal fade"
        id="historicoModal"
        tabindex="-1"
        aria-labelledby="historicoModalTitulo"
        aria-hidden="true"
      >

        <div class="modal-dialog modal-xl modal-dialog-centered
                    modal-dialog-scrollable">

          <div class="modal-content">

            <div class="modal-header">

              <h5
                class="modal-title"
                id="historicoModalTitulo"
              >
                Detalhes da dispensação
              </h5>

              <button
                type="button"
                class="btn-close"
                data-bs-dismiss="modal"
                aria-label="Fechar"
              ></button>

            </div>

            <div
              class="modal-body"
              id="historico-modal-body"
            ></div>

            <div class="modal-footer">

              <button
                type="button"
                class="btn btn-outline-secondary"
                data-bs-dismiss="modal"
              >
                Fechar
              </button>

            </div>

          </div>

        </div>

      </div>

    </main>
  `}function mc(){let{body:e,search:t,inicio:n,fim:r,filtrar:i,limpar:a,atualizar:o,prev:s,next:c,info:l,page:u,total:d,unidades:f,valor:p,feedback:m,modal:h,modalBody:g,modalTitulo:_}={body:document.querySelector(`#historico-body`),search:document.querySelector(`#historico-search`),inicio:document.querySelector(`#historico-inicio`),fim:document.querySelector(`#historico-fim`),filtrar:document.querySelector(`#historico-filtrar`),limpar:document.querySelector(`#historico-limpar`),atualizar:document.querySelector(`#atualizar-historico`),prev:document.querySelector(`#historico-prev`),next:document.querySelector(`#historico-next`),info:document.querySelector(`#historico-info`),page:document.querySelector(`#historico-page`),total:document.querySelector(`#historico-total`),unidades:document.querySelector(`#historico-unidades`),valor:document.querySelector(`#historico-valor`),feedback:document.querySelector(`#historico-feedback`),modal:document.querySelector(`#historicoModal`),modalBody:document.querySelector(`#historico-modal-body`),modalTitulo:document.querySelector(`#historicoModalTitulo`)};if(!e||!t||!n||!r||!i||!a||!o||!s||!c||!l||!u||!d||!f||!p||!m||!h||!g||!_)return;let v={body:e,search:t,inicio:n,fim:r,filtrar:i,limpar:a,atualizar:o,prev:s,next:c,info:l,page:u,total:d,unidades:f,valor:p,feedback:m,modal:h,modalBody:g,modalTitulo:_},y=[],b=1,x=1,S,C,w=0;function T(){return v.body.isConnected}function E(e,t){v.feedback.innerHTML=`
      <div
        class="alert alert-${t} alert-dismissible fade show"
        role="alert"
      >
        ${Q(e)}

        <button
          type="button"
          class="btn-close"
          data-bs-dismiss="alert"
          aria-label="Fechar"
        ></button>
      </div>
    `}function D(e){v.total.textContent=String(e.resumo?.totalDispensacoes??e.pagination.total).padStart(2,`0`),v.unidades.textContent=e.resumo?String(e.resumo.totalUnidades):`--`,v.valor.textContent=e.resumo?uc(e.resumo.valorTotal):`--`}function O(){y.length?v.body.innerHTML=y.map(e=>`
          <tr>

            <td>
              <strong>
                #${String(e.id).padStart(3,`0`)}
              </strong>

              <small class="d-block fh-muted">
                Prescrição #${Q(e.prescricaoId)}
              </small>
            </td>

            <td>
              <strong>
                ${Q(e.paciente.nome)}
              </strong>

              <small class="d-block fh-muted">
                ${Q(e.paciente.setor)}
              </small>
            </td>

            <td>
              <span class="historico-leito">
                ${Q(e.paciente.leito)}
              </span>
            </td>

            <td>
              ${Q(e.medico.nome)}

              <small class="d-block fh-muted">
                ${Q(e.medico.especialidade)}
              </small>
            </td>

            <td>
              ${Q(dc(e.criadoEm))}
            </td>

            <td>
              ${fc(e)}
            </td>

            <td class="historico-money">
              ${uc(e.valorTotal)}
            </td>

            <td>
              <span class="historico-status">
                <i class="bi bi-check-circle"></i>
                Concluída
              </span>
            </td>

            <td>
              <button
                type="button"
                class="btn btn-outline-secondary btn-sm"
                data-historico-id="${Q(e.id)}"
                title="Visualizar detalhes"
                aria-label="Visualizar detalhes da dispensação"
              >
                <i class="bi bi-eye"></i>
              </button>
            </td>

          </tr>
        `).join(``):v.body.innerHTML=`
        <tr>
          <td colspan="9">

            <div class="historico-empty">

              <i class="bi bi-clock-history"></i>

              <h5>Nenhuma dispensação encontrada</h5>

              <p>
                Não existem registros para os filtros
                selecionados.
              </p>

            </div>

          </td>
        </tr>
      `}function k(e){v.modalTitulo.textContent=`Dispensação #${e.id}`;let t=e.itens.map(e=>`
          <tr>
            <td>${Q(e.nome)}</td>
            <td>${Q(e.lote)}</td>
            <td>${e.quantidade}</td>
            <td>${uc(e.precoUnitario)}</td>
            <td>${uc(e.subtotal)}</td>
          </tr>
        `).join(``);v.modalBody.innerHTML=`
      <div class="row g-3 mb-4">

        <div class="col-md-6">
          <div class="historico-detail-card">

            <h6>
              <i class="bi bi-person me-2"></i>
              Paciente
            </h6>

            <strong>
              ${Q(e.paciente.nome)}
            </strong>

            <p class="mb-1">
              Leito:
              ${Q(e.paciente.leito)}
            </p>

            <p class="mb-0">
              Setor:
              ${Q(e.paciente.setor)}
            </p>

          </div>
        </div>

        <div class="col-md-6">
          <div class="historico-detail-card">

            <h6>
              <i class="bi bi-person-badge me-2"></i>
              Médico responsável
            </h6>

            <strong>
              ${Q(e.medico.nome)}
            </strong>

            <p class="mb-1">
              ${Q(e.medico.especialidade)}
            </p>

            <p class="mb-0">
              Prescrição #${Q(e.prescricaoId)}
            </p>

          </div>
        </div>

      </div>

      <h6 class="mb-3">Medicamentos dispensados</h6>

      <div class="table-responsive">

        <table class="table align-middle">

          <thead>
            <tr>
              <th>Medicamento</th>
              <th>Lote</th>
              <th>Quantidade</th>
              <th>Preço unitário</th>
              <th>Subtotal</th>
            </tr>
          </thead>

          <tbody>
            ${t}
          </tbody>

        </table>

      </div>

      <div class="historico-detail-total">

        <div>
          <small class="fh-muted">
            Data da dispensação
          </small>

          <p class="mb-0">
            ${Q(dc(e.criadoEm))}
          </p>
        </div>

        <div>
          <small class="fh-muted">
            Valor total
          </small>

          <h4 class="mb-0">
            ${uc(e.valorTotal)}
          </h4>
        </div>

      </div>
    `,wa.getOrCreateInstance(v.modal).show()}async function A(){if(!T())return;C?.abort();let e=++w;if(v.inicio.value&&v.fim.value&&v.inicio.value>v.fim.value)E(`A data inicial não pode ser posterior à data final.`,`warning`),v.atualizar.disabled=!1;else{C=new AbortController,v.feedback.innerHTML=``,v.prev.disabled=!0,v.next.disabled=!0,v.atualizar.disabled=!0,y=[],v.body.innerHTML=`
      <tr>
        <td colspan="9" class="text-center py-5">

          <div
            class="spinner-border"
            role="status"
          >
            <span class="visually-hidden">
              Carregando...
            </span>
          </div>

          <p class="fh-muted mt-3 mb-0">
            Carregando histórico...
          </p>

        </td>
      </tr>
    `;try{let t=await lc.listar({page:b,limit:10,...v.search.value.trim()?{search:v.search.value.trim()}:{},...v.inicio.value?{dataInicio:v.inicio.value}:{},...v.fim.value?{dataFim:v.fim.value}:{}},C.signal);if(!T()||e!==w)return;if(y=t.data,x=Math.max(1,t.pagination.totalPages),b>x){b=x,A();return}O(),D(t);let n=t.pagination.total,r=n===0?0:(b-1)*10+1,i=Math.min(b*10,n);v.info.textContent=`Mostrando ${r}–${i} de ${n} registros`,v.page.textContent=String(b),v.prev.disabled=b<=1,v.next.disabled=b>=x}catch(t){if(!T()||e!==w||t instanceof Error&&t.name===`AbortError`)return;v.body.innerHTML=`
        <tr>
          <td colspan="9" class="text-center py-5">
            Não foi possível carregar os registros.
          </td>
        </tr>
      `,v.info.textContent=`Histórico indisponível`,v.total.textContent=`--`,v.unidades.textContent=`--`,v.valor.textContent=`--`,E(t instanceof Error?t.message:`Erro ao consultar o histórico.`,`danger`)}finally{T()&&e===w&&(v.atualizar.disabled=!1)}}}function j(){clearTimeout(S),b=1,A()}v.search.addEventListener(`input`,()=>{clearTimeout(S),C?.abort(),w++,S=setTimeout(()=>{j()},350)}),v.filtrar.addEventListener(`click`,j),v.limpar.addEventListener(`click`,()=>{v.search.value=``,v.inicio.value=``,v.fim.value=``,j()}),v.atualizar.addEventListener(`click`,()=>{clearTimeout(S),A()}),v.prev.addEventListener(`click`,()=>{b<=1||(b--,A())}),v.next.addEventListener(`click`,()=>{b>=x||(b++,A())}),v.body.addEventListener(`click`,e=>{if(!(e.target instanceof Element))return;let t=e.target.closest(`button[data-historico-id]`);if(!t)return;let n=Number(t.dataset.historicoId),r=y.find(e=>e.id===n);r&&k(r)}),A().then(()=>{let e=Number(new URLSearchParams(location.hash.split(`?`)[1]??``).get(`confirmada`));T()&&Number.isSafeInteger(e)&&e>0&&y.some(t=>t.id===e)&&E(`Dispensação #${e} registrada.`,`success`)})}var hc={DISPONIVEL:`Disponível`,ESTOQUE_BAIXO:`Estoque baixo`,SEM_ESTOQUE:`Sem estoque`,VENCIDO:`Vencido`};function gc(e){let t=document.createElement(`span`);return t.textContent=e,t.innerHTML}function _c(e){return new Intl.NumberFormat(`pt-BR`,{style:`currency`,currency:`BRL`}).format(e)}function vc(e){return e.slice(0,10).split(`-`).reverse().join(`/`)}function yc(){let e=new Date;return[e.getFullYear(),String(e.getMonth()+1).padStart(2,`0`),String(e.getDate()).padStart(2,`0`)].join(`-`)}function bc(e){return e.status===`VENCIDO`||e.validade.slice(0,10)<yc()}function $(e,t,n){let r=document.querySelector(e);r&&(r.innerHTML=`
    <div
      class="alert alert-${n} alert-dismissible fade show"
      role="alert">

      <i class="bi ${{success:`bi-check-circle-fill`,danger:`bi-exclamation-circle-fill`,warning:`bi-exclamation-triangle-fill`,info:`bi-info-circle-fill`}[n]} me-2"></i>

      ${gc(t)}

      <button
        type="button"
        class="btn-close"
        data-bs-dismiss="alert"
        aria-label="Fechar mensagem">
      </button>

    </div>
  `)}function xc(e){let t=document.querySelector(`#medicamentos-body`);if(!t)return;if(e.length===0){t.innerHTML=`
      <tr>
        <td colspan="7" class="text-center py-5">

          <i class="bi bi-search fs-3 d-block mb-2"></i>

          Nenhum medicamento encontrado.

        </td>
      </tr>
    `;return}let n=o.listarItens();t.innerHTML=e.map(e=>{let t=n.find(t=>t.medicamento.id===e.id)?.quantidade??0,r=bc(e),i=Math.max(0,e.estoque-t),a=r||e.status===`SEM_ESTOQUE`||i===0,o=r?`VENCIDO`:e.status,s=`Abrir dispensação`;return r?s=`Medicamento vencido`:e.estoque<=0?s=`Medicamento sem estoque`:i===0&&(s=`Limite de estoque selecionado`),`
      <tr>

        <!-- Nome -->
        <td class="fw-medium">
          ${gc(e.nome)}
        </td>

        <!-- Lote -->
        <td>
          ${gc(e.lote)}
        </td>

        <!-- Validade -->
        <td>
          ${gc(vc(e.validade))}
        </td>

        <!-- Preço -->
        <td>
          ${_c(e.preco)}
        </td>

        <!-- Estoque -->
        <td>
          ${e.estoque}

          ${t>0?`
                <small class="d-block fh-muted">
                  ${t} no carrinho
                </small>
              `:``}
        </td>

        <!-- Status -->
        <td>

          <span class="status status-${o.toLowerCase().replace(/_/g,`-`)}">

            ${hc[o]}

          </span>

        </td>

        <!-- Ação -->
        <td class="text-center">

          <button
            type="button"
            class="btn-adicionar"
            data-id="${e.id}"
            title="${s}"
            aria-label="${s}"
            ${a?`disabled`:``}>

            <i class="bi bi-plus-lg"></i>

          </button>

        </td>

      </tr>
    `}).join(``)}function Sc(){return`
    <main class="container-xl catalogo-page">

      <!-- ======================================
           CABEÇALHO
      ======================================= -->

      <header class="catalogo-header">

        <div>

          <h1>Medicamentos</h1>

          <p>Controle de estoque e lotes</p>

        </div>

        <div class="d-flex flex-wrap gap-2">

          <!-- Carrinho -->
          <a
            href="#/dispensacao"
            class="btn btn-outline-secondary">

            <i class="bi bi-cart3 me-2"></i>

            Carrinho

            <span
              id="catalogo-carrinho-contador"
              class="badge text-bg-secondary ms-1">

              ${o.totalUnidades()}

            </span>

          </a>

          <!-- Cadastrar medicamento -->
          <button
            type="button"
            class="btn btn-fh btn-cadastrar"
            data-bs-toggle="modal"
            data-bs-target="#cadastroModal">

            <i class="bi bi-plus-lg me-1"></i>

            Cadastrar

          </button>

        </div>

      </header>

      <!-- ======================================
           INDICADORES
      ======================================= -->

      <section
        class="row g-3 mb-4"
        aria-label="Indicadores de estoque">

        <!-- Disponíveis -->
        <div class="col-12 col-sm-4">

          <article class="indicador-card">

            <span>Disponíveis</span>

            <strong
              id="total-disponiveis"
              class="metric-success">

              00

            </strong>

          </article>

        </div>

        <!-- Estoque baixo -->
        <div class="col-12 col-sm-4">

          <article class="indicador-card">

            <span>Estoque baixo</span>

            <strong
              id="total-baixo"
              class="metric-warning">

              00

            </strong>

          </article>

        </div>

        <!-- Vencidos -->
        <div class="col-12 col-sm-4">

          <article class="indicador-card">

            <span>Vencidos</span>

            <strong
              id="total-vencidos"
              class="metric-danger">

              00

            </strong>

          </article>

        </div>

      </section>

      <!-- Feedback -->
      <div
        id="feedback"
        role="status"
        aria-live="polite">
      </div>

      <!-- ======================================
           CATÁLOGO
      ======================================= -->

      <section class="catalogo-card">

        <!-- Pesquisa e filtros -->
        <div class="catalogo-filtros">

          <!-- Pesquisa -->
          <div class="campo-pesquisa">

            <i class="bi bi-search"></i>

            <input
              id="search"
              type="search"
              placeholder="Buscar medicamento..."
              aria-label="Buscar medicamento ou lote"
              autocomplete="off">

          </div>

          <!-- Filtro por lote -->
          <select
            id="lote-filter"
            class="form-select filtro-lote"
            aria-label="Filtrar por lote">

            <option value="">
              Todos os lotes
            </option>

          </select>

          <!-- Filtro por status -->
          <select
            id="status-filter"
            class="form-select filtro-lote"
            aria-label="Filtrar por status">

            <option value="">
              Todos os status
            </option>

            ${Object.entries(hc).map(([e,t])=>`
                  <option value="${e}">
                    ${t}
                  </option>
                `).join(``)}

          </select>

        </div>

        <!-- ======================================
             TABELA
        ======================================= -->

        <div class="table-responsive">

          <table class="table catalogo-table align-middle">

            <thead>

              <tr>

                <th scope="col">
                  Medicamento
                </th>

                <th scope="col">
                  Lote
                </th>

                <th scope="col">
                  Validade
                </th>

                <th scope="col">
                  Preço Unit.
                </th>

                <th scope="col">
                  Estoque
                </th>

                <th scope="col">
                  Status
                </th>

                <th scope="col" class="text-center">
                  Ação
                </th>

              </tr>

            </thead>

            <tbody id="medicamentos-body">

              <tr>

                <td colspan="7" class="text-center py-5">

                  <span
                    class="spinner-border spinner-border-sm me-2">
                  </span>

                  Carregando medicamentos...

                </td>

              </tr>

            </tbody>

          </table>

        </div>

        <!-- ======================================
             PAGINAÇÃO
        ======================================= -->

        <div class="catalogo-rodape">

          <small id="table-info"></small>

          <div class="d-flex gap-2">

            <button
              type="button"
              class="btn btn-outline-secondary"
              id="prev-page"
              disabled>

              <i class="bi bi-chevron-left me-1"></i>

              Anterior

            </button>

            <button
              type="button"
              class="btn btn-outline-secondary"
              id="next-page"
              disabled>

              Próxima

              <i class="bi bi-chevron-right ms-1"></i>

            </button>

          </div>

        </div>

      </section>

    </main>

    <!-- ======================================
         MODAL DE CADASTRO
    ======================================= -->

    <div
      class="modal fade"
      id="cadastroModal"
      tabindex="-1"
      aria-labelledby="tituloCadastro"
      aria-hidden="true">

      <div class="modal-dialog modal-dialog-centered">

        <form
          id="cadastro-form"
          class="modal-content">

          <!-- Cabeçalho do modal -->
          <div class="modal-header">

            <h2
              class="fs-5 mb-0"
              id="tituloCadastro">

              Cadastrar medicamento

            </h2>

            <button
              type="button"
              class="btn-close"
              data-bs-dismiss="modal"
              aria-label="Fechar">
            </button>

          </div>

          <!-- Campos -->
          <div class="modal-body d-grid gap-3">

            <div
              id="form-feedback"
              role="alert">
            </div>

            <!-- Nome -->
            <div>

              <label
                for="cadastro-nome"
                class="form-label">

                Medicamento *

              </label>

              <input
                id="cadastro-nome"
                class="form-control"
                name="nome"
                type="text"
                placeholder="Ex.: Paracetamol"
                required>

            </div>

            <!-- Lote -->
            <div>

              <label
                for="cadastro-lote"
                class="form-label">

                Lote *

              </label>

              <input
                id="cadastro-lote"
                class="form-control"
                name="lote"
                type="text"
                placeholder="Ex.: L2026-A"
                required>

            </div>

            <!-- Validade -->
            <div>

              <label
                for="cadastro-validade"
                class="form-label">

                Validade *

              </label>

              <input
                id="cadastro-validade"
                class="form-control"
                name="validade"
                type="date"
                required>

            </div>

            <!-- Preço -->
            <div>

              <label
                for="cadastro-preco"
                class="form-label">

                Preço unitário (R$) *

              </label>

              <input
                id="cadastro-preco"
                class="form-control"
                name="preco"
                type="number"
                min="0"
                step="0.01"
                placeholder="0,00"
                required>

            </div>

            <!-- Estoque -->
            <div>

              <label
                for="cadastro-estoque"
                class="form-label">

                Estoque *

              </label>

              <input
                id="cadastro-estoque"
                class="form-control"
                name="estoque"
                type="number"
                min="0"
                step="1"
                placeholder="0"
                required>

            </div>

          </div>

          <!-- Rodapé do modal -->
          <div class="modal-footer">

            <button
              type="button"
              class="btn btn-outline-secondary"
              data-bs-dismiss="modal">

              Cancelar

            </button>

            <button
              type="submit"
              class="btn btn-fh">

              <i class="bi bi-check-lg me-1"></i>

              Cadastrar medicamento

            </button>

          </div>

        </form>

      </div>

    </div>
  `}function Cc(){let e=[],t=1,n=1,r=0,i,a=!1,s=document.querySelector(`#search`),c=document.querySelector(`#status-filter`),l=document.querySelector(`#lote-filter`),u=document.querySelector(`#cadastro-form`),d=document.querySelector(`#prev-page`),f=document.querySelector(`#next-page`),p=document.querySelector(`#medicamentos-body`),m=document.querySelector(`#table-info`),h=document.querySelector(`#cadastroModal`),g=document.querySelector(`#total-disponiveis`),_=document.querySelector(`#total-baixo`),v=document.querySelector(`#total-vencidos`),y=document.querySelector(`#catalogo-carrinho-contador`);if(!s||!c||!l||!u||!d||!f||!p||!m||!h||!g||!_||!v||!y){console.error(`Não foi possível inicializar o catálogo de medicamentos.`);return}let b={search:s,status:c,lote:l,form:u,prev:d,next:f,tbody:p,tableInfo:m,modalElement:h,totalDisponiveis:g,totalBaixo:_,totalVencidos:v,contadorCarrinho:y};function x(){return b.tbody.isConnected}function S(){x()&&(b.contadorCarrinho.textContent=String(o.totalUnidades()))}async function C(){let e=new Set,t=1,n=1;do{let r=await Zs.listar({page:t,limit:10});if(!x())return;if(r.data.forEach(t=>{e.add(t.lote)}),n=r.pagination.totalPages,r.data.length===0)break;t++}while(t<=n);let r=b.lote.value;b.lote.replaceChildren(new Option(`Todos os lotes`,``));for(let t of Array.from(e).sort())b.lote.add(new Option(t,t));e.has(r)&&(b.lote.value=r)}async function w(){let[e,t,n]=await Promise.all([Zs.listar({status:`DISPONIVEL`,page:1,limit:1}),Zs.listar({status:`ESTOQUE_BAIXO`,page:1,limit:1}),Zs.listar({status:`VENCIDO`,page:1,limit:1})]);x()&&(b.totalDisponiveis.textContent=String(e.pagination.total).padStart(2,`0`),b.totalBaixo.textContent=String(t.pagination.total).padStart(2,`0`),b.totalVencidos.textContent=String(n.pagination.total).padStart(2,`0`))}async function T(){if(!x())return;let i=++r;e=[],b.tbody.innerHTML=`
      <tr>

        <td colspan="7" class="text-center py-4">

          <span
            class="spinner-border spinner-border-sm me-2">
          </span>

          Carregando medicamentos...

        </td>

      </tr>
    `,b.prev.disabled=!0,b.next.disabled=!0;try{let a=await Zs.listar({page:t,limit:10,search:b.search.value.trim(),...b.lote.value?{lote:b.lote.value}:{},...b.status.value?{status:b.status.value}:{}});if(i!==r||!x())return;e=a.data,n=a.pagination.totalPages,xc(e),b.tableInfo.textContent=`${a.pagination.total} registro(s) — Página ${t} de ${Math.max(1,n)}`,b.prev.disabled=t<=1,b.next.disabled=t>=n}catch(t){if(i!==r||!x())return;e=[],xc([]),b.tableInfo.textContent=`Não foi possível carregar os registros.`,$(`#feedback`,t instanceof Error?t.message:`Erro ao carregar medicamentos.`,`danger`)}}b.tbody.addEventListener(`click`,t=>{if(!(t.target instanceof Element))return;let n=t.target.closest(`.btn-adicionar`);if(!n||n.disabled)return;let r=Number(n.dataset.id);if(!Number.isInteger(r))return;let i=e.find(e=>e.id===r);if(!i)$(`#feedback`,`Medicamento não encontrado.`,`danger`);else try{if(bc(i))throw Error(`Não é permitido adicionar medicamentos vencidos.`);if(i.estoque<=0)throw Error(`Medicamento sem estoque disponível.`);window.location.hash=`#/dispensacao`,S(),xc(e),$(`#feedback`,`Selecione a prescrição na aba Dispensação.`,`success`)}catch(e){$(`#feedback`,e instanceof Error?e.message:`Erro ao adicionar medicamento.`,`danger`)}}),b.search.addEventListener(`input`,()=>{clearTimeout(i),r++,i=setTimeout(()=>{x()&&(t=1,T())},300)}),b.status.addEventListener(`change`,()=>{clearTimeout(i),t=1,T()}),b.lote.addEventListener(`change`,()=>{clearTimeout(i),t=1,T()}),b.prev.addEventListener(`click`,()=>{clearTimeout(i),t<=1||(t--,T())}),b.next.addEventListener(`click`,()=>{clearTimeout(i),t>=n||(t++,T())}),b.form.addEventListener(`submit`,async e=>{if(e.preventDefault(),a||!b.form.reportValidity())return;let n=b.form.querySelector(`#form-feedback`);n&&(n.innerHTML=``);let r=new FormData(b.form),o={nome:String(r.get(`nome`)??``).trim(),lote:String(r.get(`lote`)??``).trim(),validade:String(r.get(`validade`)??``),preco:Number(r.get(`preco`)),estoque:Number(r.get(`estoque`))};if(!o.nome||!o.lote||!o.validade||!Number.isFinite(o.preco)||o.preco<0||!Number.isInteger(o.estoque)||o.estoque<0){$(`#form-feedback`,`Preencha todos os campos corretamente.`,`danger`);return}let s=b.form.querySelector(`button[type="submit"]`);if(s){a=!0,s.disabled=!0,s.innerHTML=`
        <span
          class="spinner-border spinner-border-sm me-2">
        </span>

        Cadastrando...
      `;try{if(await Zs.cadastrar(o),!x())return;wa.getOrCreateInstance(b.modalElement).hide(),b.form.reset(),n&&(n.innerHTML=``),$(`#feedback`,`Medicamento cadastrado com sucesso!`,`success`),clearTimeout(i),b.search.value=``,b.status.value=``,b.lote.value=``,t=1,await T();try{await Promise.all([w(),C()])}catch{if(!x())return;$(`#feedback`,`Medicamento cadastrado, mas não foi possível atualizar todos os indicadores.`,`warning`)}}catch(e){if(!x())return;$(`#form-feedback`,e instanceof Error?e.message:`Erro ao cadastrar medicamento.`,`danger`)}finally{a=!1,s.disabled=!1,s.innerHTML=`
          <i class="bi bi-check-lg me-1"></i>

          Cadastrar medicamento
        `}}}),b.modalElement.addEventListener(`show.bs.modal`,()=>{let e=b.form.querySelector(`#form-feedback`);e&&(e.innerHTML=``)}),S(),T(),w().catch(()=>{x()&&$(`#feedback`,`Não foi possível carregar os indicadores.`,`warning`)}),C().catch(()=>{x()&&$(`#feedback`,`Não foi possível carregar os lotes.`,`warning`)})}`http://localhost:3000/api`.replace(/\/$/,``);var wc={async finalizar(e,t){throw Error(`A finalização real está desabilitada no modo demonstração.`)}};function Tc(){return`<main class="container-xl dispensacao-page"><h1>Nova dispensação</h1><p class="fh-muted">Selecione uma prescrição e adicione os medicamentos manualmente.</p><div class="alert alert-warning">Modo demonstração: a baixa real está desabilitada.</div><div id="dispensacao-feedback" role="status"></div><section class="fh-card p-3 mb-3"><label for="prescricao-filter" class="form-label">Prescrição médica</label><select id="prescricao-filter" class="form-select" disabled><option>Carregando...</option></select><div id="prescricao-dados" class="mt-3"></div></section><div class="row g-3"><section class="col-xl-7"><div class="fh-card p-3"><h2 class="h5">Medicamentos prescritos</h2><input id="busca-dispensacao" class="form-control mb-3" placeholder="Buscar medicamento" aria-label="Buscar medicamento"><div id="lista-dispensacao"></div></div></section><section class="col-xl-5"><div class="fh-card p-3 carrinho-card"><h2 class="h5">Carrinho de dispensação</h2><div id="carrinho-itens"></div><hr><div class="d-flex justify-content-between"><strong>Total estimado</strong><strong id="valor-total"></strong></div><div id="total-unidades" class="fh-muted mb-3"></div><button id="finalizar-dispensacao" class="btn btn-fh w-100 mb-2" disabled>Finalizar dispensação</button><button id="limpar-carrinho" class="btn btn-outline-secondary w-100" disabled>Limpar carrinho</button></div></section></div></main>`}var Ec=e=>{let t=new Date,n=`${t.getFullYear()}-${String(t.getMonth()+1).padStart(2,`0`)}-${String(t.getDate()).padStart(2,`0`)}`;return e.status===`VENCIDO`||e.validade.slice(0,10)<n},Dc=``,Oc=``;async function kc(){let e=document.querySelector(`#prescricao-filter`),t=document.querySelector(`#lista-dispensacao`),n=document.querySelector(`#carrinho-itens`),r=document.querySelector(`#busca-dispensacao`),i=document.querySelector(`#prescricao-dados`),s=document.querySelector(`#dispensacao-feedback`),c=document.querySelector(`#finalizar-dispensacao`),l=document.querySelector(`#limpar-carrinho`),u=document.querySelector(`#valor-total`),d=document.querySelector(`#total-unidades`),f=[],p=!0,m=0,h=!1,g=(e,t=`danger`)=>{s.innerHTML=`<div class="alert alert-${t}">${Z(e)}</div>`},_=()=>{if(!t.isConnected)return;let a=o.obterPrescricao(),s=p||o.emEnvio()||h;e.disabled=s,r.disabled=s||!a,i.innerHTML=a?`<div class="row g-2"><div class="col-md-6"><strong>Paciente:</strong> ${Z(a.paciente.nome)}<br><strong>Leito:</strong> ${Z(a.paciente.leito)}</div><div class="col-md-6"><strong>Médico:</strong> ${Z(a.medico.nome)}<br>${Z(a.medico.especialidade)}</div></div>`:``;let f=o.listarItens(),m=tc(r.value);t.innerHTML=p?`Carregando...`:a?a.medicamentos.filter(e=>tc(e.nomeMedicamento).includes(m)).map(e=>`<article class="border rounded p-3 mb-2"><strong>${Z(e.nomeMedicamento)}</strong> · ${Z(e.dosagem)}<div class="fh-muted small">Prescrito: ${Z(e.quantidade)} · Restante: ${Z(e.quantidade-e.quantidadeDispensada)}</div>${e.lotes.map(e=>{let t=f.find(t=>t.medicamento.id===e.id)?.quantidade??0,n=o.limite(e);return`<div class="d-flex justify-content-between align-items-center gap-2 border-top mt-2 pt-2"><div><div>Lote ${Z(e.lote)} · ${Z($s(e.preco))}</div><small>${Ec(e)?`Vencido`:`Estoque: ${Z(e.estoque)} · No carrinho: ${t}`}</small></div><button class="btn btn-fh btn-sm" data-add="${Z(e.id)}" aria-label="Adicionar ${Z(e.nome)}" ${s||Ec(e)||t>=n?`disabled`:``}>+</button></div>`}).join(``)||`<p class="text-danger">Sem lote disponível.</p>`}</article>`).join(``)||`Nenhum medicamento encontrado.`:`Selecione uma prescrição.`,n.innerHTML=f.map(e=>`<div class="border-bottom py-2"><strong>${Z(e.medicamento.nome)}</strong><div class="small">Lote ${Z(e.medicamento.lote)} · ${Z($s(o.calcularSubtotal(e)))}</div><div class="d-flex align-items-center gap-2"><button class="btn btn-outline-secondary btn-sm" data-action="minus" data-id="${e.medicamento.id}" ${s?`disabled`:``}>−</button>${e.quantidade}<button class="btn btn-outline-secondary btn-sm" data-action="plus" data-id="${e.medicamento.id}" ${s||e.quantidade>=o.limite(e.medicamento)||Ec(e.medicamento)?`disabled`:``}>+</button><button class="btn btn-outline-danger btn-sm ms-auto" data-action="remove" data-id="${e.medicamento.id}" ${s?`disabled`:``}>Remover</button></div></div>`).join(``)||`Carrinho vazio.`,u.textContent=$s(o.calcularTotal()),d.textContent=`${o.totalUnidades()} unidades`,c.disabled=s||!0,c.textContent=o.emEnvio()?`Processando dispensação...`:`Finalizar dispensação`,l.disabled=s||!f.length};async function v(n){let i=o.obterPrescricao();if(o.emEnvio())return;if(i?.id!==n&&!o.estaVazio()&&!window.confirm(`Trocar prescrição e limpar o carrinho?`)){e.value=String(i?.id??``);return}let c=++m;p=!0,_();try{let i=n?await Qs.buscarPorId(n):null;if(!t.isConnected||c!==m)return;if(i&&!a(i))throw Error(`Prescrição não está disponível.`);o.selecionarPrescricao(i),e.value=n?String(n):``,r.value=``,s.innerHTML=``}catch(n){t.isConnected&&c===m&&(e.value=String(i?.id??``),g(ec(n)))}finally{c===m&&(p=!1,_())}}e.addEventListener(`change`,()=>void v(Number(e.value))),r.addEventListener(`input`,_),t.addEventListener(`click`,e=>{let t=e.target.closest(`[data-add]`);if(!t||t.disabled||p)return;let n=o.obterPrescricao()?.medicamentos.flatMap(e=>e.lotes).find(e=>e.id===Number(t.dataset.add));if(n)try{o.adicionar(n),s.innerHTML=``,_()}catch(e){g(ec(e))}}),n.addEventListener(`click`,e=>{let t=e.target.closest(`[data-action]`);if(!t||t.disabled||p)return;let n=o.listarItens().find(e=>e.medicamento.id===Number(t.dataset.id));if(n)try{t.dataset.action===`plus`?o.adicionar(n.medicamento):t.dataset.action===`minus`?o.atualizarQuantidade(n.medicamento.id,n.quantidade-1):o.remover(n.medicamento.id),_()}catch(e){g(ec(e))}}),l.addEventListener(`click`,()=>{!o.emEnvio()&&window.confirm(`Limpar carrinho?`)&&(o.limpar(),_())}),c.addEventListener(`click`,async()=>{if(!(c.disabled||o.emEnvio()))try{let e=o.gerarPayload();if(!window.confirm(`Confirmar dispensação?`))return;let n=JSON.stringify(e);n!==Oc&&(Dc=crypto.randomUUID(),Oc=n),o.definirEnvio(!0),_();let r=await wc.finalizar(e,Dc);o.definirEnvio(!1),o.limpar(),o.selecionarPrescricao(null),Oc=``,t.isConnected&&(window.location.hash=`#/historico?confirmada=${r.id}`)}catch(e){t.isConnected&&g(ec(e))}finally{o.definirEnvio(!1),_()}});async function y(){h=!1,p=!0,_();try{if(f=(await Qs.listar()).filter(a),!t.isConnected)return;e.replaceChildren(new Option(`Selecione uma prescrição`,``),...f.map(e=>new Option(`#${e.id} — ${e.paciente.nome} — ${e.paciente.leito}`,String(e.id))));let n=o.obterPrescricao();n&&!f.some(e=>e.id===n.id)&&!o.emEnvio()&&(o.selecionarPrescricao(null),g(`A prescrição anterior não está mais disponível.`,`warning`)),e.value=String(o.obterPrescricao()?.id??``)}catch(e){h=!0,t.isConnected&&g(ec(e))}finally{p=!1,_()}}await y();let b=Number(new URLSearchParams(location.hash.split(`?`)[1]??``).get(`prescricao`));b&&t.isConnected&&f.some(e=>e.id===b)?await v(b):o.obterPrescricao()&&!o.emEnvio()&&!h&&await v(o.obterPrescricao().id)}function Ac(){jc(localStorage.getItem(`farmahosp-theme`)===`dark`?`dark`:`light`)}function jc(e){document.documentElement.setAttribute(`data-bs-theme`,e),localStorage.setItem(`farmahosp-theme`,e);let t=document.querySelector(`#theme-toggle`);t&&(t.innerHTML=e===`dark`?`<i class="bi bi-sun"></i>`:`<i class="bi bi-moon-stars"></i>`,t.setAttribute(`aria-label`,e===`dark`?`Ativar modo claro`:`Ativar modo escuro`))}function Mc(){jc(document.documentElement.getAttribute(`data-bs-theme`)===`dark`?`light`:`dark`)}function Nc(){return`
    <section class="auth-visual">

      <div class="auth-image"></div>
      <div class="auth-overlay"></div>

      <div class="auth-visual-content">

        <div class="auth-brand">
          <i class="bi bi-hospital"></i>
          <span>FarmaHosp</span>
        </div>

        <div class="auth-visual-text">

          <h1>
            Cuidado em cada dispensação.
          </h1>

          <p>
            Gestão farmacêutica hospitalar.
          </p>

        </div>

      </div>

    </section>
  `}function Pc(){return`
    <option value="">Selecione</option>
    <option value="CENTRAL">Farmácia Central</option>
    <option value="UTI">UTI Adulto</option>
    <option value="CENTRO_CIRURGICO">
      Centro Cirúrgico
    </option>
    <option value="ONCOLOGIA">Oncologia</option>
  `}function Fc(e,t,n,r=`new-password`){return`
    <div class="auth-input-wrapper">

      <input
        type="password"
        id="${e}"
        name="${t}"
        placeholder="${n}"
        autocomplete="${r}"
        maxlength="128"
        required
      />

      <button
        type="button"
        class="auth-toggle-password"
        data-password-target="${e}"
        aria-label="Mostrar senha"
        aria-pressed="false"
      >
        <i class="bi bi-eye"></i>
      </button>

    </div>
  `}function Ic(e){e.querySelectorAll(`[data-password-target]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=e.dataset.passwordTarget;if(!t)return;let n=document.getElementById(t);if(!(n instanceof HTMLInputElement))return;let r=n.type===`password`;n.type=r?`text`:`password`,e.innerHTML=r?`<i class="bi bi-eye-slash"></i>`:`<i class="bi bi-eye"></i>`,e.setAttribute(`aria-label`,r?`Ocultar senha`:`Mostrar senha`),e.setAttribute(`aria-pressed`,String(r))})})}function Lc(e,t,n){let r=document.createElement(`div`);r.className=`alert alert-${n}`,r.setAttribute(`role`,`alert`),r.textContent=t,e.replaceChildren(r)}function Rc(){return`
    <main class="auth-page">

      ${Nc()}

      <section class="auth-form-side">
        <div class="auth-topbar"><a href="#/medicamentos" class="auth-back-link"><i class="bi bi-arrow-left" aria-hidden="true"></i> Voltar ao início</a><button type="button" id="auth-theme-toggle" class="auth-theme-button" aria-label="Alternar tema"><i class="bi bi-circle-half" aria-hidden="true"></i></button></div>

        <div class="auth-form-container">

          <header class="auth-header"><div class="auth-user-icon"><i class="bi bi-person" aria-hidden="true"></i></div>

            <h2>Bem-vindo de volta</h2>

            <p>Acesse sua conta para continuar.</p>

          </header>

          <div
            id="login-feedback"
            aria-live="polite"
          ></div>

          <form id="auth-login-form">

            <div class="auth-field">

              <label for="login-unidade">
                Unidade / Farmácia
              </label>

              <select
                class="form-select"
                id="login-unidade"
                name="unidade"
                required
              >
                ${Pc()}
              </select>

            </div>

            <div class="auth-field">

              <label for="login-usuario">
                Matrícula ou e-mail
              </label>

              <input
                type="text"
                class="form-control"
                id="login-usuario"
                name="usuario"
                placeholder="Informe seu usuário"
                autocomplete="username"
                required
              />

            </div>

            <div class="auth-field">

              <label for="login-senha">
                Senha
              </label>

              ${Fc(`login-senha`,`senha`,`Digite sua senha`,`current-password`)}

            </div>

            <button
              type="submit"
              id="login-submit"
              class="auth-submit"
            >
              Entrar
            </button>

          </form>

          <div class="auth-bottom-link">

            Não possui conta?

            <a href="#/cadastro">
              Solicitar cadastro
            </a>

          </div>

          <footer class="auth-footer">

            <i class="bi bi-shield-check"></i>

            <span>
              Uso exclusivo de colaboradores autorizados.
            </span>

          </footer>

        </div>

      </section>

    </main>
  `}function zc(){let e=document.querySelector(`#auth-login-form`),t=document.querySelector(`#login-feedback`),n=document.querySelector(`#login-submit`);if(!e||!t||!n)return;Ic(e);let a=!1;e.addEventListener(`submit`,async o=>{if(o.preventDefault(),a||(t.replaceChildren(),!e.reportValidity()))return;let s=new FormData(e),c={usuario:String(s.get(`usuario`)??``).trim(),senha:String(s.get(`senha`)??``),unidade:String(s.get(`unidade`)??``)};if(!c.usuario||!c.senha||!c.unidade)Lc(t,`Preencha todos os campos.`,`warning`);else{a=!0,n.disabled=!0,n.innerHTML=`
      <span
        class="spinner-border spinner-border-sm"
        aria-hidden="true"
      ></span>
      Entrando...
    `;try{let t=await i.login(c);if(!e.isConnected)return;if(!t.usuario?.id)throw Error(`Resposta de autenticação inválida.`);r.definirUsuario(t.usuario),e.reset(),window.location.hash=`#/medicamentos`}catch(n){if(!e.isConnected)return;Lc(t,n instanceof Error?n.message:`Não foi possível realizar o login.`,`danger`)}finally{a=!1,e.isConnected&&(n.disabled=!1,n.textContent=`Entrar`)}}})}function Bc(){return`
    <main class="auth-page">

      ${Nc()}

      <section class="auth-form-side">
        <div class="auth-topbar"><a href="#/medicamentos" class="auth-back-link"><i class="bi bi-arrow-left" aria-hidden="true"></i> Voltar ao início</a><button type="button" id="auth-theme-toggle" class="auth-theme-button" aria-label="Alternar tema"><i class="bi bi-circle-half" aria-hidden="true"></i></button></div>

        <div class="auth-form-container">

          <header class="auth-header"><div class="auth-user-icon"><i class="bi bi-person-plus" aria-hidden="true"></i></div>

            <h2>Criar conta</h2>

            <p>Solicite seu acesso ao FarmaHosp.</p>

          </header>

          <div
            id="cadastro-feedback"
            aria-live="polite"
          ></div>

          <form id="auth-cadastro-form">

            <div class="auth-field">

              <label for="cadastro-nome">
                Nome completo
              </label>

              <input
                type="text"
                class="form-control"
                id="cadastro-nome"
                name="nome"
                placeholder="Seu nome completo"
                autocomplete="name"
                minlength="3"
                maxlength="120"
                required
              />

            </div>

            <div class="auth-field">

              <label for="cadastro-email">
                E-mail institucional
              </label>

              <input
                type="email"
                class="form-control"
                id="cadastro-email"
                name="email"
                placeholder="nome@hospital.com.br"
                autocomplete="email"
                maxlength="150"
                required
              />

            </div>

            <div class="auth-field">

              <label for="cadastro-matricula">
                Matrícula
              </label>

              <input
                type="text"
                class="form-control"
                id="cadastro-matricula"
                name="matricula"
                placeholder="Sua matrícula"
                maxlength="30"
                required
              />

            </div>

            <div class="row gx-3">

              <div class="col-12 col-sm-6">

                <div class="auth-field">

                  <label for="cadastro-unidade">
                    Unidade
                  </label>

                  <select
                    class="form-select"
                    id="cadastro-unidade"
                    name="unidade"
                    required
                  >
                    ${Pc()}
                  </select>

                </div>

              </div>

              <div class="col-12 col-sm-6">

                <div class="auth-field">

                  <label for="cadastro-perfil">
                    Perfil profissional
                  </label>

                  <select
                    class="form-select"
                    id="cadastro-perfil"
                    name="perfil"
                    required
                  >

                    <option value="">Selecione</option>

                    <option value="FARMACEUTICO">
                      Farmacêutico
                    </option>

                    <option value="ENFERMEIRO">
                      Enfermeiro
                    </option>

                    <option value="TECNICO_ENFERMAGEM">
                      Técnico de enfermagem
                    </option>

                    <option value="MEDICO">
                      Médico
                    </option>

                  </select>

                </div>

              </div>

            </div>

            <div class="auth-field">

              <label for="cadastro-senha">
                Senha
              </label>

              ${Fc(`cadastro-senha`,`senha`,`Mínimo de 8 caracteres`)}

              <div class="auth-password-meter">

                <div class="auth-meter-track">
                  <div id="password-strength-bar"></div>
                </div>

                <small id="password-strength-text">
                  Utilize pelo menos 8 caracteres.
                </small>

              </div>

            </div>

            <div class="auth-field">

              <label for="cadastro-confirmar-senha">
                Confirmar senha
              </label>

              ${Fc(`cadastro-confirmar-senha`,`confirmarSenha`,`Repita sua senha`)}

            </div>

            <button
              type="submit"
              id="cadastro-submit"
              class="auth-submit"
            >
              Solicitar cadastro
            </button>

          </form>

          <div class="auth-bottom-link">
            Já possui uma conta?
            <a href="#/login">Entrar</a>
          </div>

          <footer class="auth-footer">

            <i class="bi bi-shield-check"></i>

            <span>
              Acesso sujeito à autorização institucional.
            </span>

          </footer>

        </div>

      </section>

    </main>
  `}function Vc(){let e=document.querySelector(`#auth-cadastro-form`),t=document.querySelector(`#cadastro-feedback`),n=document.querySelector(`#cadastro-submit`),r=document.querySelector(`#cadastro-senha`),a=document.querySelector(`#cadastro-confirmar-senha`),o=document.querySelector(`#password-strength-bar`),s=document.querySelector(`#password-strength-text`);if(!e||!t||!n||!r||!a||!o||!s)return;Ic(e);let c=!1,l=!1;function u(){a?.setCustomValidity(r?.value===a?.value?``:`As senhas não coincidem.`)}r.addEventListener(`input`,()=>{let e=r.value;u(),e?e.length<8?(o.style.width=`25%`,o.style.background=`#dc3545`,s.textContent=`Senha muito curta`):e.length<12?(o.style.width=`60%`,o.style.background=`#d97706`,s.textContent=`Prefira uma senha mais longa`):(o.style.width=`100%`,o.style.background=`#087f72`,s.textContent=`Comprimento recomendado atingido`):(o.style.width=`0%`,s.textContent=`Utilize pelo menos 8 caracteres.`)}),a.addEventListener(`input`,u),e.addEventListener(`submit`,async d=>{if(d.preventDefault(),c||l||(t.replaceChildren(),u(),!e.reportValidity()))return;let f=new FormData(e),p={nome:String(f.get(`nome`)??``).trim(),email:String(f.get(`email`)??``).trim().toLowerCase(),matricula:String(f.get(`matricula`)??``).trim(),unidade:String(f.get(`unidade`)??``),perfil:String(f.get(`perfil`)??``),senha:r.value};if(p.nome.length<3||!p.email||!p.matricula||!p.unidade||!p.perfil)Lc(t,`Preencha todos os campos obrigatórios.`,`warning`);else if(p.senha.length<8)Lc(t,`A senha deve possuir pelo menos 8 caracteres.`,`warning`);else{c=!0,n.disabled=!0,n.innerHTML=`
      <span
        class="spinner-border spinner-border-sm"
        aria-hidden="true"
      ></span>
      Enviando...
    `;try{let r=await i.cadastrar(p);if(!e.isConnected)return;l=!0,Lc(t,r.message??`Solicitação de cadastro recebida.`,`success`),e.reset(),a.setCustomValidity(``),o.style.width=`0%`,s.textContent=`Utilize pelo menos 8 caracteres.`,e.querySelectorAll(`input, select, button`).forEach(e=>{e.disabled=!0}),n.innerHTML=`
        <i class="bi bi-check-circle"></i>
        Solicitação enviada
      `}catch(n){if(!e.isConnected)return;Lc(t,n instanceof Error?n.message:`Não foi possível realizar o cadastro.`,`danger`)}finally{c=!1,e.isConnected&&!l&&(n.disabled=!1,n.textContent=`Solicitar cadastro`)}}})}var Hc=document.querySelector(`#app`);if(!Hc)throw Error(`Elemento #app não encontrado.`);Hc.innerHTML=`
  ${ic()}

  <div id="page-content" class="flex-grow-1"></div>

  ${ac()}
`;var Uc=document.querySelector(`#page-content`);if(!Uc)throw Error(`Elemento #page-content não encontrado.`);function Wc(e){document.querySelectorAll(`.navbar .nav-link`).forEach(t=>{let n=t.getAttribute(`href`)===e;t.classList.toggle(`active`,n),n?t.setAttribute(`aria-current`,`page`):t.removeAttribute(`aria-current`)})}function Gc(){if(!Uc){console.error(`Elemento #page-content não encontrado.`);return}let e=window.location.hash||`#/login`,t=document.querySelector(`.fh-navbar`),n=document.querySelector(`#app > footer`),r=e===`#/login`||e===`#/cadastro`;switch(t?.classList.toggle(`d-none`,r),n?.classList.toggle(`d-none`,r),e){case`#/login`:Uc.innerHTML=Rc(),zc();break;case`#/cadastro`:Uc.innerHTML=Bc(),Vc();break;case`#/medicamentos`:Uc.innerHTML=Sc(),Cc(),Wc(e);break;case`#/prescricoes`:Uc.innerHTML=nc(),rc(),Wc(e);break;case`#/dispensacao`:Uc.innerHTML=Tc(),kc(),Wc(e);break;case`#/historico`:Uc.innerHTML=pc(),mc(),Wc(e);break;default:window.location.hash=`#/login`;return}document.getElementById(`auth-theme-toggle`)?.addEventListener(`click`,Mc),window.scrollTo(0,0)}Ac(),document.getElementById(`theme-toggle`)?.addEventListener(`click`,Mc),window.addEventListener(`hashchange`,Gc),qs(),window.addEventListener(`auth:changed`,qs);var Kc=!1;window.addEventListener(`auth:changed`,()=>{Kc=!0}),i.obterSessao().then(e=>{!Kc&&e&&r.definirUsuario(e)}).catch(e=>console.warn(`Sessão indisponível:`,e)),Gc();