"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/lib/context/AuthContext";
import { useRouter } from "next/navigation";
import { getPatients, Patient } from "@/lib/firebase/firestore";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Search, Users, Activity, Calendar, Eye, ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function Dashboard() {
    const { user, loading } = useAuth();
    const router = useRouter();
    const [patients, setPatients] = useState<Patient[]>([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [dataLoading, setDataLoading] = useState(true);

    useEffect(() => {
        if (!loading && !user) {
            router.push("/login");
        } else if (user) {
            fetchPatients();
        }
    }, [user, loading, router]);

    const fetchPatients = async () => {
        try {
            const data = await getPatients();
            setPatients(data);
        } catch (error) {
            console.error("Error fetching patients:", error);
        } finally {
            setDataLoading(false);
        }
    };

    const filteredPatients = patients.filter((patient) =>
        patient.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        patient.mobileNumber.includes(searchTerm)
    );

    const todayPatients = patients.filter(p => {
        if (!p.createdAt) return false;
        const today = new Date();
        const createdDate = p.createdAt.toDate();
        return createdDate.toDateString() === today.toDateString();
    });

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen gradient-bg-subtle">
            <div className="container mx-auto p-6 lg:p-8 space-y-8">
                {/* Header */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                        <h1 className="text-3xl md:text-4xl font-bold tracking-tight gradient-text">
                            Dashboard
                        </h1>
                        <p className="text-muted-foreground mt-1">
                            Welcome back! Here's an overview of your eye camp.
                        </p>
                    </div>
                    <Button
                        onClick={() => router.push("/patient/new")}
                        className="gradient-bg text-white shadow-lg hover:shadow-xl transition-all"
                        size="lg"
                    >
                        <Plus className="mr-2 h-5 w-5" /> Register New Patient
                    </Button>
                </div>

                {/* Stats Cards */}
                <div className="grid gap-6 md:grid-cols-3">
                    <Card className="card-premium stats-card-1 text-white border-0">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium opacity-90">Total Patients</CardTitle>
                            <div className="p-2 bg-white/20 rounded-lg">
                                <Users className="h-5 w-5" />
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="text-4xl font-bold">{patients.length}</div>
                            <p className="text-sm opacity-80 mt-1">Registered patients</p>
                        </CardContent>
                    </Card>

                    <Card className="card-premium stats-card-2 text-white border-0">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium opacity-90">Pending Surgeries</CardTitle>
                            <div className="p-2 bg-white/20 rounded-lg">
                                <Activity className="h-5 w-5" />
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="text-4xl font-bold">
                                {patients.filter(p => p.nextSurgeryDate).length}
                            </div>
                            <p className="text-sm opacity-80 mt-1">Awaiting surgery</p>
                        </CardContent>
                    </Card>

                    <Card className="card-premium stats-card-3 text-white border-0">
                        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                            <CardTitle className="text-sm font-medium opacity-90">Screened Today</CardTitle>
                            <div className="p-2 bg-white/20 rounded-lg">
                                <Calendar className="h-5 w-5" />
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="text-4xl font-bold">{todayPatients.length}</div>
                            <p className="text-sm opacity-80 mt-1">New registrations today</p>
                        </CardContent>
                    </Card>
                </div>

                {/* Patient List */}
                <Card className="card-premium glass">
                    <CardHeader className="border-b">
                        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                            <div>
                                <CardTitle className="text-xl font-semibold">Recent Patients</CardTitle>
                                <p className="text-sm text-muted-foreground">Manage and view patient records</p>
                            </div>
                            <div className="relative w-full md:w-80">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input
                                    placeholder="Search by name or mobile..."
                                    className="pl-10 bg-background/50"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="p-0">
                        {dataLoading ? (
                            <div className="flex items-center justify-center h-48">
                                <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary"></div>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <Table>
                                    <TableHeader>
                                        <TableRow className="bg-muted/30">
                                            <TableHead className="font-semibold">Patient Name</TableHead>
                                            <TableHead className="font-semibold">Card Type</TableHead>
                                            <TableHead className="font-semibold">Mobile</TableHead>
                                            <TableHead className="font-semibold">Eye</TableHead>
                                            <TableHead className="font-semibold">Status</TableHead>
                                            <TableHead className="text-right font-semibold">Actions</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {filteredPatients.map((patient) => (
                                            <TableRow key={patient.id} className="table-row-hover cursor-pointer">
                                                <TableCell className="font-medium">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                                                            <Eye className="h-5 w-5 text-primary" />
                                                        </div>
                                                        <div>
                                                            <p className="font-semibold">{patient.fullName}</p>
                                                            <p className="text-xs text-muted-foreground">Age: {patient.age}</p>
                                                        </div>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <Badge variant="outline" className="font-medium">
                                                        {patient.cardType}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell className="font-mono">{patient.mobileNumber}</TableCell>
                                                <TableCell>
                                                    <Badge variant="secondary">{patient.eyeSelection}</Badge>
                                                </TableCell>
                                                <TableCell>
                                                    <Badge
                                                        variant={patient.nextSurgeryDate ? "destructive" : "default"}
                                                        className={!patient.nextSurgeryDate ? "bg-green-500/20 text-green-600 dark:text-green-400" : ""}
                                                    >
                                                        {patient.nextSurgeryDate ? "Surgery Pending" : "Screened"}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() => router.push(`/patient/${patient.id}`)}
                                                        className="hover:bg-primary/10"
                                                    >
                                                        View <ArrowRight className="ml-1 h-4 w-4" />
                                                    </Button>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                        {filteredPatients.length === 0 && (
                                            <TableRow>
                                                <TableCell colSpan={6} className="h-32 text-center">
                                                    <div className="flex flex-col items-center gap-2 text-muted-foreground">
                                                        <Users className="h-8 w-8 opacity-50" />
                                                        <p>No patients found</p>
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                            onClick={() => router.push("/patient/new")}
                                                        >
                                                            <Plus className="mr-1 h-4 w-4" /> Add your first patient
                                                        </Button>
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        )}
                                    </TableBody>
                                </Table>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}

