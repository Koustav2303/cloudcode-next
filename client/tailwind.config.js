/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        editorBg: '#1e1e1e', // VS Code Dark Theme background
        sidebarBg: '#252526',
        activityBarBg: '#333333',
        panelBg: '#1e1e1e',
      }
    },
  },
  plugins: [],
}