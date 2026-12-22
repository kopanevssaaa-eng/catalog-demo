const API='https://rvcmachblcbxaxixqdet.supabase.co';
const KEY='sb_publishable_HMjoABhaW0PvzJOCIy25kw_ORoUdgG5';
const client=supabase.createClient(API,KEY);
let data=[],basket=[];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
async function load(){let {data:r,error}=await client.from('catalog').select('products').eq('id',1).single();if(error){document.getElementById('catalog').innerHTML='<p>База пока не подключена. Завершите настройку Supabase.</p>';return}data=r.products;catalog()}
function show(id){for(const x of ['catalog','detail','cart','admin'])document.getElementById(x).hidden=x!==id;if(id==='catalog')load();if(id==='cart')cart();if(id==='admin')admin();window.scrollTo(0,0)}
function catalog(){document.getElementById('catalog').innerHTML='<h2>Ассортимент</h2><div class="grid">'+data.map((p,i)=>`<article class="card" onclick="detail(${i})">${p.image?`<img src="${esc(p.image)}" alt="">`:''}<h3>${esc(p.name)}</h3><span class="muted">${p.variants.length} вариантов</span></article>`).join('')+'</div>'}
function detail(i){trackEvent('product');let p=data[i];show('detail');document.getElementById('detail').innerHTML=`<button class="back" onclick="show('catalog')">← Назад</button><div class="panel"><h2>${esc(p.name)}</h2>${p.variants.some(v=>v.image)?'<p class="muted">Нажмите на фото, чтобы увеличить</p>':''}${p.variants.map((v,j)=>`<div class="row"><div class="variant-info">${v.image?`<button class="photo-button" onclick="openPhoto(${i},${j})" aria-label="Увеличить фотографию"><img class="variant-photo" src="${esc(v.image)}" alt=""></button>`:''}<div><strong>${esc(v.name)}</strong><span class="muted">${v.stock?'В наличии: '+v.stock+' шт.':'Нет в наличии'} · ${v.price} ₽</span></div></div><button ${v.stock?'':'disabled'} onclick="add(${i},${j})">В корзину</button></div>`).join('')}</div>`}
function add(i,j){let a=basket.find(x=>x.i===i&&x.j===j);if(a){if(a.qty>=data[i].variants[j].stock)return;a.qty++}else basket.push({i,j,qty:1});count()}function count(){document.getElementById('count').textContent=basket.reduce((n,x)=>n+x.qty,0)||''}function change(k,n){let x=basket[k];x.qty=Math.min(x.qty+n,data[x.i].variants[x.j].stock);if(x.qty<=0)basket.splice(k,1);count();cart()}
function cart(){let total=0;let rows=basket.map((x,k)=>{let p=data[x.i],v=p.variants[x.j];if(!v)return '';total+=v.price*x.qty;return `<div class="row"><div><strong>${esc(p.name)} · ${esc(v.name)}</strong><span class="muted">${v.price} ₽ × ${x.qty}</span></div><div class="quantity"><button aria-label="Уменьшить количество" onclick="change(${k},-1)">−</button><button aria-label="Увеличить количество" onclick="change(${k},1)">+</button></div></div>`}).join('');document.getElementById('cart').innerHTML=`<h2>Корзина</h2><div class="panel">${rows||'<p>Корзина пуста</p>'}<h3>Итого: ${total} ₽</h3>${rows?'<button onclick="sendOrder()">Отправить заказ</button>':'<p>Добавьте товары в корзину</p>'}</div>`}
async function admin(){let {data:{session}}=await client.auth.getSession();let el=document.getElementById('admin');if(!session){el.innerHTML='<h2>Вход администратора</h2><div class="panel"><p><input id="email" type="email" placeholder="Электронная почта"></p><p><input id="pass" type="password" placeholder="Пароль"></p><button onclick="login()">Войти</button><p id="msg"></p></div>';return}el.innerHTML='<section class="panel"><h2>Статистика</h2><p id="stats">Загрузка…</p></section><h2>Управление каталогом</h2><p>Меняйте данные и нажимайте «Сохранить».</p>'+data.map((p,i)=>`<div class="panel admin-product"><label>Название <input value="${esc(p.name)}" onchange="data[${i}].name=this.value"></label><p><label>Ссылка на картинку <input type="url" value="${esc(p.image || '')}" placeholder="https://..." onchange="data[${i}].image=this.value"></label></p> <button onclick="removeProduct(${i})">Удалить товар</button>${p.variants.map((v,j)=>`<div class="row variant-edit"><label>Фото <input type="file" accept="image/*" onchange="uploadVariant(${i},${j},this)"></label>${v.image?`<button class="photo-button" onclick="openPhoto(${i},${j})" aria-label="Увеличить фотографию"><img class="variant-photo" src="${esc(v.image)}" alt=""></button>`:''}<input value="${esc(v.name)}" onchange="data[${i}].variants[${j}].name=this.value"><div class="inputs"><label>₽ <input type="number" min="0" value="${v.price}" onchange="data[${i}].variants[${j}].price=Math.max(0,Number(this.value)||0)"></label><label>Шт. <input type="number" min="0" value="${v.stock}" onchange="data[${i}].variants[${j}].stock=Math.max(0,Math.floor(Number(this.value)||0))"></label><button onclick="removeVariant(${i},${j})">×</button></div></div>`).join('')}<button onclick="newVariant(${i})">Добавить вариант</button></div>`).join('')+'<button onclick="newProduct()">Добавить товар</button> <button onclick="save()">Сохранить для всех</button> <button class="back" onclick="logout()">Выйти</button><p id="msg"></p>';loadStats()}
async function login(){let {error}=await client.auth.signInWithPassword({email:document.getElementById('email').value,password:document.getElementById('pass').value});if(error){document.getElementById('msg').textContent='Не удалось войти: проверьте почту и пароль';return}admin()}async function logout(){await client.auth.signOut();admin()}function newProduct(){data.push({name:'Новый товар',image:'',variants:[{name:'Обычный',price:0,stock:0}]});admin()}function removeProduct(i){if(confirm('Удалить товар?')){data.splice(i,1);admin()}}function newVariant(i){data[i].variants.push({name:'Новый вариант',price:0,stock:0});admin()}function removeVariant(i,j){if(data[i].variants.length>1){data[i].variants.splice(j,1);admin()}}async function save(){let {data:rows,error}=await client.from('catalog').update({products:data}).eq('id',1).select();document.getElementById('msg').textContent=error||!rows?.length?'Не удалось сохранить. Проверьте права администратора.':'Сохранено для всех';basket=[];count()}load();


