/* Shared geometric definitions for the cloth renderer and model thumbnails. */
const PATTERN_GROUPS=['Tümü','Klasik','Dikey','Yatay','Diyagonal','Parçalı','Geometrik','V desen'];
const PATTERNS=[
['solid','Sade','Klasik'],['micro','Mikro çizgi','Klasik'],
['pinstripe','İğne çizgi','Dikey'],['thin-stripe','İnce çubuk','Dikey'],['stripe','Klasik çubuk','Dikey'],['wide-stripe','Kalın çubuk','Dikey'],['double-stripe','Çift çizgi','Dikey'],['triple-stripe','Üçlü çizgi','Dikey'],['center-stripe','Orta şerit','Dikey'],['edge-stripe','Yan şeritler','Dikey'],
['thin-hoops','İnce enine','Yatay'],['hoops','Klasik enine','Yatay'],['wide-hoops','Kalın enine','Yatay'],['double-hoops','Çift enine','Yatay'],['chest-band','Göğüs bandı','Yatay'],['chest-lines','Göğüs çizgileri','Yatay'],
['diagonal','Tek çapraz','Diyagonal'],['reverse-sash','Ters çapraz','Diyagonal'],['thin-diagonal','İnce çapraz','Diyagonal'],['wide-diagonal','Kalın çapraz','Diyagonal'],['double-sash','Çift kuşak','Diyagonal'],['cross-sash','Çapraz X','Diyagonal'],
['half','Dikey yarım','Parçalı'],['horizontal-half','Yatay yarım','Parçalı'],['quarters','Dört parça','Parçalı'],['side-panels','Yan paneller','Parçalı'],['shoulders','Omuz paneli','Parçalı'],['diagonal-half','Çapraz yarım','Parçalı'],
['checker','Dama','Geometrik'],['small-checker','Küçük dama','Geometrik'],['diamonds','Baklava','Geometrik'],['diamond-grid','Baklava ağı','Geometrik'],['triangles','Üçgenler','Geometrik'],['steps','Basamak','Geometrik'],['dots','Noktalar','Geometrik'],['grid','Kare ağ','Geometrik'],
['chevron','Tek V','V desen'],['double-chevron','Çift V','V desen'],['repeated-chevron','Tekrarlı V','V desen'],['zigzag','Zikzak','V desen']
].map(([id,name,group])=>({id,name,group}));
function patternMask(id,x,y,scale){
const k=Math.max(.2,Number(scale)/90),X=x/k,Y=(y-180)/k,A=Math.abs(X),mod=(a,b)=>((a%b)+b)%b;
switch(id){
case 'solid':return false;
case 'micro':return mod(X,14)<1.4;
case 'pinstripe':return mod(X+22,44)<3;
case 'thin-stripe':return mod(X+24,48)<12;
case 'stripe':return mod(X+45,180)<90;
case 'wide-stripe':return mod(X+75,300)<150;
case 'double-stripe':{const t=mod(X+42,100);return t<10||(t>19&&t<29)}
case 'triple-stripe':{const t=mod(X+52,130);return t<9||(t>17&&t<26)||(t>34&&t<43)}
case 'center-stripe':return A<55;
case 'edge-stripe':return A>155&&A<185;
case 'thin-hoops':return mod(Y,48)<9;
case 'hoops':return mod(Y,140)<60;
case 'wide-hoops':return mod(Y,240)<120;
case 'double-hoops':{const t=mod(Y,105);return t<9||(t>19&&t<28)}
case 'chest-band':return Y>120&&Y<240;
case 'chest-lines':return Y>100&&Y<220&&mod(Y-100,32)<12;
case 'diagonal':return Math.abs(X+(Y-240)*.8)<70;
case 'reverse-sash':return Math.abs(X-(Y-240)*.8)<70;
case 'thin-diagonal':return mod(X+Y*.8,65)<12;
case 'wide-diagonal':return mod(X+Y*.8,210)<100;
case 'double-sash':{const t=Math.abs(X+(Y-240)*.8);return t>20&&t<55}
case 'cross-sash':return Math.abs(X+(Y-240)*.8)<35||Math.abs(X-(Y-240)*.8)<35;
case 'half':return X>0;
case 'horizontal-half':return Y>350;
case 'quarters':return (X>0)!==(Y>350);
case 'side-panels':return A>155-(Y/700)*30;
case 'shoulders':return Y<45+A*.35;
case 'diagonal-half':return X+(Y-340)*.7>0;
case 'checker':return (Math.floor(X/85)+Math.floor(Y/85))%2===0;
case 'small-checker':return (Math.floor(X/35)+Math.floor(Y/35))%2===0;
case 'diamonds':return mod(X+Y,130)<65&&mod(X-Y,130)<65;
case 'diamond-grid':return mod(X+Y,100)<5||mod(X-Y,100)<5;
case 'triangles':return mod(X,95)/95+mod(Y,95)/95<.75;
case 'steps':return mod(Y+Math.floor(X/65)*35,160)<60;
case 'dots':return Math.hypot(mod(X+24,48)-24,mod(Y+24,48)-24)<5;
case 'grid':return mod(X,75)<4||mod(Y,75)<4;
case 'chevron':return Math.abs(Y-150+A*.55)<28;
case 'double-chevron':{const t=Y-150+A*.55;return Math.abs(t)<18||Math.abs(t-64)<18}
case 'repeated-chevron':return mod(Y+A*.55,115)<35;
case 'zigzag':return mod(Y+Math.abs(mod(X+80,160)-80)*.7,100)<35;
default:return false;
}}
