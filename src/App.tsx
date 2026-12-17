import { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  RefreshCw,
  Search,
  TrendingUp,
  Trophy,
  Wifi,
  WifiOff,
} from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import "./style.css";
import { appRoutes, pageForPath, pathForPage, type PageId } from "./routes";
import { SidebarNavigation } from "./components/SidebarNavigation";
import type {
  Dashboard,
  Intelligence,
  OperationalEvent,
  Order,
  Product,
  ProductDraft,
  ServiceOrder,
  ServiceOrderDraft,
} from "./types";

const money = (n: number) =>
  Number(n || 0).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
const marketplaceStatusLabel = (value: string) =>
  (
    ({
      paid: "Pagamento aprovado",
      payment_required: "Aguardando pagamento",
      confirmed: "Confirmado",
      processing: "Processando",
      shipped: "Enviado pela plataforma",
      delivered: "Entregue",
      cancelled: "Cancelado",
      READY_TO_SHIP: "Aguardando postagem",
      PROCESSED: "Processado",
      COMPLETED: "Concluído",
      UNPAID: "Não pago",
      CANCELLED: "Cancelado",
      TO_CONFIRM_RECEIVE: "Aguardando confirmação de recebimento",
      IN_CANCEL: "Cancelamento em andamento",
      SHIPPED: "Enviado pela plataforma",
      TO_RETURN: "Devolução em andamento",
    }) as Record<string, string>
  )[String(value || "").toUpperCase()] ||
  (
    {
      paid: "Pagamento aprovado",
      payment_required: "Aguardando pagamento",
      confirmed: "Confirmado",
      processing: "Processando",
      shipped: "Enviado pela plataforma",
      delivered: "Entregue",
      cancelled: "Cancelado",
    } as Record<string, string>
  )[value] ||
  "Status não mapeado";
const logisticsLabel = (value: string) =>
  (
    ({
      not_started: "Aguardando embalagem",
      awaiting_packaging: "Aguardando embalagem",
      packaging: "Em embalagem",
      labeled: "Etiquetado",
      label_created: "Etiqueta registrada",
      ready_to_dispatch: "Pronto para despacho",
      dispatched: "Despachado",
      in_transit: "Em trânsito",
      delivered: "Entregue",
      exception: "Ocorrência",
    }) as Record<string, string>
  )[value] || "Status logístico não mapeado";
const platformLabel = (value: string) =>
  (
    ({
      shopee: "Shopee",
      mercadolivre: "Mercado Livre",
      site: "Site",
      tav: "TAV",
      externo: "Externo",
    }) as Record<string, string>
  )[value] || "Canal não identificado";
const isCancelled = (value: string) =>
  ["cancelled", "CANCELLED"].includes(String(value || ""));
const formatDate = (value: string) => {
  if (!value) return "A definir";
  const d = new Date(value + "T12:00:00");
  return Number.isNaN(d.getTime())
    ? "Data inválida"
    : d.toLocaleDateString("pt-BR");
};
const stageLabel = (value: string) =>
  (
    ({
      waiting: "Aguardando produção",
      production: "Em produção",
      ready: "Produção concluída",
    }) as Record<string, string>
  )[value] || "Etapa não mapeada";
const stageOptions = (current: string) =>
  (
    ({
      waiting: ["waiting", "production"],
      production: ["production", "waiting", "ready"],
      ready: ["ready"],
    }) as Record<string, string[]>
  )[current] || [current];
