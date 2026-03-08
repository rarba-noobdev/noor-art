const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders });

  try {
    const { orderNumber, email, fullName, items } = await req.json();
    if (!email || !orderNumber) return new Response(JSON.stringify({ error: 'Missing fields' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

    const resendApiKey = Deno.env.get('RESEND_API_KEY');
    if (!resendApiKey) return new Response(JSON.stringify({ error: 'Email not configured' }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

    const itemsList = (items || []).map((item: any) => `<li style="font-size:14px;color:#666;margin:4px 0;">${item.name} × ${item.quantity}</li>`).join('');

    const html = `<!DOCTYPE html><html><body style="margin:0;padding:0;font-family:Arial,sans-serif;background:#f5f5f5;">
      <div style="max-width:600px;margin:0 auto;background:#fff;">
        <div style="background:#0d0d0d;padding:32px 24px;text-align:center;">
          <h1 style="margin:0;font-size:28px;font-weight:800;color:#fff;letter-spacing:3px;">TIJET</h1>
          <p style="margin:4px 0 0;font-size:10px;color:#999;letter-spacing:2px;text-transform:uppercase;">Order Cancellation</p>
        </div>
        <div style="padding:32px 24px;">
          <h2 style="font-size:18px;color:#0d0d0d;">Order ${orderNumber} Cancelled</h2>
          <p style="font-size:14px;color:#666;line-height:1.6;">Hi ${fullName}, your order has been cancelled as requested.</p>
          ${items?.length ? `<ul style="padding-left:20px;margin:16px 0;">${itemsList}</ul>` : ''}
          <p style="font-size:13px;color:#666;">If you have any questions about refunds, please contact us.</p>
          <div style="text-align:center;margin:24px 0;">
            <a href="https://tijet-precision-web.lovable.app/products" style="display:inline-block;padding:14px 28px;background:#0d0d0d;color:#fff;text-decoration:none;font-size:12px;font-weight:700;letter-spacing:2px;text-transform:uppercase;">Browse Similar Products</a>
          </div>
          <p style="font-size:13px;color:#666;">WhatsApp: <a href="https://wa.me/918838751336" style="color:#0d0d0d;">+91 88387 51336</a></p>
        </div>
        <div style="background:#0d0d0d;padding:20px 24px;text-align:center;">
          <p style="margin:0;font-size:11px;color:#666;">© ${new Date().getFullYear()} PSG Impex (TIJET)</p>
        </div>
      </div>
    </body></html>`;

    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${resendApiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: 'TIJET Orders <onboarding@resend.dev>', to: [email], subject: `Order ${orderNumber} — Cancelled`, html }),
    });

    const data = await response.json();
    return new Response(JSON.stringify({ success: response.ok, data }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  } catch (error) {
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : 'Failed' }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  }
});
