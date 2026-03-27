import { createTheme } from "@mui/material/styles";

export const theme = createTheme({
  typography: {
    fontFamily: '"Comic Neue", "Poppins", cursive, sans-serif',
    h4: { fontWeight: 700, letterSpacing: "0.05em" },
    h6: { fontWeight: 600 },
  },
  palette: {
    primary: { main: "#ff5722" },
    secondary: { main: "#4caf50" },
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: "2rem",
          textTransform: "none",
          fontWeight: 600,
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: "1.5rem",
        },
      },
    },
  },
});