'use strict';
// Read only the review cards belonging to the specified profile.
function parseReviews(doc, uid) {
  const root=doc.querySelector('.bm-wrapper__main.users.reviews');
  if(!root)return [];
  const out=[];
  function href(el,pattern){try{const u=new globalThis.URL(el?.getAttribute('href')||'', 'https://bookmeter.com');return u.origin==='https://bookmeter.com'&&pattern.test(u.pathname)?u.origin+u.pathname:''}catch{return ''}}
  function text(el){return el?.textContent.trim()||''}
  function reviewText(el){if(!el)return '';const clone=el.cloneNode(true);for(const br of clone.querySelectorAll('br'))br.replaceWith('\n');return clone.textContent;}
  for(const c of root.querySelectorAll('.partials_resources.frame')){
    const author=href(c.querySelector('.frame__header a'),/^\/users\/\d+$/);
    if(!author||author.split('/').pop()!==String(uid))continue;
    const title=c.querySelector('.frame__content__book__detail__item:not(.frame__content__book__detail__item--author)');
    const dt=c.querySelector('.frame__details__date');
    const reviewURL=href(dt,/^\/reviews\/\d+$/),URL=href(title,/^\/books\/\d+$/);
    const body=c.querySelector('.frame__content__text');
    if(!reviewURL||!URL||!body)continue;
    const ids=new Set();
    for(const a of c.querySelectorAll('.frame__content__book__action a[href]'))try{const u=new globalThis.URL(a.getAttribute('href'));if(!/(^|\.)amazon\.co\.jp$/i.test(u.hostname))continue;const m=u.pathname.match(/\/(?:dp|gp\/product|exec\/obidos\/ASIN(?:\/product-description)?)\/([A-Z0-9]{10})(?:\/|$)/i);if(m)ids.add(m[1].toUpperCase())}catch{}
    const asin=ids.size===1?[...ids][0]:'';
    const Review=reviewText(body.querySelector(':scope > span')||body);
    out.push({Date:'',Title:text(title),Author:text(c.querySelector('.frame__content__book__detail__item--author')),URL,ReviewURL:reviewURL,ReviewDate:text(dt).replaceAll('/','-'),Review,asin,isbn:'',ambiguous:ids.size>1,Note:body.dataset.netabare==='true'?'ネタバレ指定あり（公開前に確認）':'',SourcePage:'reviews'});
  }
  return out;
}
