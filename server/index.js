import express from 'express'; import cors from 'cors';
import {products,orders,events,serviceOrders} from './data/store.js';
import {mockMercadoLivreFeed,mockShopeeFeed,mockShopeeOrderList,mockShopeeOrderDetail} from './adapters.js';
const app=express(); app.use(cors()); app.use(express.json());
let nextOS=149;
const log=(type,title,detail)=>events.unshift({id:Date.now(),at:new Date().toISOString(),type,title,detail});
const isCancelled=status=>['cancelled','CANCELLED'].includes(String(status||''));
app.get('/api/health',(_,res)=>res.json({ok:true,service:'marte-flow-api',mode:'mock'}));
app.get('/api/dashboard',(_,res)=>{const active=orders.filter(o=>!isCancelled(o.status));res.json({metrics:{ordersToday:35,ordersMonth:1050,grossToday:active.filter(o=>o.createdAt.startsWith('2026-12-16')).reduce((s,o)=>s+o.total,0),pending:active.filter(o=>!o.serviceOrder).length,inProduction:serviceOrders.filter(o=>o.stage==='production').length,ready:serviceOrders.filter(o=>o.stage==='ready').length,stockAlerts:products.filter(p=>p.stock<=2).length},recent:orders.slice(0,5),events:events.slice(0,8)});});
app.get('/api/orders', (req,res)=>{let data=[...orders]; if(req.query.platform&&req.query.platform!=='all')data=data.filter(o=>o.platform===req.query.platform);if(req.query.q){const q=String(req.query.q).toLowerCase();data=data.filter(o=>[o.id,o.buyer,...o.items.map(i=>i.name)].join(' ').toLowerCase().includes(q));}res.json(data);});
app.get('/api/orders/:id',(req,res)=>{const o=orders.find(x=>x.id===req.params.id);o?res.json(o):res.status(404).json({error:'Pedido não encontrado'});});
app.get('/api/products',(_,res)=>res.json(products));
app.post('/api/products',(req,res)=>{
 const body=req.body||{};
 if(!body.sku||!body.name||!body.title)return res.status(400).json({error:'SKU, nome interno e título do anúncio são obrigatórios'});
 if(products.some(p=>p.sku===body.sku))return res.status(409).json({error:'Já existe um produto com esse SKU'});
 const product={...body,id:'PRD-'+String(Date.now()),reservedStock:Number(body.reservedStock||0),stock:Number(body.stock||0),price:Number(body.price||0)};
 products.unshift(product);log('success','Produto cadastrado',product.sku+' · '+product.name);res.status(201).json(product);
});
app.put('/api/products/:id',(req,res)=>{
 const index=products.findIndex(p=>p.id===req.params.id);if(index<0)return res.status(404).json({error:'Produto não encontrado'});
 const body=req.body||{};if(!body.sku||!body.name||!body.title)return res.status(400).json({error:'SKU, nome interno e título do anúncio são obrigatórios'});
 if(products.some((p,i)=>i!==index&&p.sku===body.sku))return res.status(409).json({error:'Já existe outro produto com esse SKU'});
 products[index]={...products[index],...body,id:products[index].id};log('success','Produto atualizado',products[index].sku+' · '+products[index].name);res.json(products[index]);
});
app.patch('/api/orders/:id/logistics',(req,res)=>{
 const order=orders.find(o=>o.id===req.params.id);if(!order)return res.status(404).json({error:'Pedido não encontrado'});
 const allowed=['awaiting_packaging','packaging','labeled','ready_to_dispatch','dispatched','in_transit','delivered','exception'];
 const next=req.body.logisticsStatus;
 if(!allowed.includes(next))return res.status(400).json({error:'Status logístico inválido'});
 const current=order.logisticsStatus==='not_started'?'awaiting_packaging':order.logisticsStatus==='label_created'?'labeled':(order.logisticsStatus||'awaiting_packaging');
 const transitions={awaiting_packaging:['packaging'],packaging:['awaiting_packaging','labeled'],labeled:['packaging','ready_to_dispatch'],ready_to_dispatch:['labeled','dispatched'],dispatched:['in_transit','exception'],in_transit:['delivered','exception'],delivered:[],exception:['awaiting_packaging','packaging','labeled','ready_to_dispatch']};
 if(next!==current&&!transitions[current]?.includes(next))return res.status(409).json({error:'Etapa logística inválida. Atualize a tela e siga a sequência de embalagem e despacho.',current});
 const linkedOS=serviceOrders.find(x=>x.id===order.serviceOrder);
 if(!linkedOS||linkedOS.stage!=='ready')return res.status(409).json({error:'A embalagem só pode começar depois que a produção for concluída.'});
 order.logisticsStatus=next;
 linkedOS.packagingStatus=next;
 log('success','Etapa logística atualizada',order.id+' · '+next);res.json(order);
});
app.get('/api/service-orders',(_,res)=>res.json(serviceOrders));
app.patch('/api/service-orders/:id',(req,res)=>{
 const os=serviceOrders.find(x=>x.id===req.params.id);
 if(!os)return res.status(404).json({error:'OS não encontrada'});
 const allowed=['waiting','production','ready'];
 const next=req.body.stage;
 if(!allowed.includes(next))return res.status(400).json({error:'Etapa inválida'});
 if(!req.body.expectedStage)return res.status(400).json({error:'Etapa atual não informada. Atualize a tela e tente novamente.'});
 if(os.stage!==req.body.expectedStage)return res.status(409).json({error:'Esta ordem foi atualizada em outro lugar. Os dados foram recarregados; confira a etapa atual.' ,current:os});
 const transitions={waiting:['production'],production:['waiting','ready'],ready:[]};
 if(next!==os.stage&&!transitions[os.stage]?.includes(next))return res.status(409).json({error:'Mudança de etapa não permitida. Siga o fluxo de produção.',current:os});
 if(next===os.stage)return res.json(os);
 os.stage=next;
 if(next==='ready'){
  os.packagingStatus='awaiting_packaging';
  const linkedOrder=orders.find(x=>x.id===os.orderId);
  if(linkedOrder)linkedOrder.logisticsStatus='awaiting_packaging';
 }
 log('success','Etapa da produção atualizada',`${os.id} · ${os.stage}`);
 res.json(os);
});
app.post('/api/orders/:id/create-os',(req,res)=>{const o=orders.find(x=>x.id===req.params.id);if(!o)return res.status(404).json({error:'Pedido não encontrado'});if(o.serviceOrder)return res.status(409).json({error:'Este pedido já possui ordem de serviço',serviceOrder:o.serviceOrder});const item=o.items[0]||{};const body=req.body||{};const id=`OS-2026-${String(nextOS++).padStart(4,'0')}`;const allItems=(o.items||[]).map(i=>({...i,qty:Number(i.qty||0),unitPrice:Number(i.unitPrice||0)}));
 const os={id,orderId:o.id,platform:o.platform,product:body.productType||allItems.map(i=>i.name).filter(Boolean).join(' + ')||'Produto personalizado',sku:allItems.map(i=>i.sku).filter(Boolean).join(', '),items:allItems,qty:Number(body.qty||allItems.reduce((sum,i)=>sum+i.qty,0)||1),buyer:o.buyer,due:body.due||'',stage:'waiting',art:body.art||'',size:body.size||'',productType:body.productType||'',supports:body.supports||'',color:body.color||'',priority:Boolean(body.priority),observations:body.observations||o.customerNote||'',references:body.references||'',notes:body.observations||o.customerNote||'',productionStatus:'waiting',packagingStatus:'awaiting_packaging'};serviceOrders.unshift(os);o.serviceOrder=id;o.logisticsStatus='awaiting_packaging';log('success','Ordem de serviço criada',`${id} · ${o.id}`);res.status(201).json(os);});
