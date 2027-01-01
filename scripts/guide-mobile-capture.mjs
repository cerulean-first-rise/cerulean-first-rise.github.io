import { chromium } from 'playwright';
import fs from 'node:fs/promises';
const root='https://cerulean-first-rise.github.io/';
await fs.mkdir('captures',{recursive:true});
const browser=await chromium.launch({...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{}),headless:true,args:['--no-sandbox']});
const ctx=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,acceptDownloads:true,locale:'ja-JP',colorScheme:'light'});
let face=await ctx.newPage(), novel=await ctx.newPage();
for (const p of [face,novel]) {p.setDefaultTimeout(25000);p.on('pageerror',e=>console.log('pageerror',String(e)));}
const shot=async(p,n)=>{await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);await p.screenshot({path:'captures/'+n+'.jpg',type:'jpeg',quality:88,animations:'disabled',scale:'device'});console.log('captured',n,await p.evaluate(()=>[innerWidth,innerHeight,scrollY]));};
const move=async(p,l,offset=52)=>{await l.waitFor({state:'visible'}); await l.evaluate((el,offset)=>{window.scrollBy({top:el.getBoundingClientRect().top-offset,behavior:'instant'})},offset); await p.waitForTimeout(200);};
const btn=(p,name)=>p.getByRole('button',{name,exact:true});
const click=async(p,name)=>btn(p,name).first().click();
const cat=async(name)=>face.locator('#categories button').filter({has:face.locator('b',{hasText:new RegExp('^'+name+'$')})}).click();
const choose=async(name,id)=>{await cat(name);await face.locator('#parts button[aria-label="'+name+' '+id+'"]').click();};
try{
 await face.goto(root+'face-workshop/',{waitUntil:'domcontentloaded'});
 await face.locator('#gender').waitFor({state:'visible',timeout:120000});
 await face.waitForFunction(()=>!document.querySelector('#gender').disabled,null,{timeout:120000});
 await face.locator('#gender').selectOption('Male');
 await face.waitForFunction(()=>!document.querySelector('#gender').disabled && document.querySelector('#gender').value==='Male',null,{timeout:120000});
 await face.locator('#name').fill('レオン');
 await choose('前髪',5);
 await choose('目',2);
 await choose('眉',2);
 await choose('口',2);
 await choose('衣装（手前）',9);
 // Bright golden hair.
 await face.getByRole('button',{name:/髪・眉.*色を選ぶ/}).click();
 await face.getByRole('button',{name:'蜂蜜 #deb96e',exact:true}).click();
 await face.locator('#colorEditorClose').click();
 // Keep the selected expression and character, not a generated mock-up.
 await face.locator('#name').fill('レオン');
 await face.evaluate(()=>window.scrollTo(0,0)); await shot(face,'face-character');
 await cat('前髪'); await move(face,face.getByRole('heading',{name:'パーツ選択',exact:true}),55); await shot(face,'face-hair');
 await move(face,face.locator('#colors'),70); await shot(face,'face-colors');
 await move(face,face.locator('#stage'),55); await shot(face,'face-preview');
 await face.locator('#saveChar').click(); await move(face,face.locator('#saveChar'),100); await shot(face,'face-save');
 await face.locator('#tabBatch').click(); await move(face,face.getByRole('heading',{name:'表情シートを作る',exact:true}),55); await shot(face,'face-expression');
 // Preset selects the first eight mouths. Keep one eye+brow combination and 4x2 sheet.
 await face.locator('#cols').selectOption('4'); await face.locator('#rows').selectOption('2');
 await move(face,face.getByRole('heading',{name:'出力形式',exact:true}),55); await shot(face,'face-output');
 await face.locator('#generate').click();
 await face.locator('#resultGrid img').first().waitFor({state:'visible',timeout:120000});
 await move(face,face.locator('#results'),55);await shot(face,'face-result');
 let [download]=await Promise.all([face.waitForEvent('download'),face.getByRole('button',{name:'PNG保存',exact:true}).first().click()]);
 await download.saveAs('captures/leon.png');
 await novel.goto(root+'tsuzuriniwa/',{waitUntil:'domcontentloaded'});
 await novel.getByPlaceholder('作品タイトル').fill('春の小さな庭');await shot(novel,'tsuzuri-create');
 await click(novel,'＋ 作品を作成');
 await novel.getByLabel('原稿',{exact:true}).fill('小さな庭に、春の風が吹いた。\n「ねえ、今日はどこへ行こうか？」\n彼は楽しそうに笑った。');
 await shot(novel,'tsuzuri-manuscript');
 await click(novel,'ブロック化'); await shot(novel,'tsuzuri-blocks');
 await click(novel,'‹ 章一覧'); await click(novel,'人物・顔グラ管理'); await click(novel,'人物');
 await click(novel,'＋ 人物を追加');
 await novel.getByLabel('人物名（管理用）',{exact:true}).fill('レオン');await novel.getByLabel('標準表示名',{exact:true}).fill('レオン');await shot(novel,'tsuzuri-person');
 await click(novel,'人物を登録'); await click(novel,'‹ 管理メニュー'); await click(novel,'元画像');await click(novel,'＋ 画像を追加');
 await novel.locator('input[type=file]').setInputFiles('captures/leon.png'); await shot(novel,'tsuzuri-import');
 await click(novel,'画像を登録');await click(novel,'元画像一覧へ');await novel.locator('.image-row').last().click();
 await novel.locator('.grid button').nth(1).click(); await novel.getByPlaceholder('表情名').fill('笑顔'); await shot(novel,'tsuzuri-sheet');
 await click(novel,'表情を登録');await shot(novel,'tsuzuri-registered');
 await click(novel,'‹ 元画像'); await click(novel,'‹ 管理メニュー'); await click(novel,'‹ 章一覧');
 await novel.getByRole('button',{name:/無題の章.*3.*ブロック/}).click();
 await click(novel,'「ねえ、今日はどこへ行こうか？」'); await click(novel,'＋ 顔グラ未設定');
 await novel.getByRole('button',{name:/笑顔/}).first().click();await shot(novel,'tsuzuri-choose-face');
 await click(novel,'完了'); await click(novel,'編集を閉じる'); await click(novel,'読者画面');
 if(!await novel.getByText('レオン',{exact:true}).isVisible())await click(novel,'次へ');
 await novel.getByText('レオン',{exact:true}).waitFor({state:'visible'});await shot(novel,'tsuzuri-complete');
 await click(novel,'‹ 編集に戻る');await click(novel,'‹ 章一覧');await click(novel,'作品出力');await shot(novel,'tsuzuri-export');
 console.log('Done');
}catch(e){
 console.log('capture failed',e);await shot(face,'debug-face').catch(()=>{});await shot(novel,'debug-novel').catch(()=>{});throw e
}finally{await browser.close()}
