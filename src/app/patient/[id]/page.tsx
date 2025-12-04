"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { getPatientById, updatePatient, Patient } from "@/lib/firebase/firestore";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { format } from "date-fns";
import { Calendar as CalendarIcon, Phone, User, MapPin, Eye, FileText, ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";

export default function PatientDetailPage() {
    const params = useParams();
    const router = useRouter();
    const id = params.id as string;
    const [patient, setPatient] = useState<Patient | null>(null);
    const [loading, setLoading] = useState(true);
    const [date, setDate] = useState<Date | undefined>();

    useEffect(() => {
        if (id) {
            fetchPatient();
        }
    }, [id]);

    const fetchPatient = async () => {
        setLoading(true);
        const data = await getPatientById(id);
        if (data) {
            setPatient(data);
            if (data.nextSurgeryDate) {
                setDate(new Date(data.nextSurgeryDate));
            }
        } else {
            toast.error("Patient not found");
            router.push("/dashboard");
        }
        setLoading(false);
    };

    const handleScheduleSurgery = async () => {
        if (!date || !patient?.id) return;

        try {
            await updatePatient(patient.id, {
                nextSurgeryDate: date.toISOString(),
                reminderScheduled: true,
            });
            toast.success("Surgery scheduled successfully");
            fetchPatient();
        } catch (error) {
            console.error(error);
            toast.error("Failed to schedule surgery");
        }
    };

    if (loading) return <div className="p-8">Loading...</div>;
    if (!patient) return null;

    return (
        <div className="container mx-auto p-6 space-y-6">
            <Button variant="ghost" onClick={() => router.back()} className="mb-4">
                <ArrowLeft className="mr-2 h-4 w-4" /> Back to Dashboard
            </Button>

            <div className="grid gap-6 md:grid-cols-2">
                {/* Patient Profile */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <User className="h-5 w-5" /> Patient Profile
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid grid-cols-2 gap-2 text-sm">
                            <span className="font-semibold">Full Name:</span>
                            <span>{patient.fullName}</span>
                            <span className="font-semibold">Father/Husband:</span>
                            <span>{patient.fatherHusbandName}</span>
                            <span className="font-semibold">Age/Gender:</span>
                            <span>{patient.age} / {patient.gender}</span>
                            <span className="font-semibold">Mobile:</span>
                            <span className="flex items-center gap-1">
                                <Phone className="h-3 w-3" /> {patient.mobileNumber}
                            </span>
                        </div>
                        <div className="border-t pt-4">
                            <h4 className="font-semibold mb-2 flex items-center gap-2">
                                <MapPin className="h-4 w-4" /> Address
                            </h4>
                            <p className="text-sm text-muted-foreground">
                                {patient.address.village}, {patient.address.block}, {patient.address.district}, {patient.address.state} - {patient.address.pincode}
                            </p>
                        </div>
                    </CardContent>
                </Card>

                {/* Medical & Card Info */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Eye className="h-5 w-5" /> Medical Details
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid grid-cols-2 gap-2 text-sm">
                            <span className="font-semibold">Card Type:</span>
                            <Badge variant="outline">{patient.cardType}</Badge>
                            <span className="font-semibold">Card Number:</span>
                            <span>{patient.cardNumber || "N/A"}</span>
                            <span className="font-semibold">Eye Selection:</span>
                            <span>{patient.eyeSelection}</span>
                            <span className="font-semibold">Cataract Stage:</span>
                            <span>{patient.cataractStage || "N/A"}</span>
                        </div>
                    </CardContent>
                </Card>

                {/* Surgery Reminder */}
                <Card className="md:col-span-2">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <CalendarIcon className="h-5 w-5" /> Surgery Scheduling
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="flex flex-col md:flex-row gap-6 items-start">
                        <div className="space-y-4">
                            <label className="text-sm font-medium">Next Surgery Date</label>
                            <Popover>
                                <PopoverTrigger asChild>
                                    <Button
                                        variant={"outline"}
                                        className={cn(
                                            "w-[240px] justify-start text-left font-normal",
                                            !date && "text-muted-foreground"
                                        )}
                                    >
                                        <CalendarIcon className="mr-2 h-4 w-4" />
                                        {date ? format(date, "PPP") : <span>Pick a date</span>}
                                    </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto p-0" align="start">
                                    <Calendar
                                        mode="single"
                                        selected={date}
                                        onSelect={setDate}
                                        initialFocus
                                    />
                                </PopoverContent>
                            </Popover>
                            <Button onClick={handleScheduleSurgery} disabled={!date}>
                                Schedule Reminder
                            </Button>
                        </div>

                        {patient.photoUrl && (
                            <div className="border rounded-md p-2">
                                <p className="text-sm font-medium mb-2">Patient Photo</p>
                                <img src={patient.photoUrl} alt="Patient" className="h-40 w-40 object-cover rounded-md" />
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
