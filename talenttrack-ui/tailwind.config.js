/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                primary: "#6366f1",
                secondary: "#4f46e5",
                accent: "#10b981",
                dark: "#1e293b",
            },
        },
    },
    plugins: [],
}
