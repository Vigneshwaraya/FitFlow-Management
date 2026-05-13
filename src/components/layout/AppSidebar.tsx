import {
  LayoutDashboard, Users, CreditCard, Dumbbell, UserCircle, ClipboardList, LogOut, Trophy, Settings, CalendarCheck,
} from "lucide-react";
import { NavLink } from "@/components/NavLink";
import { useAuth } from "@/hooks/useAuth";
import {
  Sidebar, SidebarContent, SidebarGroup, SidebarGroupContent, SidebarGroupLabel,
  SidebarMenu, SidebarMenuButton, SidebarMenuItem, SidebarFooter, useSidebar,
} from "@/components/ui/sidebar";

const adminItems = [
  { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
  { title: "Users", url: "/admin/users", icon: Users },
  { title: "Plans", url: "/admin/plans", icon: Trophy },
  { title: "Memberships", url: "/admin/memberships", icon: ClipboardList },
  { title: "Payments", url: "/admin/payments", icon: CreditCard },
  { title: "Attendance", url: "/admin/attendance", icon: CalendarCheck },
  { title: "Settings", url: "/admin/settings", icon: Settings },
];

const trainerItems = [
  { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
  { title: "My Members", url: "/trainer/members", icon: Users },
  { title: "Workout Plans", url: "/trainer/workouts", icon: Dumbbell },
];

const memberItems = [
  { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
  { title: "My Profile", url: "/member/profile", icon: UserCircle },
  { title: "Membership", url: "/member/membership", icon: ClipboardList },
  { title: "Payments", url: "/member/payments", icon: CreditCard },
  { title: "Workouts", url: "/member/workouts", icon: Dumbbell },
  { title: "Attendance", url: "/member/attendance", icon: CalendarCheck },
];

export function AppSidebar() {
  const { role, signOut } = useAuth();
  const { state } = useSidebar();
  const collapsed = state === "collapsed";

  const items = role === "admin" ? adminItems : role === "trainer" ? trainerItems : memberItems;

  return (
    <Sidebar collapsible="icon">
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>
            <div className="flex items-center gap-2">
              <Dumbbell className="h-4 w-4 text-primary" />
              {!collapsed && <span className="font-heading font-bold text-primary">GymPro</span>}
            </div>
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton asChild>
                    <NavLink to={item.url} end className="hover:bg-sidebar-accent" activeClassName="bg-sidebar-accent text-primary font-medium">
                      <item.icon className="mr-2 h-4 w-4" />
                      {!collapsed && <span>{item.title}</span>}
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton onClick={signOut} className="text-destructive hover:bg-destructive/10">
              <LogOut className="mr-2 h-4 w-4" />
              {!collapsed && <span>Sign Out</span>}
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
