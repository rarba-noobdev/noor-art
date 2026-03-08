import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const Leads = () => {
  // Leads from the LeadCapturePopup are stored in localStorage under "tijet-leads"
  const leads: { email: string | null; phone: string | null; capturedAt: number }[] = (() => {
    try { return JSON.parse(localStorage.getItem("tijet-leads") || "[]"); } catch { return []; }
  })();

  return (
    <div>
      <h2 className="text-2xl font-heading font-bold mb-6">Leads ({leads.length})</h2>
      <div className="rounded-md border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Email</TableHead>
              <TableHead>Phone</TableHead>
              <TableHead>Date</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {leads.map((lead, i) => (
              <TableRow key={i}>
                <TableCell>{lead.email || "—"}</TableCell>
                <TableCell>{lead.phone || "—"}</TableCell>
                <TableCell>{new Date(lead.capturedAt).toLocaleString()}</TableCell>
              </TableRow>
            ))}
            {leads.length === 0 && (
              <TableRow>
                <TableCell colSpan={3} className="text-center py-8 text-muted-foreground">
                  No leads captured yet
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
};

export default Leads;