function sendOrder(){if(!basket.length)return;trackEvent('order');let total=0;const lines=basket.map(x=>{const p=data[x.i],v=p?.variants[x.j];if(!v)return '';total+=v.price*x.qty;return p.name+' — '+v.name+' × '+x.qty+' = '+(v.price*x.qty)+' ₽'}).filter(Boolean);const message='Привет, Вась, хочу купить:\n'+lines.join('\n')+'\nИтого: '+total+' ₽';const url='https://t.me/Akatse?text='+encodeURIComponent(message);if(window.Telegram?.WebApp?.openTelegramLink)window.Telegram.WebApp.openTelegramLink(url);else window.location.href=url;}



async function uploadVariant(i,j,input){const file=input.files[0];if(!file)return;if(!file.type.startsWith('image/')||file.size>5242880){alert('Выберите изображение размером до 5 МБ');input.value='';return}const ext=({ 'image/jpeg':'jpg','image/png':'png','image/webp':'webp' })[file.type];if(!ext){alert('Поддерживаются JPG, PNG и WebP');return}const path=crypto.randomUUID()+'.'+ext;const {error}=await client.storage.from('product-images').upload(path,file,{contentType:file.type});if(error){alert('Не удалось загрузить фото: '+error.message);return}data[i].variants[j].image=client.storage.from('product-images').getPublicUrl(path).data.publicUrl;admin();alert('Фото загружено. Нажмите «Сохранить для всех».')}

function openPhoto(i,j){const src=data[i]?.variants[j]?.image;if(!src)return;const overlay=document.createElement('div');overlay.className='photo-overlay';overlay.setAttribute('role','dialog');overlay.setAttribute('aria-label','Просмотр фотографии');const close=document.createElement('button');close.className='photo-close';close.textContent='×';close.setAttribute('aria-label','Закрыть');const img=document.createElement('img');img.src=src;img.alt=data[i].variants[j].name;overlay.append(close,img);document.body.append(overlay);function dismiss(){overlay.remove();document.removeEventListener('keydown',onKey)}function onKey(e){if(e.key==='Escape')dismiss()}close.onclick=dismiss;overlay.onclick=e=>{if(e.target===overlay)dismiss()};document.addEventListener('keydown',onKey);close.focus()}



function trackEvent(event_name){client.rpc('count_catalog_event',{event_name}).then(()=>{});}
async function loadStats(){const el=document.getElementById('stats');if(!el)return;const {data:rows,error}=await client.from('catalog_stats').select('event,count');if(!document.getElementById('stats'))return;if(error){el.textContent='Не удалось загрузить статистику';return}const {data:visitors,error:visitorError}=await client.rpc('get_catalog_visitor_count');const counts=Object.fromEntries((rows||[]).map(x=>[x.event,x.count]));el.textContent=`Посетители (устройства): ${visitorError ? "недоступно" : visitors ?? 0} · Открытия: ${counts.catalog||0} · Просмотры товаров: ${counts.product||0} · Нажатия на отправку: ${counts.order||0}`;}
trackEvent('catalog');

try { let visitor=localStorage.getItem('catalogVisitorId'); if(!visitor){visitor=crypto.randomUUID();localStorage.setItem('catalogVisitorId',visitor)} client.rpc('register_catalog_visitor',{visitor}).then(()=>{}); } catch(e) { /* Counting is optional if browser storage is unavailable. */ }
async function trackVisitor() {
  try {
    const tg = window.Telegram?.WebApp;
    tg?.ready();

    let user = tg?.initDataUnsafe?.user;

    if (!user?.id && tg?.initData) {
      const rawUser = new URLSearchParams(tg.initData).get('user');
      if (rawUser) user = JSON.parse(rawUser);
    }

    if (!user?.id && location.hash) {
      const hashStr = location.hash.replace(/^#/, '');
      const hashParams = new URLSearchParams(hashStr);
      const tgWebAppData = hashParams.get('tgWebAppData');
      if (tgWebAppData) {
        const rawUser = new URLSearchParams(decodeURIComponent(tgWebAppData)).get('user');
        if (rawUser) user = JSON.parse(rawUser);
      }
    }

    if (!user?.id) {
      alert('NO_USER | hash len: ' + location.hash.length);
      return;
    }

    const { error } = await client
      .from('catalog_visitors')
      .upsert(
        {
          telegram_id: user.id,
          username: user.username || null,
          first_name: user.first_name || null,
          last_seen: new Date().toISOString()
        },
        { onConflict: 'telegram_id' }
      );

    if (error) {
  alert(
    'ERR ' + (error.code || '') + ': ' + error.message +
    ' | details: ' + (error.details || '') +
    ' | hint: ' + (error.hint || '')
  );
}

  } catch (e) {
    alert('JS_ERR: ' + (e?.message || e));
  }
}
trackVisitor();