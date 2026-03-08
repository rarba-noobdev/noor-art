import { useProducts } from "@/hooks/useProducts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ShoppingCart, Users, Package, Clock, TrendingUp, AlertTriangle, BarChart3 } from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from "recharts";
import { format, subDays, startOfDay } from "date-fns";

interface Order {
  id: string;
  status: string;
  created_at: string;
  full_name: string;
  email: string;
  city: string;
}

interface OrderItem {
  order_id: string;
  product_name: string;
  quantity: number;
}

const CHART_COLORS = [
  "hsl(var(--foreground))",
  "hsl(var(--highlight))",
  "hsl(var(--gold))",
  "hsl(var(--muted-foreground))",
  "hsl(var(--destructive))",
];

const Dashboard = () => {
  // No backend — all stats are empty in local mode
  const orders: Order[] = [];
  const orderItems: OrderItem[] = [];
  const leadsCount = 0;
  const { data: products } = useProducts();

  // Stats
  const totalOrders = orders.length;
  const pendingOrders = orders.filter((o) => o.status === "pending").length;
  const deliveredOrders = orders.filter((o) => o.status === "delivered").length;
  const totalProducts = products?.length ?? 0;

  // Orders by day (last 14 days)
  const ordersByDay = (() => {
    const days: { date: string; orders: number }[] = [];
    for (let i = 13; i >= 0; i--) {
      const day = startOfDay(subDays(new Date(), i));
      const dayStr = format(day, "yyyy-MM-dd");
      const count = orders.filter((o) => format(new Date(o.created_at), "yyyy-MM-dd") === dayStr).length;
      days.push({ date: format(day, "dd MMM"), orders: count });
    }
    return days;
  })();

  // Orders by status
  const ordersByStatus = (() => {
    const statusMap: Record<string, number> = {};
    orders.forEach((o) => {
      statusMap[o.status] = (statusMap[o.status] || 0) + 1;
    });
    return Object.entries(statusMap).map(([name, value]) => ({ name, value }));
  })();

  // Top products by quantity ordered
  const topProducts = (() => {
    const productMap: Record<string, number> = {};
    orderItems.forEach((item) => {
      productMap[item.product_name] = (productMap[item.product_name] || 0) + item.quantity;
    });
    return Object.entries(productMap)
      .map(([name, qty]) => ({ name: name.length > 20 ? name.slice(0, 20) + "…" : name, qty }))
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 8);
  })();

  // Top cities
  const topCities = (() => {
    const cityMap: Record<string, number> = {};
    orders.forEach((o) => {
      if (o.city) cityMap[o.city] = (cityMap[o.city] || 0) + 1;
    });
    return Object.entries(cityMap)
      .map(([city, count]) => ({ city, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  })();

  // Low stock alerts
  const lowStockProducts = (products || []).filter((p) => p.stock !== null && p.stock <= 5);

  // Recent orders
  const recentOrders = orders.slice(0, 5);

  const statCards = [
    { title: "Total Orders", value: totalOrders, icon: ShoppingCart, color: "text-foreground" },
    { title: "Pending", value: pendingOrders, icon: Clock, color: "text-[hsl(var(--highlight))]" },
    { title: "Delivered", value: deliveredOrders, icon: TrendingUp, color: "text-foreground" },
    { title: "Leads", value: leadsCount, icon: Users, color: "text-foreground" },
    { title: "Products", value: totalProducts, icon: Package, color: "text-foreground" },
    { title: "Low Stock", value: lowStockProducts.length, icon: AlertTriangle, color: lowStockProducts.length > 0 ? "text-destructive" : "text-foreground" },
  ];

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-heading font-bold">Dashboard</h2>
        <Badge variant="outline" className="text-xs">
          <BarChart3 className="w-3 h-3 mr-1" /> Real-time
        </Badge>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        {statCards.map((card) => (
          <Card key={card.title}>
            <CardHeader className="flex flex-row items-center justify-between pb-1 pt-4 px-4">
              <CardTitle className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">{card.title}</CardTitle>
              <card.icon className={`h-4 w-4 ${card.color}`} />
            </CardHeader>
            <CardContent className="px-4 pb-4">
              <p className="text-2xl font-bold">{card.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Orders Trend */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold">Orders (Last 14 Days)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={ordersByDay}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis dataKey="date" tick={{ fontSize: 10 }} stroke="hsl(var(--muted-foreground))" />
                  <YAxis allowDecimals={false} tick={{ fontSize: 10 }} stroke="hsl(var(--muted-foreground))" />
                  <Tooltip
                    contentStyle={{
                      background: "hsl(var(--card))",
                      border: "1px solid hsl(var(--border))",
                      fontSize: 12,
                    }}
                  />
                  <Bar dataKey="orders" fill="hsl(var(--foreground))" radius={[2, 2, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Order Status Distribution */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold">Order Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 flex items-center justify-center">
              {ordersByStatus.length === 0 ? (
                <p className="text-muted-foreground text-sm">No orders yet</p>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={ordersByStatus}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={90}
                      dataKey="value"
                      nameKey="name"
                      label={({ name, value }) => `${name}: ${value}`}
                      labelLine={false}
                    >
                      {ordersByStatus.map((_, i) => (
                        <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Second Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Top Products */}
        <Card className="lg:col-span-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold">Top Products by Quantity</CardTitle>
          </CardHeader>
          <CardContent>
            {topProducts.length === 0 ? (
              <p className="text-muted-foreground text-sm py-8 text-center">No order data yet</p>
            ) : (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={topProducts} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis type="number" allowDecimals={false} tick={{ fontSize: 10 }} stroke="hsl(var(--muted-foreground))" />
                    <YAxis type="category" dataKey="name" width={120} tick={{ fontSize: 10 }} stroke="hsl(var(--muted-foreground))" />
                    <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", fontSize: 12 }} />
                    <Bar dataKey="qty" fill="hsl(var(--highlight))" radius={[0, 2, 2, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Top Cities + Low Stock */}
        <div className="space-y-6">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold">Top Cities</CardTitle>
            </CardHeader>
            <CardContent>
              {topCities.length === 0 ? (
                <p className="text-muted-foreground text-sm text-center py-4">No data</p>
              ) : (
                <div className="space-y-2">
                  {topCities.map((c, i) => (
                    <div key={c.city} className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">
                        <span className="font-semibold text-foreground mr-2">{i + 1}.</span>
                        {c.city}
                      </span>
                      <Badge variant="secondary" className="text-[10px]">{c.count}</Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold flex items-center gap-2">
                <AlertTriangle className={`w-4 h-4 ${lowStockProducts.length > 0 ? "text-destructive" : "text-muted-foreground"}`} />
                Low Stock Alerts
              </CardTitle>
            </CardHeader>
            <CardContent>
              {lowStockProducts.length === 0 ? (
                <p className="text-muted-foreground text-sm text-center py-4">All stocked up ✓</p>
              ) : (
                <div className="space-y-2">
                  {lowStockProducts.map((p) => (
                    <div key={p.id} className="flex items-center justify-between text-sm">
                      <span className="truncate text-foreground">{p.name}</span>
                      <Badge variant="destructive" className="text-[10px] shrink-0">{p.stock} left</Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Recent Orders */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold">Recent Orders</CardTitle>
        </CardHeader>
        <CardContent>
          {recentOrders.length === 0 ? (
            <p className="text-muted-foreground text-sm text-center py-8">No orders yet</p>
          ) : (
            <div className="space-y-3">
              {recentOrders.map((order) => (
                <div key={order.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                  <div>
                    <p className="text-sm font-medium">{order.full_name}</p>
                    <p className="text-xs text-muted-foreground">{order.email} · {order.city}</p>
                  </div>
                  <div className="text-right">
                    <Badge
                      variant="outline"
                      className={`text-[10px] ${
                        order.status === "delivered" ? "bg-green-50 text-green-700 border-green-200" :
                        order.status === "pending" ? "bg-yellow-50 text-yellow-700 border-yellow-200" :
                        order.status === "shipped" ? "bg-purple-50 text-purple-700 border-purple-200" :
                        ""
                      }`}
                    >
                      {order.status}
                    </Badge>
                    <p className="text-[10px] text-muted-foreground mt-1">
                      {format(new Date(order.created_at), "dd MMM yyyy")}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default Dashboard;
