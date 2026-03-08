const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { orderId, orderNumber, email, fullName, items } = await req.json();

    if (!email || !orderNumber) {
      return new Response(
        JSON.stringify({ success: false, error: 'Missing required fields' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const resendApiKey = Deno.env.get('RESEND_API_KEY');
    if (!resendApiKey) {
      console.error('RESEND_API_KEY not configured');
      return new Response(
        JSON.stringify({ success: false, error: 'Email service not configured' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const itemsList = (items || [])
      .map((item: { name: string; spec?: string; quantity: number }) =>
        `<tr>
          <td style="padding:8px 12px;border-bottom:1px solid #eee;font-size:14px;">${item.name}</td>
          <td style="padding:8px 12px;border-bottom:1px solid #eee;font-size:14px;color:#666;">${item.spec || '-'}</td>
          <td style="padding:8px 12px;border-bottom:1px solid #eee;font-size:14px;text-align:center;">${item.quantity}</td>
        </tr>`
      )
      .join('');

    const html = `
      <!DOCTYPE html>
      <html>
      <body style="margin:0;padding:0;font-family:Arial,Helvetica,sans-serif;background:#f5f5f5;">
        <div style="max-width:600px;margin:0 auto;background:#ffffff;">
          <div style="background:#0d0d0d;padding:32px 24px;text-align:center;">
            <h1 style="margin:0;font-size:28px;font-weight:800;color:#ffffff;letter-spacing:3px;">TIJET</h1>
            <p style="margin:4px 0 0;font-size:10px;color:#999;letter-spacing:2px;text-transform:uppercase;">Order Confirmation</p>
          </div>
          
          <div style="padding:32px 24px;">
            <p style="font-size:16px;color:#333;margin:0 0 8px;">Hi ${fullName},</p>
            <p style="font-size:14px;color:#666;line-height:1.6;margin:0 0 24px;">
              Thank you for your enquiry order. We've received your request and our team will review it shortly. 
              You'll hear from us within 24 hours with pricing and availability.
            </p>
            
            <div style="background:#f9f9f9;padding:16px;margin:0 0 24px;">
              <p style="margin:0;font-size:12px;color:#999;text-transform:uppercase;letter-spacing:1px;">Order Number</p>
              <p style="margin:4px 0 0;font-size:20px;font-weight:700;color:#0d0d0d;">${orderNumber}</p>
            </div>
            
            <table style="width:100%;border-collapse:collapse;margin:0 0 24px;">
              <thead>
                <tr style="border-bottom:2px solid #0d0d0d;">
                  <th style="padding:8px 12px;text-align:left;font-size:10px;text-transform:uppercase;letter-spacing:1px;color:#999;">Product</th>
                  <th style="padding:8px 12px;text-align:left;font-size:10px;text-transform:uppercase;letter-spacing:1px;color:#999;">Spec</th>
                  <th style="padding:8px 12px;text-align:center;font-size:10px;text-transform:uppercase;letter-spacing:1px;color:#999;">Qty</th>
                </tr>
              </thead>
              <tbody>
                ${itemsList}
              </tbody>
            </table>
            
            <p style="font-size:14px;color:#666;line-height:1.6;margin:0 0 8px;">
              If you have any questions, feel free to reach us at:
            </p>
            <p style="font-size:14px;color:#333;margin:0;">
              📧 psgimpexsales@gmail.com<br/>
              📱 +91 88387 51336
            </p>
          </div>
          
          <div style="background:#0d0d0d;padding:20px 24px;text-align:center;">
            <p style="margin:0;font-size:11px;color:#666;">
              © ${new Date().getFullYear()} PSG Impex (TIJET). All rights reserved.
            </p>
          </div>
        </div>
      </body>
      </html>
    `;

    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: 'TIJET Orders <onboarding@resend.dev>',
        to: [email],
        subject: `Order Confirmation - ${orderNumber}`,
        html,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error('Resend API error:', data);
      return new Response(
        JSON.stringify({ success: false, error: data.message || 'Failed to send email' }),
        { status: response.status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('Email sent successfully:', data);
    return new Response(
      JSON.stringify({ success: true, data }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Error sending email:', error);
    return new Response(
      JSON.stringify({ success: false, error: error instanceof Error ? error.message : 'Failed to send email' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
