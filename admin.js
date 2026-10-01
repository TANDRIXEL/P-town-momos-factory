const SUPABASE_URL = 'https://eknxhahsqiqigrqymblt.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVrbnhoYWhzcWlxaWdycXltYmx0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTA2OTkwODcsImV4cCI6MjEwNjI3NTA4N30.TnzeFhc6jnh0cS6yJ5uEVYyOFAgPUQTHZV8NET4_X9o';

async function loadOrders() {
  const container = document.getElementById('ordersContainer');
  container.innerHTML = '<p class="empty-orders">Loading orders…</p>';

  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/orders?order=created_at.desc`, {
      headers: {
        'apikey': SUPABASE_ANON_KEY,
        'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
      },
    });
    if (!res.ok) throw new Error('Failed to load orders');
    const orders = await res.json();

    if (!orders.length) {
      container.innerHTML = '<p class="empty-orders">No orders yet.</p>';
      return;
    }

    const rows = orders.map((o) => {
      const items = Array.isArray(o.items) ? o.items : [];
      const itemsList = items.map((i) => `${i.name} × ${i.quantity}`).join(', ');
      const statusClass = o.payment_status === 'paid' ? 'status-paid' : o.payment_status === 'failed' ? 'status-failed' : o.status === 'new' ? 'status-new' : 'status-pending';
      const statusText = o.payment_status === 'paid' ? 'Paid' : o.payment_status === 'failed' ? 'Failed' : o.status === 'new' ? 'New' : 'Pending';
      return `<tr>
        <td>#${o.id}</td>
        <td>${new Date(o.created_at).toLocaleString('en-IN')}</td>
        <td>${o.customer_name}</td>
        <td>${o.phone}</td>
        <td>${itemsList}</td>
        <td>₹${Number(o.total).toLocaleString('en-IN')}</td>
        <td><span class="status ${statusClass}">${statusText}</span></td>
      </tr>`;
    }).join('');

    container.innerHTML = `<table class="orders-table">
      <thead><tr>
        <th>Order</th><th>Date</th><th>Name</th><th>Phone</th><th>Items</th><th>Total</th><th>Status</th>
      </tr></thead>
      <tbody>${rows}</tbody>
    </table>`;
  } catch (err) {
    container.innerHTML = `<p class="empty-orders">Error loading orders: ${err.message}</p>`;
  }
}

document.getElementById('refreshOrders').addEventListener('click', loadOrders);
loadOrders();
