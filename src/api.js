// Mock API to remove backend dependency
const API = {
    post: async (url, data) => {
        // Simulate network delay
        await new Promise(resolve => setTimeout(resolve, 800));

        if (url === "/login") {
            // Simulate successful login for any credentials
            // In a real app, you'd check data.email and data.password
            return {
                data: {
                    token: "mock-jwt-token-" + Math.random().toString(36).substring(7),
                    user: {
                        name: data.role === "owner" ? "Super Admin" : "Staff User",
                        role: data.role
                    }
                }
            };
        }

        if (url === "/logout") {
            return { data: { message: "Logged out" } };
        }

        // Default case
        return { data: {} };
    },
    get: async (url) => {
        await new Promise(resolve => setTimeout(resolve, 500));
        return { data: {} };
    }
};

export default API;