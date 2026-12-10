(() => {
 'use strict';
 const directory = new URL('./',document.currentScript.src);
 const pictures = {
  'siblings-album':'テーブルを囲んで、開いた家族のアルバムを見る三人',
  'older-sister':'弟が隣に座る姉を手で示して紹介する',
  'family-dinner':'四人の家族が食卓を囲んでいる',
  'sister-birthday':'ケーキを前に、弟のプレゼントを受け取る姉',
  'brother-birthday':'姉が見守るなか、ケーキのろうそくを吹く弟',
  'father-teacher':'教室の黒板の前でお父さんが授業をしている',
  'sister-doctor':'白衣を着た姉が診察室で聴診器を使っている',
  'siblings-conversation':'家族の写真が飾られた部屋で友だちと話す兄弟姉妹'
 };
 const captions={
  'siblings-album':'アルバムを囲んで',
  'older-sister':'姉を紹介',
  'family-dinner':'夕食のテーブル',
  'sister-birthday':'誕生日の集まり',
  'brother-birthday':'誕生日の集まり',
  'father-teacher':'授業中の教室',
  'sister-doctor':'病院の診察室',
  'siblings-conversation':'友だちとのおしゃべり'
 };
 // Cover, then the illustrations for individual lines. Null keeps the existing scene.
 const lessons = {
  'pre4-family-1':['siblings-album','siblings-album','older-sister',null],
  'pre4-family-2':['family-dinner',null,'family-dinner',null],
  'pre4-family-3':['sister-birthday',null,'sister-birthday','brother-birthday'],
  'pre4-family-talk-1':['father-teacher',null,'father-teacher','sister-doctor'],
  'pre4-family-talk-2':['siblings-conversation','siblings-conversation','siblings-album',null]
 };
 window.KPFamilyStory = host => {
  const mapping=lessons[host?.dataset.familyStory];
  if(!mapping)return;
  const picture=new Image(768,512);
  picture.className='family-story-picture';
  picture.hidden=true;
  picture.decoding='async';
  const caption=host.querySelector(':scope > span');
  const originalCaption=caption?.textContent;
  let current;
  host.prepend(picture);
  picture.addEventListener('error',()=>{
   if(picture.complete&&!picture.naturalWidth){
    delete host.dataset.familyPicture;
    picture.hidden=true;
    if(caption)caption.textContent=originalCaption;
   }
  });
  return (line,listen) => {
   if(listen)host.dataset.familyListen='1';else delete host.dataset.familyListen;
   const selected=listen?'family-neutral':(mapping[(line??-1)+1]||mapping[0]);
   if(caption)caption.textContent=listen?'音声を聞こう':(captions[selected]??originalCaption);
   if(!selected){
    delete host.dataset.familyPicture;
    picture.hidden=true;
    return;
   }
   if(current!==selected||picture.complete&&!picture.naturalWidth){
    current=selected;
    picture.alt=listen?'':(pictures[selected]||'');
    picture.src=selected==='family-neutral'?new URL('../../../assets/illustrations/pre4-course-stories-v1/family-neutral.webp',directory).href:new URL(selected+'.webp',directory).href;
   }
   host.dataset.familyPicture='1';
   picture.hidden=false;
  };
 };
})();
