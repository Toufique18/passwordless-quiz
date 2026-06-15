/** @type {import('tailwindcss').Config} */
module.exports = {
    content: [
        './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
        './src/components/**/*.{js,ts,jsx,tsx,mdx}',
        './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    ],
    theme: {
        extend: {
            colors: {
                primary: {
                    50: '#faf9f8',
                    100: '#f5f3f0',
                    200: '#e8e3dc',
                    300: '#d9d1c8',
                    400: '#c4b8ab',
                    500: '#a89787',
                    600: '#8b7866',
                    700: '#6e5e4f',
                    800: '#52453a',
                    900: '#3a3028',
                },
                brown: {
                    50: '#f8f6f4',
                    100: '#f0ece8',
                    200: '#e0d8d0',
                    300: '#cdc0b4',
                    400: '#b39f8e',
                    500: '#9a8068',
                    600: '#7d6450',
                    700: '#614d3c',
                    800: '#47382b',
                    900: '#31261d',
                },
                cream: '#fdfaf7',
                paper: '#fffefc',
            },
            fontFamily: {
                serif: ['Georgia', 'Cambria', 'Times New Roman', 'serif'],
                sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
            },
            borderRadius: {
                'xl': '1rem',
                '2xl': '1.25rem',
                '3xl': '1.5rem',
            },
        },
    },
    plugins: [],
}