"use client";

import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/context/AuthContext";
import { Button } from "./button";
import { LogOut, Eye, LayoutDashboard, UserPlus, Scan } from "lucide-react";
import { signOut } from "firebase/auth";
import { auth } from "@/lib/firebase/config";
import { toast } from "sonner";
import { ThemeToggle } from "@/components/theme-toggle";

export function Navigation() {
    const router = useRouter();
    const { user } = useAuth();

    const handleLogout = async () => {
        try {
            await signOut(auth);
            toast.success("Logged out successfully");
            router.push("/login");
        } catch (error) {
            console.error(error);
            toast.error("Failed to logout");
        }
    };

    if (!user) return null;

    return (
        <nav className="border-b bg-background shadow-sm">
            <div className="container mx-auto px-4 py-3 flex items-center justify-between">
                <div className="flex items-center gap-6">
                    <div className="flex items-center gap-2 font-bold text-lg">
                        <Eye className="h-6 w-6 text-primary" />
                        <span>UB EYE CAMP</span>
                    </div>
                    <div className="flex gap-2">
                        <Button variant="ghost" onClick={() => router.push("/dashboard")}>
                            <LayoutDashboard className="mr-2 h-4 w-4" />
                            Dashboard
                        </Button>
                        <Button variant="ghost" onClick={() => router.push("/patient/new")}>
                            <UserPlus className="mr-2 h-4 w-4" />
                            New Patient
                        </Button>
                        <Button variant="ghost" onClick={() => router.push("/scan")}>
                            <Scan className="mr-2 h-4 w-4" />
                            AI Scan
                        </Button>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <ThemeToggle />
                    <Button variant="outline" onClick={handleLogout}>
                        <LogOut className="mr-2 h-4 w-4" />
                        Logout
                    </Button>
                </div>
            </div>
        </nav>
    );
}
