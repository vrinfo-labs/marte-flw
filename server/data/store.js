export const products = [
 {id:'PRD-001',sku:'MAR-DISP-A4',name:'Display de balcão A4',category:'Displays',price:89.9,stock:18,leadTime:2},
 {id:'PRD-002',sku:'MAR-TOTEM-180',name:'Totem promocional 1,80m',category:'Totens',price:349,stock:5,leadTime:4},
 {id:'PRD-003',sku:'MAR-ROULETTE-60',name:'Roleta de prêmios 60cm',category:'Promocionais',price:429,stock:2,leadTime:5},
 {id:'PRD-004',sku:'MAR-LUM-LED',name:'Painel luminoso LED',category:'Luminosos',price:589,stock:7,leadTime:6},
 {id:'PRD-005',sku:'MAR-DISPLAY-PERS',name:'Display personalizado',category:'Displays',price:129,stock:0,leadTime:3}
];
export const orders = [
 {id:'MLB-20018473',externalId:'20018473',platform:'mercadolivre',buyer:'Carlos Henrique',createdAt:'2026-12-16T08:42:00-03:00',status:'paid',shipping:'Mercado Envios',shippingStatus:'label_created',total:349,items:[{sku:'MAR-TOTEM-180',name:'Totem promocional 1,80m',qty:1,unitPrice:349}],customerNote:'Entregar na recepção.',serviceOrder:'OS-2026-0148'},
 {id:'SHP-98274105',externalId:'98274105',platform:'shopee',buyer:'Fernanda Alves',createdAt:'2026-12-16T08:18:00-03:00',status:'paid',shipping:'Shopee Xpress',shippingStatus:'pending',total:179.8,items:[{sku:'MAR-DISP-A4',name:'Display de balcão A4',qty:2,unitPrice:89.9}],customerNote:'',serviceOrder:'OS-2026-0147'},
 {id:'MLB-20018411',externalId:'20018411',platform:'mercadolivre',buyer:'Rafael Martins',createdAt:'2026-12-16T07:55:00-03:00',status:'paid',shipping:'Mercado Envios',shippingStatus:'pending',total:429,items:[{sku:'MAR-ROULETTE-60',name:'Roleta de prêmios 60cm',qty:1,unitPrice:429}],customerNote:'Logo será enviado pelo chat.',serviceOrder:null},
 {id:'SHP-98273992',externalId:'98273992',platform:'shopee',buyer:'Juliana Costa',createdAt:'2026-12-15T17:32:00-03:00',status:'paid',shipping:'Shopee Xpress',shippingStatus:'in_production',total:129,items:[{sku:'MAR-DISPLAY-PERS',name:'Display personalizado',qty:1,unitPrice:129}],customerNote:'Personalização conforme arte aprovada.',serviceOrder:'OS-2026-0146'},
 {id:'MLB-20018280',externalId:'20018280',platform:'mercadolivre',buyer:'Loja Central',createdAt:'2026-12-15T16:10:00-03:00',status:'paid',shipping:'Mercado Envios',shippingStatus:'ready',total:589,items:[{sku:'MAR-LUM-LED',name:'Painel luminoso LED',qty:1,unitPrice:589}],customerNote:'',serviceOrder:'OS-2026-0145'},
 {id:'SHP-98273551',externalId:'98273551',platform:'shopee',buyer:'Marcos Vinícius',createdAt:'2026-12-15T14:02:00-03:00',status:'paid',shipping:'Shopee Xpress',shippingStatus:'pending',total:89.9,items:[{sku:'MAR-DISP-A4',name:'Display de balcão A4',qty:1,unitPrice:89.9}],customerNote:'',serviceOrder:null},
 {id:'MLB-20017902',externalId:'20017902',platform:'mercadolivre',buyer:'Patrícia Souza',createdAt:'2026-12-14T11:20:00-03:00',status:'cancelled',shipping:'Mercado Envios',shippingStatus:'cancelled',total:349,items:[{sku:'MAR-TOTEM-180',name:'Totem promocional 1,80m',qty:1,unitPrice:349}],customerNote:'Cancelado pelo comprador.',serviceOrder:null}
];
export const events = [
 {id:1,at:'2026-12-16T08:43:00-03:00',type:'success',title:'Pedido importado',detail:'MLB-20018473 · Mercado Livre'},
 {id:2,at:'2026-12-16T08:19:00-03:00',type:'success',title:'Pedido importado',detail:'SHP-98274105 · Shopee'},
 {id:3,at:'2026-12-16T08:05:00-03:00',type:'warning',title:'Estoque divergente',detail:'Display personalizado · estoque zerado na planilha local'},
 {id:4,at:'2026-12-16T07:58:00-03:00',type:'success',title:'Ordem de serviço criada',detail:'OS-2026-0148 · Totem promocional'}
];
export const serviceOrders = [
 {id:'OS-2026-0148',orderId:'MLB-20018473',product:'Totem promocional 1,80m',sku:'MAR-TOTEM-180',qty:1,buyer:'Carlos Henrique',due:'2026-12-18',stage:'waiting',notes:'Entregar na recepção.'},
 {id:'OS-2026-0147',orderId:'SHP-98274105',product:'Display de balcão A4',sku:'MAR-DISP-A4',qty:2,buyer:'Fernanda Alves',due:'2026-12-17',stage:'production',notes:''},
 {id:'OS-2026-0146',orderId:'SHP-98273992',product:'Display personalizado',sku:'MAR-DISPLAY-PERS',qty:1,buyer:'Juliana Costa',due:'2026-12-17',stage:'production',notes:'Aguardar arte aprovada.'},
 {id:'OS-2026-0145',orderId:'MLB-20018280',product:'Painel luminoso LED',sku:'MAR-LUM-LED',qty:1,buyer:'Loja Central',due:'2026-12-16',stage:'ready',notes:''}
];
