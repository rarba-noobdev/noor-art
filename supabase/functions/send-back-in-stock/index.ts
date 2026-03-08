import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders });

  try {
    const { productId, productName, productSlug, productPrice, productImage } = await req.json();
    if (!productId) return new Response(JSON.stringify({ error: 'Missing productId' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

    const resendApiKey = Deno.env.get('RESEND_API_KEY');
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    if (!resendApiKey) return new Response(JSON.stringify({ error: 'Email not configured' }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

    const supabase = createClient(supabaseUrl, supabaseKey);

    // Get all users who wishlisted this product
    const { data: wishlists } = await supabase.from('wishlists').select('user_id').eq('product_id', productId);
    if (!wishlists || wishlists.length === 0) return new Response(JSON.stringify({ success: true, sent: 0 }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

    const userIds = wishlists.map(w => w.user_id);

    // Get users with back_in_stock enabled
    const { data: prefs } = await supabase.from('notification_preferences').select('user_id').in('user_id', userIds).eq('back_in_stock_alerts', true);
    const enabledUserIds = new Set((prefs || []).map(p => p.user_id));

    // Get emails from auth (via profiles or orders)
    const { data: profiles } = await supabase.from('profiles').select('user_id, full_name').in('user_id', userIds);

    // Get emails from auth.users via admin API
    let sentCount = 0;
    for (const userId of enabledUserIds) {
      const { data: userData } = await supabase.auth.admin.getUserById(userId);
      if (!userData?.user?.email) continue;

      const profile = profiles?.find(p => p.user_id === userId);
      const name = profile?.full_name || 'there';

      const html = `<!DOCTYPE html><html><body style="margin:0;padding:0;font-family:Arial,sans-serif;background:#f5f5f5;">
        <div style="max-width:600px;margin:0 auto;background:#fff;">
          <div style="background:#0d0d0d;padding:32px 24px;text-align:center;">
            <h1 style="margin:0;font-size:28px;font-weight:800;color:#fff;letter-spacing:3px;">TIJET</h1>
          </div>
          <div style="padding:32px 24px;">
            <h2 style="font-size:20px;color:#0d0d0d;">Great news, ${name}! 🎉</h2>
            <p style="font-size:14px;color:#666;line-height:1.6;">${productName} is back in stock!</p>
            ${productImage ? `<img src="${productImage}" alt="${productName}" style="width:100%;max-width:300px;margin:16px auto;display:block;" />` : ''}
            <p style="font-size:16px;font-weight:700;color:#0d0d0d;">${productName}</p>
            ${productPrice ? `<p style="font-size:18px;font-weight:700;color:#d99e25;">₹${productPrice}</p>` : ''}
            <p style="font-size:12px;color:#999;">💡 Bulk discounts available: 10% off 5+ units, up to 25% off 50+ units</p>
            <div style="text-align:center;margin:24px 0;">
              <a href="https://tijet-precision-web.lovable.app/products/${productSlug}" style="display:inline-block;padding:14px 28px;background:#d99e25;color:#fff;text-decoration:none;font-size:12px;font-weight:700;letter-spacing:2px;text-transform:uppercase;">Shop Now</a>
            </div>
          </div>
          <div style="background:#0d0d0d;padding:20px 24px;text-align:center;">
            <p style="margin:0;font-size:11px;color:#666;">© ${new Date().getFullYear()} PSG Impex (TIJET)</p>
            <p style="margin:4px 0 0;font-size:10px;"><a href="https://tijet-precision-web.lovable.app/account" style="color:#999;">Unsubscribe</a></p>
          </div>
        </div>
      </body></html>`;

      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${resendApiKey}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ from: 'TIJET <onboarding@resend.dev>', to: [userData.user.email], subject: `${productName} is Back in Stock! 🔔`, html }),
      });

      await supabase.from('email_logs').insert({ recipient_email: userData.user.email, email_type: 'back_in_stock', status: res.ok ? 'sent' : 'failed' });
      if (res.ok) sentCount++;
    }

    return new Response(JSON.stringify({ success: true, sent: sentCount }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  } catch (error) {
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : 'Failed' }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  }
});
