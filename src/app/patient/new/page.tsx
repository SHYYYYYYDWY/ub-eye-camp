"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/context/AuthContext";
import { addPatient } from "@/lib/firebase/firestore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { Loader2, Upload } from "lucide-react";

const patientSchema = z.object({
    fullName: z.string().min(2, "Name is required"),
    fatherHusbandName: z.string().min(2, "Father/Husband name is required"),
    age: z.coerce.number().min(1, "Age is required"),
    gender: z.enum(["Male", "Female", "Other"]),
    mobileNumber: z.string().min(10, "Valid mobile number required"),
    address: z.object({
        state: z.string().min(2, "State is required"),
        district: z.string().min(2, "District is required"),
        block: z.string().min(2, "Block is required"),
        village: z.string().min(2, "Village is required"),
        pincode: z.string().min(6, "Pincode is required"),
    }),
    cardType: z.enum(["Ayushman", "Deendayal", "Cash"]),
    cardNumber: z.string().optional(),
    eyeSelection: z.enum(["Right", "Left", "Both"]),
    cataractStage: z.string().optional(),
});

type PatientFormValues = z.infer<typeof patientSchema>;

// Helper function to upload to Cloudinary via API route
async function uploadToCloudinary(file: File): Promise<string> {
    const formData = new FormData();
    formData.append('file', file);

    const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
    });

    if (!response.ok) {
        throw new Error('Upload failed');
    }

    const data = await response.json();
    return data.url;
}

export default function NewPatientPage() {
    const { user } = useAuth();
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [photo, setPhoto] = useState<File | null>(null);
    const [cardImage, setCardImage] = useState<File | null>(null);

    const form = useForm<PatientFormValues>({
        resolver: zodResolver(patientSchema),
        defaultValues: {
            fullName: "",
            fatherHusbandName: "",
            age: 0,
            gender: "Male",
            mobileNumber: "",
            address: {
                state: "",
                district: "",
                block: "",
                village: "",
                pincode: "",
            },
            cardType: "Cash",
            cardNumber: "",
            eyeSelection: "Right",
            cataractStage: "",
        },
    });

    const onSubmit = async (data: PatientFormValues) => {
        if (!user) {
            toast.error("You must be logged in to add a patient");
            return;
        }

        setLoading(true);
        try {
            let photoUrl = "";

            // Upload photo to Cloudinary (FREE!)
            if (photo) {
                try {
                    toast.info("Uploading photo...");
                    photoUrl = await uploadToCloudinary(photo);
                    toast.success("Photo uploaded!");
                } catch (uploadError) {
                    console.warn("Photo upload failed:", uploadError);
                    toast.warning("Photo upload failed, saving patient without photo");
                }
            }

            // Save patient data to Firestore
            await addPatient({
                ...data,
                photoUrl,
            });

            toast.success("Patient registered successfully!");
            router.push("/dashboard");
        } catch (error) {
            console.error("Error saving patient:", error);
            toast.error("Failed to register patient. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container mx-auto p-6 max-w-3xl">
            <h1 className="text-3xl font-bold mb-6">New Patient Registration</h1>

            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">

                    {/* Personal Details */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Personal Details</CardTitle>
                        </CardHeader>
                        <CardContent className="grid gap-4 md:grid-cols-2">
                            <FormField
                                control={form.control}
                                name="fullName"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Full Name</FormLabel>
                                        <FormControl>
                                            <Input placeholder="John Doe" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="fatherHusbandName"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Father/Husband Name</FormLabel>
                                        <FormControl>
                                            <Input placeholder="Father Name" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="age"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Age</FormLabel>
                                        <FormControl>
                                            <Input type="number" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="gender"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Gender</FormLabel>
                                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                                            <FormControl>
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Select gender" />
                                                </SelectTrigger>
                                            </FormControl>
                                            <SelectContent>
                                                <SelectItem value="Male">Male</SelectItem>
                                                <SelectItem value="Female">Female</SelectItem>
                                                <SelectItem value="Other">Other</SelectItem>
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="mobileNumber"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Mobile Number</FormLabel>
                                        <FormControl>
                                            <Input placeholder="9876543210" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </CardContent>
                    </Card>

                    {/* Address */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Address</CardTitle>
                        </CardHeader>
                        <CardContent className="grid gap-4 md:grid-cols-2">
                            <FormField
                                control={form.control}
                                name="address.state"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>State</FormLabel>
                                        <FormControl>
                                            <Input {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="address.district"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>District</FormLabel>
                                        <FormControl>
                                            <Input {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="address.block"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Block</FormLabel>
                                        <FormControl>
                                            <Input {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="address.village"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Village/Town</FormLabel>
                                        <FormControl>
                                            <Input {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="address.pincode"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Pincode</FormLabel>
                                        <FormControl>
                                            <Input {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </CardContent>
                    </Card>

                    {/* Card Details */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Card Details</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <FormField
                                control={form.control}
                                name="cardType"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Card Type</FormLabel>
                                        <FormControl>
                                            <RadioGroup
                                                onValueChange={field.onChange}
                                                defaultValue={field.value}
                                                className="flex flex-col space-y-1"
                                            >
                                                <FormItem className="flex items-center space-x-3 space-y-0">
                                                    <FormControl>
                                                        <RadioGroupItem value="Ayushman" />
                                                    </FormControl>
                                                    <FormLabel className="font-normal">Ayushman</FormLabel>
                                                </FormItem>
                                                <FormItem className="flex items-center space-x-3 space-y-0">
                                                    <FormControl>
                                                        <RadioGroupItem value="Deendayal" />
                                                    </FormControl>
                                                    <FormLabel className="font-normal">Deendayal</FormLabel>
                                                </FormItem>
                                                <FormItem className="flex items-center space-x-3 space-y-0">
                                                    <FormControl>
                                                        <RadioGroupItem value="Cash" />
                                                    </FormControl>
                                                    <FormLabel className="font-normal">Cash</FormLabel>
                                                </FormItem>
                                            </RadioGroup>
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="cardNumber"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Card Number</FormLabel>
                                        <FormControl>
                                            <Input placeholder="XXXX-XXXX-XXXX" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </CardContent>
                    </Card>

                    {/* Medical Details */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Medical Details</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <FormField
                                control={form.control}
                                name="eyeSelection"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Eye Selection</FormLabel>
                                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                                            <FormControl>
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Select eye" />
                                                </SelectTrigger>
                                            </FormControl>
                                            <SelectContent>
                                                <SelectItem value="Right">Right Eye</SelectItem>
                                                <SelectItem value="Left">Left Eye</SelectItem>
                                                <SelectItem value="Both">Both Eyes</SelectItem>
                                            </SelectContent>
                                        </Select>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="cataractStage"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Cataract Stage</FormLabel>
                                        <FormControl>
                                            <Input placeholder="e.g. Early, Mature" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </CardContent>
                    </Card>

                    {/* Uploads */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Documents</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid w-full max-w-sm items-center gap-1.5">
                                <FormLabel htmlFor="photo">Patient Photo</FormLabel>
                                <Input id="photo" type="file" onChange={(e) => setPhoto(e.target.files?.[0] || null)} />
                            </div>
                            <div className="grid w-full max-w-sm items-center gap-1.5">
                                <FormLabel htmlFor="cardImage">Card Image</FormLabel>
                                <Input id="cardImage" type="file" onChange={(e) => setCardImage(e.target.files?.[0] || null)} />
                            </div>
                        </CardContent>
                    </Card>

                    <Button type="submit" className="w-full" disabled={loading}>
                        {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Register Patient
                    </Button>
                </form>
            </Form>
        </div>
    );
}
