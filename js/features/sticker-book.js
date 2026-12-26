(function(){
  'use strict';
  window.KoepandaFeatures=window.KoepandaFeatures||{};
  const COVERS=[
    {id:'zodiac_rat',name:'十二支・ねずみ',sub:'好奇心いっぱいのねずみ',className:'cover-rat',mark:'子',image:'assets/stickers/zodiac/rat.png'},
    {id:'zodiac_ox',name:'十二支・うし',sub:'ゆったりやさしいうし',className:'cover-zodiac',mark:'丑',image:'assets/stickers/zodiac/ox.png'},
    {id:'zodiac_tiger',name:'十二支・とら',sub:'元気いっぱいのとら',className:'cover-tiger',mark:'寅',image:'assets/stickers/zodiac/tiger.png'},
    {id:'clear_rabbit',name:'十二支・うさぎ',sub:'草花と遊ぶうさぎ',className:'cover-rabbit',mark:'卯',image:'assets/stickers/zodiac/rabbit.png'},
    {id:'zodiac_dragon',name:'十二支・たつ',sub:'きらめく辰（たつ）',className:'cover-zodiac',mark:'辰',image:'assets/stickers/zodiac/dragon.png'},
    {id:'zodiac_snake',name:'十二支・へび',sub:'すてきな模様のへび',className:'cover-zodiac',mark:'巳',image:'assets/stickers/zodiac/snake.png'},
    {id:'xiaoyin_sparkle',name:'小音のきらきら',sub:'やさしいピンクと星の箔',className:'cover-sparkle',mark:'✦',art:'🌙'},
    {id:'xiaoyin_study',name:'小音のひみつノート',sub:'小音といっしょに学ぶノート風',className:'cover-study',mark:'NOTE',image:'assets/stickers/covers/xiaoyin-hearts-cover.png'},
    {id:'xiaoyin_reader',name:'小音と読書',sub:'本を読む小音のきらきら表紙',className:'cover-character-pink',mark:'BOOK',image:'assets/stickers/covers/xiaoyin-reader.png'},
    {id:'zodiac_horse',name:'十二支・うま',sub:'風のように走るうま',className:'cover-zodiac',mark:'午',image:'assets/stickers/zodiac/horse.png'},
    {id:'peach_goat',name:'十二支・ひつじ',sub:'もも色のやさしいひつじ',className:'cover-peach',mark:'未',image:'assets/stickers/zodiac/goat.png'},
    {id:'zodiac_monkey',name:'十二支・さる',sub:'遊ぶのが大好きなさる',className:'cover-zodiac',mark:'申',image:'assets/stickers/zodiac/monkey.png'},
    {id:'zodiac_rooster',name:'十二支・とり',sub:'朝を知らせるにわとり',className:'cover-zodiac',mark:'酉',image:'assets/stickers/zodiac/rooster.png'},
    {id:'zodiac_dog',name:'十二支・いぬ',sub:'いつもいっしょのいぬ',className:'cover-zodiac',mark:'戌',image:'assets/stickers/zodiac/dog.png'},
    {id:'zodiac_pig',name:'十二支・いのしし',sub:'のんびりかわいいいのしし',className:'cover-zodiac',mark:'亥',image:'assets/stickers/zodiac/pig.png'},
    {id:'zodiac_album',name:'十二支コレクション',sub:'十二支となかよくなる表紙',className:'cover-zodiac',mark:'十二支',art:'🐉'},
    {id:'clear_mint',name:'クリアミント',sub:'すっきり透明感のあるデザイン',className:'cover-mint',mark:'✧',art:'🍃'},
    {id:'xiaoyin_friends',name:'小音とパンダ',sub:'パンダといっしょの小音',className:'cover-character-blue',mark:'♡',image:'assets/stickers/covers/xiaoyin-friends.png'}
    ,{id:'kinako',name:'Kinako',sub:'ふわふわのKinako',className:'cover-kinako',mark:'',image:'assets/stickers/covers/kinako.webp',fullCover:true}
    ,{id:'shiba_strawberry',name:'柴犬・いちご',sub:'いちごミルク色の手帳',className:'cover-kinako cover-dog-book',mark:'',image:'assets/stickers/covers/shiba-strawberry.webp',fullCover:true}
    ,{id:'shiba_picnic',name:'柴犬・ピクニック',sub:'はちみつ色のおでかけ手帳',className:'cover-kinako cover-dog-book',mark:'',image:'assets/stickers/covers/shiba-picnic.webp',fullCover:true}
    ,{id:'shiba_sky',name:'柴犬・青空',sub:'青空と虹の手帳',className:'cover-kinako cover-dog-book',mark:'',image:'assets/stickers/covers/shiba-sky.webp',fullCover:true}
    ,{id:'shiba_garden',name:'柴犬・花畑',sub:'クローバーと花の手帳',className:'cover-kinako cover-dog-book',mark:'',image:'assets/stickers/covers/shiba-garden.webp',fullCover:true}
    ,{id:'dog_teddy',name:'トイプードル',sub:'ふわふわテディの手帳',className:'cover-kinako cover-dog-book',mark:'',image:'assets/stickers/covers/dog-teddy.webp',fullCover:true}
    ,{id:'dog_corgi',name:'コーギー',sub:'元気なコーギーの手帳',className:'cover-kinako cover-dog-book',mark:'',image:'assets/stickers/covers/dog-corgi.webp',fullCover:true}
    ,{id:'dog_bichon',name:'ビション',sub:'雲のようにふわふわの手帳',className:'cover-kinako cover-dog-book',mark:'',image:'assets/stickers/covers/dog-bichon.webp',fullCover:true}
    ,{id:'zodiac_horse_book',name:'うま・手帳',sub:'花と星のうまの手帳',className:'cover-kinako cover-zodiac-book',mark:'',image:'assets/stickers/covers/zodiac-horse-book.webp',fullCover:true}
    ,{id:'zodiac_goat_book',name:'ひつじ・手帳',sub:'クローバーとひつじの手帳',className:'cover-kinako cover-zodiac-book',mark:'',image:'assets/stickers/covers/zodiac-goat-book.webp',fullCover:true}
    ,{id:'zodiac_monkey_book',name:'さる・手帳',sub:'桃と遊ぶさるの手帳',className:'cover-kinako cover-zodiac-book',mark:'',image:'assets/stickers/covers/zodiac-monkey-book.webp',fullCover:true}
    ,{id:'zodiac_pig_book',name:'いのしし・手帳',sub:'のんびり花畑の手帳',className:'cover-kinako cover-zodiac-book',mark:'',image:'assets/stickers/covers/zodiac-pig-book.webp',fullCover:true}
  ];
  const ZODIAC_GROUPS = [["rat","ねずみ","子"],["ox","うし","丑"],["tiger","とら","寅"],["rabbit","うさぎ","卯"],["dragon","たつ","辰"],["snake","へび","巳"],["horse","うま","午"],["goat","ひつじ","未"],["monkey","さる","申"],["rooster","とり","酉"],["dog","いぬ","戌"],["pig","いのしし","亥"]];
  const DOG_GROUPS = [["dog","柴犬","SHIBA"],["teddy","トイプードル","POODLE"],["corgi","コーギー","CORGI"],["bichon","ビション","BICHON"],["schnauzer","シュナウザー","SCHNAUZER"],["chihuahua","チワワ","CHIHUAHUA"]];
  const BOOK_THEMES = [["pink","いちご","莓"],["sky","星空","星"],["garden","花畑","花"]];
  const OLD_DOG_GROUPS={kinako:'kinako',shiba_strawberry:'dog',shiba_picnic:'dog',shiba_sky:'dog',shiba_garden:'dog',dog_teddy:'teddy',dog_corgi:'corgi',dog_bichon:'bichon'};
  const OLD_ZODIAC_GROUPS={zodiac_horse_book:'horse',zodiac_goat_book:'goat',zodiac_monkey_book:'monkey',zodiac_pig_book:'pig'};
  // Render separate fabric and character layers: shared art, three distinct selectable designs per animal.
  const THEMED_COVERS=[...ZODIAC_GROUPS.map(([key,label,mark])=>({key,label,mark,animal:'assets/stickers/zodiac/'+key+'.png'})),...DOG_GROUPS.filter(([key])=>key!=='dog').map(([key,label,mark])=>({key,label,mark,animal:'assets/stickers/covers/themes/'+key+'.webp'}))].flatMap(({key,label,mark,animal})=>BOOK_THEMES.map(([theme,themeLabel])=>({
    id:'book_'+key+'_'+theme,name:label+'・'+themeLabel,sub:themeLabel+'の手帳',className:'cover-kinako cover-themed-book',mark:'',
    group:key,fullCover:true,theme,animal,bookTitle:label,image:'assets/stickers/covers/themes/'+theme+'.webp'
  })));
  // Phototextured, full-cover plush Shiba gallery designs.
  const FLUFFY_SHIBA_COVERS=[
    {id:'shiba_fluffy_spring',name:'もふもふ柴犬・さくら',sub:'桜といちごのふわふわ手帳',className:'cover-kinako cover-dog-book',mark:'',group:'dog',image:'assets/stickers/covers/pet-shiba-fluffy-spring.webp',fullCover:true},
    {id:'shiba_fluffy_meadow',name:'もふもふ柴犬・花畑',sub:'クローバーとお花のふわふわ手帳',className:'cover-kinako cover-dog-book',mark:'',group:'dog',image:'assets/stickers/covers/pet-shiba-fluffy-meadow.webp',fullCover:true},
    {id:'shiba_fluffy_sky',name:'もふもふ柴犬・青空',sub:'星と虹のふわふわ手帳',className:'cover-kinako cover-dog-book',mark:'',group:'dog',image:'assets/stickers/covers/pet-shiba-fluffy-sky.webp',fullCover:true}
  ];
  const BASE_COVERS=COVERS.slice();
  COVERS.push(...THEMED_COVERS,...FLUFFY_SHIBA_COVERS);
  const COVER_PAGES=[BASE_COVERS.slice(0,9),BASE_COVERS.slice(9,18),[...FLUFFY_SHIBA_COVERS,...BASE_COVERS.slice(18,26).map(c=>({...c,group:OLD_DOG_GROUPS[c.id]})),...THEMED_COVERS.filter(c=>DOG_GROUPS.some(([key])=>key===c.group))],[...BASE_COVERS.slice(26).map(c=>({...c,group:OLD_ZODIAC_GROUPS[c.id]})),...THEMED_COVERS.filter(c=>ZODIAC_GROUPS.some(([key])=>key===c.group))]];
  const COVER_GROUPS=[null,null,[...DOG_GROUPS.map(([key,label])=>[key,label]),['kinako','Kinako']],ZODIAC_GROUPS.map(([key,label,mark])=>[key,mark+' '+label])];

  const COVER_PAGE_LABELS=['定番①','定番②','わんこ','十二支帳'];
  const LAST_COVER_PAGE=COVER_PAGES.length-1;
  const MAX_TRAILING_EMPTY_PAGES=2;
  let drag=null, dragGhost=null, suppressPlacedClick='', suppressClickUntil=0, loadSequence=0, saveTimer=0, account=null;
  const mutations=new WeakSet();
  const feature=window.KoepandaFeatures.sticker_book=function({state,safe}){
    if(!state.bookReady)return `<section class="kp-book-loading"><span>📖</span><b>シール帳を準備中…</b></section>`;
    if(state.bookLoadError)return `<section class="kp-book-login"><span>☁️</span><h1>データに接続できません</h1><p>ネットワークを確認して、もう一度お試しください。</p><button class="kp-primary" data-action="retry">再読み込み</button></section>`;
    if(!account)return `<section class="kp-book-login"><span>📚</span><h1>シール帳をひらこう</h1><p>集めたシールやページの配置を、アカウントに保存します。</p><button class="kp-primary" data-action="account">ログインして使う</button></section>`;
    if(!state.bookOpen)return renderCover(state);
    const pages=state.bookPages||[], page=pages[state.bookPage]||{items:[]},items=page.items||[];
    const emptyTail=trailingEmptyPageCount(pages),pageAddDisabled=emptyTail>=MAX_TRAILING_EMPTY_PAGES||state.bookPageCreating;
    const owned=state.bookInventory||[];
    const used=new Set(pages.flatMap(p=>(p.items||[]).map(i=>i.userStickerId)));
    const available=owned.filter(st=>!used.has(st.id));
    const selected=items.find(it=>it.id===state.selectedBookSticker);
    const canSwap=st=>st&&!st.locked_trade_id&&!st.is_favorite;
    const choosing=!!state.bookTradeChoosing;
    const selectedOwned=selected&&owned.find(st=>st.id===selected.userStickerId);
    const selectedInOtherPage=selected&&pages.some(p=>p!==page&&p.items.some(it=>it.userStickerId===selected.userStickerId));
    return `<section class="kp-book-shell ${coverById(state.bookCover).className}"><div class="kp-open-book-head"><button class="kp-book-back" data-action="close-book" aria-label="自分のページへ戻る"><span aria-hidden="true">←</span> 自分のページへ戻る</button><div><span>MY STICKER BOOK</span><b>${escapeText(page.title||`シールページ ${state.bookPage+1}`)}</b></div><button class="kp-cover-change-mini" data-action="show-covers" aria-label="表紙を変更">表紙を変更</button></div>${renderBookGuide()}<div class="kp-trade-shortcuts kp-book-trade-shortcuts"><button type="button" class="kp-secondary kp-trade-guide-link" data-action="trade-guide">シール交換のやり方</button><button type="button" class="kp-secondary kp-trade-guide-link" data-action="trade-inbox">届いた交換を見る</button></div>${available.length?`<aside class="kp-book-inventory-notice" role="status"><span>🎁</span><div><b>シールケースに${available.length}枚あるよ</b><small>貼りたいシールをタップすると、このページに貼れます。</small></div><button data-action="jump-to-inventory">シールケース ↓</button></aside>`:''}<div class="kp-book-page-wrap"><div class="kp-page-spine" aria-hidden="true">⋮</div><div class="kp-sticker-book" id="kpStickerBook" aria-label="シールを置くページ"><div class="kp-page-caption">${state.bookPage===0?'わたしのお気に入り':'シールコレクション'}</div>${items.map((it,i)=>{const s=state.bookCatalog.find(x=>x.id===it.stickerKey);if(!s)return'';return `<button class="kp-placed-sticker${s.squish?' is-squishy':''} ${state.selectedBookSticker===it.id?'selected':''}" data-action="select-sticker" data-index="${i}" style="left:${it.x}%;top:${it.y}%" aria-label="${safe(s.name)}"><img draggable="false" src="./assets/stickers/${safe(s.art)}" alt="${safe(s.name)}"></button>`;}).join('')}${!items.length&&available.length?'<div class="kp-empty-page-hint">シールケースで好きなシールをタップして貼ろう。</div>':''}<div class="kp-book-hint">ドラッグで並べ替え・タップで選択</div></div></div>${selected?`<div class="kp-selected-sticker-bar">${canSwap(selectedOwned)?'<button class="kp-book-trade-link" type="button" data-action="book-trade-select">このシールを交換</button>':selectedOwned?.locked_trade_id?'<small>交換の返事待ち</small>':''}<button data-action="remove-sticker">${selectedInOtherPage?'このページからはがす':'ケースに戻す'}</button><button class="kp-discard-sticker" data-action="ask-discard-sticker">削除する</button></div>`:''}<div class="kp-page-navigation"><button class="kp-page-arrow" data-action="previous-page" ${state.bookPage===0?'disabled':''} aria-label="前のページ">‹</button><span><b>${state.bookPage+1}</b><small> / ${pages.length} ページ</small></span><button class="kp-page-arrow" data-action="next-page" ${state.bookPage>=pages.length-1?'disabled':''} aria-label="次のページ">›</button><button class="kp-add-page" data-action="add-page" ${pageAddDisabled?'disabled':''}>${state.bookPageCreating?'ページ作成中…':'＋ 新しいページ'}</button></div>${emptyTail>=MAX_TRAILING_EMPTY_PAGES?'<p class="kp-page-limit-note" role="status">空白ページは2ページまでです。貼りはじめると追加できます。</p>':''}<div class="kp-inventory-heading" id="kpStickerInventory"><div><b>シールケース</b><small>${available.length} 枚</small></div>${available.some(canSwap)||choosing?`<button type="button" class="kp-book-trade-link" data-action="book-trade-mode" aria-pressed="${choosing}">${choosing?'貼るモードに戻る':'交換するシールを選ぶ'}</button>`:'<span>タップで貼る</span>'}</div>${choosing?'<p class="kp-book-trade-hint" role="status">渡すシールを1枚タップしてください。</p>':''}<div class="kp-sticker-inventory">${available.map(st=>{const s=state.bookCatalog.find(x=>x.id===st.sticker_key);if(!s)return'';return `<button class="kp-inventory-sticker" data-action="${choosing?'book-trade-select':'place-sticker'}" data-sticker-instance="${safe(st.id)}" ${choosing&&!canSwap(st)?'disabled':''} aria-label="${safe(s.name)}${choosing?'を交換する':'を貼る'}"><img draggable="false" src="./assets/stickers/${safe(s.art)}" alt=""><small>${safe(s.name)}</small></button>`;}).join('')||`<div class="kp-empty-stickers"><b>${owned.length?'ケースに未使用のシールはありません':'ケースは空です'}</b><br>新しく受け取ったシールがここに入ります。</div>`}</div>${state.coversOpen?renderCoverPicker(state.bookCover,state.bookCoverOptionPage,state.bookCoverGroup):''}<div class="kp-book-save-state" aria-live="polite">${state.bookSaving?'保存中…':state.bookError?'保存できませんでした。通信を確認してください。':'変更は自動で保存されます'}</div></section>`;
  };
  feature.mount=ctx=>{if(ctx.state.bookReady)return;const seq=++loadSequence;loadBook(ctx,seq).catch(e=>{if(seq!==loadSequence)return;console.warn('[Koepanda] sticker book sync failed',e);ctx.state.bookReady=true;ctx.state.bookLoadError=true;ctx.render();});};
  feature.actions={
    account:ctx=>document.getElementById('kpAccountTrigger')?.click(),
    retry:ctx=>{ctx.state.bookReady=false;ctx.state.bookError=false;ctx.state.bookLoadError=false;ctx.render();},
    'open-book':ctx=>{ctx.state.bookOpen=true;ctx.save();ctx.render();requestAnimationFrame(()=>{normalizePageLayout(ctx);ctx.root.querySelector('.kp-open-book-head')?.scrollIntoView({behavior:'smooth',block:'start'});});},
    'close-book':ctx=>{ctx.state.bookOpen=false;ctx.state.coversOpen=false;ctx.state.bookTradeChoosing=false;ctx.setSelectedSticker(null);ctx.setPage('self');ctx.render();},
    'show-covers':ctx=>{ctx.state.coversOpen=true;ctx.state.bookCoverOptionPage=Math.max(0,COVER_PAGES.findIndex(covers=>covers.some(c=>c.id===ctx.state.bookCover)));ctx.state.bookCoverGroup='all';ctx.render();},
    'hide-covers':(ctx,b,e)=>{if(b?.classList.contains('kp-cover-picker-backdrop')&&e?.target?.closest('[data-picker]'))return;ctx.state.coversOpen=false;ctx.render();},
    'cover-page':(ctx,b)=>{ctx.state.bookCoverOptionPage=clamp(+b.dataset.page||0,0,LAST_COVER_PAGE);ctx.state.bookCoverGroup=undefined;ctx.render();},
    'cover-group':(ctx,b)=>{ctx.state.bookCoverGroup=b.dataset.group;ctx.render();},
    'choose-cover':(ctx,b)=>{ctx.state.bookCover=b.dataset.cover;ctx.state.coversOpen=false;ctx.render();saveSettings(ctx);},
    'previous-page':ctx=>flip(ctx,-1), 'next-page':ctx=>flip(ctx,1),
    'add-page':ctx=>addPage(ctx),
    'jump-to-inventory':ctx=>ctx.root.querySelector('#kpStickerInventory')?.scrollIntoView({behavior:'smooth',block:'center'}),
    'book-trade-mode':ctx=>{ctx.state.bookTradeChoosing=!ctx.state.bookTradeChoosing;ctx.render();},
    'book-trade-select':(ctx,b)=>{const id=b.dataset.stickerInstance||selectedItem(ctx)?.userStickerId;if(id)window.KoepandaFeatures.friends?.openBookTrade(ctx,id);},
    'place-sticker':(ctx,b)=>place(ctx,b.dataset.stickerInstance),
    'select-sticker':(ctx,b)=>{const item=ctx.state.bookPages[ctx.state.bookPage].items[+b.dataset.index];if(suppressPlacedClick===item?.id&&Date.now()<suppressClickUntil){suppressPlacedClick='';return;}ctx.state.selectedBookSticker=item?.id;ctx.setSelectedSticker(ctx.state.selectedBookSticker);ctx.render();},
    'remove-sticker':ctx=>removeSelected(ctx),
    'ask-discard-sticker':ctx=>{
      const item=selectedItem(ctx);
      if(!item||mutations.has(ctx.state))return;
      const name=ctx.state.bookCatalog.find(st=>st.id===item.stickerKey)?.name||'このシール';
      ctx.modal('シール帳から削除しますか？',`<p>「${escapeText(name)}」はシール帳のすべてのページとシールケースから消えます。この操作は取り消せません。</p><div class="kp-book-discard-actions"><button type="button" class="kp-secondary" data-action="modal-close" autofocus>キャンセル</button><button type="button" class="kp-discard-sticker" data-action="confirm-discard-sticker" data-sticker-instance="${escapeText(item.userStickerId)}">削除する</button></div>`);
    },
    'confirm-discard-sticker':(ctx,b)=>discardSelected(ctx,b.dataset.stickerInstance)
  };
  feature.pointerDown=(ctx,e)=>{
    const placed=e.target.closest('.kp-placed-sticker');
    if(!placed||drag||e.button!==0||mutations.has(ctx.state))return;
    const pageEl=ctx.root.querySelector('#kpStickerBook');
    const page=ctx.state.bookPages[ctx.state.bookPage],item=page?.items[+placed.dataset.index];
    if(!pageEl||!item)return;
    e.preventDefault();
    const rect=placed.getBoundingClientRect();
    drag={el:placed,item,page,pageEl,pointer:e.pointerId,startX:e.clientX,startY:e.clientY,lastX:e.clientX,lastY:e.clientY,offsetX:e.clientX-rect.left,offsetY:e.clientY-rect.top,moved:false,repaired:false};
    placed.setPointerCapture?.(e.pointerId);
    if(placed.classList.contains('is-squishy')&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
      const press=drag;press.squishTimer=setTimeout(()=>{if(drag===press&&!press.moved&&placed.isConnected){placed.classList.add('is-squishing');press.squished=true;}},90);
    }
  };
  feature.pointerMove=(ctx,e)=>{
    if(!drag||drag.pointer!==e.pointerId)return;
    drag.lastX=e.clientX;drag.lastY=e.clientY;
    if(!drag.moved&&Math.hypot(e.clientX-drag.startX,e.clientY-drag.startY)>6){
      clearTimeout(drag.squishTimer);drag.el.classList.remove('is-squishing');
      drag.moved=true;
      drag.repaired=separateOverlappedAt(ctx,drag.page,drag.pageEl,+drag.el.dataset.index);
    }
    if(!drag.moved)return;
    drag.el.classList.add('is-dragging');
    if(!dragGhost){dragGhost=drag.el.querySelector('img').cloneNode();dragGhost.className='kp-sticker-drag-ghost is-placed-ghost';dragGhost.alt='';ctx.root.appendChild(dragGhost);}
    dragGhost.style.left=e.clientX+'px';dragGhost.style.top=e.clientY+'px';
    const r=drag.pageEl.getBoundingClientRect(),inside=e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom;
    drag.pageEl.classList.toggle('is-drop-target',inside);
  };
  feature.pointerUp=(ctx,e)=>{
    if(!drag||e&&drag.pointer!==e.pointerId)return;
    const current=drag;drag=null;clearTimeout(current.squishTimer);current.el.classList.remove('is-squishing');clearDragPreview(ctx);
    if(!current.el.isConnected||ctx.state.bookPages[ctx.state.bookPage]!==current.page)return;
    if(e?.type==='pointercancel'){if(current.repaired)saveLayout(ctx);return;}
    if(e&&Number.isFinite(e.clientX)&&Number.isFinite(e.clientY)){current.lastX=e.clientX;current.lastY=e.clientY;}
    suppressPlacedClick=current.item.id;suppressClickUntil=Date.now()+450;
    if(!current.moved){
      ctx.state.selectedBookSticker=current.item.id;ctx.setSelectedSticker(current.item.id);ctx.render();
      if(current.squished&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
        ctx.root.querySelector('.kp-placed-sticker.is-squishy.selected img')?.animate?.([
          {transform:'scale(1.11,.78)'},{transform:'scale(.97,1.035)',offset:.62},{transform:'scale(1)'}
        ],{duration:230,easing:'cubic-bezier(.21,.79,.32,1)'});
      }
      return;
    }
    const bounds=pageMetrics(current.pageEl),width=current.el.offsetWidth,height=current.el.offsetHeight;
    const left=clamp(current.lastX-current.offsetX-bounds.left,0,Math.max(0,bounds.width-width));
    const top=clamp(current.lastY-current.offsetY-bounds.top,0,Math.max(0,bounds.height-height));
    const preferred={x:left/bounds.width*100,y:top/bounds.height*100};
    const position=nearestFreeCell(current.page.items.filter(item=>item.id!==current.item.id),bounds,width,height,preferred);
    clearPlacedSelection(ctx);
    if(!position){if(current.repaired)saveLayout(ctx);ctx.toast('このページはいっぱいです。新しいページを追加してください');return;}
    current.item.x=position.x;current.item.y=position.y;current.el.style.left=position.x+'%';current.el.style.top=position.y+'%';
    saveLayout(ctx);
  };
  function renderBookGuide(){
    return `<details class="kp-book-guide">
      <summary>シール帳の使い方</summary>
      <div class="kp-book-guide-body">
        <section>
          <h2>貼る</h2>
          <p>貼りたいページを開き、シールケースで受け取ったシールをタップ。</p>
        </section>
        <section>
          <h2>ページを増やす</h2>
          <p>ページ下の「＋ 新しいページ」をタップ。空白ページは2ページまで。</p>
        </section>
        <section>
          <h2>別のページへ移す</h2>
          <p>シールをタップして「ケースに戻す」。移したいページを開き、ケースで貼り直す。</p>
        </section>
        <section>
          <h2>削除する</h2>
          <p>シールをタップし「削除する」を選んで確認。ケースには戻らず、取り消せません。</p>
        </section>
      </div>
    </details>`;
  }
  function coverArtwork(c,mini=false){return c.image?`<span class="kp-cover-artwork ${mini?'is-mini':''}"><img src="./${c.image}" alt="" decoding="async"></span>`:`<span class="kp-cover-art-emoji ${mini?'is-mini':''}" aria-hidden="true">${c.art||'✦'}</span>`;}
  function renderCover(state){const c=coverById(state.bookCover);return `<section class="kp-book-cover-stage"><button class="kp-cover-back" data-action="close-book" aria-label="自分のページへ戻る"><span aria-hidden="true">←</span> 自分のページへ戻る</button><button type="button" class="kp-book-cover ${c.className}" data-action="open-book" aria-label="シール帳をひらく">${c.fullCover?renderFullCover(c):`<div class="kp-cover-ring" aria-hidden="true"><i></i><i></i><i></i></div><div class="kp-cover-art">${coverArtwork(c)}</div><span class="kp-cover-kicker">KOEPANDA · MY COLLECTION</span><h1>わたしの<br>シール帳</h1><p>${c.sub}</p><div class="kp-cover-sticker">${c.mark}</div><div class="kp-cover-strap" aria-hidden="true"><span>✦</span></div>`}</button><div class="kp-cover-actions"><button class="kp-secondary" data-action="show-covers">表紙を変更</button></div><p class="kp-cover-tip">表紙をタップして開く · デザインはあとから変更できます</p>${state.coversOpen?renderCoverPicker(state.bookCover,state.bookCoverOptionPage,state.bookCoverGroup):''}</section>`;}
  function renderFullCover(c,mini=false){
    if(!c.theme)return `<img class="kp-full-cover-image" src="./${c.image}" alt="${mini?'':escapeText(c.name)}" ${mini?'decoding="async"':''}>`;
    return `<span class="kp-themed-cover theme-${c.theme}" ${mini?'aria-hidden="true"':''}><img class="kp-full-cover-image" src="./${c.image}" alt="${mini?'':escapeText(c.name)}" ${mini?'decoding="async"':''}><span class="kp-themed-title">${escapeText(c.bookTitle)}</span><img class="kp-themed-animal" src="./${c.animal}" alt="" draggable="false" ${mini?'decoding="async"':''}></span>`;
  }
  function renderCoverPicker(selected,page=0,group){const start=clamp(Number(page)||0,0,LAST_COVER_PAGE),all=COVER_PAGES[start],groups=COVER_GROUPS[start],active=groups?(groups.some(([key])=>key===group)?group:'all'):null,covers=active&&active!=='all'?all.filter(c=>c.group===active):groups?groups.flatMap(([key])=>all.filter(c=>c.group===key)):all;return `<div class="kp-cover-picker-backdrop" data-action="hide-covers"><section class="kp-cover-picker" role="dialog" aria-modal="true" aria-label="表紙を変更" data-picker="true"><button class="kp-cover-picker-close" data-action="hide-covers" aria-label="閉じる">×</button><span class="kp-eyebrow">MY BOOK COVER</span><h2>表紙を変更しよう</h2><p>お気に入りの表紙を選べます。</p><nav class="kp-cover-categories" aria-label="表紙の種類">${COVER_PAGE_LABELS.map((label,i)=>`<button type="button" data-action="cover-page" data-page="${i}" aria-pressed="${i===start}">${label}</button>`).join('')}</nav>${groups?`<details class="kp-cover-filter-panel" ${active!=='all'?'open':''}><summary>動物で絞り込む（任意）</summary><nav class="kp-cover-groups kp-cover-filters" aria-label="動物で絞り込む">${[['all','すべて'],...groups].map(([key,label])=>`<button type="button" data-action="cover-group" data-group="${key}" aria-pressed="${key===active}">${label}</button>`).join('')}</nav></details><div class="kp-cover-gallery-note">${covers.length} 種類 · 好きな表紙をタップすれば変更できます</div>`:''}<div class="kp-cover-options${groups?' kp-cover-gallery':''}">${covers.map(c=>`<button class="kp-cover-option ${selected===c.id?'is-selected':''}" data-action="choose-cover" data-cover="${c.id}"><span class="kp-cover-mini ${c.className}">${c.fullCover?renderFullCover(c,true):`${coverArtwork(c,true)}<b>${c.mark}</b>`}</span><strong>${c.name}</strong><small>${selected===c.id?'使用中':'この表紙にする'}</small></button>`).join('')}</div><nav class="kp-cover-pagination" aria-label="表紙一覧のページ"><button data-action="cover-page" data-page="${start-1}" ${start===0?'disabled':''} aria-label="前の表紙">‹</button><span><b>${start+1}</b> / ${LAST_COVER_PAGE+1}</span><button data-action="cover-page" data-page="${start+1}" ${start===LAST_COVER_PAGE?'disabled':''} aria-label="次の表紙">›</button></nav></section></div>`;}
  function coverById(id){return COVERS.find(c=>c.id===id)||COVERS[0];}
  function escapeText(s){return String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
  async function loadBook(ctx,seq){const api=window.KP_ACCOUNT_API;if(!api||typeof api.getClient!=='function')throw Error('Account API unavailable');const client=await api.getClient();if(!client)throw Error('Database unavailable');const {data:sessionData,error:authError}=await client.auth.getSession();if(authError)throw authError;const user=sessionData?.session?.user;if(!user){account=null;ctx.state.bookReady=true;ctx.render();return;}account={client,user};
    const [settings,pages,inventory,discards]=await Promise.all([
      client.from('kp_sticker_book_settings').select('cover_key').eq('user_id',user.id).maybeSingle(),
      client.from('kp_sticker_book_pages').select('id,title,page_order').eq('user_id',user.id).order('page_order'),
      client.from('kp_user_stickers').select('id,sticker_key,is_favorite,locked_trade_id').eq('user_id',user.id),
      client.from('kp_sticker_book_discards').select('user_sticker_id').eq('user_id',user.id)
    ]);for(const r of [settings,pages,inventory,discards])if(r.error)throw r.error;if(seq!==loadSequence)return;
    ctx.state.bookCover=settings.data?.cover_key||ctx.state.bookCover||'xiaoyin_sparkle';const discarded=new Set((discards.data||[]).map(row=>row.user_sticker_id));
    ctx.state.bookInventory=(inventory.data||[]).filter(row=>!discarded.has(row.id));ctx.state.selectedBookSticker=null;ctx.state.bookCatalog=ctx.STICKERS;let cloudPages=pages.data||[];
    if(!cloudPages.length){const created=await client.from('kp_sticker_book_pages').insert({user_id:user.id,title:'シールページ 1',page_order:0}).select('id,title,page_order').single();if(created.error)throw created.error;cloudPages=[created.data];}
    const pageIds=cloudPages.map(p=>p.id);const itemResult=await client.from('kp_sticker_book_items').select('id,page_id,user_sticker_id,x,y,z_order').eq('user_id',user.id).in('page_id',pageIds).order('z_order');if(itemResult.error)throw itemResult.error;
    const byInstance=new Map(ctx.state.bookInventory.map(x=>[x.id,x]));ctx.state.bookPages=cloudPages.map(p=>({id:p.id,title:p.title,items:(itemResult.data||[]).filter(i=>i.page_id===p.id).map(i=>{const own=byInstance.get(i.user_sticker_id);return own?{id:i.id,userStickerId:own.id,stickerKey:own.sticker_key,x:Number(i.x),y:Number(i.y)}:null;}).filter(Boolean)}));ctx.state.bookPage=Math.max(0,Math.min(ctx.state.bookPages.length-1,ctx.state.bookPage||0));ctx.state.bookReady=true;ctx.state.bookError=false;const focusInventory=ctx.state.bookFocusInventory;ctx.state.bookFocusInventory=false;ctx.render();requestAnimationFrame(()=>{normalizePageLayout(ctx);if(focusInventory)ctx.root.querySelector('#kpStickerInventory')?.scrollIntoView({behavior:'smooth',block:'center'});});
  }
  async function saveSettings(ctx){if(!account)return;ctx.state.bookSaving=true;ctx.render();const {error}=await account.client.from('kp_sticker_book_settings').upsert({user_id:account.user.id,cover_key:ctx.state.bookCover,updated_at:new Date().toISOString()},{onConflict:'user_id'});ctx.state.bookSaving=false;ctx.state.bookError=!!error;if(error)console.warn('[Koepanda] cover save failed',error);ctx.render();}
  function trailingEmptyPageCount(pages){let count=0;for(let i=pages.length-1;i>=0&&!(pages[i].items||[]).length;i--)count++;return count;}
  function addPage(ctx){const pages=ctx.state.bookPages||[];if(!account||ctx.state.bookPageCreating||trailingEmptyPageCount(pages)>=MAX_TRAILING_EMPTY_PAGES)return;ctx.state.bookPageCreating=true;ctx.state.bookSaving=true;ctx.render();account.client.from('kp_sticker_book_pages').insert({user_id:account.user.id,title:`シールページ ${pages.length+1}`,page_order:pages.length}).select('id,title,page_order').single().then(({data,error})=>{ctx.state.bookPageCreating=false;ctx.state.bookSaving=false;if(error){ctx.state.bookError=true;ctx.render();return;}pages.push({id:data.id,title:data.title,items:[]});ctx.state.bookPages=pages;ctx.state.bookPage=pages.length-1;ctx.render();}).catch(()=>{ctx.state.bookPageCreating=false;ctx.state.bookSaving=false;ctx.state.bookError=true;ctx.render();});}
  function flip(ctx,n){ctx.state.bookPage=clamp(ctx.state.bookPage+n,0,ctx.state.bookPages.length-1);ctx.state.selectedBookSticker=null;ctx.render();requestAnimationFrame(()=>normalizePageLayout(ctx));}
  function pageMetrics(pageEl){const r=pageEl.getBoundingClientRect(),s=getComputedStyle(pageEl),bl=parseFloat(s.borderLeftWidth)||0,br=parseFloat(s.borderRightWidth)||0,bt=parseFloat(s.borderTopWidth)||0,bb=parseFloat(s.borderBottomWidth)||0;return{left:r.left+bl,top:r.top+bt,width:Math.max(1,r.width-bl-br),height:Math.max(1,r.height-bt-bb)};}
  function clearPlacedSelection(ctx){ctx.state.selectedBookSticker=null;ctx.setSelectedSticker(null);ctx.root.querySelectorAll('.kp-placed-sticker.selected').forEach(el=>el.classList.remove('selected'));ctx.root.querySelector('.kp-selected-sticker-bar')?.remove();}
  function getStickerSize(){return Math.min(76,Math.max(56,window.innerWidth*.17));}
  function clearDragPreview(ctx){if(dragGhost){dragGhost.remove();dragGhost=null;}ctx.root.querySelector('.kp-placed-sticker.is-dragging')?.classList.remove('is-dragging');ctx.root.querySelector('#kpStickerBook')?.classList.remove('is-drop-target');}
  function place(ctx,instanceId){
    const {state,root}=ctx;
    if(!account||mutations.has(state)||drag)return;
    const board=root.querySelector('#kpStickerBook'),page=state.bookPages[state.bookPage];
    const sticker=state.bookInventory.find(s=>s.id===instanceId);
    if(!board||!page||!sticker||state.bookPages.some(p=>p.items.some(i=>i.userStickerId===instanceId)))return;
    const size=getStickerSize(),position=nearestFreeCell(page.items,pageMetrics(board),size,size,null);
    if(!position){ctx.toast('このページはいっぱいです。新しいページを追加してください');return;}
    const {x,y}=position;
    return mutateBook(ctx,async()=>{
      const {data,error}=await account.client.from('kp_sticker_book_items').insert({user_id:account.user.id,page_id:page.id,user_sticker_id:instanceId,x,y,z_order:page.items.length}).select('id').single();
      if(error||!data)throw error||Error('Sticker was not placed');
      page.items.push({id:data.id,userStickerId:instanceId,stickerKey:sticker.sticker_key,x,y});
      clearPlacedSelection(ctx);
    });
  }
  async function mutateBook(ctx,operation){
    const {state,root}=ctx;
    if(mutations.has(state))return;
    mutations.add(state);state.bookSaving=true;state.bookError=false;
    const status=root.querySelector('.kp-book-save-state');
    if(status)status.textContent='保存中…';
    try{await operation();}
    catch(error){state.bookError=true;ctx.toast('保存できませんでした。もう一度お試しください。');console.warn('[Koepanda] sticker book save failed',error);}
    finally{mutations.delete(state);state.bookSaving=false;ctx.render();}
  }
  function nearestFreeCell(occupied,bounds,width,height,preferred){
    const cols=4,rows=5,cellW=bounds.width/cols,cellH=bounds.height/rows,used=new Set();
    occupied.forEach(item=>{
      const cx=(Number(item.x)||0)/100*bounds.width+width/2,cy=(Number(item.y)||0)/100*bounds.height+height/2;
      const col=clamp(Math.floor(cx/cellW),0,cols-1),row=clamp(Math.floor(cy/cellH),0,rows-1);
      used.add(`${row}:${col}`);
    });
    let preferredCol=0,preferredRow=0;
    if(preferred){
      const cx=clamp(preferred.x/100*bounds.width+width/2,0,bounds.width),cy=clamp(preferred.y/100*bounds.height+height/2,0,bounds.height);
      preferredCol=clamp(Math.floor(cx/cellW),0,cols-1);preferredRow=clamp(Math.floor(cy/cellH),0,rows-1);
    }
    const candidates=[];
    for(let row=0;row<rows;row++)for(let col=0;col<cols;col++)if(!used.has(`${row}:${col}`))candidates.push({row,col,distance:Math.hypot((col-preferredCol)*cellW,(row-preferredRow)*cellH)});
    candidates.sort((a,b)=>a.distance-b.distance||a.row-b.row||a.col-b.col);
    const cell=candidates[0];if(!cell)return null;
    const left=clamp(cell.col*cellW+(cellW-width)/2,0,Math.max(0,bounds.width-width));
    const top=clamp(cell.row*cellH+(cellH-height)/2,0,Math.max(0,bounds.height-height));
    return{x:left/bounds.width*100,y:top/bounds.height*100};
  }
  function separateOverlappedAt(ctx,page,board,selectedIndex){
    const selected=board.querySelector(`.kp-placed-sticker[data-index="${selectedIndex}"]`);if(!selected)return false;
    const target=selected.getBoundingClientRect(),bounds=pageMetrics(board),entries=page.items.map((item,index)=>({item,index,el:board.querySelector(`.kp-placed-sticker[data-index="${index}"]`)})).filter(x=>x.el);
    const overlaps=entries.filter(x=>x.index!==selectedIndex&&(()=>{const r=x.el.getBoundingClientRect();return target.left<r.right&&target.right>r.left&&target.top<r.bottom&&target.bottom>r.top;})());
    if(!overlaps.length)return false;
    const moving=new Set(overlaps.map(x=>x.index)),accepted=entries.filter(x=>!moving.has(x.index)).map(x=>x.item);let changed=false;
    overlaps.forEach(({item,el})=>{const pos=nearestFreeCell(accepted,bounds,el.offsetWidth,el.offsetHeight,{x:item.x,y:item.y});if(!pos)return;item.x=pos.x;item.y=pos.y;el.style.left=pos.x+'%';el.style.top=pos.y+'%';accepted.push(item);changed=true;});
    return changed;
  }
  function normalizePageLayout(ctx){const board=ctx.root.querySelector('#kpStickerBook'),page=ctx.state.bookPages?.[ctx.state.bookPage];if(!board||!page)return;const bounds=pageMetrics(board);let changed=false;const accepted=[];page.items.forEach((item,i)=>{const el=board.querySelector(`.kp-placed-sticker[data-index="${i}"]`);if(!el)return;const preferred={x:Number(item.x)||0,y:Number(item.y)||0},position=nearestFreeCell(accepted,bounds,el.offsetWidth,el.offsetHeight,preferred);if(!position)return;if(Math.abs(position.x-item.x)>.02||Math.abs(position.y-item.y)>.02){item.x=position.x;item.y=position.y;el.style.left=position.x+'%';el.style.top=position.y+'%';changed=true;}accepted.push(item);});if(changed)saveLayout(ctx);}
  function saveLayout(ctx){const page=ctx.state.bookPages[ctx.state.bookPage];if(!page||!account)return;const client=account.client,userId=account.user.id,updates=page.items.map(i=>({id:i.id,x:i.x,y:i.y}));ctx.state.bookSaving=true;ctx.state.bookError=false;const status=ctx.root.querySelector('.kp-book-save-state');if(status)status.textContent='保存中…';clearTimeout(saveTimer);saveTimer=setTimeout(async()=>{const results=await Promise.all(updates.map(i=>client.from('kp_sticker_book_items').update({x:i.x,y:i.y}).eq('id',i.id).eq('user_id',userId)));ctx.state.bookSaving=false;ctx.state.bookError=results.some(r=>r.error);const currentStatus=ctx.root.querySelector('.kp-book-save-state');if(currentStatus)currentStatus.textContent=ctx.state.bookError?'保存できませんでした。通信を確認してください。':'変更は自動で保存されます';if(ctx.state.bookError)console.warn('[Koepanda] sticker positions failed to save',results.filter(r=>r.error));},180);}
  function selectedItem(ctx){
    return ctx.state.bookPages?.[ctx.state.bookPage]?.items.find(item=>item.id===ctx.state.selectedBookSticker);
  }
  function removeSelected(ctx){
    const item=selectedItem(ctx),page=ctx.state.bookPages[ctx.state.bookPage];
    if(!item||!account||drag)return;
    return mutateBook(ctx,async()=>{
      const {data,error}=await account.client.from('kp_sticker_book_items').delete().eq('id',item.id).eq('user_id',account.user.id).select('id').maybeSingle();
      if(error||!data)throw error||Error('Sticker was not removed');
      page.items=page.items.filter(i=>i.id!==item.id);
      if(ctx.state.selectedBookSticker===item.id)clearPlacedSelection(ctx);
    });
  }
  function discardSelected(ctx,instanceId){
    const item=selectedItem(ctx);
    ctx.closeModal();
    if(!item||item.userStickerId!==instanceId||!account||drag)return;
    return mutateBook(ctx,async()=>{
      const {error}=await account.client.rpc('kp_discard_book_sticker',{p_sticker_id:instanceId});
      if(error)throw error;
      ctx.state.bookInventory=ctx.state.bookInventory.filter(i=>i.id!==instanceId);
      for(const page of ctx.state.bookPages)page.items=page.items.filter(i=>i.userStickerId!==instanceId);
      if(ctx.state.selectedBookSticker===item.id)clearPlacedSelection(ctx);
    });
  }
  function clamp(n,min,max){return Math.max(min,Math.min(max,n));}
})();
