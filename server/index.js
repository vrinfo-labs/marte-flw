import express from 'express'; import cors from 'cors';
import {products,orders,events,serviceOrders} from './data/store.js';
import {mockMercadoLivreFeed,mockShopeeFeed} from './adapters.js';
const app=express(); app.use(cors()); app.use(express.json());
let nextOS=149;
const log=(type,title,detail)=>events.unshift({id:Date.now(),at:new Date().toISOString(),type,title,detail});
app.get('/api/health',(_,res)=>res.json({ok:true,service:'marte-flow-api',mode:'mock'}));
app.get('/api/dashboard',(_,res)=>{const active=orders.filter(o=>o.status!=='cancelled');res.json({metrics:{ordersToday:35,ordersMonth:1050,grossToday:active.filter(o=>o.createdAt.startsWith('2026-12-16')).reduce((s,o)=>s+o.total,0),pending:active.filter(o=>!o.serviceOrder).length,inProduction:serviceOrders.filter(o=>o.stage==='production').length,ready:serviceOrders.filter(o=>o.stage==='ready').length,stockAlerts:products.filter(p=>p.stock<=2).length},recent:orders.slice(0,5),events:events.slice(0,8)});});
app.get('/api/orders', (req,res)=>{let data=[...orders]; if(req.query.platform&&req.query.platform!=='all')data=data.filter(o=>o.platform===req.query.platform);if(req.query.q){const q=String(req.query.q).toLowerCase();data=data.filter(o=>[o.id,o.buyer,...o.items.map(i=>i.name)].join(' ').toLowerCase().includes(q));}res.json(data);});
app.get('/api/orders/:id',(req,res)=>{const o=orders.find(x=>x.id===req.params.id);o?res.json(o):res.status(404).json({error:'Pedido não encontrado'});});
app.get('/api/products',(_,res)=>res.json(products));
app.get('/api/service-orders',(_,res)=>res.json(serviceOrders));
app.patch('/api/service-orders/:id',(req,res)=>{
 const os=serviceOrders.find(x=>x.id===req.params.id);
 if(!os)return res.status(404).json({error:'OS não encontrada'});
 const allowed=['waiting','production','ready','shipped'];
 const next=req.body.stage;
 if(!allowed.includes(next))return res.status(400).json({error:'Etapa inválida'});
 if(!req.body.expectedStage)return res.status(400).json({error:'Etapa atual não informada. Atualize a tela e tente novamente.'});
 if(os.stage!==req.body.expectedStage)return res.status(409).json({error:'Esta ordem foi atualizada em outro lugar. Os dados foram recarregados; confira a etapa atual.' ,current:os});
 const transitions={waiting:['production'],production:['waiting','ready'],ready:['production','shipped'],shipped:['ready']};
 if(next!==os.stage&&!transitions[os.stage]?.includes(next))return res.status(409).json({error:'Mudança de etapa não permitida. Siga o fluxo de produção.',current:os});
 if(next===os.stage)return res.json(os);
 os.stage=next;
 const order=orders.find(x=>x.id===os.orderId);
 if(order)order.operationStatus=next;
 log('success','Etapa da produção atualizada',`${os.id} · ${os.stage}`);
 res.json(os);
});
app.post('/api/orders/:id/create-os',(req,res)=>{const o=orders.find(x=>x.id===req.params.id);if(!o)return res.status(404).json({error:'Pedido não encontrado'});if(o.serviceOrder)return res.status(409).json({error:'Este pedido já possui ordem de serviço',serviceOrder:o.serviceOrder});const item=o.items[0];const id=`OS-2026-${String(nextOS++).padStart(4,'0')}`;const os={id,orderId:o.id,product:item.name,sku:item.sku,qty:item.qty,buyer:o.buyer,due:'2026-12-19',stage:'waiting',notes:o.customerNote||''};serviceOrders.unshift(os);o.serviceOrder=id;log('success','Ordem de serviço criada',`${id} · ${o.id}`);res.status(201).json(os);});
app.get('/api/integrations/mock/:platform',(req,res)=>{if(req.params.platform==='mercadolivre')return res.json(mockMercadoLivreFeed());if(req.params.platform==='shopee')return res.json(mockShopeeFeed());res.status(404).json({error:'Plataforma não suportada'});});
app.post('/api/integrations/sync/:platform',(req,res)=>{
 const platform=req.params.platform;
 if(!['mercadolivre','shopee'].includes(platform)) return res.status(404).json({error:'Plataforma não suportada'});
 const before=orders.length; const imported=[];
 if(platform==='mercadolivre'){
  for(const x of mockMercadoLivreFeed().results){
   const id=`MLB-${x.id}`;
   if(!orders.some(o=>o.id===id)){
    const item=x.order_items[0];
    const obj={id,externalId:String(x.id),platform,buyer:`${x.buyer.first_name} ${x.buyer.last_name}`,createdAt:x.date_created,status:x.status,shipping:'Mercado Envios',shippingStatus:x.shipping.status,total:x.total_amount,items:[{sku:item.item.id==='MLB-MOCK-01'?'MAR-DISPLAY-PERS':'MAR-DISP-A4',name:item.item.title,qty:item.quantity,unitPrice:item.unit_price}],customerNote:'Pedido importado pela simulação de API.',serviceOrder:null};
    orders.unshift(obj); imported.push(id);
   }
  }
 } else {
  for(const x of mockShopeeFeed().response.orders){
   const id=`SHP-${x.order_sn}`;
   if(!orders.some(o=>o.id===id)){
    const item=x.item_list[0];
    const obj={id,externalId:x.order_sn,platform,buyer:x.recipient_address.name,createdAt:new Date(x.create_time*1000).toISOString(),status:'paid',shipping:x.shipping_carrier,shippingStatus:x.order_status==='READY_TO_SHIP'?'ready_to_ship':'pending',total:x.total_amount,items:[{sku:item.model_sku,name:item.item_name,qty:item.model_quantity_purchased,unitPrice:item.model_discounted_price}],customerNote:'Pedido importado pela simulação de API.',serviceOrder:null};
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
