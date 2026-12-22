const API='https://rvcmachblcbxaxixqdet.supabase.co';
const KEY='sb_publishable_HMjoABhaW0PvzJOCIy25kw_ORoUdgG5';
const client=supabase.createClient(API,KEY);
let data=[],basket=[];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
async function load(){let {data:r,error}=await client.from('catalog').select('products').eq('id',1).single();if(error){document.getElementById('catalog').innerHTML='<p>База пока не подключена. Завершите настройку Supabase.</p>';return}data=r.products;catalog()}
function show(id){for(const x of ['catalog','detail','cart','admin'])document.getElementById(x).hidden=x!==id;if(id==='catalog')load();if(id==='cart')cart();if(id==='admin')admin();window.scrollTo(0,0)}
function catalog(){document.getElementById('catalog').innerHTML='<h2>Ассортимент</h2><div class="grid">'+data.map((p,i)=>`<article class="card" onclick="detail(${i})">${p.image?`<img src="${esc(p.image)}" alt="">`:''}<h3>${esc(p.name)}</h3><span class="muted">${p.variants.length} вариантов</span></article>`).join('')+'</div>'}
function detail(i){let p=data[i];show('detail');document.getElementById('detail').innerHTML=`<button class="back" onclick="show('catalog')">← Назад</button><div class="panel"><h2>${esc(p.name)}</h2>${p.variants.map((v,j)=>`<div class="row"><div><strong>${esc(v.name)}</strong><span class="muted">${v.stock?'В наличии: '+v.stock+' шт.':'Нет в наличии'} · ${v.price} ₽</span></div><button ${v.stock?'':'disabled'} onclick="add(${i},${j})">В корзину</button></div>`).join('')}</div>`}
function add(i,j){let a=basket.find(x=>x.i===i&&x.j===j);if(a){if(a.qty>=data[i].variants[j].stock)return;a.qty++}else basket.push({i,j,qty:1});count()}function count(){document.getElementById('count').textContent=basket.reduce((n,x)=>n+x.qty,0)||''}function change(k,n){let x=basket[k];x.qty=Math.min(x.qty+n,data[x.i].variants[x.j].stock);if(x.qty<=0)basket.splice(k,1);count();cart()}
function cart(){let total=0;let rows=basket.map((x,k)=>{let p=data[x.i],v=p.variants[x.j];if(!v)return '';total+=v.price*x.qty;return `<div class="row"><div><strong>${esc(p.name)} · ${esc(v.name)}</strong><span class="muted">${v.price} ₽ × ${x.qty}</span></div><div><button onclick="change(${k},-1)">−</button> <button onclick="change(${k},1)">+</button></div></div>`}).join('');document.getElementById('cart').innerHTML=`<h2>Корзина</h2><div class="panel">${rows||'<p>Корзина пуста</p>'}<h3>Итого: ${total} ₽</h3><p>Учебный заказ никуда не отправляется.</p></div>`}
async function admin(){let {data:{session}}=await client.auth.getSession();let el=document.getElementById('admin');if(!session){el.innerHTML='<h2>Вход администратора</h2><div class="panel"><p><input id="email" type="email" placeholder="Электронная почта"></p><p><input id="pass" type="password" placeholder="Пароль"></p><button onclick="login()">Войти</button><p id="msg"></p></div>';return}el.innerHTML='<h2>Управление каталогом</h2><p>Меняйте данные и нажимайте «Сохранить».</p>'+data.map((p,i)=>`<div class="panel admin-product"><label>Название <input value="${esc(p.name)}" onchange="data[${i}].name=this.value"></label> <button onclick="removeProduct(${i})">Удалить товар</button>${p.variants.map((v,j)=>`<div class="row"><input value="${esc(v.name)}" onchange="data[${i}].variants[${j}].name=this.value"><div class="inputs"><label>₽ <input type="number" min="0" value="${v.price}" onchange="data[${i}].variants[${j}].price=Math.max(0,Number(this.value)||0)"></label><label>Шт. <input type="number" min="0" value="${v.stock}" onchange="data[${i}].variants[${j}].stock=Math.max(0,Math.floor(Number(this.value)||0))"></label><button onclick="removeVariant(${i},${j})">×</button></div></div>`).join('')}<button onclick="newVariant(${i})">Добавить вариант</button></div>`).join('')+'<button onclick="newProduct()">Добавить товар</button> <button onclick="save()">Сохранить для всех</button> <button class="back" onclick="logout()">Выйти</button><p id="msg"></p>'}
async function login(){let {error}=await client.auth.signInWithPassword({email:document.getElementById('email').value,password:document.getElementById('pass').value});if(error){document.getElementById('msg').textContent='Не удалось войти: проверьте почту и пароль';return}admin()}async function logout(){await client.auth.signOut();admin()}function newProduct(){data.push({name:'Новый товар',image:'',variants:[{name:'Обычный',price:0,stock:0}]});admin()}function removeProduct(i){if(confirm('Удалить товар?')){data.splice(i,1);admin()}}function newVariant(i){data[i].variants.push({name:'Новый вариант',price:0,stock:0});admin()}function removeVariant(i,j){if(data[i].variants.length>1){data[i].variants.splice(j,1);admin()}}async function save(){let {data:rows,error}=await client.from('catalog').update({products:data}).eq('id',1).select();document.getElementById('msg').textContent=error||!rows?.length?'Не удалось сохранить. Проверьте права администратора.':'Сохранено для всех';basket=[];count()}async function trackVisitor() {
  try {
    const tg = window.Telegram?.WebApp;
    tg?.ready();
    const user = tg?.initDataUnsafe?.user;
    if (!user?.id) return;

    await client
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
  } catch (_) {}
}

trackVisitor();
load();
