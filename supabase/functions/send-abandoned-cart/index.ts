import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders });

  try {
    const { email, fullName, cartItems } = await req.json();
    if (!email || !cartItems?.length) return new Response(JSON.stringify({ error: 'Missing data' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

    const resendApiKey = Deno.env.get('RESEND_API_KEY');
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    if (!resendApiKey) return new Response(JSON.stringify({ error: 'Email not configured' }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

    const supabase = createClient(supabaseUrl, supabaseKey);

    const itemsHtml = cartItems.map((item: any) => `
      <tr>
        <td style="padding:12px;border-bottom:1px solid #eee;">
          ${item.image ? `<img src="${item.image}" alt="" style="width:60px;height:60px;object-fit:cover;" />` : ''}
        </td>
        <td style="padding:12px;border-bottom:1px solid #eee;">
          <p style="margin:0;font-size:14px;font-weight:700;">${item.name}</p>
          <p style="margin:2px 0 0;font-size:12px;color:#999;">${item.spec || ''}</p>
        </td>
        <td style="padding:12px;border-bottom:1px solid #eee;text-align:center;font-size:14px;">×${item.quantity}</td>
      </tr>
    `).join('');

    const html = `<!DOCTYPE html><html><body style="margin:0;padding:0;font-family:Arial,sans-serif;background:#f5f5f5;">
      <div style="max-width:600px;margin:0 auto;background:#fff;">
        <div style="background:#0d0d0d;padding:32px 24px;text-align:center;">
          <h1 style="margin:0;font-size:28px;font-weight:800;color:#fff;letter-spacing:3px;">TIJET</h1>
        </div>
        <div style="padding:32px 24px;">
          <h2 style="font-size:20px;color:#0d0d0d;">You left something behind! 🛒</h2>
          <p style="font-size:14px;color:#666;line-height:1.6;">Hi ${fullName || 'there'}, your cart is waiting for you.</p>
          
          <table style="width:100%;border-collapse:collapse;margin:24px 0;">
            ${itemsHtml}
          </table>

          <p style="font-size:12px;color:#d99e25;font-weight:600;">💡 Order 5+ units and save 10%! Up to 25% off for bulk orders.</p>

          <div style="text-align:center;margin:24px 0;">
            <a href="https://tijet-precision-web.lovable.app/checkout" style="display:inline-block;padding:14px 32px;background:#d99e25;color:#fff;text-decoration:none;font-size:12px;font-weight:700;letter-spacing:2px;text-transform:uppercase;">Complete Your Order</a>
          </div>
        </div>
        <div style="background:#0d0d0d;padding:20px 24px;text-align:center;">
          <p style="margin:0;font-size:11px;color:#666;">© ${new Date().getFullYear()} PSG Impex (TIJET)</p>
          <p style="margin:4px 0 0;font-size:10px;"><a href="https://tijet-precision-web.lovable.app/account" style="color:#999;">Unsubscribe</a></p>
        </div>
      </div>
    </body></html>`;

    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${resendApiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: 'TIJET <onboarding@resend.dev>', to: [email], subject: 'You left items in your cart! 🛒', html }),
    });

    const data = await response.json();
    await supabase.from('email_logs').insert({ recipient_email: email, email_type: 'abandoned_cart', status: response.ok ? 'sent' : 'failed' });

    return new Response(JSON.stringify({ success: response.ok, data }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  } catch (error) {
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : 'Failed' }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  }
});
