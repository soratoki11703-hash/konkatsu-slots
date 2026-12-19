import {SPIN_RULES,rng,rollReels} from './slot-roll.js?v=20261217-2';
export const Story=(()=>{
const games = {
  first: {
    title: '初恋スロット', subtitle: '小学生で出会った、あの子と。', kicker: 'FIRST LOVE, FOREVER',
    goal: '6歳で出会った幼馴染と結婚し、80歳まで添い遂げる',
    stats: ['笑顔', '会話', '勇気', '誠実さ', '思いやり', 'ご縁'],
    ages: [5, 6, 9, 12, 15, 18, 20, 22, 25, 28, 32, 38, 45, 55, 65, 80],
    scenes: ['幼稚園。まだ知らない、これからの出会い。', '入学の日。幼馴染になる、あの子と出会う。', '放課後、いつもの公園。', '卒業。別々の学校へ。', '久しぶりの同窓会。', '進学。少し遠くなる距離。', '大人になったふたり。', '仕事も、恋も、まだ手探り。', '友達の結婚式の帰り道。', '一緒に暮らす未来を考える。', '日々の小さな「ありがとう」。', '忙しさの中でも、ふたりの時間。', '変わっていく暮らしと気持ち。', 'これから、どこへ行こう。', 'いつもの道に桜が咲いた。', 'あの春から、七十四年。'],
  },
  wealth: {
    title: '玉の輿スロット', subtitle: 'この人生、どこまで華やぐ？', kicker: 'A LITTLE LUCK. A GRAND LIFE.',
    goal: '6つの魅力を磨き、名家・経営者・専門家との結婚を目指す',
    stats: ['美貌', '教養', '気品', '生活力', '愛嬌', '度胸'],
    ages: [6, 9, 12, 15, 18, 20, 22, 24, 26, 28, 30, 32],
    scenes: ['あなたの物語が、いま始まる。', '好きなことを見つけよう。', '好きな科目がひとつ増えた。', '自分らしい魅力を育てる。', '新しい世界への扉が開く。', '少し背伸びした社交の場。', '仕事と出会い、どちらも本気。', '友人の紹介で出会った人と、恋人に。', '広がる人脈、近づくチャンス。', 'ふたりで暮らす街を探しに。', '自分の未来を、自分で選ぶ。', '今夜、人生が動き出す。'],
  },
};
for(const cfg of Object.values(games)){cfg.tagline=cfg.subtitle;cfg.intro=cfg.goal;}
// 年齢ごとに選択とその後の出来事をまとめる。3回の合計加点は従来と同じ（初恋43、玉の輿55）。
const FIRST_EVENTS = {
  15: {
    title:'あの日のきみと、再会。', text:'同窓会で、あの子を見つけた。久しぶりの会話のきっかけは？', kind:'reunion',
    options:[
      {label:'勇気を出して話しかける', bonus:[[2,8],[1,6]], after:'昔のあだ名で呼ぶと、すぐに振り向いた。'},
      {label:'思い出の写真を見せる', bonus:[[5,8],[0,6]], after:'写真と同じポーズで、もう一枚撮った。'}
    ]
  },
  22: {
    title:'今度は、恋人として。', text:'ふたりで歩く、いつもの帰り道。幼馴染から一歩進むなら？', kind:'dating',
    options:[
      {label:'まっすぐ、好きと伝える', bonus:[[2,8],[3,6]], after:'声が震えた。最後まで、黙って聞いてくれた。'},
      {label:'ふたりの時間を重ねる', bonus:[[1,8],[4,6]], after:'帰る時間を少しずつ遅くした。'}
    ]
  },
  28: {
    title:'これからも、隣に。', text:'「十年後も一緒にいるかな？」そう聞かれたら、どう答える？', kind:'marriage',
    options:[
      {label:'一緒に生きていきたいと伝える', bonus:[[3,8],[4,7]], after:'「ちゃんと考えたい」。朝までふたりで話した。'},
      {label:'お互いの望む暮らしを話す', bonus:[[1,8],[3,7]], after:'住みたい街を、地図にひとつずつ印した。'}
    ]
  }
};
const WEALTH_EVENTS = {
  18: {
    title:'新しい世界への進路。', text:'進路希望の欄はまだ空白。卒業したら、どちらの道へ進む？',
    options:[
      {label:'大学で専門を深める', bonus:[[1,12],[2,6]], after:'研究室の明かりが消えるまで、夢中で学んだ。'},
      {label:'仕事と経験に飛び込む', bonus:[[3,12],[5,6]], after:'初任給で、ずっと欲しかった靴を買った。'}
    ]
  },
  26: {
    title:'このご縁、どうする？', text:'付き合い始めて二年。「これからも一緒にいたい？」',
    options:[
      {label:'この人と添い遂げる', bonus:[[4,11],[0,7]], after:'「これからも一緒に」。ふたりで合鍵を作りに行った。'},
      {label:'別れて、新しい出会いへ', bonus:[[2,10],[5,8]], after:'最後に「ありがとう」と言って、別々の駅へ歩き出した。'}
    ]
  },
  30: {
    title:'恋のライバル、出現。', text:'二年前に出会った恋人に、別の人が告白した。あなたは？',
    keepText:'六年付き合ってきた恋人に、別の人が告白した。あなたは？',
    options:[
      {label:'自分の気持ちを、まっすぐ伝える', bonus:[[4,12],[5,7]], after:'「好きだよ」。返事を急かさずに待った。'},
      {label:'競い合わず、自分から身を引く', bonus:[[2,11],[3,8]], after:'別れを告げた。明日からは、自分のために歩こう。'}
    ]
  }
};
const tables={wealth:WEALTH_EVENTS,first:FIRST_EVENTS};
const periods=Object.fromEntries(Object.entries(tables).map(([game,events])=>[game,Object.keys(events).map(Number)]));
const relation={keep:'交際中',new:'新しい出会い',close:'幼馴染',married:'夫婦',dating:'恋人',friend:'親友',memory:'初恋の思い出',solo:'新たな門出'};
const lines=[
  '京都の名家と祝言|白無垢の袖に紅葉が一枚。緊張していたふたりが笑って、厳しい祖父までつられて笑った。',
  'ホテル王と朝食を|最上階のスイートより好きな場所がある。初めて会ったロビーの、少し沈むソファの右端。',
  '船主と海の上の挙式|汽笛が誓いの言葉に重なった。「聞こえなかった」と言ったら、港に着くまで何度も言ってくれた。',
  '美術館のオーナーと結婚|落札した名画の隣に、初デートでお互いを描いた似顔絵が飾られている。',
  '世界的ピアニストの伴侶|満員のホールで最後に弾いたのは、ふたりで作った八小節。客席で指が勝手に動いた。',
  '創業者と上場の夜|株価の画面を閉じ、屋上で乾杯した。創業初日に分けた缶コーヒーが、今日のごちそう。',
  '建築家と窓の多い家|何度も図面を引き直した末、いちばん日当たりのいい場所は、ふたりで昼寝する縁側になった。',
  '星付きシェフの味見役|予約が一年先まで埋まる店。閉店後のカウンターに一席だけ、毎晩私の席がある。',
  'デザイナーと秘密の刺繍|世界で一着の晴れ着。裾の裏には、初めて会った日の日付が小さく縫ってあった。',
  'スター選手と球場の誓い|優勝の歓声が消えたあと、無人のスタンドで指輪を受け取った。今度は私が一番に拍手した。',
  '外科医と桜の中庭|手術を終えた白衣の人と、十五分だけのお花見。結婚してから毎年、ここで春を迎える。',
  '機長と地球一周の新婚旅行|乗り継ぎだらけの旅の終わり、ふたりでいちばん喜んだのは、同じ家に帰れることだった。',
  '弁護士と結婚契約書|何時間もかけた約束の最後に、手書きで一行。「けんかをしても、朝は一緒にごはんを食べる」。',
  '外交官とパリ暮らし|知らない言葉だらけの街で、ふたりの行きつけができた。パン屋さんが今日も二人分を包んでくれる。',
  '天文学者と星降る夜|新しい星を探し続ける人が、今夜は望遠鏡から顔を上げた。「これからも隣で見てほしい」。',
  '海辺の老舗旅館を継ぐ|満室の連休を駆け抜けて、ようやくふたりの休日。海を望む露天風呂を今日は貸し切った。',
  '葡萄畑のオーナー夫妻|結婚した年のワインを一本ずつ残した。十年後の記念日、栓を抜く音まで録音した。',
  '花屋を営むふたり|閉店後に一本ずつ花を選んで交換する。十回目の結婚記念日、初めて同じ花を選んだ。',
  '朝四時のパン屋夫婦|初めて黒字になった朝、粉だらけの顔で笑った。焼きたての一番大きなパンを半分こした。',
  '本屋で始まる新婚生活|ふたりの本棚を合わせたら、同じ小説が二冊。片方には初めて渡した手紙が挟まっていた。',
  '人気俳優と結婚発表|無数のフラッシュの中、つないだ手が小さく震えていた。いつもの合図で、二回握り返した。',
  '映画監督と最後のカット|映画の最後に流れた「特別協力」の文字。出会った頃の名字と、今の名字が並んでいた。',
  '馬主と勝利の記念日|初めて勝った愛馬に、ふたりでにんじんを渡した。婚姻届の証人になってほしいほどの立役者だ。',
  '自分が社長になった日|いつか住みたいと見上げたビルに、自分の会社の看板がついた。最初の電話は、ずっと応援してくれた友人へ。',
  '片道切符で独立|貯めた資金でカメラを買い、雪国へ。車窓から撮った一枚が、旅の雑誌で最初の表紙になった。',
  '桜並木の金婚式|指輪は少しきつくなった。手のつなぎ方は、一年生の頃から一度も変わっていない。',
  '台所のラストダンス|お湯が沸くまで一曲だけ。昔は足を踏んでばかりだったのに、今では目を閉じても踊れる。',
  '二度目の結婚式|若い頃に写真だけで済ませた結婚式。今日は家族が用意した礼拝堂で、照れながらもう一度誓った。',
  'ふたりの海辺の家|子どもの頃に描いた青い屋根の家。ようやく完成した縁側で、明日の潮の時間を調べている。',
  '駅で始まる二度目の恋|改札の向こうで両手を広げる姿に、七十四年分の迷いが消えた。今日は帰りの切符を買わなかった。',
  '相合い傘の帰り道|傘は二本あるのに、今日も一本しか開かない。遠回りする理由を、もう探さなくてよくなった。',
  '毎週木曜の初デート|窓際の席でケーキを半分ずつ。毎週会うのに、前の晩には鏡の前で服を選んでしまう。',
  '映画館の指定席|初めて観た映画が再上映された。暗くなった瞬間、今度は向こうから手をつないでくれた。',
  '同窓会の名コンビ|ふたりで幹事を続けて半世紀。来年の案内状には、久しぶりに昔のあだ名で署名した。',
  '生涯の好敵手|通算千局目も、待ったは一回まで。「また明日」と言えるように、今日は途中で盤を閉じた。',
  '親友と最後の花火まで|昔は告白の機会を探して見上げた空。今は隣で同じ屋台の焼きそばを食べて、思いきり笑える。',
  '放課後の連弾仲間|毎月一度、母校の音楽室を借りている。間違える場所が昔と同じで、また最初から弾き直した。',
  '届かなかった恋文|古い封筒を開いた。震える字で書いた「すき」の二文字を、今日は声に出して読めた。',
  '卒業写真の片隅|集合写真を虫眼鏡で見た。ひとりだけカメラを見ずに、こちらを見ている子がいた。',
  'ひとりで帰る春|車窓にあの通学路が見えた。会いたかった気持ちごと、今の暮らしに連れて帰ろうと思った。',
  '夕暮れの教室にさよなら|取り壊し前の教室で、隣の席に一度だけ座った。あの日の自分がどんな顔で笑っていたか、少しわかった。',
];
  function random(seed){let t=seed>>>0;return ()=>{t=(t+0x6D2B79F5)>>>0;let n=Math.imul(t^t>>>15,1|t);n^=n+Math.imul(n^n>>>7,61|n);return ((n^n>>>14)>>>0)/4294967296;};}
  function create(game,p={},seed=(Math.random()*4294967296)>>>0,previous={}){
    const rnd=random(seed),roll=rng(seed),config=games[game];
    return {game,config,seed,rnd,random:roll,player:p.player||'あなた',partner:p.partner||'あの子',gender:p.gender||'male',
      region:p.region==='country'?'country':'city',step:0,age:0,history:[],events:{},previous,
      values:Array.from({length:6},()=>8+Math.floor(roll()*5)),rush:0,bestTier:0,hitSpins:0,pending:null,end:null,rel:'',obj:null,
      freezeAt:game==='wealth'&&roll()<SPIN_RULES.freezeChance?5+Math.floor(roll()*7):-1};
  }
  function score(s){return Math.min(99,Math.round(35+s.values.reduce((a,b)=>a+b,0)*.65/6));}
const groups={wealth:['華やかな一族と文化人','夢を追う仕事人','世界で働く人','ふたりのお店','スポットライトと旅立ち'],first:['夫婦','恋人','親友','初恋の思い出']};
function catalogue(game){
 const gold=game==='wealth',size=gold?5:4;
 return (gold?lines.slice(0,25):lines.slice(25)).map((v,i)=>{
   const [title,body]=v.split('|'),row=Math.floor(i/size);
   return {id:game+'-'+i,title,body,setup:groups[game][row],action:'No. '+String(i+1).padStart(2,'0'),
    group:(gold?['show','garden','travel','table','gift']:['plane','marble','bell','leaf'])[row]};
 });
}
function scene(s){
 if(s.pending)return s.pending.title;
 if(s.end)return s.end.title;
 if(s.game==='first'&&s.step===0)return s.region==='country'?'田んぼ道の向こうに、小学校が見える。':'桜並木を抜けると、小学校が見える。';
 if(s.game==='wealth'&&s.config.ages[s.step]===28&&s.rel==='new')return '友人の食事会で、新しい恋が始まる。';
 return s.config.scenes[s.step];
}
function spin(s,force){
 if(s.pending||s.end||s.step>=s.config.ages.length)return null;
 const age=s.config.ages[s.step],text=scene(s),was=s.rush,roll=rollReels(s,force);
 // 実際のプレイと結末見本の両方で、当たりは1回転につき1回だけ数える。
 const tier=roll.freeze?7:Math.max(...roll.tiers);
 s.bestTier=Math.max(s.bestTier,tier);
 if(tier>=5)s.hitSpins++;
 s.age=age;
 const event=tables[s.game][age];
 if(event){
   const prompt=s.rel==='keep' && event.keepText ? event.keepText : event.text;
   s.pending={kind:event.kind,title:event.title,text:prompt,options:event.options};
 }else if(s.step===s.config.ages.length)conclude(s);
 return {...roll,age,text,was};
}
function choose(s,i){
 const e=s.pending,o=e?.options[i];if(!o)return null;
 for(const [j,n] of o.bonus)s.values[j]=Math.min(100,s.values[j]+n);
 if(s.game==='first')s.rel='close';
 else if(s.age===26)s.rel=i?'new':'keep';
 else if(s.age===30)s.rel=i?'solo':'keep';
 const row={age:s.age,title:e.title,text:e.text,options:e.options.map(v=>v.label),choice:o.label,after:o.after,relation:s.rel,i};
 s.history.push(row);s.pending=null;
 return row;
}
// The reels and decisions contribute independently. Life events never consume reel RNG.
function conclude(s){
 const v=s.values;
 const top=v.indexOf(Math.max(...v));
 let index,pre,closing;
 if(s.game==='wealth'){
   const [career,changed,withdrew]=s.history.map(x=>x.i);
   const years=changed?'二年':'六年';
   if(withdrew && s.rnd()<.22){
     index=v[5]+v[1]>=v[0]+v[4]?23:24;
     pre=years+'続いた恋に区切りをつけて、自分の夢に投資した。';
   }else{
     s.rel='married';
     const pools=[[8,20,21,4],[3,12,14,19],[0,1,2,13],[7,15,16,18],[9,17,20,1],[5,6,10,11,22]];
     const pool=pools[top];
     const bias=career+2*changed+withdrew;
     index=pool[(bias+Math.floor(s.rnd()*pool.length))%pool.length];
     pre=(withdrew?years+'の恋を終えた後、思いがけず出会った人':changed?'28歳で出会った人':'26歳で未来を誓った人')+'と、32歳の春に結婚した。';
   }
   closing='一番高い魅力は「'+s.config.stats[top]+'」。'+(career?'初めて仕事に飛び込んだ':'大学で学ぶ道を選んだ')+'18歳の自分に、この景色を見せたい。';
 }else{
   const [reunion,dating,marriage]=s.history.map(x=>x.i);
   // 選んだ行動で磨いた力を、最後の回転まで育てた値で評価する。
   const skills=s.history.flatMap(({age,i})=>FIRST_EVENTS[age].options[i].bonus);
   const strength=skills.reduce((sum,[j])=>sum+v[j],0)/skills.length;
   const bond=strength+4*(1-dating)+3*(1-marriage)+s.rnd()*24;
   // 一度に伸びる値が大きくなった分、各関係の出やすさが変わらないよう境界を調整。
   const row=bond>=95.5?0:bond>=86.5?1:bond>=78.5?2:3;
   s.rel=['married','dating','friend','memory'][row];
   index=row*4+2*reunion+marriage;
   pre=['あの子と夫婦になり、今年も一緒に春を迎えた。','あの子と恋人として迎える、特別な春。','あの子とは、何でも話せる親友になった。','あの子とは別々の道へ。初恋の記憶は今も鮮やかだ。'][row];
   closing=dating?'22歳の頃、少しでも長く一緒にいたくて、何度も遠回りした帰り道を思い出す。':'22歳のあの夜、震える声で伝えた「好きだよ」。今も、あのときの胸の音を覚えている。';
 }
 s.end={...catalogue(s.game)[index],pre,closing,rel:relation[s.rel]};
}
  const examples=new Map();
  function example(game,id){
    if(!examples.has(game)){
      const rows=new Map(),list=catalogue(game);
      for(let seed=0;seed<2000 && rows.size<list.length;seed++){
        const s=create(game,{region:seed%3?'city':'country'},seed);
        const pick=random(seed^0x217c0afe);
        while(!s.end){
          spin(s);
          if(s.pending)choose(s,pick()<.5?0:1);
        }
        if(!rows.has(s.end.id))rows.set(s.end.id,s);
      }
      examples.set(game,rows);
    }
    return examples.get(game).get(id);
  }
  return {games,periods,relation,score,create,spin,choose,scene,catalogue,example};
})();
