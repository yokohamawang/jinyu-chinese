(() => {
  'use strict';
  const base='./assets/illustrations/pre4-daily-story-v1/';
  const escape=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  // Match by lesson title so adding a station cannot silently swap scene art.
  const stationStories = new Map([
  ['pre4-u03',new Map([
    ['何時に会う？',['meet-time','放課後の校門','小音と友だちが、午後3時半を指す時計を見ながら校門で待ち合わせの相談をしています。']],
    ['日付を聞こう',['calendar-date','教室のカレンダー','小音と友だちが、教室でカレンダーをめくって5月8日の日付を確かめています。']],
    ['おととい・きのう・きょう',['days-before','雨の日の校門','雨の朝、校門のひさしの下で小音と友だちが登校した日の話をしています。']],
    ['あした・あさって・しあさって',['days-ahead','玄関で次の約束','玄関で友だちが小音を誘い、小音は荷物をそばに置いて予定を確かめています。']],
    ['去年・今年・来年',['year-trips','駅で旅の話','駅の待合室で、二人が旅の写真を見ながら去年と来年の話をしています。']],
    ['先月・今月・来月',['month-plans','試験とお休みの予定','教室で先生が掲示板に予定を貼り、二人が試験とお休みの日を確認しています。']],
    ['百の位と途中のゼロ',['coat-price','服屋さんで','小音が服屋さんで上着を手に取った店員に値段を聞いています。']],
    ['曜日と一日の時刻',['weekday-plans','放課後の予定','授業が終わった小音が、ボールを転がす友だちと学校の予定について話しています。']],
    ['日曜日と所要時間',['study-time','日曜日、公園のテーブルで','公園で待ち合わせた二人が、テーブルで中国語の教材を開いています。']],
    ['三日前から三日後まで',['family-plans','台所で家族の予定','二人が台所で食事の支度をしながら、家族の写真とカレンダーを見ています。']],
    ['半・刻・差で時刻を言う',['station-time','駅で待ち合わせ','二人が午前8時15分を指す駅の時計の下で待ち合わせをしています。']],
  ])],
  ['pre4-u04',new Map([
    ['行き先を伝えよう',['go-school','学校へ向かう朝','かばんを持った小音が、校門の前で行き先を聞かれています。']],
    ['地下鉄に乗ろう',['subway-school','地下鉄で通学','小音と友だちが、学校へ向かう地下鉄に乗っています。']],
    ['歩く・バス・自転車',['bike-bus','学校へ、それぞれの行き方','小音は自転車をこぎ、友だちはバスの窓から手を振っています。']],
    ['車で出かける',['dad-driver','車で買い物へ','お父さんが車を運転し、小音とお店へ買い物に向かいます。']],
  ])],
  ['pre4-u05',new Map([
    ['お茶を注文しよう',['order-tea','お茶屋さんで','小音がお茶を頼み、店の人が湯気の立つお茶を注いでいます。']],
    ['値段を聞こう',['book-price','本屋さんで','小音が本を持ち上げて、店の人に値段を聞いています。']],
    ['値段を細かく聞く',['apple-price','果物の屋台で','小音が果物の値段を一つずつ聞き、店の人がおつりを用意しています。']],
    ['食事と買い物',['rice-tea','ごはんとお茶','二人が食堂でごはんを食べ、お茶を分け合っています。']],
  ])],
  ]);
  const laterBase='./assets/illustrations/pre4-course-stories-v1/';
  const later=(unit,title)=>window.KP_PRE4_COURSE_SCENES?.[unit]?.[title];
  function teaching(unit,title){
    const additional=later(unit,title);
    if(additional){
      const [file,caption]=additional;
      const clock=file==='u08-01'
        ?'<svg class="station-story-overlay" viewBox="0 0 510 340" aria-hidden="true"><ellipse cx="443" cy="240" rx="19" ry="22" fill="#ebd6a7"/><path d="M443 219v4m0 34v4m-18-21h3m30 0h3m-18 0v-16m0 16v10" stroke="#5b4c35" stroke-width="1.4" fill="none" stroke-linecap="round"/><circle cx="443" cy="240" r="1.8" fill="#5b4c35"/></svg>'
        :file==='extra-18-03'?'<svg class="station-story-overlay" viewBox="0 0 510 340" aria-hidden="true"><ellipse cx="119" cy="55" rx="31" ry="38" fill="#e5dbc0"/><path d="M119 55V22M119 55H95" fill="none" stroke="#544d3e" stroke-width="3" stroke-linecap="round"/><circle cx="119" cy="55" r="3.5" fill="#544d3e"/></svg>':'';

      const reversed=['extra-03-02','extra-03-04'].includes(file);
      return '<figure class="pre4-station-story'+(reversed?' pre4-station-story--reverse':'')+'"><img src="'+laterBase+file+
        '.webp" width="510" height="340" decoding="async" alt="">'+clock+'<figcaption>'+
        escape(caption)+'</figcaption></figure>';
    }
    const scene=stationStories.get(unit)?.get(title);
    if(!scene)return '';
    const [file,caption,alt]=scene;
    const overlay=file==='meet-time'
      ?'<svg class="station-story-overlay" viewBox="0 0 768 512" aria-hidden="true"><path d="M382 324l40 11M382 324v58" fill="none" stroke="#453227" stroke-width="7" stroke-linecap="round"/><circle cx="382" cy="324" r="7" fill="#453227"/></svg>'
      :file==='station-time'?'<svg class="station-story-overlay" viewBox="0 0 768 512" aria-hidden="true"><path d="M222 135l-37 15M222 135h56" fill="none" stroke="#453227" stroke-width="7" stroke-linecap="round"/><circle cx="222" cy="135" r="7" fill="#453227"/></svg>'
      :file==='calendar-date'?'<div class="station-story-date" aria-hidden="true">5月8日</div>':'';
    return '<figure class="pre4-station-story"><img src="./assets/illustrations/pre4-daily-story-v1/'+file+
      '.webp" width="720" height="480" decoding="async" alt="'+escape(alt)+'">'+overlay+'<figcaption>'+
      escape(caption)+'</figcaption></figure>';
  }


  // Explicit mobile framing excludes informative props where possible; teaching overlays
  // (clock hands and the date) are intentionally never rendered on a question page.
  const practiceFrames={
    'meet-time':[[73,82,630,178],'放課後のひとコマ'],
    'calendar-date':[[36,116,648,176],'教室で'],
    'days-before':[[77,122,616,179],'校門で'],
    'days-ahead':[[110,92,557,159],'玄関で'],
    'year-trips':[[95,90,535,155],'ふたりの会話'],
    'month-plans':[[0,117,620,186],'教室で'],
    'coat-price':[[37,60,591,157],'お店で'],
    'weekday-plans':[[80,131,610,175],'放課後'],
    'study-time':[[88,99,540,155],'公園で'],
    'family-plans':[[70,91,492,146],'家で'],
    'station-time':[[284,191,436,134],'ふたりの会話'],
    'go-school':[[68,142,463,133],'朝のひとコマ'],
    'subway-school':[[149,126,383,114],'朝の会話'],
    'bike-bus':[[98,78,330,98],'朝のひとコマ'],
    'dad-driver':[[52,179,398,120],'親子でお出かけ'],
    'order-tea':[[77,95,599,155],'お店で'],
    'book-price':[[67,97,527,151],'お店で'],
    'apple-price':[[55,51,577,157],'お店で'],
    'rice-tea':[[108,72,562,150],'休憩時間'],
  };
  function practice(unit,title){
    const additional=later(unit,title);
    const file=additional?.[0]||stationStories.get(unit)?.get(title)?.[0];
    const frame=additional?[additional[2],'会話のひとコマ']:(file&&practiceFrames[file]);
    if(!frame)return '';
    const [view,caption]=frame;
    return '<figure class="pre4-station-story pre4-station-story--practice" data-story-frame="'+file+'">'+
      '<svg viewBox="'+view.join(' ')+'" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">'+
      '<image href="'+(additional?laterBase:base)+file+'.webp" '+(additional?'width="510" height="340"':'width="720" height="480"')+'/></svg>'+
      '<figcaption>'+escape(caption)+'</figcaption></figure>';
  }
  window.KP_PRE4_STORY={teaching,practice,has:(unit,title)=>Boolean(later(unit,title)||stationStories.get(unit)?.has(title))};
})();
