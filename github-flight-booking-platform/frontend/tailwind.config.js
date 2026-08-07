/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        azure: "#067FF3",
        "azure-dark": "#045CA8",
        lavender: "#FFB7F1",
        "lavender-dark": "#E6A1E2",
        "lavender-darker": "#C680B4",
        jonquil: "#F7CD1B",
        "jonquil-dark": "#C4A017",
        mint: "#07B682",
        "mint-dark": "#055D57",
        melon: "#FFA88F",
        "melon-dark": "#CC846F",
        dune: "#EEE1E0",
        "dune-dark": "#BDB3B2",
      },
    },
  },
  plugins: [require("daisyui")],
  daisyui: {
    themes: [
      {
        light: {
          ...require("daisyui/src/theming/themes")["light"],
          primary: "#067FF3",
          "primary-content": "#ffffff",
          secondary: "#07B682",
          "secondary-content": "#000000",
          accent: "#FFA88F",
        },
        dim: {
          ...require("daisyui/src/theming/themes")["dim"],
        },
        dark: {
          ...require("daisyui/src/theming/themes")["dark"],
        },
      },
    ],
    darkTheme: "light", // name of one of the included themes for dark mode
    base: true, // applies background color and foreground color for root element by default
    styled: true, // include daisyUI colors and design decisions for all components
    utils: true, // adds responsive and modifier utility classes
    prefix: "", // prefix for daisyUI classnames (components, modifiers and responsive class names. Not colors)
    logs: true, // Shows info about daisyUI version and used config in the console when building your CSS
    themeRoot: ":root", // The element that receives theme color CSS variables
  },
};
