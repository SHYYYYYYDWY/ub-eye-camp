import { db } from "./config";
import { collection, addDoc, getDocs, query, orderBy, Timestamp, doc, getDoc, updateDoc } from "firebase/firestore";

export interface Patient {
    id?: string;
    fullName: string;
    fatherHusbandName: string;
    address: {
        state: string;
        district: string;
        block: string;
        village: string;
        pincode: string;
    };
    cardType: "Ayushman" | "Deendayal" | "Cash";
    cardNumber: string;
    mobileNumber: string;
    age: number;
    gender: string;
    eyeSelection: "Right" | "Left" | "Both";
    cataractStage: string;
    nextSurgeryDate?: string;
    reminderScheduled?: boolean;
    photoUrl?: string;
    createdAt: Timestamp;
}

export const addPatient = async (patientData: Omit<Patient, "id" | "createdAt">) => {
    try {
        const docRef = await addDoc(collection(db, "patients"), {
            ...patientData,
            createdAt: Timestamp.now(),
        });
        return docRef.id;
    } catch (e) {
        console.error("Error adding document: ", e);
        throw e;
    }
};

export const getPatients = async () => {
    const q = query(collection(db, "patients"), orderBy("createdAt", "desc"));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() } as Patient));
};

export const getPatientById = async (id: string) => {
    const docRef = doc(db, "patients", id);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
        return { id: docSnap.id, ...docSnap.data() } as Patient;
    } else {
        return null;
    }
};

export const updatePatient = async (id: string, data: Partial<Patient>) => {
    const docRef = doc(db, "patients", id);
    await updateDoc(docRef, data);
};
