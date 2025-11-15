"use client";

import { FileText, Book, TestTube, HelpCircle } from "lucide-react";
import { Badge } from "./ui/badge";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  Sidebar as ShadcnSidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "./ui/sidebar";
import { NavUser } from "./NavUser";

export function Sidebar() {
  const pathname = usePathname();

  const menuGroups = [
    {
      title: "Main",
      items: [
        { id: "audits", label: "Audits", icon: FileText, path: "/audits" },
        {
          id: "regulations",
          label: "Regulations",
          icon: Book,
          path: "/regulations",
        },
      ],
    },
    {
      title: "Tools",
      items: [
        {
          id: "test-bench",
          label: "Test Bench",
          icon: TestTube,
          path: "/test-bench",
        },
        { id: "help", label: "Help", icon: HelpCircle, path: "/help" },
      ],
    },
  ];

  return (
    <ShadcnSidebar className="bg-white border-r border-gray-200">
      <SidebarHeader className="border-b border-gray-200 p-6">
        <Link href="/audits" className="block">
          <Image
            src="/Traficom_logo.png"
            alt="Traficom"
            width={160}
            height={48}
            className="mb-3"
            priority
          />
          <p className="text-sm text-gray-600 mb-2">Part-145 Audit Copilot</p>
          <Badge
            variant="secondary"
            className="bg-primary/10 text-primary border-0 w-fit"
          >
            Beta
          </Badge>
        </Link>
      </SidebarHeader>

      <SidebarContent>
        {menuGroups.map((group) => (
          <SidebarGroup key={group.title}>
            <SidebarGroupLabel className="text-gray-500">
              {group.title}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = pathname === item.path;

                  return (
                    <SidebarMenuItem key={item.id}>
                      <SidebarMenuButton
                        asChild
                        isActive={isActive}
                        className={
                          isActive
                            ? "bg-primary/10 text-primary hover:bg-primary/10"
                            : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                        }
                      >
                        <Link href={item.path}>
                          <Icon className="w-4 h-4" />
                          <span>{item.label}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter className="border-t border-gray-200 p-4">
        <NavUser />
      </SidebarFooter>
    </ShadcnSidebar>
  );
}
