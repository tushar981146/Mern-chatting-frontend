import { create } from 'zustand';
import { axiosInstance } from '../lib/axios.js';
import toast from 'react-hot-toast';
import { io } from 'socket.io-client';


const BASE_URL = import.meta.env.MODE === 'development' ? "http://localhost:5001" : "/"

export const useAuthStore = create((set, get) => ({
    authUser: null,
    isSigningUp: false,
    isLoggingUp: false,
    isUpdatingProfile: false,
    onlineUsers: [],
    socket: null,

    ischeckingAuth: true,

    checkAuth: async () => {
        try {
            const res = await axiosInstance.get('/auth/check');
            set({ authUser: res.data })
            get().connectSocket();
        } catch (error) {
            set({ authUser: null })
            console.error("Error checking authentication:", error);
        } finally {
            set({ ischeckingAuth: false });
        }
    },

    signup: async (data) => {
        set({ isSigningUp: true })
        try {
            const res = await axiosInstance.post("/auth/signup", data);

            toast.success("Account created sucessfully");
            get().connectSocket();
            set({ authUser: res.data })
            console.log("res is null")

        } catch (error) {
            toast.error(error.response.data.message)

        } finally {
            set({ isSigningUp: false })
        }
    },

    logout: async () => {
        try {
            await axiosInstance.post("/auth/logout");
            set({ authUser: null })
            get().disconnectSocket();
            toast.success("logout sucessfully");
        } catch (error) {
            toast.error(error.response.data.message);
            console.log(error);
        }
    },

    login: async (data) => {
        set({isLoggingUp: true});

        try {
            const res = await axiosInstance.post("/auth/login", data);
            set({authUser: res.data});
            toast.success("login successfully");
            get().connectSocket();
        } catch (error) {
            toast.error(error.response.data.message || "Login failed");
        } finally {
            set({ isLoggingUp: false});
        }
    },

    updateProfile: async (data) => {
        set({updateProfile: true})

        try {
            const res = await axiosInstance.put("/auth/update-profile", data);
            set({authUser: res.data})
            toast.success("profile updated sucessessfully");
        } catch (error) {
            console.log("error in update profile:", error);
            toast.error(error.response.data.message)
        } finally {
            set({updateProfile: false})
        }
    },

    connectSocket: () => {
        const { authUser } = get();
        if (!authUser || get().socket?.connected) return;
        const socket = io(BASE_URL, {
            query: {
                userId: authUser._id
            }
        })
        socket.connect();
        set({ socket: socket });

        socket.on("getOnlineUsers", (userIds) => {
            set({ onlineUsers: userIds})
        })
    },

    disconnectSocket: () => {
        if(get().socket?.connected) get().socket.disconnect();
    }

}))