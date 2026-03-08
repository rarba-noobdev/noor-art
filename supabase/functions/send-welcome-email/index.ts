import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders });

  try {
    const { email, fullName, userId } = await req.json();
    if (!email) return new Response(JSON.stringify({ error: 'Missing email' }), { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

    const resendApiKey = Deno.env.get('RESEND_API_KEY');
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    if (!resendApiKey) return new Response(JSON.stringify({ error: 'Email not configured' }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });

    const supabase = createClient(supabaseUrl, supabaseKey);

    // Auto-create WELCOME10 coupon if it doesn't exist
    const { data: existing } = await supabase.from('coupons').select('id').eq('code', 'WELCOME10').maybeSingle();
    if (!existing) {
      await supabase.from('coupons').insert({
        code: 'WELCOME10', type: 'percentage', value: 10, min_order_value: 0, per_user_limit: 1, enabled: true,
      });
    }

    const html = `<!DOCTYPE html><html><body style="margin:0;padding:0;font-family:Arial,sans-serif;background:#f5f5f5;">
      <div style="max-width:600px;margin:0 auto;background:#fff;">
        <div style="background:#0d0d0d;padding:32px 24px;text-align:center;">
          <h1 style="margin:0;font-size:28px;font-weight:800;color:#fff;letter-spacing:3px;">TIJET</h1>
        </div>
        <div style="padding:32px 24px;">
          <h2 style="font-size:22px;color:#0d0d0d;margin:0 0 16px;">Welcome to TIJET, ${fullName || 'there'}! 🎉</h2>
          <p style="font-size:14px;color:#666;line-height:1.6;">We're thrilled to have you on board. TIJET brings you precision CNC tools, carbide inserts, and industrial equipment backed by 25+ years of engineering excellence.</p>
          
          <div style="margin:24px 0;text-align:center;">
            <a href="https://tijet-precision-web.lovable.app/products" style="display:inline-block;padding:14px 28px;background:#0d0d0d;color:#fff;text-decoration:none;font-size:12px;font-weight:700;letter-spacing:2px;text-transform:uppercase;">Browse Products</a>
          </div>

          <div style="background:#fff8e1;border:2px dashed #d99e25;padding:20px;text-align:center;margin:24px 0;">
            <p style="margin:0 0 4px;font-size:10px;color:#999;text-transform:uppercase;letter-spacing:2px;">Your Welcome Gift</p>
            <p style="margin:0;font-size:32px;font-weight:800;color:#d99e25;letter-spacing:4px;">WELCOME10</p>
            <p style="margin:8px 0 0;font-size:13px;color:#666;">10% off your first order — no minimum!</p>
          </div>

          <p style="font-size:13px;color:#666;">Questions? WhatsApp us: <a href="https://wa.me/918838751336" style="color:#0d0d0d;">+91 88387 51336</a></p>
        </div>
        <div style="background:#0d0d0d;padding:20px 24px;text-align:center;">
          <p style="margin:0;font-size:11px;color:#666;">© ${new Date().getFullYear()} PSG Impex (TIJET). All rights reserved.</p>
          <p style="margin:4px 0 0;font-size:10px;"><a href="https://tijet-precision-web.lovable.app/account" style="color:#999;">Manage Preferences</a></p>
        </div>
      </div>
    </body></html>`;

    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${resendApiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: 'TIJET <onboarding@resend.dev>', to: [email], subject: 'Welcome to TIJET! 🎉 Here\'s 10% off your first order', html }),
    });

    const data = await response.json();

    // Log email
    await supabase.from('email_logs').insert({ recipient_email: email, email_type: 'welcome', status: response.ok ? 'sent' : 'failed' });

    return new Response(JSON.stringify({ success: response.ok, data }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  } catch (error) {
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : 'Failed' }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  }
});