const logisticsOptions = [
  "awaiting_packaging",
  "packaging",
  "labeled",
  "ready_to_dispatch",
  "dispatched",
  "in_transit",
  "delivered",
  "exception",
];
const emptyProduct = {
  sku: "",
  name: "",
  title: "",
  description: "",
  category: "",
  brand: "",
  condition: "new",
  price: "",
  stock: "0",
  reservedStock: "0",
  leadTime: "0",
  barcode: "",
  weight: "",
  width: "",
  height: "",
  length: "",
  images: "",
  ncm: "",
  cest: "",
  origin: "0",
  cfop: "5102",
  unit: "UN",
  warranty: "",
  meliCategoryId: "",
  meliListingType: "gold_special",
  meliShippingMode: "me2",
  shopeeCategoryId: "",
  shopeeBrandId: "",
  shopeeCondition: "NEW",
  shopeeLogisticsChannel: "",
  attributes: "{}",
  variations: "[]",
};
const STAGE_CACHE_KEY = "marte-flow:service-order-stages:v1";
const readStageCache = (): Record<string, string> => {
  try {
    return JSON.parse(localStorage.getItem(STAGE_CACHE_KEY) || "{}");
  } catch {
    return {};
  }
};
const saveStageCache = (id: string, stage: string) => {
  try {
    const cache = readStageCache();
    cache[id] = stage;
    localStorage.setItem(STAGE_CACHE_KEY, JSON.stringify(cache));
  } catch {
    /* storage unavailable */
  }
};
export default function App() {
  const location = useLocation();
  const navigate = useNavigate();
  const page = pageForPath(location.pathname);
  const setPage = (nextPage: PageId) => navigate(pathForPage(nextPage));
  const [intelligence, setIntelligence] = useState<Intelligence | null>(null),
    [intelligenceLoading, setIntelligenceLoading] = useState(false),
    [orders, setOrders] = useState<Order[]>([]),
    [products, setProducts] = useState<Product[]>([]),
    [oss, setOss] = useState<ServiceOrder[]>([]),
    [dash, setDash] = useState<Dashboard>({ metrics: {} }),
    [events, setEvents] = useState<OperationalEvent[]>([]),
    [q, setQ] = useState(""),
    [filter, setFilter] = useState("all"),
    [busy, setBusy] = useState(false),
    [online, setOnline] = useState(false),
    [detail, setDetail] = useState<Order | null>(null),
    [json, setJson] = useState<unknown>(null),
    [toast, setToast] = useState(""),
    [creatingOS, setCreatingOS] = useState<string | null>(null),
    [movingOS, setMovingOS] = useState<string | null>(null),
    [productDraft, setProductDraft] = useState<ProductDraft>(emptyProduct),
    [editingProduct, setEditingProduct] = useState<string | null>(null),
    [savingProduct, setSavingProduct] = useState(false),
    [osOrder, setOsOrder] = useState<Order | null>(null),
    [osDraft, setOsDraft] = useState<ServiceOrderDraft>({
      art: "",
      size: "",
      qty: 1,
      due: "",
      productType: "",
      supports: "",
      color: "",
      priority: false,
      observations: "",
      references: "",
    }),
    [savingOS, setSavingOS] = useState(false),
    [movingLogistics, setMovingLogistics] = useState<string | null>(null);
  const mutationInFlight = useRef(false);
  const load = async () => {
    if (mutationInFlight.current) return;
    try {
      const [d, o, p, s, e] = await Promise.all(
        ["dashboard", "orders", "products", "service-orders", "events"].map(
          (x) =>
            fetch("/api/" + x, { cache: "no-store" }).then((r) => {
              if (!r.ok) throw new Error("Falha ao atualizar " + x);
              return r.json();
            }),
        ),
      );
      if (mutationInFlight.current) return;
      setDash(d);
      setOrders(o);
      setProducts(p);
      const cachedStages = readStageCache();
      setOss(
        (s as ServiceOrder[]).map((item) =>
          cachedStages[item.id]
            ? { ...item, stage: cachedStages[item.id] as ServiceOrder["stage"] }
            : item,
        ),
      );
      setEvents(e);
      setOnline(true);
    } catch {
      setOnline(false);
    }
  };
  useEffect(() => {
    load();
  }, []);
  const loadIntelligence = async () => {
    setIntelligenceLoading(true);
    try {
      const r = await fetch("/api/intelligence", { cache: "no-store" });
      if (!r.ok) throw new Error("Falha ao calcular indicadores");
      setIntelligence(await r.json());
    } catch {
      notify("Não foi possível atualizar os insights");
    } finally {
      setIntelligenceLoading(false);
    }
  };
  useEffect(() => {
    if (page === "intelligence") loadIntelligence();
  }, [page]);
  const notify = (s: string) => {
    setToast(s);
    setTimeout(() => setToast(""), 3000);
  };
  const sync = async (p: string) => {
    setBusy(true);
    try {
      const r = await fetch("/api/integrations/sync/" + p, { method: "POST" });
      const d = await r.json();
      notify(d.imported + " pedido(s) importado(s) · " + p);
      await load();
    } catch {
      notify("Falha ao sincronizar");
    } finally {
      setBusy(false);
    }
  };
  const saveProduct = async () => {
    if (savingProduct) return;
    setSavingProduct(true);
    try {
      const payload = {
        ...productDraft,
        price: Number(productDraft.price || 0),
        stock: Number(productDraft.stock || 0),
        reservedStock: Number(productDraft.reservedStock || 0),
        leadTime: Number(productDraft.leadTime || 0),
        weight: Number(productDraft.weight || 0),
        width: Number(productDraft.width || 0),
        height: Number(productDraft.height || 0),
        length: Number(productDraft.length || 0),
        images: String(productDraft.images || "")
          .split("\n")
          .map((x: string) => x.trim())
          .filter(Boolean),
        attributes: JSON.parse(productDraft.attributes || "{}"),
        variations: JSON.parse(productDraft.variations || "[]"),
      };
      const r = await fetch(
        editingProduct
          ? "/api/products/" + encodeURIComponent(editingProduct)
          : "/api/products",
        {
          method: editingProduct ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || "Falha ao salvar produto");
      notify(editingProduct ? "Produto atualizado" : "Produto cadastrado");
      setProductDraft(emptyProduct);
      setEditingProduct(null);
      await load();
    } catch (e: any) {
      notify(e.message || "Confira os campos JSON e tente novamente");
    } finally {
      setSavingProduct(false);
    }
  };
  const editProduct = (p: Product) => {
    setEditingProduct(p.id);
    setProductDraft({
      ...emptyProduct,
      ...p,
      price: String(p.price ?? ""),
      stock: String(p.stock ?? 0),
      reservedStock: String(p.reservedStock ?? 0),
      leadTime: String(p.leadTime ?? 0),
      weight: String(p.weight ?? ""),
      width: String(p.width ?? ""),
      height: String(p.height ?? ""),
      length: String(p.length ?? ""),
      images: Array.isArray(p.images) ? p.images.join("\n") : "",
      attributes: JSON.stringify(p.attributes || {}, null, 2),
      variations: JSON.stringify(p.variations || [], null, 2),
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const updateLogistics = async (id: string, status: string) => {
    if (movingLogistics) return;
    setMovingLogistics(id);
    try {
      const r = await fetch(
        "/api/orders/" + encodeURIComponent(id) + "/logistics",
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ logisticsStatus: status }),
        },
      );
      const d = await r.json();
      if (!r.ok) throw new Error(d.error || "Falha ao atualizar logística");
      setOrders((prev) => prev.map((o) => (o.id === id ? d : o)));
      notify("Etapa logística atualizada");
      await load();
    } catch (e: any) {
      notify(e.message || "Falha ao atualizar logística");
    } finally {
      setMovingLogistics(null);
    }
  };
  const createOS = (id: string) => {
    const order = orders.find((o) => o.id === id);
    if (!order) return;
    const item = order.items?.[0] || {};
    setOsOrder(order);
    setOsDraft({
      art: "",
      size: "",
      qty:
        (order.items || []).reduce(
          (sum, line) => sum + Number(line.qty || 0),
          0,
        ) || 1,
      due: "",
      productType: item.name || "",
      supports: "",
      color: "",
      priority: false,
      observations: order.customerNote || "",
      references: "",
    });
  };
  const submitOS = async () => {
    if (!osOrder || savingOS) return;
    setSavingOS(true);
    try {
      const r = await fetch(
        "/api/orders/" + encodeURIComponent(osOrder.id) + "/create-os",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(osDraft),
        },
      );
      const d = await r
        .json()
        .catch(() => ({ error: "Resposta inválida do servidor" }));
      if (!r.ok) {
        notify(d.error || "Não foi possível criar a ordem de serviço");
        if (d.serviceOrder) await load();
        return;
      }
      notify("Ordem " + d.id + " criada");
      setOsOrder(null);
      setDetail(null);
      await load();
      setPage("production");
    } catch {
      notify("Falha ao criar a ordem de serviço");
    } finally {
      setSavingOS(false);
    }
  };
  const move = async (id: string, stage: string, currentStage: string) => {
    if (mutationInFlight.current) return;
    mutationInFlight.current = true;
    setMovingOS(id);
    try {
      const r = await fetch("/api/service-orders/" + encodeURIComponent(id), {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stage, expectedStage: currentStage }),
      });
      const d = await r
        .json()
        .catch(() => ({ error: "Resposta inválida do servidor" }));
      if (!r.ok) {
        notify(d.error || "Não foi possível alterar a etapa");
        return;
      }
      setOss((prev) => prev.map((x) => (x.id === id ? d : x)));
      saveStageCache(id, d.stage);
      notify("Etapa atualizada: " + stageLabel(d.stage));
    } catch {
      notify("Falha de conexão. A etapa não foi confirmada.");
    } finally {
      mutationInFlight.current = false;
      setMovingOS(null);
      await load();
    }
  };
  const filtered = orders.filter(
    (o) =>
      (filter === "all" || o.platform === filter) &&
      JSON.stringify(o).toLowerCase().includes(q.toLowerCase()),
  );
  const pendingOS = filtered.filter(
    (o) => !o.serviceOrder && !isCancelled(o.status),
  );
  return (
    <div className="app">
      <SidebarNavigation activePage={page} onNavigate={setPage} />
      <main>
        <header>
          <span>
            Marte Painéis　/　
            <strong>
              {appRoutes.find((route) => route.id === page)?.label}
            </strong>
          </span>
          <span className={online ? "online" : "offline"}>
            {online ? <Wifi size={14} /> : <WifiOff size={14} />}{" "}
            {online ? "API conectada" : "API indisponível"}{" "}
            <button onClick={load}>
              <RefreshCw size={15} />
            </button>
          </span>
        </header>
        <section className="content">
          {page === "intelligence" && (
            <>
              <div className="intel-heading">
                <div>
                  <span className="eyebrow">INTELIGÊNCIA OPERACIONAL</span>
                  <h1>Central de inteligência</h1>
                  <p>
                    Transforme sinais da operação em decisões práticas para
                    proteger pedidos e vender melhor.
                  </p>
                </div>
                <button
                  className="intel-refresh"
                  onClick={loadIntelligence}
                  disabled={intelligenceLoading}
                >
                  <RefreshCw size={15} />
                  {intelligenceLoading ? "Atualizando…" : "Atualizar análise"}
                </button>
              </div>
              {intelligence && (
                <>
                  <div className="intel-meta">
                    <span>
                      <i className="live-dot" /> Análise calculada sobre os
                      dados disponíveis
                    </span>
                    <span>
                      Atualizado{" "}
                      {new Date(intelligence.generatedAt).toLocaleString(
                        "pt-BR",
                      )}
                    </span>
                  </div>
                  <div className="intel-kpis">
                    <article>
                      <small>Risco operacional</small>
                      <b>
                        {intelligence.indices.risk}
                        <em>/100</em>
                      </b>
                      <span className="kpi-note">
                        {intelligence.summary.openIssues} ponto(s) que exigem
                        atenção
                      </span>
                    </article>
                    <article>
                      <small>Conclusão da produção</small>
                      <b>
                        {intelligence.indices.completion}
                        <em>/100</em>
                      </b>
                      <span className="kpi-note">
                        {intelligence.summary.completedOS} de{" "}
                        {intelligence.summary.totalOS} OS concluídas
                      </span>
                    </article>
                    <article>
                      <small>Oportunidades comerciais</small>
                      <b>{intelligence.summary.growthCount}</b>
                      <span className="kpi-note">
                        Ações para recuperar disponibilidade e vender mais
                      </span>
                    </article>
                    <article>
                      <small>Venda registrada na amostra</small>
                      <b>{money(intelligence.summary.gross)}</b>
                      <span className="kpi-note">
                        Pedidos ativos carregados · não é projeção
                      </span>
                    </article>
                  </div>
                  <div className="intel-columns">
                    <section className="intel-panel">
                      <div className="intel-panel-title">
                        <span className="intel-icon danger">
                          <AlertTriangle size={18} />
                        </span>
                        <div>
                          <h2>Problemas e riscos</h2>
                          <p>O que pode gerar atraso, perda ou retrabalho.</p>
                        </div>
                        <strong>{intelligence.groups.risks.length}</strong>
                      </div>
                      {intelligence.groups.risks.length ? (
                        intelligence.groups.risks.map((x: any) => (
                          <article className="insight-card" key={x.id}>
                            <div className="insight-top">
                              <span className="insight-tag danger">
                                {x.level}
                              </span>
                              <b>Índice de ação {x.score}</b>
                            </div>
                            <h3>{x.title}</h3>
                            <p>{x.description}</p>
                            <div className="insight-action">
                              <strong>Próxima ação</strong>
                              <span>{x.action}</span>
                            </div>
                            <small>{x.evidence}</small>
                            <button
                              className="insight-go"
                              onClick={() => setPage(x.page || "orders")}
                            >
                              Abrir área relacionada →
                            </button>
                          </article>
                        ))
                      ) : (
                        <div className="intel-empty">
                          Nenhum risco identificado nos dados disponíveis.
                        </div>
                      )}
                    </section>
                    <section className="intel-panel">
                      <div className="intel-panel-title">
                        <span className="intel-icon success">
                          <Trophy size={18} />
                        </span>
                        <div>
                          <h2>Resultados positivos</h2>
                          <p>O que está funcionando e merece ser mantido.</p>
                        </div>
                        <strong>{intelligence.groups.success.length}</strong>
                      </div>
                      {intelligence.groups.success.length ? (
                        intelligence.groups.success.map((x: any) => (
                          <article className="insight-card" key={x.id}>
                            <div className="insight-top">
                              <span className="insight-tag success">
                                Resultado
                              </span>
                              <b>Índice {x.score}</b>
                            </div>
                            <h3>{x.title}</h3>
                            <p>{x.description}</p>
                            <div className="insight-action">
                              <strong>Como ampliar</strong>
                              <span>{x.action}</span>
                            </div>
                            <small>{x.evidence}</small>
                            <button
                              className="insight-go"
                              onClick={() => setPage(x.page || "orders")}
                            >
                              Abrir área relacionada →
                            </button>
                          </article>
                        ))
                      ) : (
                        <div className="intel-empty">
                          Ainda faltam dados históricos para medir resultados
                          com segurança.
                        </div>
                      )}
                    </section>
                    <section className="intel-panel">
                      <div className="intel-panel-title">
                        <span className="intel-icon growth">
                          <TrendingUp size={18} />
                        </span>
                        <div>
                          <h2>Oportunidades de faturamento</h2>
                          <p>
                            Oportunidades identificadas no catálogo e nos
                            pedidos.
                          </p>
                        </div>
                        <strong>{intelligence.groups.growth.length}</strong>
                      </div>
                      {intelligence.groups.growth.length ? (
                        intelligence.groups.growth.map((x: any) => (
                          <article className="insight-card" key={x.id}>
                            <div className="insight-top">
                              <span className="insight-tag growth">
                                Oportunidade
                              </span>
                              <b>Prioridade {x.score}</b>
                            </div>
                            <h3>{x.title}</h3>
                            <p>{x.description}</p>
                            <div className="insight-action">
                              <strong>Próxima ação</strong>
                              <span>{x.action}</span>
                            </div>
                            <small>{x.evidence}</small>
                            <button
                              className="insight-go"
                              onClick={() => setPage(x.page || "orders")}
                            >
                              Abrir área relacionada →
                            </button>
                          </article>
                        ))
                      ) : (
                        <div className="intel-empty">
                          Cadastre preços, custos e histórico de vendas para
                          encontrar oportunidades mais precisas.
                        </div>
                      )}
                    </section>
                  </div>
                  <div className="intel-footnote">
                    <b>Como interpretar:</b> o índice de ação (0–100) ordena a
                    prioridade sugerida, não representa probabilidade de
                    sucesso. Os indicadores usam apenas pedidos, produtos e OS
                    carregados no sistema. Margem, crescimento percentual e
                    previsão de faturamento só serão calculados quando houver
                    custos, histórico persistente e volume suficiente de dados.
                  </div>
                </>
              )}
            </>
          )}
          {page === "overview" && (
            <>
              <h1>Visão geral</h1>
              <p>Acompanhe pedidos, produção e expedição em um só lugar.</p>
              <div className="metrics">
                {[
                  ["Pedidos hoje", 35],
                  ["Venda bruta hoje", money(dash.metrics.grossToday)],
                  ["Aguardando OS", dash.metrics.pending],
                  ["Em produção", dash.metrics.inProduction],
                  ["Prontos para envio", dash.metrics.ready],
                  ["Alertas de estoque", dash.metrics.stockAlerts],
                ].map(([k, v]) => (
                  <article key={String(k)}>
                    <small>{k}</small>
                    <b>{v}</b>
                  </article>
                ))}
              </div>
              <div className="columns dashboard-columns">
                <article className="recent-orders-panel">
                  <h2>Pedidos recentes</h2>
                  {orders.slice(0, 6).map((o) => (
                    <div
                      className="row"
                      key={o.id}
                      onClick={() => setDetail(o)}
                    >
                      <b>{o.id}</b>
                      <span>{o.buyer}</span>
                      <span>{money(o.total)}</span>
                    </div>
                  ))}
                </article>
                <article>
                  <h2>Atividade recente</h2>
                  {events.slice(0, 6).map((e) => (
                    <div className="event" key={e.id}>
                      <b>{e.title}</b>
                      <small>{e.detail}</small>
                    </div>
                  ))}
                </article>
              </div>
              <div className="actions">
                <button onClick={() => sync("mercadolivre")} disabled={busy}>
                  Sincronizar Mercado Livre
                </button>
                <button onClick={() => sync("shopee")} disabled={busy}>
                  Sincronizar Shopee
                </button>
              </div>
            </>
          )}
          {page === "orders" && (
            <>
              <h1>Central de pedidos</h1>
              <p>Pedidos unificados da Shopee e do Mercado Livre.</p>
              <div className="toolbar">
                <input
                  placeholder="Buscar pedido, cliente ou produto..."
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                />
                <select
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                >
                  <option value="all">Todos os canais</option>
                  <option value="shopee">Shopee</option>
                  <option value="mercadolivre">Mercado Livre</option>
                </select>
              </div>
              <section className="pending-os-section">
                <div className="pending-os-heading">
                  <div>
                    <h2>Pedidos aguardando ordem de serviço</h2>
                    <p>
                      Transforme cada venda em uma ordem e envie para a
                      produção.
                    </p>
                  </div>
                  <span>{pendingOS.length} pendente(s)</span>
                </div>
                {pendingOS.length === 0 ? (
                  <div className="no-pending-os">
                    Tudo em dia! Nenhum pedido precisa de OS com esse filtro.
                  </div>
                ) : (
                  <div className="pending-os-grid">
                    {pendingOS.map((o) => (
                      <article className="pending-os-card" key={o.id}>
                        <div className="pending-os-top">
                          <span className="status-pending">Sem OS</span>
                          <small>
                            {o.platform === "mercadolivre"
                              ? "Mercado Livre"
                              : "Shopee"}
                          </small>
                        </div>
                        <b>
                          {o.items?.map((i: any) => i.name).join(", ") ||
                            "Pedido sem itens"}
                        </b>
                        <p>
                          {o.id} · {o.buyer}
                        </p>
                        <div className="pending-os-bottom">
                          <strong>{money(o.total)}</strong>
                          <button
                            disabled={creatingOS === o.id}
                            onClick={() => createOS(o.id)}
                          >
                            {creatingOS === o.id
                              ? "Criando..."
                              : "＋ Criar ordem de serviço"}
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                )}
              </section>
              <div className="orders-mobile-list">
                {filtered.map((o) => (
                  <article
                    className="order-mobile-card"
                    key={o.id}
                    onClick={() => setDetail(o)}
                  >
                    <div className="order-mobile-top">
                      <span className="order-mobile-id">{o.id}</span>
                      <strong>{money(o.total)}</strong>
                    </div>
                    <div className="order-mobile-buyer">
                      {o.buyer || "Cliente não identificado"}
                    </div>
                    <div className="order-mobile-meta">
                      <span className="order-mobile-channel">
                        {platformLabel(o.platform)}
                      </span>
                      <span className="shipping-label shipping-unknown">
                        {marketplaceStatusLabel(o.status)}
                      </span>
                    </div>
                    <div className="order-mobile-bottom">
                      <span
                        className={
                          o.serviceOrder ? "status-done" : "status-pending"
                        }
                      >
                        {o.serviceOrder || "Sem OS"}
                      </span>
                      <button
                        className="table-action"
                        disabled={!!o.serviceOrder || creatingOS === o.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          createOS(o.id);
                        }}
                      >
                        {creatingOS === o.id
                          ? "Criando..."
                          : o.serviceOrder
                            ? "OS criada"
                            : "＋ Criar OS"}
                      </button>
                    </div>
                  </article>
                ))}
              </div>
              <article className="table-wrap orders-desktop-table">
                <table>
                  <thead>
                    <tr>
                      <th>Pedido</th>
                      <th>Cliente</th>
                      <th>Canal</th>
                      <th>Valor</th>
                      <th>OS</th>
                      <th>Status na plataforma</th>
                      <th>Ação</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((o) => (
                      <tr key={o.id} onClick={() => setDetail(o)}>
                        <td>{o.id}</td>
                        <td>{o.buyer}</td>
                        <td>{platformLabel(o.platform)}</td>
                        <td>{money(o.total)}</td>
                        <td>
                          {o.serviceOrder ? (
                            <span className="status-done">
                              {o.serviceOrder}
                            </span>
                          ) : (
                            <span className="status-pending">Sem OS</span>
                          )}
                        </td>
                        <td>
                          <span className="shipping-label shipping-unknown">
                            {marketplaceStatusLabel(o.status)}
                          </span>
                        </td>
                        <td>
                          <button
                            className="table-action"
                            disabled={!!o.serviceOrder || creatingOS === o.id}
                            onClick={(e) => {
                              e.stopPropagation();
                              createOS(o.id);
                            }}
                          >
                            {creatingOS === o.id
                              ? "Criando..."
                              : o.serviceOrder
                                ? "OS criada"
                                : "Criar OS"}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </article>
            </>
          )}
          {page === "production" && (
            <>
              <h1>Produção</h1>
              <p>
                Kanban exclusivo das etapas internas de fabricação. Despacho e
                transporte são acompanhados em Logística.
              </p>
              <div className="kanban">
                {[
                  ["waiting", "Aguardando produção"],
                  ["production", "Em produção"],
                  ["ready", "Pronto"],
                ].map(([stage, label]) => (
                  <article key={stage}>
                    <h2>{label}</h2>
                    {oss
                      .filter((o) => o.stage === stage)
                      .map((o) => (
                        <div className="os" key={o.id}>
                          <b>{o.id}</b>
                          <strong>{o.product}</strong>
                          {(o.items?.length ?? 0) > 1 && (
                            <div className="os-spec">
                              {(o.items ?? []).map((item, index) => (
                                <span key={index}>
                                  {item.name} · {item.qty} un.
                                </span>
                              ))}
                            </div>
                          )}
                          <small>
                            {o.buyer} · {o.qty} un. · Envio: {formatDate(o.due)}
                          </small>
                          {(o.art ||
                            o.size ||
                            o.productType ||
                            o.observations) && (
                            <div className="os-spec">
                              <b>{o.productType || o.product}</b>
                              {o.art && <span>Arte: {o.art}</span>}
                              {o.size && <span>Tamanho: {o.size}</span>}
                              {o.supports && (
                                <span>Suportes: {o.supports}</span>
                              )}
                              {o.color && <span>Cor: {o.color}</span>}
                              {o.observations && (
                                <span>Obs.: {o.observations}</span>
                              )}
                              {o.references && (
                                <span>Referências: {o.references}</span>
                              )}
                              {o.priority && <strong>ALTA PRIORIDADE</strong>}
                            </div>
                          )}
                          <select
                            value={o.stage}
                            disabled={movingOS === o.id}
                            onChange={(e) =>
                              move(o.id, e.target.value, o.stage)
                            }
                          >
                            {stageOptions(o.stage).map((value) => (
                              <option key={value} value={value}>
                                {stageLabel(value)}
                              </option>
                            ))}
                          </select>
                          {movingOS === o.id && (
                            <small className="saving-status">
                              Salvando alteração…
                            </small>
                          )}
                        </div>
                      ))}
                  </article>
                ))}
              </div>
            </>
          )}
          {page === "logistics" && (
            <>
              <h1>Logística</h1>
              <p>
                Fluxo do Lucas: aguardando embalagem → em embalagem → etiquetado
                → pronto para despacho. A etiqueta e a nota continuam sendo
                emitidas na plataforma.
              </p>
              <article className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Pedido</th>
                      <th>Cliente</th>
                      <th>Canal</th>
                      <th>Controle logístico interno</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders
                      .filter(
                        (o) =>
                          !isCancelled(o.status) &&
                          o.serviceOrder &&
                          oss.some(
                            (os) =>
                              os.id === o.serviceOrder && os.stage === "ready",
                          ),
                      )
                      .map((o) => (
                        <tr key={o.id}>
                          <td>{o.id}</td>
                          <td>{o.buyer}</td>
                          <td>{platformLabel(o.platform)}</td>
                          <td>
                            <select
                              value={
                                ["not_started", "label_created"].includes(
                                  o.logisticsStatus ?? "awaiting_packaging",
                                )
                                  ? o.logisticsStatus === "label_created"
                                    ? "labeled"
                                    : "awaiting_packaging"
                                  : o.logisticsStatus || "awaiting_packaging"
                              }
                              disabled={movingLogistics === o.id}
                              onChange={(e) =>
                                updateLogistics(o.id, e.target.value)
                              }
                            >
                              {logisticsOptions.map((v) => (
                                <option key={v} value={v}>
                                  {logisticsLabel(v)}
                                </option>
                              ))}
                            </select>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </article>
            </>
          )}
          {page === "products" && (
            <>
              <h1>Produtos e estoque</h1>
              <p>
                Cadastro mestre com dados comerciais, estoque, fiscais e campos
                específicos para os anúncios dos marketplaces.
              </p>
              <article className="product-editor">
                <div className="product-editor-head">
                  <h2>{editingProduct ? "Editar produto" : "Novo produto"}</h2>
                  <button
                    onClick={() => {
                      setEditingProduct(null);
                      setProductDraft(emptyProduct);
                    }}
                  >
                    Limpar
                  </button>
                </div>
                <div className="product-form-grid">
                  {[
                    ["sku", "SKU interno"],
                    ["name", "Nome interno"],
                    ["title", "Título do anúncio"],
                    ["category", "Categoria"],
                    ["brand", "Marca"],
                    ["price", "Preço (R$)"],
                    ["stock", "Estoque físico"],
                    ["reservedStock", "Estoque reservado"],
                    ["leadTime", "Prazo de produção (dias)"],
                    ["barcode", "EAN / GTIN"],
                    ["condition", "Condição (new/used)"],
                    ["weight", "Peso (kg)"],
                    ["width", "Largura (cm)"],
                    ["height", "Altura (cm)"],
                    ["length", "Comprimento (cm)"],
                    ["ncm", "NCM"],
                    ["cest", "CEST"],
                    ["origin", "Origem fiscal"],
                    ["cfop", "CFOP"],
                    ["unit", "Unidade"],
                    ["warranty", "Garantia"],
                  ].map(([key, label]) => (
                    <label key={key}>
                      {label}
                      <input
                        value={String(
                          productDraft[key as keyof ProductDraft] ?? "",
                        )}
                        onChange={(e) =>
                          setProductDraft((p) => ({
                            ...p,
                            [key]: e.target.value,
                          }))
                        }
                      />
                    </label>
                  ))}
                </div>
                <label>
                  Descrição do anúncio
                  <textarea
                    value={productDraft.description}
                    onChange={(e) =>
                      setProductDraft((p: any) => ({
                        ...p,
                        description: e.target.value,
                      }))
                    }
                  />
                </label>
                <label>
                  URLs das imagens (uma por linha)
                  <textarea
                    value={productDraft.images}
                    onChange={(e) =>
                      setProductDraft((p: any) => ({
                        ...p,
                        images: e.target.value,
                      }))
                    }
                  />
                </label>
                <h3>Mercado Livre</h3>
                <div className="product-form-grid">
                  <label>
                    Categoria MLB
                    <input
                      value={productDraft.meliCategoryId}
                      onChange={(e) =>
                        setProductDraft((p: any) => ({
                          ...p,
                          meliCategoryId: e.target.value,
                        }))
                      }
                    />
                  </label>
                  <label>
                    Tipo de anúncio
                    <input
                      value={productDraft.meliListingType}
                      onChange={(e) =>
                        setProductDraft((p: any) => ({
                          ...p,
                          meliListingType: e.target.value,
                        }))
                      }
                    />
                  </label>
                  <label>
                    Modalidade de envio
                    <input
                      value={productDraft.meliShippingMode}
                      onChange={(e) =>
                        setProductDraft((p: any) => ({
                          ...p,
                          meliShippingMode: e.target.value,
                        }))
                      }
                    />
                  </label>
                </div>
                <h3>Shopee</h3>
                <div className="product-form-grid">
                  <label>
                    ID da categoria
                    <input
                      value={productDraft.shopeeCategoryId}
                      onChange={(e) =>
                        setProductDraft((p: any) => ({
                          ...p,
                          shopeeCategoryId: e.target.value,
                        }))
                      }
                    />
                  </label>
                  <label>
                    ID da marca
                    <input
                      value={productDraft.shopeeBrandId}
                      onChange={(e) =>
                        setProductDraft((p: any) => ({
                          ...p,
                          shopeeBrandId: e.target.value,
                        }))
                      }
                    />
                  </label>
                  <label>
                    Condição Shopee
                    <input
                      value={productDraft.shopeeCondition}
                      onChange={(e) =>
                        setProductDraft((p: any) => ({
                          ...p,
                          shopeeCondition: e.target.value,
                        }))
                      }
                    />
                  </label>
                  <label>
                    Canal logístico
                    <input
                      value={productDraft.shopeeLogisticsChannel}
                      onChange={(e) =>
                        setProductDraft((p: any) => ({
                          ...p,
                          shopeeLogisticsChannel: e.target.value,
                        }))
                      }
                    />
                  </label>
                </div>
                <label>
                  Atributos adicionais (JSON)
                  <textarea
                    rows={4}
                    value={productDraft.attributes}
                    onChange={(e) =>
                      setProductDraft((p: any) => ({
                        ...p,
                        attributes: e.target.value,
                      }))
                    }
                  />
                </label>
                <label>
                  Variações (JSON)
                  <textarea
                    rows={4}
                    value={productDraft.variations}
                    onChange={(e) =>
                      setProductDraft((p: any) => ({
                        ...p,
                        variations: e.target.value,
                      }))
                    }
                  />
                </label>
                <button disabled={savingProduct} onClick={saveProduct}>
                  {savingProduct
                    ? "Salvando..."
                    : editingProduct
                      ? "Salvar alterações"
                      : "Cadastrar produto"}
                </button>
              </article>
              <article className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>SKU</th>
                      <th>Produto</th>
                      <th>Categoria</th>
                      <th>Preço</th>
                      <th>Estoque físico</th>
                      <th>Reservado</th>
                      <th>Disponível</th>
                      <th>Ação</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map((p) => (
                      <tr key={p.id}>
                        <td>{p.sku}</td>
                        <td>{p.name}</td>
                        <td>{p.category}</td>
                        <td>{money(p.price)}</td>
                        <td>{p.stock}</td>
                        <td>{p.reservedStock || 0}</td>
                        <td>
                          {Number(p.stock || 0) - Number(p.reservedStock || 0)}
                        </td>
                        <td>
                          <button
                            className="table-action"
                            onClick={() => editProduct(p)}
                          >
                            Editar
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </article>
            </>
          )}
          {page === "integrations" && (
            <>
              <h1>Integrações e simuladores</h1>
              <p>Payloads fictícios para validar o fluxo de importação.</p>
              <div className="actions">
                <button onClick={() => sync("mercadolivre")} disabled={busy}>
                  Executar sync Mercado Livre
                </button>
                <button onClick={() => sync("shopee")} disabled={busy}>
                  Executar sync Shopee
                </button>
                <button
                  onClick={async () =>
                    setJson(
                      await fetch("/api/integrations/mock/mercadolivre", {
                        cache: "no-store",
                      }).then((r) => r.json()),
                    )
                  }
                >
                  Ver JSON Mercado Livre
                </button>
                <button
                  onClick={async () =>
                    setJson(
                      await fetch("/api/integrations/mock/shopee", {
                        cache: "no-store",
                      }).then((r) => r.json()),
                    )
                  }
                >
                  Ver JSON Shopee
                </button>
              </div>
              <article>
                <h2>Log de integração</h2>
                {events.map((e) => (
                  <div className="event" key={e.id}>
                    <b>{e.title}</b>
                    <small>{e.detail}</small>
                  </div>
                ))}
              </article>
            </>
          )}
        </section>
        <footer>MARTE FLOW · MVP 0.1.0 · Ambiente demonstrativo</footer>
      </main>
      {osOrder && (
        <div className="overlay" onClick={() => setOsOrder(null)}>
          <article
            className="modal os-form-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <button className="close" onClick={() => setOsOrder(null)}>
              ×
            </button>
            <h2>Nova ordem de serviço</h2>
            <p>
              {osOrder.id} · {osOrder.buyer} · {platformLabel(osOrder.platform)}
            </p>
            <div className="os-source-items">
              {osOrder.items?.map((item: any, index: number) => (
                <span key={item.sku || index}>
                  {item.name} · {item.qty} un.
                </span>
              ))}
            </div>
            <div className="os-form-grid">
              <label>
                Produto / nome da OS
                <input
                  value={osDraft.productType}
                  onChange={(e) =>
                    setOsDraft((x: any) => ({
                      ...x,
                      productType: e.target.value,
                    }))
                  }
                  placeholder={
                    osOrder.items?.map((i: any) => i.name).join(", ") ||
                    "Nome do produto"
                  }
                />
              </label>
              <label>
                Arte
                <input
                  value={osDraft.art}
                  onChange={(e) =>
                    setOsDraft((x: any) => ({ ...x, art: e.target.value }))
                  }
                  placeholder="Ex.: módulo full"
                />
              </label>
              <label>
                Tamanho
                <input
                  value={osDraft.size}
                  onChange={(e) =>
                    setOsDraft((x: any) => ({ ...x, size: e.target.value }))
                  }
                  placeholder="Ex.: 120 x 40 cm"
                />
              </label>
              <label>
                Quantidade
                <input
                  type="number"
                  min="1"
                  value={osDraft.qty}
                  onChange={(e) =>
                    setOsDraft((x: any) => ({
                      ...x,
                      qty: Number(e.target.value),
                    }))
                  }
                />
              </label>
              <label>
                Data final de envio
                <input
                  type="date"
                  value={osDraft.due}
                  onChange={(e) =>
                    setOsDraft((x: any) => ({ ...x, due: e.target.value }))
                  }
                />
              </label>
              <label>
                Suportes
                <input
                  value={osDraft.supports}
                  onChange={(e) =>
                    setOsDraft((x: any) => ({ ...x, supports: e.target.value }))
                  }
                  placeholder="Ex.: roleta curvada"
                />
              </label>
              <label>
                Cor
                <input
                  value={osDraft.color}
                  onChange={(e) =>
                    setOsDraft((x: any) => ({ ...x, color: e.target.value }))
                  }
                />
              </label>
            </div>
            <label className="os-wide-label">
              Observações de produção
              <textarea
                rows={4}
                value={osDraft.observations}
                onChange={(e) =>
                  setOsDraft((x: any) => ({
                    ...x,
                    observations: e.target.value,
                  }))
                }
                placeholder="Acabamento, montagem, laminação, instruções..."
              />
            </label>
            <label className="os-wide-label">
              Referências / links de arquivos
              <textarea
                rows={2}
                value={osDraft.references}
                onChange={(e) =>
                  setOsDraft((x: any) => ({ ...x, references: e.target.value }))
                }
                placeholder="Cole links de artes, fotos ou arquivos de referência"
              />
            </label>
            <label className="os-priority">
              <input
                type="checkbox"
                checked={osDraft.priority}
                onChange={(e) =>
                  setOsDraft((x: any) => ({ ...x, priority: e.target.checked }))
                }
              />{" "}
              Alta prioridade
            </label>
            <div className="os-form-actions">
              <button onClick={() => setOsOrder(null)} className="secondary">
                Cancelar
              </button>
              <button
                disabled={savingOS || !osDraft.qty || osDraft.qty < 1}
                onClick={submitOS}
              >
                {savingOS ? "Criando..." : "Criar ordem de serviço"}
              </button>
            </div>
          </article>
        </div>
      )}
      {detail && (
        <div className="overlay" onClick={() => setDetail(null)}>
          <article className="modal" onClick={(e) => e.stopPropagation()}>
            <button className="close" onClick={() => setDetail(null)}>
              ×
            </button>
            <h2>{detail.id}</h2>
            <p>
              {detail.buyer} · {platformLabel(detail.platform)}
            </p>
            <p className="detail-shipping">
              Status informado pela plataforma:{" "}
              <b>{marketplaceStatusLabel(detail.status)}</b>
            </p>
            <p>
              Controle logístico interno:{" "}
              <b>{logisticsLabel(detail.logisticsStatus ?? "not_started")}</b>
            </p>
            {detail.rawPayload !== undefined && (
              <button
                className="table-action"
                onClick={() => setJson(detail.rawPayload)}
              >
                Ver JSON original da plataforma
              </button>
            )}
            {detail.items.map((i, index) => (
              <p key={i.sku || index}>
                {i.name} · {i.qty} un. · {money(i.unitPrice * i.qty)}
              </p>
            ))}
            <h3>{money(detail.total)}</h3>
            {detail.serviceOrder ? (
              <div className="linked-os">
                <b>Ordem de serviço vinculada</b>
                <span>{detail.serviceOrder}</span>
                <button
                  onClick={() => {
                    setDetail(null);
                    setPage("production");
                  }}
                >
                  Acompanhar produção
                </button>
              </div>
            ) : (
              <div className="create-os-panel">
                <b>Este pedido ainda não tem ordem de serviço</b>
                <p>
                  Crie uma OS para encaminhar o item para a fila de produção.
                </p>
                <button
                  disabled={creatingOS === detail.id}
                  onClick={() => createOS(detail.id)}
                >
                  {creatingOS === detail.id
                    ? "Criando ordem..."
                    : "＋ Criar ordem de serviço"}
                </button>
              </div>
            )}
          </article>
        </div>
      )}
      {json !== null && (
        <div className="overlay" onClick={() => setJson(null)}>
          <article className="modal" onClick={(e) => e.stopPropagation()}>
            <button className="close" onClick={() => setJson(null)}>
              ×
            </button>
            <h2>Resposta JSON mock</h2>
            <pre>{JSON.stringify(json, null, 2)}</pre>
          </article>
        </div>
      )}
      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