app.get('/api/integrations/mock/:platform',(req,res)=>{
 if(req.params.platform==='mercadolivre')return res.json(mockMercadoLivreFeed());
 if(req.params.platform==='shopee')return res.json(mockShopeeFeed());
 res.status(404).json({error:'Plataforma não suportada'});
});
app.get('/api/integrations/mock/mercadolivre/order/:id',(req,res)=>{
 const order=mockMercadoLivreFeed().results.find(x=>String(x.id)===String(req.params.id));
 return order?res.json(order):res.status(404).json({error:'Pedido não encontrado'});
});
app.get('/api/integrations/mock/shopee/order-detail',(req,res)=>{
 const orderSn=String(req.query.order_sn||'').split(',').filter(Boolean);
 if(!orderSn.length)return res.status(400).json({error:'Informe order_sn'});
 return res.json(mockShopeeOrderDetail(orderSn));
});
app.post('/api/integrations/sync/:platform',(req,res)=>{
 const platform=req.params.platform;
 if(!['mercadolivre','shopee'].includes(platform)) return res.status(404).json({error:'Plataforma não suportada'});
 const before=orders.length; const imported=[];
 if(platform==='mercadolivre'){
  for(const x of mockMercadoLivreFeed().results){
   const id=`MLB-${x.id}`;
   if(!orders.some(o=>o.id===id)){
    const item=x.order_items[0];
    const obj={id,externalId:String(x.id),platform,buyer:[x.buyer?.first_name,x.buyer?.last_name].filter(Boolean).join(' ')||x.buyer?.nickname||'Comprador Mercado Livre',createdAt:x.date_created,status:x.status,shipping:'Mercado Envios',shippingStatus:'unknown',total:x.total_amount,items:x.order_items.map(i=>({sku:i.item.seller_sku||i.item.id,name:i.item.title,qty:i.quantity,unitPrice:i.unit_price})),customerNote:x.comments||'',serviceOrder:null,rawPayload:x};
    orders.unshift(obj); imported.push(id);
   }
  }
 } else {
  const listed=mockShopeeOrderList().response.order_list;
  const details=mockShopeeOrderDetail(listed.map(x=>x.order_sn)).response.order_list;
  for(const x of details){
   const id=`SHP-${x.order_sn}`;
   if(!orders.some(o=>o.id===id)){
    const item=x.item_list[0];
    const obj={id,externalId:x.order_sn,platform,buyer:x.recipient_address?.name||x.buyer_username||'Comprador Shopee',createdAt:new Date(x.create_time*1000).toISOString(),status:x.order_status,shipping:x.shipping_carrier||'Shopee',shippingStatus:x.order_status,total:x.total_amount,items:x.item_list.map(i=>({sku:i.model_sku||i.item_sku||String(i.item_id),name:i.item_name,qty:i.model_quantity_purchased,unitPrice:i.model_discounted_price})),customerNote:x.note||'',serviceOrder:null,rawPayload:x};
    orders.unshift(obj); imported.push(id);
   }
  }
 }
 log('success','Sincronização concluída',`${platform} · ${imported.length} novo(s) pedido(s)`);
 res.json({platform,imported:imported.length,ids:imported,previousCount:before,currentCount:orders.length,mode:'mock'});
});
app.get('/api/events',(_,res)=>res.json(events));
export default app;
if (!process.env.VERCEL) { const PORT=process.env.PORT || 3333; app.listen(PORT,()=>console.log(`MARTE FLOW API em http://localhost:${PORT}`)); }
