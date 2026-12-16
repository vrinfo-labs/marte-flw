// Mock fixtures with marketplace-native response envelopes.
// All identities, IDs and commercial values are synthetic. Keep raw payloads untouched.
const mlOrder = (id, buyer, title, itemId, qty, price, shippingId, date, buyerId, status='paid') => ({
 id, comments:null, status, status_detail:{description:null,code:null},
 date_created:date, date_closed:date, expiration_date:null,
 date_last_updated:date, last_updated:date, hidden_for_seller:false,
 currency_id:'BRL',
 order_items:[{item:{id:itemId,title,seller_custom_field:null,variation_attributes:[],category_id:'MLB999999',variation_id:null,seller_sku:null,condition:'new',warranty:null},quantity:qty,unit_price:price,currency_id:'BRL',sale_fee:Number((price*qty*.12).toFixed(2)),gross_price:price*qty,differential_pricing_id:null,listing_type_id:'gold_special',base_currency_id:null,base_exchange_rate:null,manufacturing_days:null}],
 total_amount:price*qty, paid_amount:price*qty, shipping_cost:0,
 payments:[{id:id+900000000,order_id:id,payer_id:buyerId,collector:{id:999000111},currency_id:'BRL',status:'approved',status_code:null,status_detail:'accredited',transaction_amount:price*qty,transaction_amount_refunded:0,taxes_amount:0,shipping_cost:0,coupon_amount:0,overpaid_amount:0,total_paid_amount:price*qty,installment_amount:null,deferred_period:null,date_approved:date,authorization_code:null,transaction_order_id:null,date_created:date,date_last_modified:date,payment_method_id:'pix',payment_type:'bank_transfer',marketplace_fee:Number((price*qty*.12).toFixed(2)),site_id:'MLB'}],
 mediations:[], fulfilled:false, buying_mode:'buy_equals_pay',
 taxes:{amount:null,currency_id:null,id:null},
 order_request:{change:null,return:null},
 feedback:{sale:null,purchase:null},
 shipping:{id:shippingId}, pickup_id:null, pack_id:null,
 date_closed:date, manufacturing_ending_date:null,
 hidden_for_seller:false, tags:['paid','not_delivered'], static_tags:[],
 buyer:{id:buyerId,nickname:'MOCK_'+buyer.toUpperCase().replace(/[^A-Z]/g,''),email:null,phone:null,alternative_phone:null,first_name:buyer.split(' ')[0],last_name:buyer.split(' ').slice(1).join(' '),billing_info:{doc_type:null,doc_number:null}},
 seller:{id:999000111,nickname:'MARTE_PAINÉIS',email:null,phone:null,alternative_phone:null,first_name:null,last_name:null},
 context:{channel:'marketplace',site:'MLB',flows:[]},
 cancel_detail:null
});
const mlResults=[
 mlOrder(20018501,'Ana Ribeiro','Display personalizado','MLB-MOCK-01',2,129,7001001,'2026-12-16T11:40:00.000-03:00',700000001),
 mlOrder(20018502,'Pedro Lima','Display de balcão A4','MLB-MOCK-02',1,89.9,7001002,'2026-12-16T11:44:00.000-03:00',700000002)
];
export function mockMercadoLivreFeed(){
 return {query:'',display:'complete',paging:{total:mlResults.length,offset:0,limit:50},results:mlResults.map(x=>({...x}))};
}

const shopeeDetails=[
 {order_sn:'251216A001',region:'BR',currency:'BRL',cod:false, total_amount:429,order_status:'READY_TO_SHIP',shipping_carrier:'Shopee Xpress',payment_method:'Pix',estimated_shipping_fee:18.5,actual_shipping_fee:null,actual_shipping_fee_confirmed:false, goods_to_declare:false,note:'',note_update_time:0,buyer_user_id:800001,buyer_username:'ana_mock',recipient_address:{name:'Ana Ribeiro',phone:null,town:'Leme',district:'Centro',city:'Leme',state:'SP',region:'BR',zipcode:null,full_address:'Endereço fictício, Leme - SP',address任:null},item_list:[{item_id:81001,item_name:'Roleta de prêmios 60cm',item_sku:'MAR-ROULETTE-60',model_id:91001,model_name:'Padrão',model_sku:'MAR-ROULETTE-60',model_quantity_purchased:1,model_original_price:429,model_discounted_price:429,wholesale:false,weight:1,add_on_deal:false,main_item:false,product_location_id:'',promotion_type:'',promotion_id:0,order_item_id:92001, is_prescription_item:false}],pay_time:1797432300,create_time:1797432000,update_time:1797432300,cancel_by:'',cancel_reason:'',buyer_cancel_reason:'',package_list:[{package_number:'MOCK-PKG-001',logistics_status:'READY_TO_SHIP',shipping_carrier:'Shopee Xpress',item_list:[{item_id:81001,model_id:91001,order_item_id:92001,model_quantity:1}]}],dropshipper:null,dropshipper_phone:null,split_up:false, buyer_cpf_id:null, invoice_data:null},
 {order_sn:'251216A002',region:'BR',currency:'BRL',cod:false,total_amount:179.8,order_status:'PROCESSED',shipping_carrier:'Shopee Xpress',payment_method:'Cartão de crédito',estimated_shipping_fee:12,actual_shipping_fee:null,actual_shipping_fee_confirmed:false,goods_to_declare:false,note:'',note_update_time:0,buyer_user_id:800002,buyer_username:'bruno_mock',recipient_address:{name:'Bruno Alves',phone:null,town:'Leme',district:'Jardim',city:'Leme',state:'SP',region:'BR',zipcode:null,full_address:'Endereço fictício, Leme - SP'},item_list:[{item_id:81002,item_name:'Display de balcão A4',item_sku:'MAR-DISP-A4',model_id:91002,model_name:'Padrão',model_sku:'MAR-DISP-A4',model_quantity_purchased:2,model_original_price:89.9,model_discounted_price:89.9,wholesale:false,weight:0.5,add_on_deal:false,main_item:false,product_location_id:'',promotion_type:'',promotion_id:0,order_item_id:92002,is_prescription_item:false}],pay_time:1797432600,create_time:1797432300,update_time:1797432600,cancel_by:'',cancel_reason:'',buyer_cancel_reason:'',package_list:[{package_number:'MOCK-PKG-002',logistics_status:'PROCESSED',shipping_carrier:'Shopee Xpress',item_list:[{item_id:81002,model_id:91002,order_item_id:92002,model_quantity:2}]}],dropshipper:null,dropshipper_phone:null,split_up:false,buyer_cpf_id:null,invoice_data:null}
];
export function mockShopeeOrderList(){
 return {error:'',message:'',warning:'',request_id:'mock-shopee-list-20261216',response:{more:false,order_list:shopeeDetails.map(x=>({order_sn:x.order_sn,order_status:x.order_status}))}};
}
export function mockShopeeOrderDetail(orderSnList){
 const selected=shopeeDetails.filter(x=>orderSnList.includes(x.order_sn));
 return {error:'',message:'',warning:'',request_id:'mock-shopee-detail-20261216',response:{order_list:selected}};
}
export function mockShopeeFeed(){
 return mockShopeeOrderList();
}
