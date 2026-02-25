import {
    collection,
    doc,
    setDoc,
    getDocs,
    deleteDoc,
    query,
    where
} from "firebase/firestore";
import { db } from "../lib/firebase";
import { Exercise } from "../../types";

export interface UserExercise extends Exercise {
    userId: string;
    createdAt: string; // ISO string for sorting
}

const COLLECTION_NAME = "exercises";

export const saveUserExercise = async (userId: string, exercise: Exercise) => {
    try {
        const exerciseRef = doc(db, COLLECTION_NAME, exercise.id);
        const exerciseData: UserExercise = {
            ...exercise,
            userId,
            createdAt: new Date().toISOString()
        };
        await setDoc(exerciseRef, exerciseData);
        console.log("Exercise saved to Firestore with ID: ", exercise.id);
    } catch (e) {
        console.error("Error adding document: ", e);
        throw e;
    }
};

export const getUserExercises = async (userId: string): Promise<Exercise[]> => {
    try {
        const q = query(
            collection(db, COLLECTION_NAME),
            where("userId", "==", userId)
        );

        const querySnapshot = await getDocs(q);
        const exercises: Exercise[] = [];
        querySnapshot.forEach((doc) => {
            // Exclude internal fields like userId/createdAt if not needed in the Exercise type
            // or simply cast it. Since UserExercise extends Exercise, it's fine.
            exercises.push(doc.data() as Exercise);
        });
        return exercises;
    } catch (e) {
        console.error("Error getting documents: ", e);
        return [];
    }
};

export const deleteUserExercise = async (exerciseId: string) => {
    try {
        await deleteDoc(doc(db, COLLECTION_NAME, exerciseId));
        console.log("Document deleted with ID: ", exerciseId);
    } catch (e) {
        console.error("Error deleting document: ", e);
        throw e;
    }
};
