const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { orderNumber, email, fullName, newStatus, trackingNumber } = await req.json();
    if (!email || !orderNumber) {
      return new Response(JSON.stringify({ success: false, error: 'Missing fields' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }

    const resendApiKey = Deno.env.get('RESEND_API_KEY');
    if (!resendApiKey) {
      return new Response(JSON.stringify({ success: false, error: 'Email not configured' }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
    }

    const statusColors: Record<string, string> = {
      pending: '#eab308', confirmed: '#3b82f6', processing: '#6366f1', shipped: '#a855f7', delivered: '#22c55e', cancelled: '#ef4444',
    };

    const html = `<!DOCTYPE html><html><body style="margin:0;padding:0;font-family:Arial,sans-serif;background:#f5f5f5;">
      <div style="max-width:600px;margin:0 auto;background:#fff;">
        <div style="background:#0d0d0d;padding:32px 24px;text-align:center;">
          <h1 style="margin:0;font-size:28px;font-weight:800;color:#fff;letter-spacing:3px;">TIJET</h1>
          <p style="margin:4px 0 0;font-size:10px;color:#999;letter-spacing:2px;text-transform:uppercase;">Order Status Update</p>
        </div>
        <div style="padding:32px 24px;">
          <p style="font-size:16px;color:#333;">Hi ${fullName},</p>
          <p style="font-size:14px;color:#666;line-height:1.6;">Your order <strong>${orderNumber}</strong> status has been updated:</p>
          <div style="text-align:center;margin:24px 0;">
            <span style="display:inline-block;padding:12px 24px;background:${statusColors[newStatus] || '#333'};color:#fff;font-size:16px;font-weight:700;text-transform:uppercase;letter-spacing:2px;">${newStatus}</span>
          </div>
          ${trackingNumber ? `<div style="background:#f9f9f9;padding:16px;margin:16px 0;"><p style="margin:0;font-size:12px;color:#999;text-transform:uppercase;">Tracking Number</p><p style="margin:4px 0 0;font-size:18px;font-weight:700;">${trackingNumber}</p></div>` : ''}
          <p style="font-size:14px;color:#666;">Questions? WhatsApp us: <a href="https://wa.me/918838751336" style="color:#333;">+91 88387 51336</a></p>
        </div>
        <div style="background:#0d0d0d;padding:20px 24px;text-align:center;">
          <p style="margin:0;font-size:11px;color:#666;">© ${new Date().getFullYear()} PSG Impex (TIJET). All rights reserved.</p>
        </div>
      </div>
    </body></html>`;

    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${resendApiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: 'TIJET Orders <onboarding@resend.dev>', to: [email], subject: `Order ${orderNumber} — ${newStatus.charAt(0).toUpperCase() + newStatus.slice(1)}`, html }),
    });

    const data = await response.json();
    return new Response(JSON.stringify({ success: response.ok, data }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  } catch (error) {
    return new Response(JSON.stringify({ success: false, error: error instanceof Error ? error.message : 'Failed' }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  }
});
