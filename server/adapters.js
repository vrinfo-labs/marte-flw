// Adaptadores demonstrativos: payloads fictícios, inspirados em objetos comuns de APIs de marketplace.
// Antes de produção, validar os contratos atuais, autenticação, escopos e políticas oficiais de cada plataforma.
export function mockMercadoLivreFeed() {
 return { paging:{total:2,offset:0,limit:50}, results:[
  {id:20018501,status:'paid',date_created:'2026-12-16T11:40:00.000-03:00',total_amount:258, buyer:{nickname:'CLIENTE_MOCK_ML',first_name:'Ana',last_name:'Ribeiro'},order_items:[{item:{id:'MLB-MOCK-01',title:'Display personalizado'},quantity:2,unit_price:129}],shipping:{id:7001001,logistic_type:'drop_off',status:'pending'},tags:['paid'],currency_id:'BRL'},
  {id:20018502,status:'paid',date_created:'2026-12-16T11:44:00.000-03:00',total_amount:89.9,buyer:{nickname:'CLIENTE_MOCK_ML2',first_name:'Pedro',last_name:'Lima'},order_items:[{item:{id:'MLB-MOCK-02',title:'Display de balcão A4'},quantity:1,unit_price:89.9}],shipping:{id:7001002,logistic_type:'xd_drop_off',status:'ready_to_ship'},tags:['paid'],currency_id:'BRL'}
 ]};
}
export function mockShopeeFeed() {
 return { response:{more:false,request_id:'mock-shopee-req-20261216',orders:[
  {order_sn:'251216A001',order_status:'READY_TO_SHIP',create_time:1797432000,update_time:1797432300,currency:'BRL',total_amount:429,buyer_username:'ana_mock',item_list:[{item_id:81001,item_name:'Roleta de prêmios 60cm',model_sku:'MAR-ROULETTE-60',model_quantity_purchased:1,model_discounted_price:429}],shipping_carrier:'Shopee Xpress',recipient_address:{name:'Ana Ribeiro',city:'Leme',state:'SP'}},
  {order_sn:'251216A002',order_status:'PROCESSED',create_time:1797432300,update_time:1797432600,currency:'BRL',total_amount:179.8,buyer_username:'bruno_mock',item_list:[{item_id:81002,item_name:'Display de balcão A4',model_sku:'MAR-DISP-A4',model_quantity_purchased:2,model_discounted_price:89.9}],shipping_carrier:'Shopee Xpress',recipient_address:{name:'Bruno Alves',city:'Leme',state:'SP'}}
 ]}};
}
