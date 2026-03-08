import { useEffect, useState } from "react";
import { Bell } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

const AdminNotificationBell = () => {
  const [open, setOpen] = useState(false);
  // No backend — notifications are always empty in local mode
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button className="relative p-2 hover:bg-muted rounded transition-colors">
          <Bell className="h-5 w-5 text-muted-foreground" />
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0" align="end">
        <div className="flex items-center justify-between px-4 py-3 border-b border-border">
          <h3 className="text-sm font-semibold">Notifications</h3>
        </div>
        <p className="text-sm text-muted-foreground text-center py-8">No notifications</p>
      </PopoverContent>
    </Popover>
  );
};

export default AdminNotificationBell;
